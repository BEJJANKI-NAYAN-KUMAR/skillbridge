"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, ClipboardCheck, Loader2, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Progress } from "@/components/ui/controls";
import { SkillBadge } from "@/components/SkillBadge";
import { Badge } from "@/components/ui/badge";

interface DomainSkills {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  averageScore: number | null;
  assessedCount: number;
  totalSkills: number;
  skills: Array<{
    skillId: string;
    name: string;
    subtopic: string;
    assessed: boolean;
    score: number | null;
    bestScore: number | null;
    category: string;
    attemptsCount: number;
    codingVerified: boolean;
    lastAssessedAt: string | null;
  }>;
}

export default function SkillsPage() {
  const [domains, setDomains] = useState<DomainSkills[]>([]);
  const [filter, setFilter] = useState<"ALL" | "ASSESSED" | "UNASSESSED">("ALL");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((j) => setDomains(j.domains || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  const totalSkills = domains.reduce((sum, d) => sum + d.totalSkills, 0);
  const assessedTotal = domains.reduce((sum, d) => sum + d.assessedCount, 0);

  const visibleDomains = domains.filter((d) => {
    if (filter === "ASSESSED" && d.assessedCount === 0) return false;
    if (filter === "UNASSESSED" && d.assessedCount === d.totalSkills) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.skills.some((s) => s.name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">My Skills</h1>
          <p className="mt-1 text-sm text-slate-400">
            Evidence-backed proficiency across {domains.length} domains ({assessedTotal} of{" "}
            {totalSkills} subtopics assessed)
          </p>
        </div>
        <Button asChild size="sm" className="indigo-glow">
          <Link href="/assessments">
            <ClipboardCheck className="h-4 w-4" /> Assess New Domain
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search domains or subtopics..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {(["ALL", "ASSESSED", "UNASSESSED"] as const).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "secondary"}
              onClick={() => setFilter(f)}
            >
              {f === "ALL" ? "All Domains" : f === "ASSESSED" ? "Assessed" : "Needs Assessment"}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visibleDomains.map((d) => (
          <Card key={d.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge variant="secondary" className="mb-1.5">
                    {d.category}
                  </Badge>
                  <CardTitle>{d.name}</CardTitle>
                  <CardDescription className="mt-1 text-xs">{d.description}</CardDescription>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-semibold text-white">
                    {d.averageScore !== null ? `${d.averageScore}%` : "—"}
                  </div>
                  <SkillBadge score={d.averageScore} />
                </div>
              </div>
              {d.averageScore !== null && (
                <Progress value={d.averageScore} className="mt-3" />
              )}
            </CardHeader>
            <CardContent className="space-y-2.5">
              {d.skills.map((sk) => (
                <div
                  key={sk.skillId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#0a1020] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {sk.assessed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Award className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className="truncate text-sm text-slate-200">{sk.name}</span>
                    </div>
                    {sk.assessed && (
                      <p className="mt-0.5 ml-5 text-[11px] text-slate-500">
                        {sk.attemptsCount} attempt{sk.attemptsCount === 1 ? "" : "s"} · Best{" "}
                        {sk.bestScore}%
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {sk.score !== null && (
                      <span className="text-xs font-semibold text-white">{sk.score}%</span>
                    )}
                    <SkillBadge category={sk.category} score={sk.score} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
