import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const domains = await prisma.domain.findMany({
    orderBy: { name: "asc" },
    include: {
      questionBankItems: {
        select: { type: true, difficulty: true },
      },
    },
  });

  const payload = domains.map((d) => {
    const mcqCount = d.questionBankItems.filter((q) => q.type === "MCQ").length;
    const codingCount = d.questionBankItems.filter((q) => q.type === "CODING").length;
    return {
      id: d.id,
      slug: d.slug,
      name: d.name,
      category: d.category,
      description: d.description,
      icon: d.icon,
      subtopics: safeJsonParse<string[]>(d.subtopicsJson, []),
      mcqCount,
      codingCount,
    };
  });

  return NextResponse.json({ domains: payload });
}
