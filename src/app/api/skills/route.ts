import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const [domains, studentSkills] = await Promise.all([
    prisma.domain.findMany({
      orderBy: { name: "asc" },
      include: { skills: true },
    }),
    prisma.studentSkill.findMany({
      where: { userId: user.id },
      include: { skill: true, domain: true },
      orderBy: { score: "desc" },
    }),
  ]);

  const bySkillId = new Map(studentSkills.map((s) => [s.skillId, s]));

  const domainsPayload = domains.map((d) => {
    const assessed = d.skills
      .map((sk) => {
        const record = bySkillId.get(sk.id);
        return {
          skillId: sk.id,
          name: sk.name,
          subtopic: sk.subtopic,
          assessed: Boolean(record),
          score: record?.score ?? null,
          bestScore: record?.bestScore ?? null,
          category: record?.category ?? "Unassessed",
          attemptsCount: record?.attemptsCount ?? 0,
          codingVerified: record?.codingVerified ?? false,
          lastAssessedAt: record?.lastAssessedAt ?? null,
        };
      });

    const scored = assessed.filter((a) => a.score !== null) as Array<{ score: number }>;
    const avgScore =
      scored.length > 0
        ? Math.round((scored.reduce((sum, x) => sum + x.score, 0) / scored.length) * 10) / 10
        : null;

    return {
      id: d.id,
      slug: d.slug,
      name: d.name,
      category: d.category,
      description: d.description,
      subtopics: safeJsonParse<string[]>(d.subtopicsJson, []),
      averageScore: avgScore,
      assessedCount: scored.length,
      totalSkills: assessed.length,
      skills: assessed,
    };
  });

  return NextResponse.json({ domains: domainsPayload });
}
