"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Loader2,
  Map as MapIcon,
  TrendingUp,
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
import { Progress } from "@/components/ui/controls";
import { SkillBadge } from "@/components/SkillBadge";
import type { StudentContextSnapshot } from "@/lib/analytics";
import { DOMAIN_LIST } from "@/lib/constants";
import { formatMinutes, formatRelativeDate } from "@/lib/utils";

export default function DashboardPage() {
  const [data, setData] = useState<StudentContextSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load dashboard");
        const json = await res.json();
        setData(json.snapshot);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center">
        <p className="text-sm text-rose-300">{error || "Could not load dashboard."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Welcome */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Welcome back, {data.userName.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Target role: <span className="text-slate-200 font-medium">{data.targetRole}</span>
            {data.selectedDomains.length > 0 && (
              <>
                {" "}· {data.selectedDomains.length} selected domain
                {data.selectedDomains.length > 1 ? "s" : ""}
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="secondary" size="sm">
            <Link href="/career-gap">
              <Briefcase className="h-4 w-4" /> Analyze Job Role
            </Link>
          </Button>
          <Button asChild size="sm" className="indigo-glow">
            <Link href="/assessments">
              <ClipboardCheck className="h-4 w-4" /> Start Assessment
            </Link>
          </Button>
        </div>
      </div>

      {/* Selected Domain Chips */}
      {data.selectedDomains.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider mr-1">
            Focus Domains:
          </span>
          {data.selectedDomains.map((slug) => {
            const label =
              DOMAIN_LIST.find((d) => d.slug === slug)?.name ??
              slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
            return (
              <Badge key={slug} variant="default">
                {label}
              </Badge>
            );
          })}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Overall Skill Level</CardDescription>
              <Award className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-3xl font-semibold text-white">
                {data.recentResults.length > 0 ? `${data.overallSkillScore}%` : "—"}
              </span>
              <SkillBadge
                category={data.overallSkillCategory}
                score={data.recentResults.length > 0 ? data.overallSkillScore : null}
              />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400">
              Based on {data.recentResults.length} completed assessment
              {data.recentResults.length === 1 ? "" : "s"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Career Readiness</CardDescription>
              <TrendingUp className="h-4 w-4 text-sky-400" />
            </div>
            <div className="pt-1 text-3xl font-semibold text-white">
              {data.recentResults.length > 0 || data.latestCareerAnalysis
                ? `${data.careerReadiness}%`
                : "—"}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={data.careerReadiness} indicatorClassName="bg-sky-500" />
            <p className="text-xs text-slate-400 leading-snug">
              {data.latestCareerAnalysis
                ? `Role: ${data.latestCareerAnalysis.jobRole}`
                : "Run Gap Analysis for role match"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Domains Assessed</CardDescription>
              <ClipboardCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="pt-1 text-3xl font-semibold text-white">
              {data.assessedDomainsCount}
              <span className="text-base font-normal text-slate-500">
                {" "}
                / {data.totalDomainsCount}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-400">
              {data.awaitingDomainsCount} domain{data.awaitingDomainsCount === 1 ? "" : "s"} awaiting
              assessment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Roadmap Progress</CardDescription>
              <MapIcon className="h-4 w-4 text-amber-400" />
            </div>
            <div className="pt-1 text-3xl font-semibold text-white">
              {data.activeRoadmap ? `${data.activeRoadmap.progressPercent}%` : "0%"}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress
              value={data.activeRoadmap?.progressPercent ?? 0}
              indicatorClassName="bg-emerald-500"
            />
            <p className="text-xs text-slate-400">
              {data.activeRoadmap
                ? `${data.activeRoadmap.completedTasks} done · ${data.activeRoadmap.pendingTasks} pending`
                : "No active roadmap generated yet"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Weekly Learning Activity */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Weekly Learning Activity</CardTitle>
                <CardDescription>
                  Study minutes logged from completed tasks and calendar events
                </CardDescription>
              </div>
              <Link
                href="/analytics"
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                Full analytics <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {data.weeklyActivity.some((w) => w.studyMinutes > 0 || w.assessments > 0) ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.weeklyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "10px",
                        color: "#f1f5f9",
                      }}
                    />
                    <Bar
                      dataKey="studyMinutes"
                      name="Study Minutes"
                      fill="#6366f1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0a1020] px-4 text-center">
                <CalendarDays className="h-8 w-8 text-slate-600 mb-3" />
                <p className="text-sm font-medium text-slate-300">No weekly activity logged yet</p>
                <p className="mt-1 text-xs text-slate-500 max-w-sm">
                  Complete roadmap tasks or assessments and your daily study minutes will appear
                  here automatically from the database.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Learning Activities */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <CardTitle>Upcoming Learning Tasks</CardTitle>
                <CardDescription>Next pending activities from your roadmap</CardDescription>
              </div>
              <Link
                href="/roadmap"
                className="shrink-0 whitespace-nowrap text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                View roadmap
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {data.upcomingTasks.length > 0 ? (
              <div className="space-y-3">
                {data.upcomingTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-[#0a1020] p-3"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-100">{task.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>{task.topic}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatMinutes(task.estimatedMinutes)}
                        </span>
                        {task.scheduledDate && (
                          <>
                            <span>·</span>
                            <span>{formatRelativeDate(task.scheduledDate)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0a1020] px-4 text-center">
                <MapIcon className="h-8 w-8 text-slate-600 mb-3" />
                <p className="text-sm font-medium text-slate-300">No upcoming tasks scheduled</p>
                <p className="mt-1 text-xs text-slate-500 max-w-xs mb-4">
                  Generate a personalised roadmap tailored to your target role and assessment gaps.
                </p>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/roadmap">Generate Roadmap</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Assessments */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Assessment Results</CardTitle>
              <CardDescription>
                Your evaluated attempts with honest coding verification status
              </CardDescription>
            </div>
            <Link
              href="/assessments"
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Take new assessment
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {data.recentResults.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-4 font-medium">Assessment</th>
                    <th className="pb-3 pr-4 font-medium">Overall</th>
                    <th className="pb-3 pr-4 font-medium">MCQ</th>
                    <th className="pb-3 pr-4 font-medium">Coding</th>
                    <th className="pb-3 pr-4 font-medium">Tier</th>
                    <th className="pb-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.recentResults.slice(0, 6).map((res) => (
                    <tr key={res.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-100">{res.title}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(res.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-3 pr-4 font-semibold text-white">{res.overallScore}%</td>
                      <td className="py-3 pr-4 text-slate-300">{res.mcqScore}%</td>
                      <td className="py-3 pr-4">
                        {res.codingVerified && res.codingScore !== null ? (
                          <span className="text-emerald-300">{res.codingScore}%</span>
                        ) : (
                          <Badge variant="warning">Unverified</Badge>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <SkillBadge category={res.skillCategory} score={res.overallScore} />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/assessments/${res.assessmentId}/result`}
                          className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                        >
                          View report →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0a1020] py-12 px-4 text-center">
              <ClipboardCheck className="h-9 w-9 text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-200">No assessments completed yet</p>
              <p className="mt-1 text-xs text-slate-500 max-w-md mb-5">
                Start your first assessment (10 verified MCQs + 2 coding problems) to unlock your
                personalised skill scores, weak-topic breakdown, and career gap analysis.
              </p>
              <Button asChild size="sm" className="indigo-glow">
                <Link href="/assessments">Start First Assessment</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
