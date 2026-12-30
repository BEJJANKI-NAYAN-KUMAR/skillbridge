"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ClipboardCheck, Loader2, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/controls";
import type { StudentContextSnapshot } from "@/lib/analytics";

export default function AnalyticsPage() {
  const [data, setData] = useState<StudentContextSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((j) => setData(j.snapshot))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-rose-300">Could not load analytics.</p>;
  }

  const scoreHistory = [...data.recentResults]
    .reverse()
    .map((r, i) => ({
      attempt: `#${i + 1}`,
      date: new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      overallScore: r.overallScore,
      mcqScore: r.mcqScore,
    }));

  const improvement =
    scoreHistory.length >= 2
      ? Math.round((scoreHistory[scoreHistory.length - 1].overallScore - scoreHistory[0].overallScore) * 10) / 10
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Progress Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Every chart is rendered strictly from your real SQLite assessment, skill, and roadmap records.
        </p>
      </div>

      {data.recentResults.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <BarChart3 className="h-10 w-10 text-slate-600 mb-3" />
            <h2 className="text-lg font-semibold text-white">No assessment analytics yet</h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-400 mb-6">
              SkillBridge never displays fabricated chart data. Complete your first assessment to
              unlock real score history, domain breakdowns, and improvement tracking.
            </p>
            <Button asChild className="indigo-glow">
              <Link href="/assessments">
                <ClipboardCheck className="h-4 w-4" /> Take Your First Assessment
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Attempts</CardDescription>
                <div className="text-3xl font-semibold text-white">{data.recentResults.length}</div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Overall Improvement</CardDescription>
                <div className="flex items-center gap-2 text-3xl font-semibold text-white">
                  {improvement !== null ? (
                    <>
                      <TrendingUp className={`h-5 w-5 ${improvement >= 0 ? "text-emerald-400" : "text-rose-400"}`} />
                      {improvement >= 0 ? `+${improvement}%` : `${improvement}%`}
                    </>
                  ) : (
                    <span className="text-xl text-slate-400">Need 2+ tests</span>
                  )}
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Career Readiness</CardDescription>
                <div className="text-3xl font-semibold text-white">{data.careerReadiness}%</div>
              </CardHeader>
              <CardContent>
                <Progress value={data.careerReadiness} indicatorClassName="bg-sky-500" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Roadmap Completion</CardDescription>
                <div className="text-3xl font-semibold text-white">
                  {data.activeRoadmap?.progressPercent ?? 0}%
                </div>
              </CardHeader>
              <CardContent>
                <Progress
                  value={data.activeRoadmap?.progressPercent ?? 0}
                  indicatorClassName="bg-emerald-500"
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Assessment Score History */}
            <Card>
              <CardHeader>
                <CardTitle>Assessment Score History</CardTitle>
                <CardDescription>Overall and MCQ progression across attempts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={scoreHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "10px",
                          color: "#f1f5f9",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="overallScore"
                        name="Overall %"
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "#6366f1" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="mcqScore"
                        name="MCQ %"
                        stroke="#38bdf8"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Domain-wise Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Domain-wise Performance</CardTitle>
                <CardDescription>Average verified score per assessed domain</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.domainPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="domainName" stroke="#64748b" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "10px",
                          color: "#f1f5f9",
                        }}
                      />
                      <Bar dataKey="score" name="Score %" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Weekly Study Activity */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Weekly Study Minutes</CardTitle>
                <CardDescription>Time earned from completed roadmap tasks and study events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.weeklyActivity}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "10px",
                          color: "#f1f5f9",
                        }}
                      />
                      <Bar dataKey="studyMinutes" name="Minutes" fill="#6366f1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
