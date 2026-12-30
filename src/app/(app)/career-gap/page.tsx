"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Loader2,
  Sparkles,
  Trash2,
  XCircle,
  Info,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Progress, Textarea } from "@/components/ui/controls";
import { Badge } from "@/components/ui/badge";

interface Requirement {
  id: string;
  name: string;
  category: string;
  importance: string;
  status: "HAVE" | "IMPROVE" | "MISSING";
  studentScore: number | null;
  evidenceNote: string;
}

interface CareerAnalysisItem {
  id: string;
  jobRole: string;
  jobDescription: string;
  readinessScore: number;
  skillMatchScore: number;
  skillsHave: string[];
  skillsImprove: string[];
  missingSkills: string[];
  summary: string;
  recommendations: string[];
  aiGenerated: boolean;
  createdAt: string;
  requirements: Requirement[];
}

const SAMPLE_JD = `We are hiring a Full Stack Developer to build modern web applications using React, Next.js, TypeScript, and Node.js.
Required:
- Strong proficiency in JavaScript, TypeScript, HTML & CSS
- Solid Data Structures & Algorithms and problem-solving skills
- Experience with DBMS & SQL (PostgreSQL/MySQL) and REST APIs
- Understanding of authentication, OWASP security best practices, and Git/CI-CD
Preferred:
- Docker & Kubernetes, cloud deployment experience
- Strong communication and teamwork`;

