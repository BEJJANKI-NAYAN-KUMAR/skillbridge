import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { addMinutes } from "date-fns";

const createEventSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().max(1000).optional(),
  eventType: z
    .enum(["STUDY", "PRACTICE", "CODING", "PROJECT", "REVISION", "ASSESSMENT", "DEADLINE"])
    .optional(),
  startAt: z.string().min(1),
  estimatedMinutes: z.number().int().min(15).max(480).optional(),
  domainName: z.string().max(100).optional(),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const events = await prisma.calendarEvent.findMany({
    where: { userId: user.id },
    orderBy: { startAt: "asc" },
  });

  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid event" }, { status: 400 });
    }

    const startAt = new Date(parsed.data.startAt);
    const estimatedMinutes = parsed.data.estimatedMinutes ?? 60;
    const endAt = addMinutes(startAt, estimatedMinutes);

    const event = await prisma.calendarEvent.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description ?? "",
        eventType: parsed.data.eventType ?? "STUDY",
        startAt,
        endAt,
        estimatedMinutes,
        domainName: parsed.data.domainName ?? "",
        status: "PENDING",
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("Create calendar event error:", err);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
