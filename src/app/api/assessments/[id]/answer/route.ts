import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";

const answerSchema = z.object({
  assessmentQuestionId: z.string().min(1),
  selectedOptionIndex: z.number().int().min(0).max(3).nullable().optional(),
  isFlagged: z.boolean().optional(),
  currentQuestionIndex: z.number().int().min(0).max(20).optional(),
});

export async function PUT(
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
  const parsed = answerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid answer payload" }, { status: 400 });
  }

  const aq = await prisma.assessmentQuestion.findFirst({
    where: { id: parsed.data.assessmentQuestionId, assessmentId: id },
  });
  if (!aq) return NextResponse.json({ error: "Question not found in assessment" }, { status: 404 });

  const saved = await prisma.assessmentAnswer.upsert({
    where: {
      assessmentId_assessmentQuestionId: {
        assessmentId: id,
        assessmentQuestionId: aq.id,
      },
    },
    create: {
      assessmentId: id,
      assessmentQuestionId: aq.id,
      userId: user.id,
      selectedOptionIndex: parsed.data.selectedOptionIndex ?? null,
      isFlagged: parsed.data.isFlagged ?? false,
    },
    update: {
      ...(parsed.data.selectedOptionIndex !== undefined
        ? { selectedOptionIndex: parsed.data.selectedOptionIndex }
        : {}),
      ...(parsed.data.isFlagged !== undefined ? { isFlagged: parsed.data.isFlagged } : {}),
    },
  });

  if (parsed.data.currentQuestionIndex !== undefined) {
    await prisma.assessment.update({
      where: { id },
      data: { currentQuestionIndex: parsed.data.currentQuestionIndex },
    });
  }

  return NextResponse.json({ answer: saved });
}
