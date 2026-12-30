"use client";

import React, { useEffect, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/controls";
import { cn, formatMinutes } from "@/lib/utils";

interface CalendarEventItem {
  id: string;
  roadmapTaskId: string | null;
  title: string;
  description: string;
  eventType: string;
  startAt: string;
  endAt: string;
  estimatedMinutes: number;
  status: "PENDING" | "COMPLETED" | "MISSED";
  domainName: string;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [cursor, setCursor] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // Add/Edit form states
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formStart, setFormStart] = useState(format(new Date(), "yyyy-MM-dd'T'18:00"));
  const [formMins, setFormMins] = useState(60);
  const [formType, setFormType] = useState("STUDY");

  async function loadEvents() {
    const res = await fetch("/api/calendar");
    const json = await res.json();
    setEvents(json.events || []);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/calendar")
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) setEvents(json.events || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function navigate(dir: -1 | 1) {
    if (view === "month") setCursor((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)));
    else if (view === "week") setCursor((d) => (dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1)));
    else setCursor((d) => (dir === 1 ? addDays(d, 1) : subDays(d, 1)));
  }

  async function handleAddEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formTitle,
        description: formDesc,
        eventType: formType,
        startAt: new Date(formStart).toISOString(),
        estimatedMinutes: Number(formMins),
      }),
    });
    if (res.ok) {
      setShowAdd(false);
      setFormTitle("");
      setFormDesc("");
      await loadEvents();
    }
  }

  async function handleToggleComplete(ev: CalendarEventItem) {
    const nextStatus = ev.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    const res = await fetch(`/api/calendar/${ev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadEvents();
      setSelectedEvent((prev) => (prev?.id === ev.id ? { ...prev, status: nextStatus } : prev));
    }
  }

  async function handleReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    const res = await fetch(`/api/calendar/${selectedEvent.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formTitle,
        description: formDesc,
        startAt: new Date(formStart).toISOString(),
        estimatedMinutes: Number(formMins),
      }),
    });
    if (res.ok) {
      await loadEvents();
      setSelectedEvent(null);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/calendar/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSelectedEvent(null);
      await loadEvents();
    }
  }

  function openEvent(ev: CalendarEventItem) {
    setSelectedEvent(ev);
    setFormTitle(ev.title);
    setFormDesc(ev.description);
    setFormStart(format(new Date(ev.startAt), "yyyy-MM-dd'T'HH:mm"));
    setFormMins(ev.estimatedMinutes);
  }

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  // Compute days for current view
  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const monthDays: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) {
    monthDays.push(d);
  }

  const weekStart = startOfWeek(cursor);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const dayEvents = events.filter((e) => isSameDay(new Date(e.startAt), cursor));
  const pendingCount = events.filter((e) => e.status === "PENDING").length;
  const completedCount = events.filter((e) => e.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Study Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {pendingCount} pending · {completedCount} completed · Changes sync automatically with your
            Learning Roadmap
          </p>
        </div>
        <Button
          size="sm"
          className="indigo-glow"
          onClick={() => {
            setFormTitle("");
            setFormDesc("");
            setFormStart(format(cursor, "yyyy-MM-dd'T'18:00"));
            setFormMins(60);
            setShowAdd(true);
          }}
        >
          <Plus className="h-4 w-4" /> Schedule Activity
        </Button>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4">
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="icon" onClick={() => navigate(-1)} aria-label="Previous">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="min-w-[170px] text-center text-base font-semibold text-white">
              {view === "month"
                ? format(cursor, "MMMM yyyy")
                : view === "week"
                  ? `${format(weekDays[0], "MMM d")} – ${format(weekDays[6], "MMM d, yyyy")}`
                  : format(cursor, "EEEE, MMM d, yyyy")}
            </h2>
            <Button variant="secondary" size="icon" onClick={() => navigate(1)} aria-label="Next">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCursor(new Date())}>
              Today
            </Button>
          </div>

          <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-[#0a1020] p-1">
            {(["month", "week", "day"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                  view === v ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {/* MONTH VIEW */}
          {view === "month" && (
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-7 border-b border-slate-800 pb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-px bg-slate-800/60 border border-slate-800/60 rounded-xl overflow-hidden mt-2">
                  {monthDays.map((day) => {
                    const dayEvs = events.filter((e) => isSameDay(new Date(e.startAt), day));
                    const isToday = isSameDay(day, new Date());
                    const inMonth = isSameMonth(day, cursor);
                    return (
                      <div
                        key={day.toISOString()}
                        className={cn(
                          "min-h-[104px] p-2 bg-[#0a1020] transition-colors",
                          !inMonth && "opacity-40"
                        )}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={cn(
                              "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                              isToday ? "bg-indigo-600 text-white" : "text-slate-400"
                            )}
                          >
                            {format(day, "d")}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {dayEvs.slice(0, 3).map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => openEvent(ev)}
                              className={cn(
                                "w-full truncate rounded-md px-1.5 py-1 text-left text-[11px] font-medium transition-colors cursor-pointer",
                                ev.status === "COMPLETED"
                                  ? "bg-emerald-500/15 text-emerald-300 line-through"
                                  : "bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30"
                              )}
                            >
                              {ev.title}
                            </button>
                          ))}
                          {dayEvs.length > 3 && (
                            <p className="text-[10px] text-slate-500 pl-1">
                              +{dayEvs.length - 3} more
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* WEEK VIEW */}
          {view === "week" && (
            <div className="grid gap-3 md:grid-cols-7">
              {weekDays.map((day) => {
                const evs = events.filter((e) => isSameDay(new Date(e.startAt), day));
                const isToday = isSameDay(day, new Date());
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "rounded-xl border p-3 min-h-[220px] bg-[#0a1020]",
                      isToday ? "border-indigo-500/50" : "border-slate-800"
                    )}
                  >
                    <div className="border-b border-slate-800/80 pb-2 mb-2">
                      <p className="text-[11px] uppercase text-slate-500">{format(day, "EEE")}</p>
                      <p className={cn("text-base font-semibold", isToday ? "text-indigo-300" : "text-white")}>
                        {format(day, "d")}
                      </p>
                    </div>
                    <div className="space-y-2">
                      {evs.length === 0 ? (
                        <p className="text-[11px] text-slate-600">No tasks</p>
                      ) : (
                        evs.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => openEvent(ev)}
                            className={cn(
                              "w-full rounded-lg border p-2 text-left text-xs transition-colors cursor-pointer",
                              ev.status === "COMPLETED"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                                : "border-indigo-500/30 bg-indigo-500/15 text-indigo-100"
                            )}
                          >
                            <p className="font-medium line-clamp-2">{ev.title}</p>
                            <p className="mt-1 text-[10px] opacity-80">
                              {format(new Date(ev.startAt), "h:mm a")} · {formatMinutes(ev.estimatedMinutes)}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* DAY VIEW */}
          {view === "day" && (
            <div className="space-y-3">
              {dayEvents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 bg-[#0a1020] py-16 text-center">
                  <CalendarDays className="mx-auto h-8 w-8 text-slate-600 mb-2" />
                  <p className="text-sm text-slate-400">No learning activities scheduled for this day.</p>
                </div>
              ) : (
                dayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-800 bg-[#0a1020] p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-indigo-300">
                          {format(new Date(ev.startAt), "h:mm a")}
                        </span>
                        <span className={cn("text-sm font-semibold", ev.status === "COMPLETED" ? "line-through text-slate-400" : "text-white")}>
                          {ev.title}
                        </span>
                        <Badge variant={ev.status === "COMPLETED" ? "success" : "default"}>
                          {ev.status}
                        </Badge>
                      </div>
                      {ev.description && (
                        <p className="mt-1 text-xs text-slate-400">{ev.description}</p>
                      )}
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3" /> {formatMinutes(ev.estimatedMinutes)} · {ev.eventType}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={() => handleToggleComplete(ev)}>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {ev.status === "COMPLETED" ? "Reopen" : "Complete"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openEvent(ev)}>
                        Edit
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Event Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleAddEvent} className="surface-elevated w-full max-w-md rounded-2xl p-6 space-y-4">
            <CardTitle>Schedule Learning Activity</CardTitle>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} required placeholder="e.g. Revise SQL Indexing" />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-700 bg-[#0b1222] px-3 text-sm text-slate-100"
              >
                {["STUDY", "PRACTICE", "CODING", "PROJECT", "REVISION", "ASSESSMENT", "DEADLINE"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Start Date &amp; Time</Label>
                <Input type="datetime-local" value={formStart} onChange={(e) => setFormStart(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Duration (min)</Label>
                <Input type="number" min={15} max={480} value={formMins} onChange={(e) => setFormMins(Number(e.target.value))} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes (optional)</Label>
              <Textarea rows={2} value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
              <Button type="submit">Add to Calendar</Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit / Reschedule Event Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleReschedule} className="surface-elevated w-full max-w-md rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold text-white">Manage Activity</h3>
                <CardDescription>
                  {selectedEvent.roadmapTaskId ? "Synced with Learning Roadmap" : "Custom Calendar Event"}
                </CardDescription>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(selectedEvent.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                title="Delete event"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Start Time</Label>
                <Input type="datetime-local" value={formStart} onChange={(e) => setFormStart(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Minutes</Label>
                <Input type="number" min={15} max={480} value={formMins} onChange={(e) => setFormMins(Number(e.target.value))} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={2} value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-1">
              <Button
                type="button"
                variant={selectedEvent.status === "COMPLETED" ? "secondary" : "success"}
                onClick={() => handleToggleComplete(selectedEvent)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {selectedEvent.status === "COMPLETED" ? "Mark Pending" : "Mark Complete"}
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setSelectedEvent(null)}>
                  Close
                </Button>
                <Button type="submit">Save</Button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
