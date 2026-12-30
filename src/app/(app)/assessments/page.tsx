"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  Play,
  SlidersHorizontal,
  ListChecks,
  History,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillBadge } from "@/components/SkillBadge";
import { cn } from "@/lib/utils";

interface DomainItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  subtopics: string[];
  mcqCount: number;
  codingCount: number;
}

interface PastAssessment {
  id: string;
  title: string;
  domains: string[];
  durationMinutes: number;
  status: string;
  startedAt: string;
  result: {
    overallScore: number;
    mcqScore: number;
    codingScore: number | null;
    codingVerified: boolean;
    skillCategory: string;
  } | null;
}

export default function AssessmentsPage() {
  const router = useRouter();
  const [domains, setDomains] = useState<DomainItem[]>([]);
  const [history, setHistory] = useState<PastAssessment[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(["programming", "web-development"]);
  const [duration, setDuration] = useState<number>(45);
  const [difficulty, setDifficulty] = useState<"MIXED" | "BEGINNER" | "INTERMEDIATE" | "ADVANCED">("MIXED");
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/domains").then((r) => r.json()),
      fetch("/api/assessments").then((r) => r.json()),
      fetch("/api/profile").then((r) => r.json()),
    ])
      .then(([dJson, aJson, pJson]) => {
        setDomains(dJson.domains || []);
        setHistory(aJson.assessments || []);
        if (Array.isArray(pJson.profile?.selectedDomains) && pJson.profile.selectedDomains.length > 0) {
          setSelectedSlugs(pJson.profile.selectedDomains);
        }
      })
      .catch(() => setError("Failed to load domains."))
      .finally(() => setLoading(false));
  }, []);

  function toggleDomain(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleStart() {
    if (selectedSlugs.length === 0) {
      setError("Please select at least one domain to begin.");
      return;
    }
    setError("");
    setStarting(true);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domainSlugs: selectedSlugs,
          durationMinutes: duration,
          difficultyPreference: difficulty,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start assessment.");
        return;
      }
      router.push(`/assessments/${data.assessment.id}`);
    } catch {
      setError("Network error starting assessment.");
    } finally {
      setStarting(false);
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
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Skill Assessment Center
        </h1>
        <p className="text-sm text-slate-400">
          Select one or more domains to pull <strong className="text-slate-200">exactly 10 verified MCQs and 2 coding problems</strong> from the built-in SkillBridge question bank.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Domain Selection Grid */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              1. Choose Domains ({selectedSlugs.length} selected)
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedSlugs(domains.map((d) => d.slug))}
                className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                Select all
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => setSelectedSlugs([])}
                className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {domains.map((domain) => {
              const selected = selectedSlugs.includes(domain.slug);
              return (
                <button
                  key={domain.slug}
                  type="button"
                  onClick={() => toggleDomain(domain.slug)}
                  className={cn(
                    "group text-left rounded-2xl p-4 transition-all duration-150 border cursor-pointer",
                    selected
                      ? "bg-indigo-600/15 border-indigo-500/60 shadow-sm shadow-indigo-950/60"
                      : "surface-card hover:border-slate-700"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        {domain.category}
                      </span>
                      <h3 className="mt-0.5 text-sm font-semibold text-white">{domain.name}</h3>
                    </div>
                    <CheckCircle2
                      className={cn(
                        "h-5 w-5 shrink-0 transition-colors",
                        selected ? "text-indigo-400" : "text-slate-700 group-hover:text-slate-500"
                      )}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400 line-clamp-2">{domain.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {domain.subtopics.slice(0, 3).map((sub) => (
                      <span
                        key={sub}
                        className="rounded-md bg-slate-900/80 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-300"
                      >
                        {sub}
                      </span>
                    ))}
                    {domain.subtopics.length > 3 && (
                      <span className="rounded-md px-1.5 py-0.5 text-[10px] text-slate-500">
                        +{domain.subtopics.length - 3} more
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-500 border-t border-slate-800/70 pt-2.5">
                    <span className="inline-flex items-center gap-1">
                      <ListChecks className="h-3 w-3 text-indigo-400" /> {domain.mcqCount} MCQs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Code2 className="h-3 w-3 text-sky-400" /> {domain.codingCount} Coding
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Assessment Configuration Panel */}
        <div className="lg:col-span-4">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
                2. Configure Assessment
              </CardTitle>
              <CardDescription>Minimum duration is 30 minutes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <label className="text-xs font-medium text-slate-300 flex items-center justify-between mb-2">
                  <span>Duration (minutes)</span>
                  <span className="font-mono text-indigo-300">{duration} min</span>
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2.5">
                  {[30, 45, 60, 90].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDuration(m)}
                      className={cn(
                        "rounded-lg border py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        duration === m
                          ? "border-indigo-500 bg-indigo-600/20 text-indigo-200"
                          : "border-slate-700/80 bg-[#0a1020] text-slate-400 hover:text-white"
                      )}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={30}
                  max={120}
                  step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-2">
                  Difficulty Focus
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["MIXED", "BEGINNER", "INTERMEDIATE", "ADVANCED"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={cn(
                        "rounded-lg border py-2 text-xs font-medium transition-colors cursor-pointer",
                        difficulty === lvl
                          ? "border-indigo-500 bg-indigo-600/20 text-indigo-200"
                          : "border-slate-700/80 bg-[#0a1020] text-slate-400 hover:text-white"
                      )}
                    >
                      {lvl === "MIXED" ? "Balanced Mix" : lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">MCQ Questions</span>
                  <span className="font-semibold text-white">10 (50% weight)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Coding Problems</span>
                  <span className="font-semibold text-white">2 (50% weight)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Question Source</span>
                  <span className="text-emerald-300 font-medium">Verified Local Bank</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Timer</span>
                  <span className="inline-flex items-center gap-1 text-slate-200">
                    <Clock className="h-3 w-3" /> {duration} minutes
                  </span>
                </div>
              </div>

              <Button
                onClick={handleStart}
                disabled={starting || selectedSlugs.length === 0}
                className="w-full indigo-glow"
                size="lg"
              >
                {starting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Preparing Test...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Start Assessment
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Assessment History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-400" />
            Assessment History
          </CardTitle>
          <CardDescription>Resume in-progress tests or review evaluated reports</CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No assessment attempts yet. Launch your first test above.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {history.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-white">{a.title}</p>
                      {a.status === "IN_PROGRESS" ? (
                        <Badge variant="info">In Progress</Badge>
                      ) : a.status === "EXPIRED" ? (
                        <Badge variant="warning">Auto-submitted</Badge>
                      ) : (
                        <Badge variant="success">Completed</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(a.startedAt).toLocaleString()} · {a.durationMinutes} min ·{" "}
                      {a.domains.join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {a.result && (
                      <>
                        <span className="text-sm font-semibold text-white">
                          {a.result.overallScore}%
                        </span>
                        <SkillBadge
                          category={a.result.skillCategory}
                          score={a.result.overallScore}
                        />
                      </>
                    )}
                    <Button asChild size="sm" variant={a.status === "IN_PROGRESS" ? "default" : "secondary"}>
                      <Link
                        href={
                          a.status === "IN_PROGRESS"
                            ? `/assessments/${a.id}`
                            : `/assessments/${a.id}/result`
                        }
                      >
                        {a.status === "IN_PROGRESS" ? "Resume" : "View Report"}
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
