import { NextResponse } from "next/server";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth";
import { getStudentContext } from "@/lib/analytics";
import { isGeminiConfigured } from "@/lib/gemini";
import { isJudge0Configured } from "@/lib/judge0";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return unauthorizedResponse();

  const snapshot = await getStudentContext(user.id);
  return NextResponse.json({
    snapshot,
    integrations: {
      geminiConfigured: isGeminiConfigured(),
      judge0Configured: isJudge0Configured(),
    },
  });
}
