import { prisma } from "./prisma";
import { classifySkill } from "./constants";
import { safeJsonParse, clampScore } from "./utils";
import { startOfWeek, subDays, format } from "date-fns";

export interface StudentContextSnapshot {
  userName: string;
  targetRole: string;
  experienceLevel: string;
  selectedDomains: string[];
  totalDomainsCount: number;
  assessedDomainsCount: number;
  awaitingDomainsCount: number;
  overallSkillScore: number;
  overallSkillCategory: string;
  careerReadiness: number;
  recentResults: Array<{
    id: string;
    assessmentId: string;
    title: string;
    overallScore: number;
    mcqScore: number;
    codingScore: number | null;
    codingVerified: boolean;
    skillCategory: string;
    strongTopics: string[];
    weakTopics: string[];
    createdAt: string;
  }>;
  domainPerformance: Array<{
    domainName: string;
    domainSlug: string;
    score: number;
    category: string;
    attempts: number;
  }>;
  skillPerformance: Array<{
    skillName: string;
    domainName: string;
    subtopic: string;
    score: number;
    bestScore: number;
    category: string;
    attemptsCount: number;
    codingVerified: boolean;
    lastAssessedAt: string | null;
  }>;
  strongAreas: string[];
  weakAreas: string[];
  activeRoadmap: {
    id: string;
    title: string;
    targetRole: string;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    progressPercent: number;
  } | null;
  upcomingTasks: Array<{
    id: string;
    title: string;
    topic: string;
    taskType: string;
    estimatedMinutes: number;
    scheduledDate: string | null;
    completed: boolean;
  }>;
  latestCareerAnalysis: {
    id: string;
    jobRole: string;
    readinessScore: number;
    skillMatchScore: number;
    missingSkills: string[];
    skillsImprove: string[];
    skillsHave: string[];
  } | null;
  weeklyActivity: Array<{
    day: string;
    assessments: number;
    tasksCompleted: number;
    studyMinutes: number;
  }>;
}

