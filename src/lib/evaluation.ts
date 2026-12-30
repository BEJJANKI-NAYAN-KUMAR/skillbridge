import { prisma } from "./prisma";
import { ASSESSMENT_CONFIG, classifySkill } from "./constants";
import { safeJsonParse, clampScore } from "./utils";
import { generateGeminiText, isGeminiConfigured } from "./gemini";

export interface DomainBreakdownItem {
  domainId: string;
  domainName: string;
  domainSlug: string;
  mcqCorrect: number;
  mcqTotal: number;
  mcqScore: number;
  codingScore: number | null;
  overallScore: number;
  category: string;
}

export interface TopicStat {
  subtopic: string;
  domainName: string;
  correct: number;
  total: number;
  accuracy: number;
}

export async function evaluateAssessment(assessmentId: string, userId: string, forceExpire = false) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
        include: {
          question: { include: { domain: true, skill: true } },
          answers: { where: { userId } },
          codingSubmissions: {
            where: { userId },
            orderBy: { submittedAt: "desc" },
          },
        },
      },
      result: true,
    },
  });

  if (!assessment || assessment.userId !== userId) {
    throw new Error("Assessment not found");
  }

  if (assessment.result && assessment.status === "SUBMITTED") {
    return assessment.result;
  }

  const mcqItems = assessment.questions.filter((q) => q.type === "MCQ");
  const codingItems = assessment.questions.filter((q) => q.type === "CODING");

  let correctMcqCount = 0;
  const domainMap = new Map<
    string,
    {
      domainId: string;
      domainName: string;
      domainSlug: string;
      mcqCorrect: number;
      mcqTotal: number;
      codingScores: number[];
    }
  >();
  const topicMap = new Map<string, { subtopic: string; domainName: string; correct: number; total: number }>();

  for (const aq of mcqItems) {
    const answer = aq.answers[0];
    const isCorrect =
      answer?.selectedOptionIndex !== null &&
      answer?.selectedOptionIndex !== undefined &&
      answer.selectedOptionIndex === aq.question.correctOptionIndex;

    if (isCorrect) correctMcqCount++;

    if (answer) {
      await prisma.assessmentAnswer.update({
        where: { id: answer.id },
        data: { isCorrect },
      });
    } else {
      await prisma.assessmentAnswer.create({
        data: {
          assessmentId: assessment.id,
          assessmentQuestionId: aq.id,
          userId,
          selectedOptionIndex: null,
          isCorrect: false,
        },
      });
    }

    const d = aq.question.domain;
    if (!domainMap.has(d.id)) {
      domainMap.set(d.id, {
        domainId: d.id,
        domainName: d.name,
        domainSlug: d.slug,
        mcqCorrect: 0,
        mcqTotal: 0,
        codingScores: [],
      });
    }
    const ds = domainMap.get(d.id)!;
    ds.mcqTotal++;
    if (isCorrect) ds.mcqCorrect++;

    const topicKey = `${d.name}::${aq.question.subtopic}`;
    if (!topicMap.has(topicKey)) {
      topicMap.set(topicKey, { subtopic: aq.question.subtopic, domainName: d.name, correct: 0, total: 0 });
    }
    const ts = topicMap.get(topicKey)!;
    ts.total++;
    if (isCorrect) ts.correct++;
  }

  // Coding evaluation strictly checks verified Judge0 executions
  let codingVerifiedCount = 0;
  let codingScoreSum = 0;
  let codingPassedTests = 0;
  let codingTotalTests = 0;

  for (const cq of codingItems) {
    const testCases = safeJsonParse<Array<{ input: string; expectedOutput: string }>>(
      cq.question.testCasesJson,
      []
    );
    codingTotalTests += testCases.length;

    // Look for latest verified Judge0 submission
    const verifiedSub = cq.codingSubmissions.find(
      (s) => s.executionProvider === "judge0" && s.scorePercent !== null
    );

    const d = cq.question.domain;
    if (!domainMap.has(d.id)) {
      domainMap.set(d.id, {
        domainId: d.id,
        domainName: d.name,
        domainSlug: d.slug,
        mcqCorrect: 0,
        mcqTotal: 0,
        codingScores: [],
      });
    }

    if (verifiedSub && verifiedSub.scorePercent !== null) {
      codingVerifiedCount++;
      codingScoreSum += verifiedSub.scorePercent;
      codingPassedTests += verifiedSub.passedCount;
      domainMap.get(d.id)!.codingScores.push(verifiedSub.scorePercent);
    }
  }

  const mcqScore = mcqItems.length > 0 ? clampScore((correctMcqCount / mcqItems.length) * 100) : 0;
  const codingVerified = codingItems.length > 0 && codingVerifiedCount === codingItems.length;
  const codingScore =
    codingVerifiedCount > 0 ? clampScore(codingScoreSum / codingItems.length) : null;

  // Overall score uses 50% MCQ + 50% Coding when coding is verified.
  // When coding execution is unavailable/unverified, we compute verified MCQ score
  // and explicitly mark codingVerified=false so the UI never fakes a tested coding score.
  const overallScore =
    codingVerified && codingScore !== null
      ? clampScore(
          mcqScore * ASSESSMENT_CONFIG.MCQ_WEIGHT + codingScore * ASSESSMENT_CONFIG.CODING_WEIGHT
        )
      : mcqScore;

  const skillCategory = classifySkill(overallScore);

  const topicStats: TopicStat[] = Array.from(topicMap.values()).map((t) => ({
    ...t,
    accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
  }));

  const strongTopics = topicStats
    .filter((t) => t.accuracy >= 70)
    .sort((a, b) => b.accuracy - a.accuracy)
    .map((t) => `${t.subtopic} (${t.domainName}) — ${t.accuracy}%`);

  const weakTopics = topicStats
    .filter((t) => t.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy)
    .map((t) => `${t.subtopic} (${t.domainName}) — ${t.accuracy}%`);

  const domainBreakdown: DomainBreakdownItem[] = Array.from(domainMap.values()).map((d) => {
    const dMcq = d.mcqTotal > 0 ? clampScore((d.mcqCorrect / d.mcqTotal) * 100) : 0;
    const dCoding =
      d.codingScores.length > 0
        ? clampScore(d.codingScores.reduce((a, b) => a + b, 0) / d.codingScores.length)
        : null;
    const dOverall = dCoding !== null ? clampScore(dMcq * 0.5 + dCoding * 0.5) : dMcq;
    return {
      domainId: d.domainId,
      domainName: d.domainName,
      domainSlug: d.domainSlug,
      mcqCorrect: d.mcqCorrect,
      mcqTotal: d.mcqTotal,
      mcqScore: dMcq,
      codingScore: dCoding,
      overallScore: dOverall,
      category: classifySkill(dOverall),
    };
  });

  // Deterministic recommendations grounded in real scores
  const recommendations: string[] = [];
  if (weakTopics.length > 0) {
    recommendations.push(
      `Prioritise revising your lowest-scoring subtopics: ${weakTopics.slice(0, 3).join(", ")}.`
    );
  }
  if (!codingVerified) {
    recommendations.push(
      "Coding submissions were saved without automated test execution because Judge0 is not configured. Configure JUDGE0_API_URL in .env to enable verified 50% coding grading."
    );
  } else if (codingScore !== null && codingScore < 60) {
    recommendations.push(
      "Strengthen problem-solving edge cases and input/output formatting by practicing coding challenges daily."
    );
  }
  if (mcqScore < 60) {
    recommendations.push(
      "Review core definitions and practice conceptual MCQs in your selected domains before retaking the assessment."
    );
  } else if (mcqScore >= 80) {
    recommendations.push(
      "Strong conceptual accuracy. Focus on harder system-design problems, projects, and timed coding drills."
    );
  } else {
    recommendations.push(
      "Solid foundation. Target targeted revision on missed MCQ explanations and build a small applied mini-project."
    );
  }

  let evaluationSummary = `Completed ${correctMcqCount}/${mcqItems.length} MCQs correctly (${mcqScore}%). ` +
    (codingVerified && codingScore !== null
      ? `Coding score: ${codingScore}% (${codingPassedTests}/${codingTotalTests} test cases passed). Combined overall score: ${overallScore}% (${skillCategory}).`
      : `Coding execution was not verified (Judge0 not configured or not run on all problems). Verified MCQ score is ${mcqScore}% (${skillCategory}); coding component is unverified.`);

  let aiGenerated = false;
  if (isGeminiConfigured()) {
    const prompt = `Summarize this student's real SkillBridge assessment result in 2-3 concise, encouraging sentences. Do NOT invent any scores or facts.
Data:
- MCQ Score: ${mcqScore}% (${correctMcqCount}/${mcqItems.length})
- Coding Verified: ${codingVerified}
- Coding Score: ${codingScore !== null ? `${codingScore}%` : "Unverified"}
- Overall Score: ${overallScore}% (${skillCategory})
- Strong topics: ${strongTopics.join("; ") || "None yet"}
- Weak topics: ${weakTopics.join("; ") || "None identified"}`;
    const aiRes = await generateGeminiText(prompt, "You are a concise technical mentor. Be honest and factual.");
    if (aiRes.ok) {
      evaluationSummary = aiRes.text;
      aiGenerated = true;
    }
  }

  const now = new Date();
  await prisma.assessment.update({
    where: { id: assessment.id },
    data: {
      status: forceExpire ? "EXPIRED" : "SUBMITTED",
      submittedAt: now,
    },
  });

  const result = await prisma.assessmentResult.upsert({
    where: { assessmentId: assessment.id },
    create: {
      assessmentId: assessment.id,
      userId,
      overallScore,
      mcqScore,
      codingScore,
      codingVerified,
      skillCategory,
      correctMcqCount,
      totalMcqCount: mcqItems.length,
      codingPassedTests,
      codingTotalTests,
      strongTopicsJson: JSON.stringify(strongTopics),
      weakTopicsJson: JSON.stringify(weakTopics),
      domainBreakdownJson: JSON.stringify(domainBreakdown),
      recommendationsJson: JSON.stringify(recommendations),
      evaluationSummary,
      aiGenerated,
    },
    update: {
      overallScore,
      mcqScore,
      codingScore,
      codingVerified,
      skillCategory,
      correctMcqCount,
      totalMcqCount: mcqItems.length,
      codingPassedTests,
      codingTotalTests,
      strongTopicsJson: JSON.stringify(strongTopics),
      weakTopicsJson: JSON.stringify(weakTopics),
      domainBreakdownJson: JSON.stringify(domainBreakdown),
      recommendationsJson: JSON.stringify(recommendations),
      evaluationSummary,
      aiGenerated,
    },
  });

  // Update StudentSkill records per assessed skill / domain
  const skillStats = new Map<string, { skillId: string; domainId: string; correct: number; total: number }>();
  for (const aq of mcqItems) {
    if (!aq.question.skillId) continue;
    const key = aq.question.skillId;
    const ans = aq.answers[0];
    const isCorrect =
      ans?.selectedOptionIndex !== null &&
      ans?.selectedOptionIndex !== undefined &&
      ans.selectedOptionIndex === aq.question.correctOptionIndex;
    if (!skillStats.has(key)) {
      skillStats.set(key, {
        skillId: aq.question.skillId,
        domainId: aq.question.domainId,
        correct: 0,
        total: 0,
      });
    }
    const entry = skillStats.get(key)!;
    entry.total++;
    if (isCorrect) entry.correct++;
  }

  for (const stat of skillStats.values()) {
    const newScore = clampScore((stat.correct / stat.total) * 100);
    const existing = await prisma.studentSkill.findUnique({
      where: { userId_skillId: { userId, skillId: stat.skillId } },
    });

    if (existing) {
      const blended = clampScore(existing.score * 0.4 + newScore * 0.6);
      const best = Math.max(existing.bestScore, newScore);
      await prisma.studentSkill.update({
        where: { id: existing.id },
        data: {
          score: blended,
          bestScore: best,
          category: classifySkill(blended),
          attemptsCount: existing.attemptsCount + 1,
          codingVerified: existing.codingVerified || codingVerified,
          lastAssessedAt: now,
        },
      });
    } else {
      await prisma.studentSkill.create({
        data: {
          userId,
          skillId: stat.skillId,
          domainId: stat.domainId,
          score: newScore,
          bestScore: newScore,
          category: classifySkill(newScore),
          attemptsCount: 1,
          codingVerified,
          lastAssessedAt: now,
        },
      });
    }
  }

  // Also ensure every assessed domain has a primary domain-level skill synced if needed
  for (const bd of domainBreakdown) {
    const domainSkills = await prisma.skill.findMany({ where: { domainId: bd.domainId }, take: 1 });
    if (domainSkills[0] && !skillStats.has(domainSkills[0].id)) {
      const existing = await prisma.studentSkill.findUnique({
        where: { userId_skillId: { userId, skillId: domainSkills[0].id } },
      });
      if (existing) {
        const blended = clampScore(existing.score * 0.4 + bd.overallScore * 0.6);
        await prisma.studentSkill.update({
          where: { id: existing.id },
          data: {
            score: blended,
            bestScore: Math.max(existing.bestScore, bd.overallScore),
            category: classifySkill(blended),
            attemptsCount: existing.attemptsCount + 1,
            codingVerified: existing.codingVerified || bd.codingScore !== null,
            lastAssessedAt: now,
          },
        });
      } else {
        await prisma.studentSkill.create({
          data: {
            userId,
            skillId: domainSkills[0].id,
            domainId: bd.domainId,
            score: bd.overallScore,
            bestScore: bd.overallScore,
            category: classifySkill(bd.overallScore),
            attemptsCount: 1,
            codingVerified: bd.codingScore !== null,
            lastAssessedAt: now,
          },
        });
      }
    }
  }

  return result;
}
