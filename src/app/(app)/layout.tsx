import React from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { isGeminiConfigured } from "@/lib/gemini";
import { isJudge0Configured } from "@/lib/judge0";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell
      user={{ id: user.id, name: user.name, email: user.email, role: user.role }}
      integrations={{
        geminiConfigured: isGeminiConfigured(),
        judge0Configured: isJudge0Configured(),
      }}
    >
      {children}
    </AppShell>
  );
}
