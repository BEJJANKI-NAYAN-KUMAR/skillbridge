"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/controls";
import { SUPPORTED_LANGUAGES } from "@/lib/constants";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [education, setEducation] = useState("");
  const [dailyStudyHours, setDailyStudyHours] = useState(2);
  const [preferredLanguage, setPreferredLanguage] = useState("python");
  const [integrations, setIntegrations] = useState({
    geminiConfigured: false,
    judge0Configured: false,
    googleOAuthConfigured: false,
  });

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        setName(d.user?.name || "");
        setEmail(d.user?.email || "");
        setBio(d.profile?.bio || "");
        setTargetRole(d.profile?.targetRole || "Full Stack Developer");
        setExperienceLevel(d.profile?.experienceLevel || "Beginner");
        setEducation(d.profile?.education || "");
        setDailyStudyHours(d.profile?.dailyStudyHours ?? 2);
        setPreferredLanguage(d.profile?.preferredLanguage || "python");
        if (d.integrations) setIntegrations(d.integrations);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio,
          targetRole,
          experienceLevel,
          education,
          dailyStudyHours: Number(dailyStudyHours),
          preferredLanguage,
        }),
      });
      if (res.ok) {
        setSavedMsg("Profile saved successfully.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your student account, career goals, and verify optional external integrations.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Student Profile</CardTitle>
          <CardDescription>Used to personalise roadmaps, career gap analysis, and assistant context</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="settings-name">Full Name</Label>
                <Input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="settings-email">Email Address</Label>
                <Input id="settings-email" value={email} disabled className="opacity-65" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="settings-role">Target Career Role</Label>
                <Input id="settings-role" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="settings-exp">Experience Level</Label>
                <select
                  id="settings-exp"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-700 bg-[#0b1222] px-3 text-sm text-slate-100"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="settings-edu">Education</Label>
                <Input id="settings-edu" placeholder="B.Tech CS / Self-taught" value={education} onChange={(e) => setEducation(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="settings-hours">Daily Study Hours</Label>
                <Input id="settings-hours" type="number" min={0.5} max={12} step={0.5} value={dailyStudyHours} onChange={(e) => setDailyStudyHours(Number(e.target.value))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="settings-lang">Default Coding Language</Label>
                <select
                  id="settings-lang"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-700 bg-[#0b1222] px-3 text-sm text-slate-100"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-bio">Bio / Learning Goals</Label>
              <Textarea id="settings-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Briefly share your goals or upcoming interviews..." />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving} className="indigo-glow">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
              {savedMsg && (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> {savedMsg}
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Honest Integration Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-400" />
            Environment &amp; Integration Status
          </CardTitle>
          <CardDescription>
            Live status of optional services configured in your backend <code>.env</code> file
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {[
            {
              name: "Google Gemini API",
              env: "GEMINI_API_KEY",
              active: integrations.geminiConfigured,
              note: "Enables AI career extraction, roadmap design, and conversational assistant. Falls back honestly to deterministic real-data logic when unset.",
            },
            {
              name: "Judge0 Code Execution",
              env: "JUDGE0_API_URL (+ optional JUDGE0_API_KEY / JUDGE0_API_HOST)",
              active: integrations.judge0Configured,
              note: "Enables secure remote test-case execution for coding assessments. Untrusted code is never executed on this web server.",
            },
            {
              name: "Google OAuth (Optional)",
              env: "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET",
              active: integrations.googleOAuthConfigured,
              note: "Local email/password authentication with bcrypt hashing works fully out of the box without Google credentials.",
            },
          ].map((item) => (
            <div key={item.name} className="rounded-xl border border-slate-800 bg-[#0a1020] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-white">{item.name}</p>
                  <code className="text-[11px] text-slate-400">{item.env}</code>
                </div>
                <Badge variant={item.active ? "success" : "warning"}>
                  {item.active ? "Configured" : "Not Configured"}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-slate-400">{item.note}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
