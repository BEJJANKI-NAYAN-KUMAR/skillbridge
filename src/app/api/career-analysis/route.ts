import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { generateGeminiJson, isGeminiConfigured } from "@/lib/gemini";
import { clampScore, safeJsonParse } from "@/lib/utils";

const analyzeSchema = z.object({
  jobRole: z.string().trim().min(2, "Enter a desired job role").max(120),
  jobDescription: z.string().trim().min(20, "Paste a job description (at least 20 characters)").max(12000),
});

interface ExtractedReq {
  name: string;
  category: "technical" | "language" | "framework" | "tool" | "database" | "soft_skill" | "experience";
  importance: "REQUIRED" | "PREFERRED";
}

const KEYWORD_CATALOG: Array<{
  pattern: RegExp;
  name: string;
  category: ExtractedReq["category"];
  domainHints: string[];
}> = [
  { pattern: /\bpython\b/i, name: "Python", category: "language", domainHints: ["programming", "data-science", "machine-learning"] },
  { pattern: /\bjava\b(?!script)/i, name: "Java", category: "language", domainHints: ["programming"] },
  { pattern: /\bc\+\+\b|\bcpp\b/i, name: "C++", category: "language", domainHints: ["programming"] },
  { pattern: /\bc language\b|\bansi c\b|\bc programming\b|\bc\/c\+\+/i, name: "C", category: "language", domainHints: ["programming"] },
  { pattern: /\bjavascript\b|\bjs\b/i, name: "JavaScript", category: "language", domainHints: ["web-development"] },
  { pattern: /\btypescript\b|\bts\b/i, name: "TypeScript", category: "language", domainHints: ["web-development"] },
  { pattern: /\breact(\.js)?\b/i, name: "React", category: "framework", domainHints: ["web-development"] },
  { pattern: /\bnext(\.js)?\b/i, name: "Next.js", category: "framework", domainHints: ["web-development"] },
  { pattern: /\bnode(\.js)?\b/i, name: "Node.js", category: "framework", domainHints: ["web-development"] },
  { pattern: /\bhtml\b|\bcss\b|\btailwind\b/i, name: "HTML & CSS", category: "technical", domainHints: ["web-development"] },
  { pattern: /\brest(ful)?\b|\bapi(s)?\b|\bgraphql\b/i, name: "REST APIs & HTTP", category: "technical", domainHints: ["web-development", "computer-networks"] },
  { pattern: /\bsql\b|\bpostgres(ql)?\b|\bmysql\b|\bsqlite\b|\bdbms\b|\bdatabase\b|\bprisma\b/i, name: "DBMS & SQL", category: "database", domainHints: ["dbms-sql"] },
  { pattern: /\bredis\b|\bmongodb\b|\bnosql\b/i, name: "NoSQL & Caching", category: "database", domainHints: ["dbms-sql", "cloud-computing"] },
  { pattern: /\bdata structures\b|\balgorithms\b|\bdsa\b|\bproblem solving\b/i, name: "Data Structures & Algorithms", category: "technical", domainHints: ["dsa"] },
  { pattern: /\bmachine learning\b|\bscikit\b|\bxgboost\b|\bregression\b/i, name: "Machine Learning", category: "technical", domainHints: ["machine-learning"] },
  { pattern: /\bdeep learning\b|\bpytorch\b|\btensorflow\b|\bneural\b/i, name: "Neural Networks", category: "technical", domainHints: ["machine-learning", "artificial-intelligence"] },
  { pattern: /\bllm\b|\bgemini\b|\bopenai\b|\brag\b|\bnlp\b|\bartificial intelligence\b|\bai\b/i, name: "AI & LLM Systems", category: "technical", domainHints: ["artificial-intelligence"] },
  { pattern: /\bdata science\b|\bpandas\b|\bnumpy\b|\bstatistics\b|\ba\/b test\b/i, name: "Data Science & Statistics", category: "technical", domainHints: ["data-science"] },
  { pattern: /\bdocker\b|\bkubernetes\b|\bk8s\b|\bcontainer/i, name: "Docker & Kubernetes", category: "tool", domainHints: ["cloud-computing"] },
  { pattern: /\baws\b|\bgcp\b|\bazure\b|\bcloud\b|\bvercel\b|\bserverless\b/i, name: "Cloud Computing", category: "technical", domainHints: ["cloud-computing"] },
  { pattern: /\bci\/cd\b|\bgithub actions\b|\bjenkins\b|\bgit\b/i, name: "CI/CD & Git", category: "tool", domainHints: ["cloud-computing"] },
  { pattern: /\bsecurity\b|\bcybersecurity\b|\bowasp\b|\boauth\b|\bjwt\b|\bencryption\b/i, name: "Cybersecurity & Auth", category: "technical", domainHints: ["cybersecurity"] },
  { pattern: /\boperating system|\blinux\b|\bthread|\bconcurren/i, name: "Operating Systems & Linux", category: "technical", domainHints: ["operating-systems"] },
  { pattern: /\bnetwork|\btcp\b|\bhttp\b|\bdns\b|\btls\b/i, name: "Computer Networks", category: "technical", domainHints: ["computer-networks"] },
  { pattern: /\bcommunication\b|\bcollaborat|\bteamwork\b|\bmentoring\b/i, name: "Communication & Teamwork", category: "soft_skill", domainHints: [] },
  { pattern: /\b\d+\+?\s*years?\b|\bexperience\b|\bproduction\b/i, name: "Production Experience", category: "experience", domainHints: [] },
];

