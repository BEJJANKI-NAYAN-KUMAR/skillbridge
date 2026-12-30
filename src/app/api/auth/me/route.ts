import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { isGeminiConfigured } from "@/lib/gemini";
import { isJudge0Configured } from "@/lib/judge0";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({
    user,
    integrations: {
      geminiConfigured: isGeminiConfigured(),
      judge0Configured: isJudge0Configured(),
      googleOAuthConfigured: Boolean(
        process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
      ),
    },
  });
}
