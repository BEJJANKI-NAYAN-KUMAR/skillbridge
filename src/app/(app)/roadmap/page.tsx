"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Map as MapIcon,
  Pencil,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Progress } from "@/components/ui/controls";
import { formatMinutes } from "@/lib/utils";

interface RoadmapTaskItem {
  id: string;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  topic: string;
  subtopic: string;
  description: string;
  taskType: string;
  estimatedMinutes: number;
  resources: string[];
  weekNumber: number;
  dayNumber: number;
  scheduledDate: string | null;
  completed: boolean;
}

interface RoadmapData {
  id: string;
  title: string;
  targetRole: string;
  summary: string;
  totalEstimatedHours: number;
  aiGenerated: boolean;
  tasks: RoadmapTaskItem[];
}

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [targetRole, setTargetRole] = useState("");
  const [editingTask, setEditingTask] = useState<RoadmapTaskItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editMinutes, setEditMinutes] = useState(60);

  async function loadRoadmap() {
    const res = await fetch("/api/roadmap");
    const data = await res.json();
    setRoadmap(data.activeRoadmap || null);
    if (data.activeRoadmap?.targetRole) {
      setTargetRole(data.activeRoadmap.targetRole);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/roadmap")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setRoadmap(data.activeRoadmap || null);
        if (data.activeRoadmap?.targetRole) {
          setTargetRole(data.activeRoadmap.targetRole);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleGenerate() {
    setGenerating(true);
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole: targetRole || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setRoadmap(data.roadmap);
      }
    } finally {
      setGenerating(false);
    }
  }

  async function toggleComplete(task: RoadmapTaskItem) {
    const res = await fetch(`/api/roadmap/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    });
    if (res.ok) {
      setRoadmap((prev) =>
        prev
          ? {
              ...prev,
              tasks: prev.tasks.map((t) =>
                t.id === task.id ? { ...t, completed: !t.completed } : t
              ),
            }
          : prev
      );
    }
  }

  async function handleDeleteTask(taskId: string) {
    const res = await fetch(`/api/roadmap/tasks/${taskId}`, { method: "DELETE" });
    if (res.ok) {
      setRoadmap((prev) =>
        prev ? { ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) } : prev
      );
    }
  }

  function openEdit(task: RoadmapTaskItem) {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditMinutes(task.estimatedMinutes);
    setEditDate(
      task.scheduledDate ? new Date(task.scheduledDate).toISOString().slice(0, 16) : ""
    );
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTask) return;
    const res = await fetch(`/api/roadmap/tasks/${editingTask.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        estimatedMinutes: Number(editMinutes),
        scheduledDate: editDate ? new Date(editDate).toISOString() : null,
      }),
    });
    if (res.ok) {
      await loadRoadmap();
      setEditingTask(null);
    }
  }

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  const totalTasks = roadmap?.tasks.length ?? 0;
  const completedTasks = roadmap?.tasks.filter((t) => t.completed).length ?? 0;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Group tasks by phase
  const phases = new Map<number, { title: string; tasks: RoadmapTaskItem[] }>();
  for (const t of roadmap?.tasks ?? []) {
    if (!phases.has(t.phaseNumber)) {
      phases.set(t.phaseNumber, { title: t.phaseTitle, tasks: [] });
    }
    phases.get(t.phaseNumber)!.tasks.push(t);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Personalised Learning Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Tasks are automatically scheduled onto your Study Calendar and synced bidirectionally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Target role..."
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-52 h-9"
          />
          <Button onClick={handleGenerate} disabled={generating} size="sm" className="indigo-glow">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating...
              </>
            ) : (
              <>
                {roadmap ? <RefreshCw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                {roadmap ? "Regenerate Roadmap" : "Generate Roadmap"}
              </>
            )}
          </Button>
        </div>
      </div>

      {!roadmap ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <MapIcon className="h-10 w-10 text-slate-600 mb-3" />
            <h2 className="text-lg font-semibold text-white">No active roadmap yet</h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-400 mb-6">
              Generate a personalised 3-phase learning plan using your real assessment scores,
              weak topics, and career gap requirements. Tasks will populate your Calendar automatically.
            </p>
            <Button onClick={handleGenerate} disabled={generating} className="indigo-glow">
              <Sparkles className="h-4 w-4" /> Generate My Roadmap
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <CardTitle className="text-xl">{roadmap.title}</CardTitle>
                    <Badge variant={roadmap.aiGenerated ? "default" : "secondary"}>
                      {roadmap.aiGenerated ? "Gemini AI" : "Deterministic Plan"}
                    </Badge>
                  </div>
                  <CardDescription>{roadmap.summary}</CardDescription>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-semibold text-white">{progressPct}%</div>
                  <p className="text-xs text-slate-400 whitespace-nowrap">
                    {completedTasks}/{totalTasks} tasks · ~{roadmap.totalEstimatedHours}h total
                  </p>
                </div>
              </div>
              <Progress value={progressPct} className="mt-3" indicatorClassName="bg-emerald-500" />
            </CardHeader>
          </Card>

          {/* Phases */}
          <div className="space-y-5">
            {Array.from(phases.entries()).map(([num, phase]) => {
              const pDone = phase.tasks.filter((t) => t.completed).length;
              return (
                <Card key={num}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-xs font-semibold text-indigo-400 uppercase">
                          Phase {num}
                        </span>
                        <CardTitle className="mt-0.5">{phase.title}</CardTitle>
                      </div>
                      <Badge variant={pDone === phase.tasks.length ? "success" : "secondary"}>
                        {pDone} / {phase.tasks.length} done
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {phase.tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`rounded-xl border p-4 transition-all ${
                          task.completed
                            ? "border-emerald-500/25 bg-emerald-500/5"
                            : "border-slate-800 bg-[#0a1020]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleComplete(task)}
                            className="mt-0.5 shrink-0 cursor-pointer"
                            aria-label="Toggle task complete"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-600 hover:text-indigo-400" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p
                                className={`text-sm font-medium ${
                                  task.completed ? "line-through text-slate-400" : "text-white"
                                }`}
                              >
                                {task.title}
                              </p>
                              <Badge variant="default">{task.taskType}</Badge>
                              <Badge variant="secondary">{task.topic}</Badge>
                            </div>
                            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                              {task.description}
                            </p>
                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {formatMinutes(task.estimatedMinutes)}
                              </span>
                              <span>Week {task.weekNumber}</span>
                              {task.scheduledDate && (
                                <span className="inline-flex items-center gap-1 text-slate-400">
                                  <CalendarDays className="h-3 w-3" />
                                  {new Date(task.scheduledDate).toLocaleDateString()}
                                </span>
                              )}
                              {task.resources.length > 0 && (
                                <span className="text-indigo-300/80">
                                  Resources: {task.resources.join(" · ")}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEdit(task)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                              title="Edit / Reschedule"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                              title="Delete task"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Edit / Reschedule Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={saveEdit} className="surface-elevated w-full max-w-md rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Edit &amp; Reschedule Task</h3>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Estimated Duration (minutes)</Label>
              <Input
                type="number"
                min={10}
                max={480}
                value={editMinutes}
                onChange={(e) => setEditMinutes(Number(e.target.value))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Scheduled Date &amp; Time</Label>
              <Input
                type="datetime-local"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditingTask(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
