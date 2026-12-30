"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Loader2,
  Map as MapIcon,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillBadge } from "@/components/SkillBadge";

interface ResultPayload {
  assessment: { id: string; title: string; domains: string[]; status: string; submittedAt: string };
  result: {
    overallScore: number;
    mcqScore: number;
    codingScore: number | null;
    codingVerified: boolean;
    skillCategory: string;
    correctMcqCount: number;
    totalMcqCount: number;
    codingPassedTests: number;
    codingTotalTests: number;
    strongTopics: string[];
    weakTopics: string[];
    domainBreakdown: Array<{
      domainName: string;
      mcqCorrect: number;
      mcqTotal: number;
      mcqScore: number;
      codingScore: number | null;
      overallScore: number;
      category: string;
    }>;
    recommendations: string[];
    evaluationSummary: string;
    aiGenerated: boolean;
  };
  questions: Array<{
    assessmentQuestionId: string;
    orderIndex: number;
    type: string;
    domainName: string;
    subtopic: string;
    title: string;
    prompt: string;
    options: string[];
    correctOptionIndex?: number;
    explanation?: string;
    savedAnswer: { selectedOptionIndex: number | null; isCorrect?: boolean } | null;
    latestSubmission: { language: string; sourceCode: string; status: string; executionProvider: string } | null;
  }>;
}