function extractDeterministically(jobDescription: string): ExtractedReq[] {
  const results: ExtractedReq[] = [];
  const lower = jobDescription.toLowerCase();
  for (const item of KEYWORD_CATALOG) {
    if (item.pattern.test(jobDescription)) {
      const idx = lower.search(item.pattern);
      const context = lower.slice(Math.max(0, idx - 60), Math.min(lower.length, idx + 80));
      const preferred = /nice to have|preferred|bonus|plus|optional/.test(context);
      results.push({
        name: item.name,
        category: item.category,
        importance: preferred ? "PREFERRED" : "REQUIRED",
      });
    }
  }
  if (results.length === 0) {
    results.push(
      { name: "Programming Fundamentals", category: "language", importance: "REQUIRED" },
      { name: "Data Structures & Algorithms", category: "technical", importance: "REQUIRED" },
      { name: "DBMS & SQL", category: "database", importance: "REQUIRED" },
      { name: "REST APIs & HTTP", category: "technical", importance: "PREFERRED" }
    );
  }
  return results;
}

function matchStudentEvidence(
  req: ExtractedReq,
  studentSkills: Array<{
    score: number;
    category: string;
    skill: { name: string; subtopic: string };
    domain: { slug: string; name: string };
  }>
): { status: "HAVE" | "IMPROVE" | "MISSING"; studentScore: number | null; evidenceNote: string } {
  const q = req.name.toLowerCase();
  // Soft skills & experience cannot be verified from MCQ/coding assessments
  if (req.category === "soft_skill" || req.category === "experience") {
    return {
      status: "MISSING",
      studentScore: null,
      evidenceNote: "Cannot be verified from technical assessments — demonstrate via projects/interviews.",
    };
  }

  const catalogMatch = KEYWORD_CATALOG.find((c) => c.name.toLowerCase() === q);
  const directMatches = studentSkills.filter((ss) => {
    const sn = ss.skill.name.toLowerCase();
    const dn = ss.domain.name.toLowerCase();
    const ds = ss.domain.slug.toLowerCase();
    return (
      sn.includes(q) ||
      q.includes(sn) ||
      dn.includes(q) ||
      q.includes(dn) ||
      (catalogMatch?.domainHints.includes(ds) ?? false)
    );
  });

  // Never treat unassessed skills as mastered!
  if (directMatches.length === 0) {
    return {
      status: "MISSING",
      studentScore: null,
      evidenceNote: "No assessment evidence found yet. Take a matching SkillBridge assessment.",
    };
  }

  const avg = clampScore(
    directMatches.reduce((sum, m) => sum + m.score, 0) / directMatches.length
  );
  const sampleDomain = directMatches[0].domain.name;

  if (avg >= 70) {
    return {
      status: "HAVE",
      studentScore: avg,
      evidenceNote: `Supported by ${sampleDomain} assessment score of ${avg}% (${directMatches[0].category}).`,
    };
  }
  if (avg >= 40) {
    return {
      status: "IMPROVE",
      studentScore: avg,
      evidenceNote: `Partial mastery from ${sampleDomain} (${avg}%). Target 70%+ to meet job bar.`,
    };
  }
  return {
    status: "MISSING",
    studentScore: avg,
    evidenceNote: `Current ${sampleDomain} score (${avg}%) is foundational — needs structured study.`,
  };
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const analyses = await prisma.careerAnalysis.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { requirements: true },
  });

  return NextResponse.json({
    geminiConfigured: isGeminiConfigured(),
    analyses: analyses.map((a) => ({
      id: a.id,
      jobRole: a.jobRole,
      jobDescription: a.jobDescription,
      readinessScore: a.readinessScore,
      skillMatchScore: a.skillMatchScore,
      skillsHave: safeJsonParse<string[]>(a.skillsHaveJson, []),
      skillsImprove: safeJsonParse<string[]>(a.skillsImproveJson, []),
      missingSkills: safeJsonParse<string[]>(a.missingSkillsJson, []),
      summary: a.summary,
      recommendations: safeJsonParse<string[]>(a.recommendationsJson, []),
      aiGenerated: a.aiGenerated,
      createdAt: a.createdAt,
      requirements: a.requirements,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = analyzeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { jobRole, jobDescription } = parsed.data;
    const studentSkills = await prisma.studentSkill.findMany({
      where: { userId: user.id },
      include: { skill: true, domain: true },
    });

    let extracted: ExtractedReq[] = [];
    let aiGenerated = false;
    let aiSummary: string | null = null;

    if (isGeminiConfigured()) {
      const prompt = `Analyze this job posting and extract technical skills, languages, frameworks, tools, databases, soft skills, and experience requirements.
Return strict JSON matching:
{
  "summary": "2-sentence overview of the role requirements",
  "requirements": [
    { "name": "Skill Name", "category": "technical|language|framework|tool|database|soft_skill|experience", "importance": "REQUIRED|PREFERRED" }
  ]
}
Keep 6-14 high-signal unique items.
Role: ${jobRole}
Description: ${jobDescription.slice(0, 6000)}`;

      const aiRes = await generateGeminiJson<{ summary?: string; requirements?: ExtractedReq[] }>(
        prompt,
        "You extract structured skill requirements from job descriptions. Do not fabricate student scores."
      );
      if (aiRes.ok && Array.isArray(aiRes.data.requirements) && aiRes.data.requirements.length > 0) {
        extracted = aiRes.data.requirements.slice(0, 16).map((r) => ({
          name: String(r.name).slice(0, 80),
          category: (["technical", "language", "framework", "tool", "database", "soft_skill", "experience"].includes(
            r.category
          )
            ? r.category
            : "technical") as ExtractedReq["category"],
          importance: r.importance === "PREFERRED" ? "PREFERRED" : "REQUIRED",
        }));
        aiSummary = aiRes.data.summary ?? null;
        aiGenerated = true;
      }
    }

    if (extracted.length === 0) {
      extracted = extractDeterministically(jobDescription);
    }

    // Match every extracted requirement strictly against REAL student assessment records
    const evaluated = extracted.map((r) => ({
      ...r,
      ...matchStudentEvidence(r, studentSkills),
    }));

    const skillsHave = evaluated.filter((e) => e.status === "HAVE").map((e) => e.name);
    const skillsImprove = evaluated.filter((e) => e.status === "IMPROVE").map((e) => e.name);
    const missingSkills = evaluated.filter((e) => e.status === "MISSING").map((e) => e.name);

    // Weighted career readiness (REQUIRED=2x, PREFERRED=1x)
    let weightSum = 0;
    let earnedWeight = 0;
    let matchedCount = 0;

    for (const e of evaluated) {
      const w = e.importance === "REQUIRED" ? 2 : 1;
      weightSum += w;
      if (e.status === "HAVE") {
        earnedWeight += w * ((e.studentScore ?? 80) / 100);
        matchedCount++;
      } else if (e.status === "IMPROVE") {
        earnedWeight += w * ((e.studentScore ?? 50) / 100) * 0.85;
        matchedCount += 0.5;
      }
    }

    const readinessScore = weightSum > 0 ? clampScore((earnedWeight / weightSum) * 100) : 0;
    const skillMatchScore =
      evaluated.length > 0 ? clampScore((matchedCount / evaluated.length) * 100) : 0;

    const recommendations: string[] = [];
    if (missingSkills.length > 0) {
      recommendations.push(
        `Highest priority: assess and build evidence for missing skills — ${missingSkills.slice(0, 4).join(", ")}.`
      );
    }
    if (skillsImprove.length > 0) {
      recommendations.push(
        `Bridge partial gaps to 70%+ proficiency in: ${skillsImprove.slice(0, 4).join(", ")}.`
      );
    }
    if (skillsHave.length > 0) {
      recommendations.push(
        `Leverage your verified strengths (${skillsHave.slice(0, 3).join(", ")}) in portfolio projects tailored to ${jobRole}.`
      );
    }
    recommendations.push(
      "Unassessed skills are strictly treated as missing until backed by SkillBridge assessment records."
    );

    const summary =
      aiSummary ||
      `Matched ${evaluated.length} requirements for ${jobRole} using deterministic keyword extraction (Gemini API key not configured). You have verified evidence for ${skillsHave.length} skill(s), partial mastery in ${skillsImprove.length}, and ${missingSkills.length} missing or unassessed skill(s).`;

    const saved = await prisma.careerAnalysis.create({
      data: {
        userId: user.id,
        jobRole,
        jobDescription,
        readinessScore,
        skillMatchScore,
        skillsHaveJson: JSON.stringify(skillsHave),
        skillsImproveJson: JSON.stringify(skillsImprove),
        missingSkillsJson: JSON.stringify(missingSkills),
        summary,
        recommendationsJson: JSON.stringify(recommendations),
        aiGenerated,
        requirements: {
          create: evaluated.map((e) => ({
            name: e.name,
            category: e.category,
            importance: e.importance,
            status: e.status,
            studentScore: e.studentScore,
            evidenceNote: e.evidenceNote,
          })),
        },
      },
      include: { requirements: true },
    });

    return NextResponse.json({
      analysis: {
        ...saved,
        skillsHave,
        skillsImprove,
        missingSkills,
        recommendations,
      },
    }, { status: 201 });
  } catch (err) {
    console.error("Career analysis error:", err);
    return NextResponse.json({ error: "Failed to analyze job description" }, { status: 500 });
  }
}
