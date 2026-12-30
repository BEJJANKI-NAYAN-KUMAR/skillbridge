import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/auth";
import { addMinutes } from "date-fns";

const patchTaskSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().max(1200).optional(),
  topic: z.string().trim().max(100).optional(),
  estimatedMinutes: z.number().int().min(10).max(480).optional(),
  completed: z.boolean().optional(),
  scheduledDate: z.string().nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ taskId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { taskId } = await context.params;
  const task = await prisma.roadmapTask.findUnique({ where: { id: taskId } });
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  if (task.userId !== user.id) return forbiddenResponse();

  const body = await req.json();
  const parsed = patchTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task update" }, { status: 400 });
  }

  const data = parsed.data;
  const nextScheduled =
    data.scheduledDate !== undefined
      ? data.scheduledDate
        ? new Date(data.scheduledDate)
        : null
      : task.scheduledDate;
  const nextDuration = data.estimatedMinutes ?? task.estimatedMinutes;

  const updated = await prisma.roadmapTask.update({
    where: { id: taskId },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.topic !== undefined ? { topic: data.topic } : {}),
      ...(data.estimatedMinutes !== undefined ? { estimatedMinutes: data.estimatedMinutes } : {}),
      ...(data.scheduledDate !== undefined
        ? {
            scheduledDate: nextScheduled,
            dueDate: nextScheduled ? addMinutes(nextScheduled, nextDuration) : null,
          }
        : {}),
      ...(data.completed !== undefined
        ? {
            completed: data.completed,
            completedAt: data.completed ? new Date() : null,
          }
        : {}),
    },
  });

  // Sync changes to linked CalendarEvent
  const linked = await prisma.calendarEvent.findUnique({ where: { roadmapTaskId: taskId } });
  if (linked) {
    await prisma.calendarEvent.update({
      where: { id: linked.id },
      data: {
        title: updated.title,
        description: updated.description,
        estimatedMinutes: updated.estimatedMinutes,
        domainName: updated.topic,
        ...(updated.scheduledDate
          ? {
              startAt: updated.scheduledDate,
              endAt: addMinutes(updated.scheduledDate, updated.estimatedMinutes),
            }
          : {}),
        status: updated.completed ? "COMPLETED" : "PENDING",
      },
    });
  }

  return NextResponse.json({ task: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ taskId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const { taskId } = await context.params;
  const task = await prisma.roadmapTask.findUnique({ where: { id: taskId } });
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  if (task.userId !== user.id) return forbiddenResponse();

  await prisma.calendarEvent.deleteMany({ where: { roadmapTaskId: taskId, userId: user.id } });
  await prisma.roadmapTask.delete({ where: { id: taskId } });

  return NextResponse.json({ ok: true });
}