export default function AssessmentResultPage() {
  const params = useParams();
  const id = String(params.id);
  const [data, setData] = useState<ResultPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/assessments/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load result report.");
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (error || !data || !data.result) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center">
        <p className="text-sm text-rose-300">{error || "Evaluation report not available yet."}</p>
        <Button asChild className="mt-4" variant="secondary">
          <Link href="/assessments">Back to Assessments</Link>
        </Button>
      </div>
    );
  }

  const { assessment, result, questions } = data;
  const mcqs = questions.filter((q) => q.type === "MCQ");
  const codings = questions.filter((q) => q.type === "CODING");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/assessments"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Assessments
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-white">{assessment.title}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Evaluated on {new Date(assessment.submittedAt).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap shrink-0 gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href="/assessments">
              <RotateCcw className="h-4 w-4" /> Retake Assessment
            </Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href="/career-gap">
              <Briefcase className="h-4 w-4" /> Gap Analysis
            </Link>
          </Button>
          <Button asChild size="sm" className="indigo-glow">
            <Link href="/roadmap">
              <MapIcon className="h-4 w-4" /> Update Roadmap
            </Link>
          </Button>
        </div>
      </div>

      {/* Honest warning if coding wasn't executed */}
      {!result.codingVerified && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <p className="font-semibold">Coding component not fully verified</p>
            <p className="mt-0.5 text-xs text-amber-200/85">
              Because Judge0 remote execution was not configured or executed for all coding
              problems, your overall score reflects your verified MCQ score ({result.mcqScore}%).
              Coding submissions are saved below for review without inventing an unverified test score.
            </p>
          </div>
        </div>
      )}

      {/* Score Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Overall Score</CardDescription>
            <div className="text-4xl font-semibold text-white">{result.overallScore}%</div>
          </CardHeader>
          <CardContent>
            <SkillBadge category={result.skillCategory} score={result.overallScore} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>MCQ Performance (50% weight)</CardDescription>
            <div className="text-3xl font-semibold text-white">{result.mcqScore}%</div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400">
              {result.correctMcqCount} of {result.totalMcqCount} answered correctly
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Coding Performance (50% weight)</CardDescription>
            <div className="text-3xl font-semibold text-white">
              {result.codingVerified && result.codingScore !== null ? `${result.codingScore}%` : "Unverified"}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400">
              {result.codingVerified
                ? `${result.codingPassedTests} / ${result.codingTotalTests} test cases passed`
                : "Requires Judge0 execution"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Evaluation Engine</CardDescription>
            <div className="flex items-center gap-2 pt-1 text-base font-semibold text-white">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              {result.aiGenerated ? "Gemini AI" : "Deterministic"}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400">
              {result.aiGenerated
                ? "Summary enhanced by Gemini API"
                : "Verified local scoring engine"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Summary & Domain Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Evaluation Summary &amp; Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-300">{result.evaluationSummary}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                <p className="text-xs font-semibold text-emerald-300 mb-2">Strong Topics</p>
                {result.strongTopics.length > 0 ? (
                  <ul className="space-y-1 text-xs text-emerald-100/90">
                    {result.strongTopics.map((t) => (
                      <li key={t}>• {t}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">No subtopics ≥70% on this attempt yet.</p>
                )}
              </div>

              <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5">
                <p className="text-xs font-semibold text-rose-300 mb-2">Weak Topics</p>
                {result.weakTopics.length > 0 ? (
                  <ul className="space-y-1 text-xs text-rose-100/90">
                    {result.weakTopics.map((t) => (
                      <li key={t}>• {t}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">No subtopics below 60% on this attempt.</p>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Actionable Next Steps
              </p>
              <ul className="space-y-2 text-sm text-slate-300">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Domain-wise Breakdown</CardTitle>
            <CardDescription>Accuracy percentage across tested domains</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.domainBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="domainName" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "10px",
                      color: "#f1f5f9",
                    }}
                  />
                  <Bar
                    dataKey="overallScore"
                    name="Score (%)"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* MCQ Detailed Review */}
      <Card>
        <CardHeader>
          <CardTitle>MCQ Answer Review</CardTitle>
          <CardDescription>Compare your selections against verified answer keys</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mcqs.map((q, i) => {
            const chosen = q.savedAnswer?.selectedOptionIndex;
            const correct = q.correctOptionIndex;
            const isRight = chosen !== null && chosen !== undefined && chosen === correct;
            return (
              <div key={q.assessmentQuestionId} className="rounded-xl border border-slate-800 bg-[#0a1020] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    {isRight ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400" />
                    )}
                    <span className="font-semibold text-white">Q{i + 1}</span>
                    <Badge variant="secondary">{q.domainName}</Badge>
                    <span className="text-slate-500">{q.subtopic}</span>
                  </div>
                  <Badge variant={isRight ? "success" : "danger"}>
                    {isRight ? "Correct" : chosen === null || chosen === undefined ? "Unanswered" : "Incorrect"}
                  </Badge>
                </div>
                <p className="text-sm text-slate-200">{q.prompt}</p>
                <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                  {q.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border px-3 py-2 ${
                        idx === correct
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                          : idx === chosen
                            ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                            : "border-slate-800/80 text-slate-400"
                      }`}
                    >
                      <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <p className="text-xs text-slate-400 pt-1">
                    <span className="font-semibold text-slate-300">Explanation:</span>{" "}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Coding Submissions Review */}
      <Card>
        <CardHeader>
          <CardTitle>Coding Submissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {codings.map((q, i) => (
            <div key={q.assessmentQuestionId} className="rounded-xl border border-slate-800 bg-[#0a1020] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">
                  Problem {i + 1}: {q.title}
                </p>
                <Badge variant={q.latestSubmission?.executionProvider === "judge0" ? "info" : "warning"}>
                  {q.latestSubmission?.status || "Not Submitted"}
                </Badge>
              </div>
              {q.latestSubmission ? (
                <pre className="rounded-lg bg-[#050811] border border-slate-800 p-3 font-mono text-xs text-slate-300 overflow-x-auto max-h-60">
                  {q.latestSubmission.sourceCode}
                </pre>
              ) : (
                <p className="text-xs text-slate-500">No code submitted for this problem.</p>
              )}
              {q.explanation && (
                <p className="text-xs text-slate-400">
                  <span className="font-semibold text-slate-300">Approach note:</span>{" "}
                  {q.explanation}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
