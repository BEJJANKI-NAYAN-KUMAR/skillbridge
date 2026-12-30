import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  const convo = await prisma.chatConversation.findUnique({ where: { id } });
  if (!convo) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  if (convo.userId !== user.id) return forbiddenResponse();

  await prisma.chatConversation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
