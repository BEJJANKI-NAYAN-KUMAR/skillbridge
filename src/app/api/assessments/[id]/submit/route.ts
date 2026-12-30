import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";
import { evaluateAssessment } from "@/lib/evaluation";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  const assessment = await prisma.assessment.findUnique({ where: { id } });
  if (!assessment) return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  if (assessment.userId !== user.id) return forbiddenResponse();

  try {
    const expired = new Date() >= new Date(assessment.expiresAt);
    const result = await evaluateAssessment(id, user.id, expired);
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    console.error("Submit assessment error:", err);
    return NextResponse.json({ error: "Failed to evaluate assessment" }, { status: 500 });
  }
}
