import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";
import { isJudge0Configured, runWithJudge0, TestCase } from "@/lib/judge0";
import { safeJsonParse } from "@/lib/utils";

const codingSchema = z.object({
  assessmentQuestionId: z.string().min(1),
  language: z.enum(["python", "javascript", "java", "cpp", "c"]),
  sourceCode: z.string().max(60000),
  action: z.enum(["save", "run", "submit"]),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  const assessment = await prisma.assessment.findUnique({ where: { id } });
  if (!assessment) return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  if (assessment.userId !== user.id) return forbiddenResponse();
  if (assessment.status !== "IN_PROGRESS") {
    return NextResponse.json({ error: "Assessment already submitted" }, { status: 409 });
  }

  const body = await req.json();
  const parsed = codingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid code submission payload" }, { status: 400 });
  }

  const aq = await prisma.assessmentQuestion.findFirst({
    where: { id: parsed.data.assessmentQuestionId, assessmentId: id, type: "CODING" },
    include: { question: true },
  });
  if (!aq) return NextResponse.json({ error: "Coding question not found" }, { status: 404 });

  const allTests = safeJsonParse<TestCase[]>(aq.question.testCasesJson, []);

  // Draft save without execution
  if (parsed.data.action === "save") {
    const saved = await prisma.codingSubmission.create({
      data: {
        assessmentId: id,
        assessmentQuestionId: aq.id,
        userId: user.id,
        language: parsed.data.language,
        sourceCode: parsed.data.sourceCode,
        status: "SAVED",
        totalCount: allTests.length,
        executionProvider: "none",
        isFinal: false,
      },
    });
    return NextResponse.json({
      submission: saved,
      judge0Configured: isJudge0Configured(),
      message: "Draft saved.",
    });
  }

  // Run visible test cases only for "run", or all test cases for "submit"
  const targetTests =
    parsed.data.action === "run" ? allTests.filter((t) => !t.isHidden) : allTests;

  const execResult = await runWithJudge0(
    parsed.data.sourceCode,
    parsed.data.language,
    targetTests.length > 0 ? targetTests : allTests
  );

  const submission = await prisma.codingSubmission.create({
    data: {
      assessmentId: id,
      assessmentQuestionId: aq.id,
      userId: user.id,
      language: parsed.data.language,
      sourceCode: parsed.data.sourceCode,
      status: execResult.status,
      passedCount: execResult.passedCount,
      totalCount: execResult.totalCount,
      scorePercent: execResult.scorePercent,
      executionProvider: execResult.provider,
      stdout: execResult.stdout,
      stderr: execResult.stderr,
      compileOutput: execResult.compileOutput,
      testResultsJson: JSON.stringify(execResult.testResults),
      isFinal: parsed.data.action === "submit",
    },
  });

  return NextResponse.json({
    submission: {
      ...submission,
      testResults: execResult.testResults,
    },
    judge0Configured: execResult.available,
    message: execResult.message,
  });
}
