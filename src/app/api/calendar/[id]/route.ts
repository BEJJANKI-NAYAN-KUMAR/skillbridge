import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";
import { addMinutes } from "date-fns";

const patchEventSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().max(1000).optional(),
  startAt: z.string().optional(),
  estimatedMinutes: z.number().int().min(15).max(480).optional(),
  status: z.enum(["PENDING", "COMPLETED", "MISSED"]).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  const existing = await prisma.calendarEvent.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (existing.userId !== user.id) return forbiddenResponse();

  const body = await req.json();
  const parsed = patchEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event update" }, { status: 400 });
  }

  const nextStart = parsed.data.startAt ? new Date(parsed.data.startAt) : existing.startAt;
  const nextMins = parsed.data.estimatedMinutes ?? existing.estimatedMinutes;

  const updated = await prisma.calendarEvent.update({
    where: { id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
      startAt: nextStart,
      endAt: addMinutes(nextStart, nextMins),
      estimatedMinutes: nextMins,
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
    },
  });

  // Sync back to RoadmapTask if linked
  if (updated.roadmapTaskId) {
    await prisma.roadmapTask.update({
      where: { id: updated.roadmapTaskId },
      data: {
        title: updated.title,
        description: updated.description,
        scheduledDate: updated.startAt,
        dueDate: updated.endAt,
        estimatedMinutes: updated.estimatedMinutes,
        completed: updated.status === "COMPLETED",
        completedAt: updated.status === "COMPLETED" ? new Date() : null,
      },
    });
  }

  return NextResponse.json({ event: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { id } = await context.params;
  const existing = await prisma.calendarEvent.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (existing.userId !== user.id) return forbiddenResponse();

  await prisma.calendarEvent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
