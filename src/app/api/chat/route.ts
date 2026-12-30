import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { getStudentContext, StudentContextSnapshot } from "@/lib/analytics";
import { generateGeminiText, isGeminiConfigured } from "@/lib/gemini";

const chatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().trim().min(1, "Enter a message").max(2000),
});

function buildDataGroundedFallback(message: string, ctx: StudentContextSnapshot): string {
  const q = message.toLowerCase();
  const header =
    "*(GEMINI_API_KEY is not configured — showing verified facts directly from your SkillBridge database records instead of an AI-generated reply.)*\n\n";

  if (q.includes("progress") || q.includes("how much")) {
    const attempts = ctx.recentResults.length;
    const roadmapLine = ctx.activeRoadmap
      ? `Your active roadmap **${ctx.activeRoadmap.title}** is **${ctx.activeRoadmap.progressPercent}%** complete (${ctx.activeRoadmap.completedTasks}/${ctx.activeRoadmap.totalTasks} tasks).`
      : "You haven't generated a learning roadmap yet.";
    return (
      header +
      `- **Assessments completed:** ${attempts}\n` +
      `- **Overall skill score:** ${attempts > 0 ? `${ctx.overallSkillScore}% (${ctx.overallSkillCategory})` : "Not assessed yet"}\n` +
      `- **Domains assessed:** ${ctx.assessedDomainsCount} of ${ctx.totalDomainsCount}\n` +
      `- ${roadmapLine}`
    );
  }

  if (q.includes("strong") || q.includes("best")) {
    return (
      header +
      (ctx.strongAreas.length > 0
        ? `Your verified strongest areas (60%+) are:\n${ctx.strongAreas.map((a) => `- ${a}`).join("\n")}`
        : "You don't have any domains scored at 60%+ yet. Complete an assessment to build verified evidence.")
    );
  }

  if (q.includes("weak") || q.includes("revise") || q.includes("improve") || q.includes("why")) {
    return (
      header +
      (ctx.weakAreas.length > 0
        ? `Your lowest-scoring domains needing revision (<60%) are:\n${ctx.weakAreas.map((a) => `- ${a}`).join("\n")}`
        : ctx.recentResults.length === 0
          ? "No weak areas recorded yet because no assessments have been completed."
          : "Great news — all of your currently assessed domains are at 60% or above!")
    );
  }

  if (q.includes("today") || q.includes("next") || q.includes("learn") || q.includes("roadmap")) {
    if (ctx.upcomingTasks.length > 0) {
      return (
        header +
        `Here are your next pending roadmap tasks:\n` +
        ctx.upcomingTasks
          .slice(0, 4)
          .map((t) => `- **${t.title}** (${t.topic}, ~${t.estimatedMinutes}m)`)
          .join("\n")
      );
    }
    return (
      header +
      "You have no pending roadmap tasks yet. Head to **Learning Roadmap** to generate a personalised plan from your assessments, or take a **Skill Assessment** first."
    );
  }

  if (q.includes("ready") || q.includes("career") || q.includes("job") || q.includes("full stack")) {
    if (ctx.latestCareerAnalysis) {
      const ca = ctx.latestCareerAnalysis;
      return (
        header +
        `Based on your latest Career Gap Analysis for **${ca.jobRole}**:\n` +
        `- **Career Readiness:** ${ca.readinessScore}%\n` +
        `- **Skill Match:** ${ca.skillMatchScore}%\n` +
        `- **Skills You Have:** ${ca.skillsHave.join(", ") || "None verified yet"}\n` +
        `- **Skills to Improve:** ${ca.skillsImprove.join(", ") || "None"}\n` +
        `- **Missing/Unassessed:** ${ca.missingSkills.join(", ") || "None"}`
      );
    }
    return (
      header +
      `Your target role is **${ctx.targetRole}**, and your current overall assessed score is **${ctx.overallSkillScore}%**. Visit **Career Gap Analysis** to compare your actual skills against a specific job description.`
    );
  }

  return (
    header +
    `Here is your current SkillBridge snapshot for **${ctx.userName}**:\n` +
    `- **Target Role:** ${ctx.targetRole}\n` +
    `- **Assessments Completed:** ${ctx.recentResults.length}\n` +
    `- **Overall Score:** ${ctx.overallSkillScore}% (${ctx.overallSkillCategory})\n` +
    `- **Career Readiness:** ${ctx.careerReadiness}%\n` +
    `- **Strong Areas:** ${ctx.strongAreas.join(", ") || "None yet"}\n` +
    `- **Weak Areas:** ${ctx.weakAreas.join(", ") || "None recorded"}\n\n` +
    `Add \`GEMINI_API_KEY\` to \`.env\` to enable full conversational AI mentoring grounded in these metrics.`
  );
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const conversations = await prisma.chatConversation.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({
    geminiConfigured: isGeminiConfigured(),
    conversations,
  });
}

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid message" }, { status: 400 });
    }

    let conversation = parsed.data.conversationId
      ? await prisma.chatConversation.findFirst({
          where: { id: parsed.data.conversationId, userId: user.id },
        })
      : null;

    if (!conversation) {
      conversation = await prisma.chatConversation.create({
        data: {
          userId: user.id,
          title: parsed.data.message.slice(0, 60),
        },
      });
    }

    const userMessage = await prisma.chatMessage.create({
      data: {
        conversationId: conversation.id,
        userId: user.id,
        role: "user",
        content: parsed.data.message,
        aiGenerated: false,
      },
    });

    const ctx = await getStudentContext(user.id);
    const history = await prisma.chatMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    let replyContent = "";
    let aiGenerated = false;

    if (isGeminiConfigured()) {
      const systemInstruction = `You are SkillBridge AI Assistant, a supportive and strictly factual technical learning mentor.
CRITICAL RULES:
- Use ONLY the authenticated student's verified database snapshot below for any personal scores, skills, progress, or tasks.
- NEVER invent scores, completed tasks, or claim unassessed skills are mastered.
- Keep answers concise, actionable, and cleanly formatted with bullet points when helpful.

VERIFIED STUDENT DATA:
Name: ${ctx.userName}
Target Role: ${ctx.targetRole}
Experience Level: ${ctx.experienceLevel}
Assessments Taken: ${ctx.recentResults.length}
Overall Skill Score: ${ctx.overallSkillScore}% (${ctx.overallSkillCategory})
Career Readiness: ${ctx.careerReadiness}%
Domains Assessed: ${ctx.assessedDomainsCount}/${ctx.totalDomainsCount}
Strong Areas: ${ctx.strongAreas.join("; ") || "None yet"}
Weak Areas: ${ctx.weakAreas.join("; ") || "None recorded"}
Domain Performance: ${ctx.domainPerformance.map((d) => `${d.domainName}: ${d.score}% (${d.category})`).join("; ") || "None"}
Recent Results: ${ctx.recentResults.slice(0, 5).map((r) => `${r.title} -> ${r.overallScore}% (MCQ ${r.mcqScore}%, Coding verified: ${r.codingVerified})`).join("; ") || "None"}
Active Roadmap: ${ctx.activeRoadmap ? `${ctx.activeRoadmap.title} (${ctx.activeRoadmap.progressPercent}% complete, ${ctx.activeRoadmap.completedTasks}/${ctx.activeRoadmap.totalTasks} tasks)` : "None"}
Upcoming Pending Tasks: ${ctx.upcomingTasks.map((t) => `${t.title} [${t.topic}]`).join("; ") || "None"}
Latest Career Analysis: ${ctx.latestCareerAnalysis ? `${ctx.latestCareerAnalysis.jobRole} (Readiness ${ctx.latestCareerAnalysis.readinessScore}%, Missing: ${ctx.latestCareerAnalysis.missingSkills.join(", ")})` : "None"}`;

      const convoText = history
        .reverse()
        .map((m) => `${m.role === "user" ? "Student" : "Assistant"}: ${m.content}`)
        .join("\n");

      const aiRes = await generateGeminiText(convoText, systemInstruction);
      if (aiRes.ok) {
        replyContent = aiRes.text;
        aiGenerated = true;
      }
    }

    if (!replyContent) {
      replyContent = buildDataGroundedFallback(parsed.data.message, ctx);
    }

    const assistantMessage = await prisma.chatMessage.create({
      data: {
        conversationId: conversation.id,
        userId: user.id,
        role: "assistant",
        content: replyContent,
        aiGenerated,
        metadataJson: JSON.stringify({ geminiConfigured: isGeminiConfigured() }),
      },
    });

    await prisma.chatConversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      conversationId: conversation.id,
      userMessage,
      assistantMessage,
      geminiConfigured: isGeminiConfigured(),
    });
  } catch (err) {
    console.error("Chat error:", err);
    return NextResponse.json({ error: "Failed to process chat message" }, { status: 500 });
  }
}
