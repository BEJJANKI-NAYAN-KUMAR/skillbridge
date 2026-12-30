import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, setSessionCookie } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";
import { isGeminiConfigured } from "@/lib/gemini";
import { isJudge0Configured } from "@/lib/judge0";

const profilePatchSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  bio: z.string().max(600).optional(),
  targetRole: z.string().trim().min(2).max(120).optional(),
  experienceLevel: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
  education: z.string().max(160).optional(),
  dailyStudyHours: z.number().min(0.5).max(12).optional(),
  selectedDomains: z.array(z.string()).max(11).optional(),
  preferredLanguage: z.enum(["python", "javascript", "java", "cpp", "c"]).optional(),
  notificationsOn: z.boolean().optional(),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
    profile: {
      bio: user.profile?.bio ?? "",
      targetRole: user.profile?.targetRole ?? "Full Stack Developer",
      experienceLevel: user.profile?.experienceLevel ?? "Beginner",
      education: user.profile?.education ?? "",
      dailyStudyHours: user.profile?.dailyStudyHours ?? 2,
      selectedDomains: safeJsonParse<string[]>(user.profile?.selectedDomainsJson, []),
      preferredLanguage: user.profile?.preferredLanguage ?? "python",
      notificationsOn: user.profile?.notificationsOn ?? true,
    },
    integrations: {
      geminiConfigured: isGeminiConfigured(),
      judge0Configured: isJudge0Configured(),
      googleOAuthConfigured: Boolean(
        process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
      ),
    },
  });
}

export async function PATCH(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  try {
    const body = await req.json();
    const parsed = profilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.name) {
      await prisma.user.update({ where: { id: user.id }, data: { name: data.name } });
    }

    const updatedProfile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        bio: data.bio ?? "",
        targetRole: data.targetRole ?? "Full Stack Developer",
        experienceLevel: data.experienceLevel ?? "Beginner",
        education: data.education ?? "",
        dailyStudyHours: data.dailyStudyHours ?? 2,
        selectedDomainsJson: JSON.stringify(data.selectedDomains ?? []),
        preferredLanguage: data.preferredLanguage ?? "python",
        notificationsOn: data.notificationsOn ?? true,
      },
      update: {
        ...(data.bio !== undefined ? { bio: data.bio } : {}),
        ...(data.targetRole !== undefined ? { targetRole: data.targetRole } : {}),
        ...(data.experienceLevel !== undefined ? { experienceLevel: data.experienceLevel } : {}),
        ...(data.education !== undefined ? { education: data.education } : {}),
        ...(data.dailyStudyHours !== undefined ? { dailyStudyHours: data.dailyStudyHours } : {}),
        ...(data.selectedDomains !== undefined
          ? { selectedDomainsJson: JSON.stringify(data.selectedDomains) }
          : {}),
        ...(data.preferredLanguage !== undefined ? { preferredLanguage: data.preferredLanguage } : {}),
        ...(data.notificationsOn !== undefined ? { notificationsOn: data.notificationsOn } : {}),
      },
    });

    const response = NextResponse.json({
      ok: true,
      name: data.name ?? user.name,
      profile: {
        ...updatedProfile,
        selectedDomains: safeJsonParse<string[]>(updatedProfile.selectedDomainsJson, []),
      },
    });

    if (data.name && data.name !== user.name) {
      await setSessionCookie(response, {
        userId: user.id,
        email: user.email,
        name: data.name,
        role: user.role,
      });
    }
    return response;
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