export default function CareerGapPage() {
  const [analyses, setAnalyses] = useState<CareerAnalysisItem[]>([]);
  const [active, setActive] = useState<CareerAnalysisItem | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [jobRole, setJobRole] = useState("Full Stack Developer");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  async function loadAnalyses() {
    const res = await fetch("/api/career-analysis");
    const json = await res.json();
    setGeminiConfigured(Boolean(json.geminiConfigured));
    const list: CareerAnalysisItem[] = json.analyses || [];
    setAnalyses(list);
    setActive((prev) => (prev ? list.find((a) => a.id === prev.id) ?? list[0] ?? null : list[0] ?? null));
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/career-analysis")
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setGeminiConfigured(Boolean(json.geminiConfigured));
        const list: CareerAnalysisItem[] = json.analyses || [];
        setAnalyses(list);
        setActive((prev) =>
          prev ? list.find((a) => a.id === prev.id) ?? list[0] ?? null : list[0] ?? null
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setAnalyzing(true);
    try {
      const res = await fetch("/api/career-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobRole, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed.");
        return;
      }
      await loadAnalyses();
      setActive(data.analysis);
    } catch {
      setError("Network error while analyzing job description.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/career-analysis/${id}`, { method: "DELETE" });
    setAnalyses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (active?.id === id) setActive(next[0] ?? null);
      return next;
    });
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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Career Gap Analysis
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Compare any job description directly against your verified SkillBridge assessment records.
          Unassessed skills are never assumed mastered.
        </p>
      </div>

      {!geminiConfigured && (
        <div className="flex items-start gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-xs text-indigo-200">
          <Info className="h-4 w-4 shrink-0 text-indigo-400 mt-0.5" />
          <span>
            <strong>GEMINI_API_KEY not configured:</strong> Skill extraction runs deterministically
            using our verified skill taxonomy matched strictly against your real SQLite assessment
            scores. Add <code className="text-indigo-100">GEMINI_API_KEY</code> in{" "}
            <code className="text-indigo-100">.env</code> for AI-enhanced extraction and summaries.
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form + Saved Analyses */}
        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-indigo-400" />
                Analyze a Job Role
              </CardTitle>
              <CardDescription>Paste a target role and job description</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnalyze} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    {error}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="job-role">Target job role</Label>
                  <Input
                    id="job-role"
                    required
                    placeholder="e.g. Full Stack Developer"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="job-desc">Job description</Label>
                    <button
                      type="button"
                      onClick={() => setJobDescription(SAMPLE_JD)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
                    >
                      Use sample JD
                    </button>
                  </div>
                  <Textarea
                    id="job-desc"
                    required
                    rows={7}
                    placeholder="Paste technical requirements, languages, frameworks, databases, and soft skills..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={analyzing} className="w-full indigo-glow">
                  {analyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Run Gap Analysis
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Saved Analyses ({analyses.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {analyses.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No career analyses saved yet.
                </p>
              ) : (
                analyses.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => setActive(a)}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 cursor-pointer transition-colors ${
                      active?.id === a.id
                        ? "border-indigo-500/60 bg-indigo-600/15"
                        : "border-slate-800 bg-[#0a1020] hover:border-slate-700"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{a.jobRole}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(a.createdAt).toLocaleDateString()} · Readiness{" "}
                        <strong className="text-slate-200">{a.readinessScore}%</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(a.id);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                      aria-label="Delete analysis"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Active Analysis Report */}
        <div className="lg:col-span-7 space-y-5">
          {!active ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                <Briefcase className="h-10 w-10 text-slate-600 mb-3" />
                <p className="text-base font-medium text-slate-200">
                  Run your first Career Gap Analysis
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Enter a job role and paste its description to see your verified match percentage,
                  strengths, partial gaps, and missing requirements.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-xl">{active.jobRole}</CardTitle>
                      <CardDescription>
                        {active.aiGenerated ? "Extracted via Gemini AI" : "Deterministic Taxonomy Match"}
                      </CardDescription>
                    </div>
                    <Button asChild size="sm" variant="secondary">
                      <Link href="/roadmap">Build Roadmap for Role</Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-4 space-y-2">
                      <p className="text-xs text-slate-400">Career Readiness</p>
                      <p className="text-3xl font-semibold text-white">{active.readinessScore}%</p>
                      <Progress value={active.readinessScore} indicatorClassName="bg-indigo-500" />
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-4 space-y-2">
                      <p className="text-xs text-slate-400">Skill Match Score</p>
                      <p className="text-3xl font-semibold text-white">{active.skillMatchScore}%</p>
                      <Progress value={active.skillMatchScore} indicatorClassName="bg-sky-500" />
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300">{active.summary}</p>

                  {/* Three Categories */}
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-2">
                        <CheckCircle2 className="h-4 w-4" /> Skills You Have ({active.skillsHave.length})
                      </div>
                      <ul className="space-y-1 text-xs text-emerald-100/90">
                        {active.skillsHave.length > 0 ? (
                          active.skillsHave.map((s) => <li key={s}>• {s}</li>)
                        ) : (
                          <li className="text-slate-400">None verified ≥70% yet</li>
                        )}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2">
                        <AlertCircle className="h-4 w-4" /> To Improve ({active.skillsImprove.length})
                      </div>
                      <ul className="space-y-1 text-xs text-amber-100/90">
                        {active.skillsImprove.length > 0 ? (
                          active.skillsImprove.map((s) => <li key={s}>• {s}</li>)
                        ) : (
                          <li className="text-slate-400">None in 40–69% band</li>
                        )}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300 mb-2">
                        <XCircle className="h-4 w-4" /> Missing ({active.missingSkills.length})
                      </div>
                      <ul className="space-y-1 text-xs text-rose-100/90">
                        {active.missingSkills.length > 0 ? (
                          active.missingSkills.map((s) => <li key={s}>• {s}</li>)
                        ) : (
                          <li className="text-slate-400">No missing skills</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Evidence Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Requirement-by-Requirement Evidence</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {active.requirements.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl border border-slate-800 bg-[#0a1020] p-3.5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-white">{r.name}</span>
                          <Badge variant="secondary">{r.category}</Badge>
                          <Badge variant={r.importance === "REQUIRED" ? "danger" : "info"}>
                            {r.importance}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">{r.evidenceNote}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {r.studentScore !== null && (
                          <span className="text-xs font-semibold text-slate-200">
                            {r.studentScore}%
                          </span>
                        )}
                        <Badge
                          variant={
                            r.status === "HAVE"
                              ? "success"
                              : r.status === "IMPROVE"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {r.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
