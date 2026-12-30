import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { ASSESSMENT_CONFIG } from "@/lib/constants";
import { safeJsonParse } from "@/lib/utils";

const createAssessmentSchema = z.object({
  domainSlugs: z.array(z.string().min(1)).min(1, "Select at least one domain").max(11),
  durationMinutes: z
    .number()
    .int()
    .min(ASSESSMENT_CONFIG.MIN_DURATION_MINUTES, "Minimum duration is 30 minutes")
    .max(ASSESSMENT_CONFIG.MAX_DURATION_MINUTES),
  title: z.string().trim().max(120).optional(),
  difficultyPreference: z.enum(["MIXED", "BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
});

function pickUniqueRoundRobin<T extends { id: string; domainId: string }>(
  items: T[],
  domainIds: string[],
  count: number
): T[] {
  const byDomain = new Map<string, T[]>();
  for (const id of domainIds) {
    const pool = items.filter((item) => item.domainId === id);
    // Deterministic-friendly shuffle using Math.random so retakes get varied sets from the verified bank
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    byDomain.set(id, pool);
  }

  const picked: T[] = [];
  const usedIds = new Set<string>();
  let round = 0;

  while (picked.length < count && round < 100) {
    let addedInRound = false;
    for (const dId of domainIds) {
      if (picked.length >= count) break;
      const pool = byDomain.get(dId) ?? [];
      while (pool.length > 0) {
        const next = pool.pop()!;
        if (!usedIds.has(next.id)) {
          usedIds.add(next.id);
          picked.push(next);
          addedInRound = true;
          break;
        }
      }
    }
    if (!addedInRound) break;
    round++;
  }

  // Fallback fill from any remaining pool item if needed
  if (picked.length < count) {
    for (const item of items) {
      if (picked.length >= count) break;
      if (!usedIds.has(item.id)) {
        usedIds.add(item.id);
        picked.push(item);
      }
    }
  }

  return picked;
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const assessments = await prisma.assessment.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      result: true,
      _count: { select: { questions: true, answers: true } },
    },
  });

  return NextResponse.json({
    assessments: assessments.map((a) => ({
      id: a.id,
      title: a.title,
      domains: safeJsonParse<string[]>(a.domainsJson, []),
      durationMinutes: a.durationMinutes,
      status: a.status,
      startedAt: a.startedAt,
      expiresAt: a.expiresAt,
      submittedAt: a.submittedAt,
      questionCount: a._count.questions,
      result: a.result
        ? {
            overallScore: a.result.overallScore,
            mcqScore: a.result.mcqScore,
            codingScore: a.result.codingScore,
            codingVerified: a.result.codingVerified,
            skillCategory: a.result.skillCategory,
            correctMcqCount: a.result.correctMcqCount,
            totalMcqCount: a.result.totalMcqCount,
          }
        : null,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = createAssessmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid assessment configuration" },
        { status: 400 }
      );
    }

    const { domainSlugs, durationMinutes, difficultyPreference } = parsed.data;
    const domains = await prisma.domain.findMany({
      where: { slug: { in: domainSlugs } },
    });

    if (domains.length === 0) {
      return NextResponse.json({ error: "No valid domains selected" }, { status: 400 });
    }

    const domainIds = domains.map((d) => d.id);
    const diffFilter =
      difficultyPreference && difficultyPreference !== "MIXED"
        ? { difficulty: difficultyPreference }
        : {};

    let mcqPool = await prisma.questionBankItem.findMany({
      where: { domainId: { in: domainIds }, type: "MCQ", ...diffFilter },
      select: { id: true, domainId: true },
    });
    if (mcqPool.length < ASSESSMENT_CONFIG.EXACT_MCQ_COUNT) {
      mcqPool = await prisma.questionBankItem.findMany({
        where: { domainId: { in: domainIds }, type: "MCQ" },
        select: { id: true, domainId: true },
      });
    }

    let codingPool = await prisma.questionBankItem.findMany({
      where: { domainId: { in: domainIds }, type: "CODING", ...diffFilter },
      select: { id: true, domainId: true },
    });
    if (codingPool.length < ASSESSMENT_CONFIG.EXACT_CODING_COUNT) {
      codingPool = await prisma.questionBankItem.findMany({
        where: { domainId: { in: domainIds }, type: "CODING" },
        select: { id: true, domainId: true },
      });
    }

    const selectedMcqs = pickUniqueRoundRobin(
      mcqPool,
      domainIds,
      ASSESSMENT_CONFIG.EXACT_MCQ_COUNT
    );
    const selectedCodings = pickUniqueRoundRobin(
      codingPool,
      domainIds,
      ASSESSMENT_CONFIG.EXACT_CODING_COUNT
    );

    if (selectedMcqs.length !== ASSESSMENT_CONFIG.EXACT_MCQ_COUNT) {
      return NextResponse.json(
        { error: "Not enough MCQ questions in the selected domains." },
        { status: 400 }
      );
    }
    if (selectedCodings.length !== ASSESSMENT_CONFIG.EXACT_CODING_COUNT) {
      return NextResponse.json(
        { error: "Not enough coding questions in the selected domains." },
        { status: 400 }
      );
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + durationMinutes * 60 * 1000);
    const defaultTitle =
      domains.length <= 2
        ? `${domains.map((d) => d.name).join(" & ")} Assessment`
        : `${domains[0].name} + ${domains.length - 1} more Assessment`;

    const assessment = await prisma.assessment.create({
      data: {
        userId: user.id,
        title: parsed.data.title || defaultTitle,
        domainsJson: JSON.stringify(domains.map((d) => d.name)),
        durationMinutes,
        status: "IN_PROGRESS",
        startedAt: now,
        expiresAt,
        questions: {
          create: [
            ...selectedMcqs.map((q, idx) => ({
              questionId: q.id,
              orderIndex: idx,
              type: "MCQ",
            })),
            ...selectedCodings.map((q, idx) => ({
              questionId: q.id,
              orderIndex: ASSESSMENT_CONFIG.EXACT_MCQ_COUNT + idx,
              type: "CODING",
            })),
          ],
        },
      },
      select: { id: true, title: true, durationMinutes: true, expiresAt: true },
    });

    // Save selected domains to user profile for convenience
    await prisma.profile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, selectedDomainsJson: JSON.stringify(domainSlugs) },
      update: { selectedDomainsJson: JSON.stringify(domainSlugs) },
    });

    return NextResponse.json({ assessment }, { status: 201 });
  } catch (err) {
    console.error("Create assessment error:", err);
    return NextResponse.json({ error: "Failed to start assessment" }, { status: 500 });
  }
}