export async function getStudentContext(userId: string): Promise<StudentContextSnapshot> {
  const [user, profile, domains, studentSkills, results, roadmaps, careerAnalyses, events] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
      prisma.profile.findUnique({ where: { userId } }),
      prisma.domain.findMany({ orderBy: { name: "asc" } }),
      prisma.studentSkill.findMany({
        where: { userId },
        include: { skill: true, domain: true },
        orderBy: { score: "desc" },
      }),
      prisma.assessmentResult.findMany({
        where: { userId },
        include: { assessment: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.learningRoadmap.findMany({
        where: { userId, status: "ACTIVE" },
        include: { tasks: { orderBy: { orderIndex: "asc" } } },
        orderBy: { updatedAt: "desc" },
        take: 1,
      }),
      prisma.careerAnalysis.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 1,
      }),
      prisma.calendarEvent.findMany({
        where: {
          userId,
          startAt: { gte: subDays(new Date(), 7) },
        },
        orderBy: { startAt: "asc" },
      }),
    ]);

  const selectedDomains = safeJsonParse<string[]>(profile?.selectedDomainsJson, []);

  // Aggregate domain performance from studentSkills
  const domainScores = new Map<string, { name: string; slug: string; scores: number[]; attempts: number }>();
  for (const ss of studentSkills) {
    if (!domainScores.has(ss.domainId)) {
      domainScores.set(ss.domainId, {
        name: ss.domain.name,
        slug: ss.domain.slug,
        scores: [],
        attempts: 0,
      });
    }
    const entry = domainScores.get(ss.domainId)!;
    entry.scores.push(ss.score);
    entry.attempts += ss.attemptsCount;
  }

  const domainPerformance = Array.from(domainScores.values()).map((d) => {
    const avg = d.scores.length > 0 ? clampScore(d.scores.reduce((a, b) => a + b, 0) / d.scores.length) : 0;
    return {
      domainName: d.name,
      domainSlug: d.slug,
      score: avg,
      category: classifySkill(avg),
      attempts: d.attempts,
    };
  });

  const overallSkillScore =
    domainPerformance.length > 0
      ? clampScore(domainPerformance.reduce((sum, d) => sum + d.score, 0) / domainPerformance.length)
      : results.length > 0
        ? clampScore(results[0].overallScore)
        : 0;

  const latestCareer = careerAnalyses[0] ?? null;
  const careerReadiness = latestCareer ? clampScore(latestCareer.readinessScore) : overallSkillScore;

  const assessedDomainsCount = domainPerformance.length;
  const awaitingDomainsCount = Math.max(0, domains.length - assessedDomainsCount);

  const skillPerformance = studentSkills.map((ss) => ({
    skillName: ss.skill.name,
    domainName: ss.domain.name,
    subtopic: ss.skill.subtopic,
    score: clampScore(ss.score),
    bestScore: clampScore(ss.bestScore),
    category: ss.category,
    attemptsCount: ss.attemptsCount,
    codingVerified: ss.codingVerified,
    lastAssessedAt: ss.lastAssessedAt ? ss.lastAssessedAt.toISOString() : null,
  }));

  const strongAreas = domainPerformance
    .filter((d) => d.score >= 60)
    .sort((a, b) => b.score - a.score)
    .map((d) => `${d.domainName} (${d.score}% - ${d.category})`);

  const weakAreas = domainPerformance
    .filter((d) => d.score < 60)
    .sort((a, b) => a.score - b.score)
    .map((d) => `${d.domainName} (${d.score}% - ${d.category})`);

  const roadmap = roadmaps[0] ?? null;
  const totalTasks = roadmap?.tasks.length ?? 0;
  const completedTasks = roadmap?.tasks.filter((t) => t.completed).length ?? 0;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const upcomingTasks = (roadmap?.tasks ?? [])
    .filter((t) => !t.completed)
    .slice(0, 6)
    .map((t) => ({
      id: t.id,
      title: t.title,
      topic: t.topic,
      taskType: t.taskType,
      estimatedMinutes: t.estimatedMinutes,
      scheduledDate: t.scheduledDate ? t.scheduledDate.toISOString() : null,
      completed: t.completed,
    }));

  // Build last 7 days activity strictly from DB records
  const now = new Date();
  const weeklyActivity: StudentContextSnapshot["weeklyActivity"] = [];
  for (let i = 6; i >= 0; i--) {
    const dayDate = subDays(now, i);
    const dayKey = format(dayDate, "yyyy-MM-dd");
    const dayLabel = format(dayDate, "EEE");

    const dayAssessments = results.filter(
      (r) => format(new Date(r.createdAt), "yyyy-MM-dd") === dayKey
    ).length;

    const dayTasks = (roadmap?.tasks ?? []).filter(
      (t) => t.completedAt && format(new Date(t.completedAt), "yyyy-MM-dd") === dayKey
    );

    const dayEvents = events.filter(
      (e) => e.status === "COMPLETED" && format(new Date(e.startAt), "yyyy-MM-dd") === dayKey
    );

    const studyMinutes =
      dayTasks.reduce((sum, t) => sum + t.estimatedMinutes, 0) +
      dayEvents.filter((e) => !e.roadmapTaskId).reduce((sum, e) => sum + e.estimatedMinutes, 0);

    weeklyActivity.push({
      day: dayLabel,
      assessments: dayAssessments,
      tasksCompleted: dayTasks.length,
      studyMinutes,
    });
  }

  void startOfWeek;

  return {
    userName: user?.name ?? "Student",
    targetRole: profile?.targetRole ?? "Full Stack Developer",
    experienceLevel: profile?.experienceLevel ?? "Beginner",
    selectedDomains,
    totalDomainsCount: domains.length,
    assessedDomainsCount,
    awaitingDomainsCount,
    overallSkillScore,
    overallSkillCategory: results.length > 0 ? classifySkill(overallSkillScore) : "Unassessed",
    careerReadiness,
    recentResults: results.map((r) => ({
      id: r.id,
      assessmentId: r.assessmentId,
      title: r.assessment.title,
      overallScore: r.overallScore,
      mcqScore: r.mcqScore,
      codingScore: r.codingScore,
      codingVerified: r.codingVerified,
      skillCategory: r.skillCategory,
      strongTopics: safeJsonParse<string[]>(r.strongTopicsJson, []),
      weakTopics: safeJsonParse<string[]>(r.weakTopicsJson, []),
      createdAt: r.createdAt.toISOString(),
    })),
    domainPerformance,
    skillPerformance,
    strongAreas,
    weakAreas,
    activeRoadmap: roadmap
      ? {
          id: roadmap.id,
          title: roadmap.title,
          targetRole: roadmap.targetRole,
          totalTasks,
          completedTasks,
          pendingTasks,
          progressPercent,
        }
      : null,
    upcomingTasks,
    latestCareerAnalysis: latestCareer
      ? {
          id: latestCareer.id,
          jobRole: latestCareer.jobRole,
          readinessScore: latestCareer.readinessScore,
          skillMatchScore: latestCareer.skillMatchScore,
          missingSkills: safeJsonParse<string[]>(latestCareer.missingSkillsJson, []),
          skillsImprove: safeJsonParse<string[]>(latestCareer.skillsImproveJson, []),
          skillsHave: safeJsonParse<string[]>(latestCareer.skillsHaveJson, []),
        }
      : null,
    weeklyActivity,
  };
}
