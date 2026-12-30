import { PrismaClient } from "@prisma/client";
import { DOMAIN_LIST } from "../src/lib/constants";
import { ALL_MCQS, ALL_CODINGS } from "./question-bank";

const prisma = new PrismaClient();

function slugifySkill(domainSlug: string, subtopic: string): string {
  return `${domainSlug}-${subtopic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

async function main() {
  const force = process.argv.includes("--force");
  const expectedQuestions = ALL_MCQS.length + ALL_CODINGS.length;

  if (!force) {
    const existingCount = await prisma.questionBankItem.count();
    if (existingCount >= expectedQuestions) {
      console.log(
        `SkillBridge database already seeded (${existingCount} questions). Skipping (use --force to re-seed).`
      );
      return;
    }
  }

  console.log("Seeding SkillBridge database...");

  // 1. Seed Domains and Skills
  const domainMap = new Map<string, string>();
  const skillMap = new Map<string, string>();

  for (const d of DOMAIN_LIST) {
    const domain = await prisma.domain.upsert({
      where: { slug: d.slug },
      create: {
        slug: d.slug,
        name: d.name,
        category: d.category,
        description: d.description,
        icon: d.icon,
        subtopicsJson: JSON.stringify(d.subtopics),
      },
      update: {
        name: d.name,
        category: d.category,
        description: d.description,
        icon: d.icon,
        subtopicsJson: JSON.stringify(d.subtopics),
      },
    });
    domainMap.set(d.slug, domain.id);

    for (const sub of d.subtopics) {
      const skillSlug = slugifySkill(d.slug, sub);
      const skill = await prisma.skill.upsert({
        where: { slug: skillSlug },
        create: {
          slug: skillSlug,
          domainId: domain.id,
          name: sub,
          subtopic: sub,
          difficulty: "INTERMEDIATE",
          description: `${sub} within ${d.name}`,
        },
        update: {
          domainId: domain.id,
          name: sub,
          subtopic: sub,
        },
      });
      skillMap.set(`${d.slug}::${sub}`, skill.id);
    }
  }

  console.log(`Seeded ${domainMap.size} domains and ${skillMap.size} skills.`);

  // 2. Seed MCQs
  let mcqCount = 0;
  for (const q of ALL_MCQS) {
    const domainId = domainMap.get(q.domainSlug);
    if (!domainId) throw new Error(`Unknown domain slug: ${q.domainSlug}`);
    const skillId = skillMap.get(`${q.domainSlug}::${q.subtopic}`) ?? null;

    await prisma.questionBankItem.upsert({
      where: { code: q.code },
      create: {
        code: q.code,
        domainId,
        skillId,
        subtopic: q.subtopic,
        type: "MCQ",
        difficulty: q.difficulty,
        title: q.subtopic,
        prompt: q.prompt,
        optionsJson: JSON.stringify(q.options),
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation,
        points: 10,
      },
      update: {
        domainId,
        skillId,
        subtopic: q.subtopic,
        difficulty: q.difficulty,
        prompt: q.prompt,
        optionsJson: JSON.stringify(q.options),
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation,
      },
    });
    mcqCount++;
  }

  // 3. Seed Coding Questions
  let codingCount = 0;
  for (const c of ALL_CODINGS) {
    const domainId = domainMap.get(c.domainSlug);
    if (!domainId) throw new Error(`Unknown domain slug: ${c.domainSlug}`);
    const skillId = skillMap.get(`${c.domainSlug}::${c.subtopic}`) ?? null;

    await prisma.questionBankItem.upsert({
      where: { code: c.code },
      create: {
        code: c.code,
        domainId,
        skillId,
        subtopic: c.subtopic,
        type: "CODING",
        difficulty: c.difficulty,
        title: c.title,
        prompt: c.prompt,
        inputFormat: c.inputFormat,
        outputFormat: c.outputFormat,
        constraints: c.constraints,
        explanation: c.explanation,
        starterCodeJson: JSON.stringify(c.starterCode),
        testCasesJson: JSON.stringify(c.testCases),
        points: 50,
      },
      update: {
        domainId,
        skillId,
        subtopic: c.subtopic,
        difficulty: c.difficulty,
        title: c.title,
        prompt: c.prompt,
        inputFormat: c.inputFormat,
        outputFormat: c.outputFormat,
        constraints: c.constraints,
        explanation: c.explanation,
        starterCodeJson: JSON.stringify(c.starterCode),
        testCasesJson: JSON.stringify(c.testCases),
      },
    });
    codingCount++;
  }

  console.log(`Seeded ${mcqCount} verified MCQs and ${codingCount} verified coding questions!`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
