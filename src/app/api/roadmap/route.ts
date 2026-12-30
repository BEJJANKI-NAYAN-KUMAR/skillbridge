import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { getStudentContext } from "@/lib/analytics";
import { generateGeminiJson, isGeminiConfigured } from "@/lib/gemini";
import { safeJsonParse } from "@/lib/utils";
import { addDays, addMinutes, setHours, setMinutes, setSeconds } from "date-fns";

interface GeneratedTask {
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  topic: string;
  subtopic: string;
  description: string;
  taskType: "STUDY" | "PRACTICE" | "CODING" | "PROJECT" | "REVISION";
  estimatedMinutes: number;
  resources: string[];
  weekNumber: number;
  dayNumber: number;
}

function buildDeterministicRoadmap(
  targetRole: string,
  weakAreas: string[],
  missingSkills: string[],
  selectedDomains: string[]
): { title: string; summary: string; tasks: GeneratedTask[] } {
  const priorityTopics = [
    ...missingSkills.slice(0, 3),
    ...weakAreas.map((w) => w.split(" (")[0]).slice(0, 3),
    ...selectedDomains.map((d) => d.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())).slice(0, 2),
  ].filter(Boolean);

  const uniqueTopics = Array.from(new Set(priorityTopics));
  const t1 = uniqueTopics[0] || "Programming Fundamentals";
  const t2 = uniqueTopics[1] || "Data Structures & Algorithms";
  const t3 = uniqueTopics[2] || "DBMS & SQL";
  const t4 = uniqueTopics[3] || "Web Development";

  const tasks: GeneratedTask[] = [
    {
      phaseNumber: 1,
      phaseTitle: "Core Foundations & Weak-Area Repair",
      title: `Review core fundamentals of ${t1}`,
      topic: t1,
      subtopic: "Core Concepts",
      description: `Revisit definitions, mental models, and common pitfalls in ${t1}. Summarize key concepts into concise revision notes.`,
      taskType: "STUDY",
      estimatedMinutes: 60,
      resources: ["Official Documentation", "Interactive Concept Notes", "SkillBridge Weak-Topic Summary"],
      weekNumber: 1,
      dayNumber: 1,
    },
    {
      phaseNumber: 1,
      phaseTitle: "Core Foundations & Weak-Area Repair",
      title: `Solve 3 guided coding drills in ${t1}`,
      topic: t1,
      subtopic: "Hands-On Practice",
      description: `Implement foundational exercises focusing on input validation and edge cases in ${t1}.`,
      taskType: "CODING",
      estimatedMinutes: 75,
      resources: ["SkillBridge Question Bank", "Monaco Coding Practice"],
      weekNumber: 1,
      dayNumber: 2,
    },
    {
      phaseNumber: 1,
      phaseTitle: "Core Foundations & Weak-Area Repair",
      title: `Diagnostic concept revision for ${t2}`,
      topic: t2,
      subtopic: "Pattern Recognition",
      description: `Target weak subtopics in ${t2} with worked examples and trace complex steps manually.`,
      taskType: "REVISION",
      estimatedMinutes: 60,
      resources: ["Visual Walkthroughs", "Flashcard Review"],
      weekNumber: 1,
      dayNumber: 3,
    },
    {
      phaseNumber: 2,
      phaseTitle: "Applied Problem Solving & Practice",
      title: `Deep-dive practice on ${t2}`,
      topic: t2,
      subtopic: "Intermediate Problems",
      description: `Complete intermediate-level problems in ${t2} and analyze time/space tradeoffs.`,
      taskType: "PRACTICE",
      estimatedMinutes: 90,
      resources: ["Curated Problem Sheet", "Complexity Cheat Sheet"],
      weekNumber: 1,
      dayNumber: 5,
    },
    {
      phaseNumber: 2,
      phaseTitle: "Applied Problem Solving & Practice",
      title: `Master core patterns of ${t3}`,
      topic: t3,
      subtopic: "Architecture & Querying",
      description: `Study practical real-world workflows, schema/system design, and optimization techniques in ${t3}.`,
      taskType: "STUDY",
      estimatedMinutes: 75,
      resources: ["Reference Guide", "Hands-On Sandbox"],
      weekNumber: 2,
      dayNumber: 8,
    },
    {
      phaseNumber: 2,
      phaseTitle: "Applied Problem Solving & Practice",
      title: `Timed coding challenge: ${t3}`,
      topic: t3,
      subtopic: "Timed Execution",
      description: `Simulate interview pressure by solving two medium tasks related to ${t3} in under 60 minutes.`,
      taskType: "CODING",
      estimatedMinutes: 60,
      resources: ["Timed Coding Session"],
      weekNumber: 2,
      dayNumber: 10,
    },
    {
      phaseNumber: 3,
      phaseTitle: "Portfolio Mini-Project & Readiness Check",
      title: `Design mini-project architecture for ${targetRole}`,
      topic: t4,
      subtopic: "System Design",
      description: `Outline API endpoints, data models, auth flow, and test criteria combining ${t1} and ${t3}.`,
      taskType: "PROJECT",
      estimatedMinutes: 90,
      resources: ["Architecture Template", "Project Checklist"],
      weekNumber: 3,
      dayNumber: 15,
    },
    {
      phaseNumber: 3,
      phaseTitle: "Portfolio Mini-Project & Readiness Check",
      title: `Build & test ${targetRole} capstone feature`,
      topic: t4,
      subtopic: "Implementation",
      description: `Ship a clean working vertical slice demonstrating verified competence across your target job requirements.`,
      taskType: "PROJECT",
      estimatedMinutes: 120,
      resources: ["GitHub Starter Repo", "README & Testing Guide"],
      weekNumber: 3,
      dayNumber: 17,
    },
    {
      phaseNumber: 3,
      phaseTitle: "Portfolio Mini-Project & Readiness Check",
      title: `Retake SkillBridge assessment & compare delta`,
      topic: t1,
      subtopic: "Verification",
      description: `Take a fresh 10-MCQ + 2-Coding SkillBridge assessment to measure real improvement and update your skill profile.`,
      taskType: "REVISION",
      estimatedMinutes: 45,
      resources: ["SkillBridge Assessment Engine"],
      weekNumber: 3,
      dayNumber: 19,
    },
  ];

  return {
    title: `${targetRole} Personalised Learning Roadmap`,
    summary: `Generated deterministically from your real SkillBridge assessment records and career gaps (Gemini API key not configured). Focuses first on ${t1}, ${t2}, and ${t3}.`,
    tasks,
  };
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const roadmaps = await prisma.learningRoadmap.findMany({
    where: { userId: user.id },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: {
      tasks: { orderBy: { orderIndex: "asc" } },
    },
  });

  const active = roadmaps.find((r) => r.status === "ACTIVE") ?? null;
  const archived = roadmaps.filter((r) => r.status === "ARCHIVED");

  return NextResponse.json({
    geminiConfigured: isGeminiConfigured(),
    activeRoadmap: active
      ? {
          ...active,
          tasks: active.tasks.map((t) => ({
            ...t,
            resources: safeJsonParse<string[]>(t.resourcesJson, []),
          })),
        }
      : null,
    archivedCount: archived.length,
  });
}

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json().catch(() => ({}));
    const snapshot = await getStudentContext(user.id);
    const targetRole =
      typeof body.targetRole === "string" && body.targetRole.trim().length > 1
        ? body.targetRole.trim().slice(0, 120)
        : snapshot.targetRole;

    let plan: { title: string; summary: string; tasks: GeneratedTask[] } | null = null;
    let aiGenerated = false;

    if (isGeminiConfigured()) {
      const prompt = `Create a structured 3-phase, 9-task personalised learning roadmap grounded ONLY in this student's real data.
Target Role: ${targetRole}
Weak Areas: ${snapshot.weakAreas.join("; ") || "None assessed yet"}
Strong Areas: ${snapshot.strongAreas.join("; ") || "None assessed yet"}
Missing Career Skills: ${snapshot.latestCareerAnalysis?.missingSkills.join("; ") || "No career analysis yet"}
Selected Domains: ${snapshot.selectedDomains.join(", ")}

Return strict JSON:
{
  "title": "...",
  "summary": "2 concise sentences",
  "tasks": [
    {
      "phaseNumber": 1,
      "phaseTitle": "...",
      "title": "...",
      "topic": "...",
      "subtopic": "...",
      "description": "...",
      "taskType": "STUDY|PRACTICE|CODING|PROJECT|REVISION",
      "estimatedMinutes": 60,
      "resources": ["Resource 1", "Resource 2"],
      "weekNumber": 1,
      "dayNumber": 1
    }
  ]
}`;
      const aiRes = await generateGeminiJson<{
        title?: string;
        summary?: string;
        tasks?: GeneratedTask[];
      }>(prompt, "You are an expert technical curriculum designer. Stay strictly factual.");

      if (aiRes.ok && Array.isArray(aiRes.data.tasks) && aiRes.data.tasks.length >= 4) {
        plan = {
          title: aiRes.data.title || `${targetRole} Personalised Roadmap`,
          summary: aiRes.data.summary || `AI-personalised plan targeting ${targetRole}.`,
          tasks: aiRes.data.tasks.slice(0, 12).map((t, i) => ({
            phaseNumber: Number(t.phaseNumber) || Math.floor(i / 3) + 1,
            phaseTitle: String(t.phaseTitle || `Phase ${Math.floor(i / 3) + 1}`),
            title: String(t.title || `Study Task ${i + 1}`),
            topic: String(t.topic || targetRole),
            subtopic: String(t.subtopic || "Core Practice"),
            description: String(t.description || ""),
            taskType: (["STUDY", "PRACTICE", "CODING", "PROJECT", "REVISION"].includes(t.taskType)
              ? t.taskType
              : "STUDY") as GeneratedTask["taskType"],
            estimatedMinutes: Math.max(15, Math.min(240, Number(t.estimatedMinutes) || 60)),
            resources: Array.isArray(t.resources) ? t.resources.map(String).slice(0, 4) : [],
            weekNumber: Math.max(1, Math.min(8, Number(t.weekNumber) || Math.floor(i / 3) + 1)),
            dayNumber: Math.max(1, Math.min(56, Number(t.dayNumber) || i * 2 + 1)),
          })),
        };
        aiGenerated = true;
      }
    }

    if (!plan) {
      plan = buildDeterministicRoadmap(
        targetRole,
        snapshot.weakAreas,
        snapshot.latestCareerAnalysis?.missingSkills ?? [],
        snapshot.selectedDomains
      );
    }

    // Archive existing active roadmaps (preserve history)
    await prisma.learningRoadmap.updateMany({
      where: { userId: user.id, status: "ACTIVE" },
      data: { status: "ARCHIVED" },
    });

    const totalEstimatedHours =
      Math.round((plan.tasks.reduce((sum, t) => sum + t.estimatedMinutes, 0) / 60) * 10) / 10;

    const roadmap = await prisma.learningRoadmap.create({
      data: {
        userId: user.id,
        title: plan.title,
        targetRole,
        summary: plan.summary,
        totalEstimatedHours,
        status: "ACTIVE",
        aiGenerated,
      },
    });

    // Create tasks and auto-schedule them across upcoming dates into CalendarEvent!
    const baseDate = setSeconds(setMinutes(setHours(new Date(), 18), 0), 0);
    const createdTasks = [];

    for (let i = 0; i < plan.tasks.length; i++) {
      const t = plan.tasks[i];
      const scheduled = addDays(baseDate, Math.max(0, t.dayNumber - 1));
      const due = addMinutes(scheduled, t.estimatedMinutes);

      const task = await prisma.roadmapTask.create({
        data: {
          roadmapId: roadmap.id,
          userId: user.id,
          phaseNumber: t.phaseNumber,
          phaseTitle: t.phaseTitle,
          title: t.title,
          topic: t.topic,
          subtopic: t.subtopic,
          description: t.description,
          taskType: t.taskType,
          estimatedMinutes: t.estimatedMinutes,
          resourcesJson: JSON.stringify(t.resources),
          weekNumber: t.weekNumber,
          dayNumber: t.dayNumber,
          scheduledDate: scheduled,
          dueDate: due,
          orderIndex: i,
        },
      });

      await prisma.calendarEvent.create({
        data: {
          userId: user.id,
          roadmapTaskId: task.id,
          title: task.title,
          description: task.description,
          eventType: task.taskType,
          startAt: scheduled,
          endAt: due,
          estimatedMinutes: task.estimatedMinutes,
          status: "PENDING",
          domainName: task.topic,
        },
      });

      createdTasks.push({ ...task, resources: t.resources });
    }

    return NextResponse.json(
      { roadmap: { ...roadmap, tasks: createdTasks } },
      { status: 201 }
    );
  } catch (err) {
    console.error("Roadmap generation error:", err);
    return NextResponse.json({ error: "Failed to generate roadmap" }, { status: 500 });
  }
}
