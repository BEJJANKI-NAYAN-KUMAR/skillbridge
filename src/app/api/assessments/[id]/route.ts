import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";
import { evaluateAssessment } from "@/lib/evaluation";
import { isJudge0Configured } from "@/lib/judge0";
import { safeJsonParse } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  let assessment = await prisma.assessment.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { orderIndex: "asc" },
        include: {
          question: { include: { domain: true } },
          answers: { where: { userId: user.id } },
          codingSubmissions: {
            where: { userId: user.id },
            orderBy: { submittedAt: "desc" },
          },
        },
      },
      result: true,
    },
  });

  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }
  if (assessment.userId !== user.id) {
    return forbiddenResponse();
  }

  // Auto-submit on server if timer has expired
  if (assessment.status === "IN_PROGRESS" && new Date() >= new Date(assessment.expiresAt)) {
    await evaluateAssessment(assessment.id, user.id, true);
    assessment = await prisma.assessment.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { orderIndex: "asc" },
          include: {
            question: { include: { domain: true } },
            answers: { where: { userId: user.id } },
            codingSubmissions: {
              where: { userId: user.id },
              orderBy: { submittedAt: "desc" },
            },
          },
        },
        result: true,
      },
    });
    if (!assessment) return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  const isCompleted = assessment.status !== "IN_PROGRESS";

  const questions = assessment.questions.map((aq) => {
    const q = aq.question;
    const ans = aq.answers[0];
    const latestSub = aq.codingSubmissions[0] ?? null;
    const rawTests = safeJsonParse<
      Array<{ input: string; expectedOutput: string; isHidden?: boolean; description?: string }>
    >(q.testCasesJson, []);

    return {
      assessmentQuestionId: aq.id,
      orderIndex: aq.orderIndex,
      type: aq.type,
      domainName: q.domain.name,
      subtopic: q.subtopic,
      difficulty: q.difficulty,
      title: q.title,
      prompt: q.prompt,
      points: q.points,
      options: safeJsonParse<string[]>(q.optionsJson, []),
      // Security: Never reveal answer keys or explanations during an active test!
      ...(isCompleted
        ? {
            correctOptionIndex: q.correctOptionIndex,
            explanation: q.explanation,
          }
        : {}),
      inputFormat: q.inputFormat,
      outputFormat: q.outputFormat,
      constraints: q.constraints,
      starterCode: safeJsonParse<Record<string, string>>(q.starterCodeJson, {}),
      testCases: rawTests.map((tc, i) => ({
        index: i + 1,
        description: tc.description || `Test case ${i + 1}`,
        isHidden: Boolean(tc.isHidden),
        input: tc.isHidden && !isCompleted ? "[Hidden]" : tc.input,
        expectedOutput: tc.isHidden && !isCompleted ? "[Hidden]" : tc.expectedOutput,
      })),
      savedAnswer: ans
        ? {
            selectedOptionIndex: ans.selectedOptionIndex,
            isFlagged: ans.isFlagged,
            isCorrect: isCompleted ? ans.isCorrect : undefined,
          }
        : null,
      latestSubmission: latestSub
        ? {
            id: latestSub.id,
            language: latestSub.language,
            sourceCode: latestSub.sourceCode,
            status: latestSub.status,
            passedCount: latestSub.passedCount,
            totalCount: latestSub.totalCount,
            scorePercent: latestSub.scorePercent,
            executionProvider: latestSub.executionProvider,
            stdout: latestSub.stdout,
            stderr: latestSub.stderr,
            compileOutput: latestSub.compileOutput,
            testResults: safeJsonParse(latestSub.testResultsJson, []),
            isFinal: latestSub.isFinal,
            submittedAt: latestSub.submittedAt,
          }
        : null,
    };
  });

  return NextResponse.json({
    assessment: {
      id: assessment.id,
      title: assessment.title,
      domains: safeJsonParse<string[]>(assessment.domainsJson, []),
      durationMinutes: assessment.durationMinutes,
      status: assessment.status,
      currentQuestionIndex: assessment.currentQuestionIndex,
      startedAt: assessment.startedAt,
      expiresAt: assessment.expiresAt,
      submittedAt: assessment.submittedAt,
    },
    questions,
    judge0Configured: isJudge0Configured(),
    result: assessment.result
      ? {
          overallScore: assessment.result.overallScore,
          mcqScore: assessment.result.mcqScore,
          codingScore: assessment.result.codingScore,
          codingVerified: assessment.result.codingVerified,
          skillCategory: assessment.result.skillCategory,
          correctMcqCount: assessment.result.correctMcqCount,
          totalMcqCount: assessment.result.totalMcqCount,
          codingPassedTests: assessment.result.codingPassedTests,
          codingTotalTests: assessment.result.codingTotalTests,
          strongTopics: safeJsonParse<string[]>(assessment.result.strongTopicsJson, []),
          weakTopics: safeJsonParse<string[]>(assessment.result.weakTopicsJson, []),
          domainBreakdown: safeJsonParse(assessment.result.domainBreakdownJson, []),
          recommendations: safeJsonParse<string[]>(assessment.result.recommendationsJson, []),
          evaluationSummary: assessment.result.evaluationSummary,
          aiGenerated: assessment.result.aiGenerated,
          createdAt: assessment.result.createdAt,
        }
      : null,
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  const assessment = await prisma.assessment.findUnique({ where: { id } });
  if (!assessment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (assessment.userId !== user.id) return forbiddenResponse();

  await prisma.assessment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
