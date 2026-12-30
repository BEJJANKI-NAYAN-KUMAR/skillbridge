"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Flag,
  Loader2,
  Play,
  Save,
  Send,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SUPPORTED_LANGUAGES, getLanguageById } from "@/lib/constants";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] items-center justify-center rounded-xl border border-slate-800 bg-[#0b1120] text-sm text-slate-400">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading Monaco editor...
    </div>
  ),
});

interface TestCaseView {
  index: number;
  description: string;
  isHidden: boolean;
  input: string;
  expectedOutput: string;
}

interface TestResultView {
  index: number;
  description: string;
  isHidden: boolean;
  passed: boolean;
  status: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  stderr: string;
  compileOutput: string;
}

interface QuestionView {
  assessmentQuestionId: string;
  orderIndex: number;
  type: "MCQ" | "CODING";
  domainName: string;
  subtopic: string;
  difficulty: string;
  title: string;
  prompt: string;
  points: number;
  options: string[];
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  starterCode: Record<string, string>;
  testCases: TestCaseView[];
  savedAnswer: {
    selectedOptionIndex: number | null;
    isFlagged: boolean;
  } | null;
  latestSubmission: {
    language: string;
    sourceCode: string;
    status: string;
    passedCount: number;
    totalCount: number;
    scorePercent: number | null;
    executionProvider: string;
    stdout: string;
    stderr: string;
    compileOutput: string;
    testResults: TestResultView[];
    isFinal: boolean;
  } | null;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function AssessmentRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = String(params.id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [secondsLeft, setSecondsLeft] = useState<number>(1800);
  const [questions, setQuestions] = useState<QuestionView[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [judge0Configured, setJudge0Configured] = useState(false);

  // Local state synced with backend
  const [answers, setAnswers] = useState<Record<string, { selectedOptionIndex: number | null; isFlagged: boolean }>>({});
  const [codeMap, setCodeMap] = useState<Record<string, { language: string; sourceCode: string }>>({});
  const [codeOutputs, setCodeOutputs] = useState<Record<string, { status: string; message: string; stderr: string; compileOutput: string; testResults: TestResultView[]; executionProvider: string }>>({});

  const [savingStatus, setSavingStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [codeBusy, setCodeBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const autoSubmittedRef = useRef(false);

  const submitAssessment = useCallback(async () => {
    if (submitting || autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/submit`, {
        method: "POST",
      });
      if (res.ok) {
        router.push(`/assessments/${assessmentId}/result`);
      } else {
        autoSubmittedRef.current = false;
        setError("Failed to submit assessment. Please try again.");
      }
    } catch {
      autoSubmittedRef.current = false;
      setError("Network error submitting assessment.");
    } finally {
      setSubmitting(false);
    }
  }, [assessmentId, router, submitting]);

  // Initial load / recovery after refresh
  useEffect(() => {
    fetch(`/api/assessments/${assessmentId}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Could not load assessment.");
        }
        return res.json();
      })
      .then((data) => {
        if (data.assessment.status !== "IN_PROGRESS") {
          router.replace(`/assessments/${assessmentId}/result`);
          return;
        }
        setTitle(data.assessment.title);
        setExpiresAt(data.assessment.expiresAt);
        setJudge0Configured(Boolean(data.judge0Configured));
        setQuestions(data.questions);
        setCurrentIndex(data.assessment.currentQuestionIndex || 0);

        const initialAns: Record<string, { selectedOptionIndex: number | null; isFlagged: boolean }> = {};
        const initialCode: Record<string, { language: string; sourceCode: string }> = {};
        const initialOut: typeof codeOutputs = {};

        for (const q of data.questions as QuestionView[]) {
          if (q.savedAnswer) {
            initialAns[q.assessmentQuestionId] = {
              selectedOptionIndex: q.savedAnswer.selectedOptionIndex,
              isFlagged: q.savedAnswer.isFlagged,
            };
          }
          if (q.type === "CODING") {
            const lang = q.latestSubmission?.language || "python";
            const src =
              q.latestSubmission?.sourceCode ??
              q.starterCode[lang] ??
              q.starterCode.python ??
              "";
            initialCode[q.assessmentQuestionId] = { language: lang, sourceCode: src };
            if (q.latestSubmission && q.latestSubmission.status !== "SAVED") {
              initialOut[q.assessmentQuestionId] = {
                status: q.latestSubmission.status,
                message:
                  q.latestSubmission.executionProvider === "judge0"
                    ? `${q.latestSubmission.passedCount}/${q.latestSubmission.totalCount} test cases passed.`
                    : "Saved without execution (Judge0 not configured).",
                stderr: q.latestSubmission.stderr,
                compileOutput: q.latestSubmission.compileOutput,
                testResults: q.latestSubmission.testResults || [],
                executionProvider: q.latestSubmission.executionProvider,
              };
            }
          }
        }
        setAnswers(initialAns);
        setCodeMap(initialCode);
        setCodeOutputs(initialOut);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [assessmentId, router]);

  // Live countdown timer with automatic submit on expiry
  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, diff));
      if (diff <= 0 && !autoSubmittedRef.current) {
        submitAssessment();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, submitAssessment]);

  async function saveMcqAnswer(
    aqId: string,
    selectedOptionIndex?: number | null,
    isFlagged?: boolean,
    nextIdx?: number
  ) {
    setSavingStatus("saving");
    const prev = answers[aqId] ?? { selectedOptionIndex: null, isFlagged: false };
    const merged = {
      selectedOptionIndex:
        selectedOptionIndex !== undefined ? selectedOptionIndex : prev.selectedOptionIndex,
      isFlagged: isFlagged !== undefined ? isFlagged : prev.isFlagged,
    };
    setAnswers((p) => ({ ...p, [aqId]: merged }));

    try {
      await fetch(`/api/assessments/${assessmentId}/answer`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentQuestionId: aqId,
          selectedOptionIndex: merged.selectedOptionIndex,
          isFlagged: merged.isFlagged,
          ...(nextIdx !== undefined ? { currentQuestionIndex: nextIdx } : {}),
        }),
      });
      setSavingStatus("saved");
    } catch {
      setSavingStatus("idle");
    }
  }

  async function handleCodingAction(action: "save" | "run" | "submit") {
    const q = questions[currentIndex];
    if (!q || q.type !== "CODING") return;
    const entry = codeMap[q.assessmentQuestionId];
    if (!entry) return;

    setCodeBusy(true);
    setSavingStatus("saving");
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/coding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentQuestionId: q.assessmentQuestionId,
          language: entry.language,
          sourceCode: entry.sourceCode,
          action,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Code action failed.");
        return;
      }
      setSavingStatus("saved");
      if (action !== "save" && data.submission) {
        setCodeOutputs((prev) => ({
          ...prev,
          [q.assessmentQuestionId]: {
            status: data.submission.status,
            message: data.message,
            stderr: data.submission.stderr || "",
            compileOutput: data.submission.compileOutput || "",
            testResults: data.submission.testResults || [],
            executionProvider: data.submission.executionProvider || "none",
          },
        }));
      }
    } catch {
      setError("Network error while processing code.");
    } finally {
      setCodeBusy(false);
    }
  }

  function handleLanguageChange(q: QuestionView, newLang: string) {
    const starter = q.starterCode[newLang] || q.starterCode.python || "";
    setCodeMap((prev) => ({
      ...prev,
      [q.assessmentQuestionId]: { language: newLang, sourceCode: starter },
    }));
  }

  if (loading) {
    return (
      <div className="flex h-80 flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        <p className="text-sm text-slate-400">Loading your assessment...</p>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center">
        <p className="text-sm text-rose-300">{error}</p>
        <Button className="mt-4" variant="secondary" onClick={() => router.push("/assessments")}>
          Back to Assessments
        </Button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const mcqQuestions = questions.filter((q) => q.type === "MCQ");
  const codingQuestions = questions.filter((q) => q.type === "CODING");
  const answeredMcqCount = mcqQuestions.filter(
    (q) =>
      answers[q.assessmentQuestionId]?.selectedOptionIndex !== null &&
      answers[q.assessmentQuestionId]?.selectedOptionIndex !== undefined
  ).length;
  const savedCodingCount = codingQuestions.filter(
    (q) => (codeMap[q.assessmentQuestionId]?.sourceCode || "").trim().length > 0
  ).length;
  const isLowTime = secondsLeft < 300;

  return (
    <div className="space-y-4">
      {/* Top Assessment Bar */}
      <div className="surface-elevated sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{title}</p>
          <p className="text-xs text-slate-400">
            {answeredMcqCount}/{mcqQuestions.length} MCQs answered · {savedCodingCount}/
            {codingQuestions.length} Coding drafted
            {savingStatus === "saving" && " · Saving..."}
            {savingStatus === "saved" && " · Saved"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-mono text-sm font-semibold",
              isLowTime
                ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                : "border-slate-700 bg-[#0a1020] text-slate-100"
            )}
          >
            <Clock className="h-4 w-4" />
            {formatTimer(secondsLeft)}
          </div>
          <Button
            onClick={() => setShowConfirmModal(true)}
            disabled={submitting}
            size="sm"
            variant="success"
          >
            <Send className="h-3.5 w-3.5" /> Submit Test
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Main Question Area */}
        <div className="lg:col-span-9 space-y-4">
          {currentQ && currentQ.type === "MCQ" && (
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">MCQ {currentIndex + 1} of 10</Badge>
                    <Badge variant="secondary">{currentQ.domainName}</Badge>
                    <Badge variant="secondary">{currentQ.subtopic}</Badge>
                    <Badge
                      variant={
                        currentQ.difficulty === "ADVANCED"
                          ? "danger"
                          : currentQ.difficulty === "INTERMEDIATE"
                            ? "warning"
                            : "success"
                      }
                    >
                      {currentQ.difficulty}
                    </Badge>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      saveMcqAnswer(
                        currentQ.assessmentQuestionId,
                        undefined,
                        !answers[currentQ.assessmentQuestionId]?.isFlagged
                      )
                    }
                    className={cn(
                      answers[currentQ.assessmentQuestionId]?.isFlagged && "text-amber-300"
                    )}
                  >
                    <Flag className="h-4 w-4" />
                    {answers[currentQ.assessmentQuestionId]?.isFlagged ? "Flagged" : "Flag"}
                  </Button>
                </div>

                <h2 className="text-lg font-medium leading-relaxed text-white">
                  {currentQ.prompt}
                </h2>

                <div className="space-y-3">
                  {currentQ.options.map((opt, idx) => {
                    const selected =
                      answers[currentQ.assessmentQuestionId]?.selectedOptionIndex === idx;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          saveMcqAnswer(currentQ.assessmentQuestionId, idx, undefined, currentIndex)
                        }
                        className={cn(
                          "w-full flex items-center gap-3.5 rounded-xl border p-4 text-left text-sm transition-all cursor-pointer",
                          selected
                            ? "border-indigo-500 bg-indigo-600/20 text-white shadow-sm"
                            : "border-slate-800 bg-[#0a1020] text-slate-300 hover:border-slate-700 hover:bg-slate-800/50"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold",
                            selected
                              ? "bg-indigo-500 text-white"
                              : "bg-slate-800 text-slate-400"
                          )}
                        >
                          {letter}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {currentQ && currentQ.type === "CODING" && (
            <div className="space-y-4">
              {!judge0Configured && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                  <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Remote code execution is not configured (Judge0 credentials missing)
                    </p>
                    <p className="mt-1 text-amber-200/80">
                      For security, SkillBridge never executes untrusted code on the main web
                      server. You can still write and submit your solution in the Monaco editor to
                      save it for review — results will clearly indicate that automated test
                      execution was not verified. Configure <code className="text-amber-100">JUDGE0_API_URL</code> in{" "}
                      <code className="text-amber-100">.env</code> to enable live test execution.
                    </p>
                  </div>
                </div>
              )}

              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">
                      <Code2 className="h-3 w-3" /> Coding {currentIndex - 9} of 2
                    </Badge>
                    <Badge variant="secondary">{currentQ.domainName}</Badge>
                    <Badge variant="warning">{currentQ.difficulty}</Badge>
                  </div>
                  <h2 className="text-xl font-semibold text-white">{currentQ.title}</h2>
                  <p className="text-sm leading-relaxed text-slate-300">{currentQ.prompt}</p>

                  <div className="grid gap-3 sm:grid-cols-3 text-xs pt-2">
                    <div className="rounded-lg border border-slate-800 bg-[#0a1020] p-3">
                      <p className="font-semibold text-slate-400 uppercase mb-1">Input Format</p>
                      <p className="text-slate-300">{currentQ.inputFormat}</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-[#0a1020] p-3">
                      <p className="font-semibold text-slate-400 uppercase mb-1">Output Format</p>
                      <p className="text-slate-300">{currentQ.outputFormat}</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-[#0a1020] p-3">
                      <p className="font-semibold text-slate-400 uppercase mb-1">Constraints</p>
                      <p className="font-mono text-slate-300">{currentQ.constraints}</p>
                    </div>
                  </div>

                  {/* Sample Visible Test Cases */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Test Cases ({currentQ.testCases.filter((t) => !t.isHidden).length} visible ·{" "}
                      {currentQ.testCases.filter((t) => t.isHidden).length} hidden)
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {currentQ.testCases
                        .filter((tc) => !tc.isHidden)
                        .map((tc) => (
                          <div
                            key={tc.index}
                            className="rounded-xl border border-slate-800 bg-[#0a1020] p-3 text-xs font-mono"
                          >
                            <p className="font-sans text-[11px] font-medium text-slate-400 mb-1.5">
                              Case #{tc.index}: {tc.description}
                            </p>
                            <div className="text-slate-300">
                              <span className="text-slate-500">In: </span>
                              <span className="whitespace-pre-wrap">{tc.input}</span>
                            </div>
                            <div className="mt-1 text-emerald-300">
                              <span className="text-slate-500">Out: </span>
                              <span className="whitespace-pre-wrap">{tc.expectedOutput}</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Monaco Code Editor Card */}
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0a1020] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <label htmlFor="lang-select" className="text-xs text-slate-400">
                      Language:
                    </label>
                    <select
                      id="lang-select"
                      value={codeMap[currentQ.assessmentQuestionId]?.language || "python"}
                      onChange={(e) => handleLanguageChange(currentQ, e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={codeBusy}
                      onClick={() => handleCodingAction("save")}
                    >
                      <Save className="h-3.5 w-3.5" /> Save Draft
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={codeBusy || !judge0Configured}
                      title={!judge0Configured ? "Configure JUDGE0_API_URL to run code remotely" : "Run visible test cases"}
                      onClick={() => handleCodingAction("run")}
                    >
                      {codeBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      Run Code
                    </Button>
                    <Button
                      size="sm"
                      disabled={codeBusy}
                      onClick={() => handleCodingAction("submit")}
                    >
                      <Send className="h-3.5 w-3.5" /> Submit Code
                    </Button>
                  </div>
                </div>

                <div className="border-b border-slate-800">
                  <MonacoEditor
                    height="360px"
                    language={
                      getLanguageById(codeMap[currentQ.assessmentQuestionId]?.language || "python")
                        .monacoLang
                    }
                    theme="vs-dark"
                    value={codeMap[currentQ.assessmentQuestionId]?.sourceCode ?? ""}
                    onChange={(value) => {
                      const aqId = currentQ.assessmentQuestionId;
                      setCodeMap((prev) => ({
                        ...prev,
                        [aqId]: {
                          language: prev[aqId]?.language || "python",
                          sourceCode: value ?? "",
                        },
                      }));
                    }}
                    options={{
                      fontSize: 14,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      padding: { top: 12, bottom: 12 },
                    }}
                  />
                </div>

                {/* Output / Evaluation Panel */}
                {codeOutputs[currentQ.assessmentQuestionId] && (
                  <div className="p-4 bg-[#090e1c] space-y-3 text-xs">
                    {(() => {
                      const out = codeOutputs[currentQ.assessmentQuestionId];
                      return (
                        <>
                          <div className="flex items-center gap-2">
                            {out.status === "PASSED" ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : out.status === "UNVERIFIED_NO_EXECUTOR" ? (
                              <AlertTriangle className="h-4 w-4 text-amber-400" />
                            ) : (
                              <XCircle className="h-4 w-4 text-rose-400" />
                            )}
                            <span className="font-semibold text-white">{out.status}</span>
                            <span className="text-slate-400">— {out.message}</span>
                          </div>

                          {out.compileOutput && (
                            <pre className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 font-mono text-rose-200 whitespace-pre-wrap overflow-x-auto">
                              {out.compileOutput}
                            </pre>
                          )}
                          {out.stderr && (
                            <pre className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 font-mono text-rose-200 whitespace-pre-wrap overflow-x-auto">
                              {out.stderr}
                            </pre>
                          )}

                          {out.testResults.length > 0 && (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {out.testResults.map((tr) => (
                                <div
                                  key={tr.index}
                                  className={cn(
                                    "rounded-lg border p-2.5",
                                    tr.passed
                                      ? "border-emerald-500/30 bg-emerald-500/10"
                                      : "border-rose-500/30 bg-rose-500/10"
                                  )}
                                >
                                  <div className="flex items-center justify-between font-medium">
                                    <span>
                                      Case #{tr.index}: {tr.description}
                                    </span>
                                    <span className={tr.passed ? "text-emerald-300" : "text-rose-300"}>
                                      {tr.status}
                                    </span>
                                  </div>
                                  {!tr.isHidden && (
                                    <div className="mt-1 font-mono text-[11px] text-slate-300">
                                      Expected: {tr.expectedOutput} · Got: {tr.actualOutput || "(empty)"}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Previous / Next Bar */}
          <div className="flex items-center justify-between">
            <Button
              variant="secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            {currentIndex < questions.length - 1 ? (
              <Button onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="success" onClick={() => setShowConfirmModal(true)}>
                Review &amp; Submit <Send className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <div className="lg:col-span-3">
          <Card className="sticky top-24">
            <CardContent className="p-4 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  MCQ Questions (10)
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {mcqQuestions.map((q) => {
                    const ans = answers[q.assessmentQuestionId];
                    const isAnswered =
                      ans?.selectedOptionIndex !== null && ans?.selectedOptionIndex !== undefined;
                    const isFlagged = ans?.isFlagged;
                    const active = currentIndex === q.orderIndex;
                    return (
                      <button
                        key={q.assessmentQuestionId}
                        type="button"
                        onClick={() => setCurrentIndex(q.orderIndex)}
                        className={cn(
                          "relative h-9 rounded-lg border text-xs font-semibold transition-all cursor-pointer",
                          active
                            ? "border-indigo-400 bg-indigo-600 text-white ring-2 ring-indigo-500/40"
                            : isAnswered
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                              : "border-slate-800 bg-[#0a1020] text-slate-400 hover:border-slate-600"
                        )}
                      >
                        {q.orderIndex + 1}
                        {isFlagged && (
                          <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Coding Problems (2)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {codingQuestions.map((q, idx) => {
                    const active = currentIndex === q.orderIndex;
                    const out = codeOutputs[q.assessmentQuestionId];
                    return (
                      <button
                        key={q.assessmentQuestionId}
                        type="button"
                        onClick={() => setCurrentIndex(q.orderIndex)}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer",
                          active
                            ? "border-indigo-400 bg-indigo-600 text-white"
                            : out?.status === "PASSED"
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                              : out
                                ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                                : "border-slate-800 bg-[#0a1020] text-slate-300 hover:border-slate-600"
                        )}
                      >
                        <div className="flex items-center gap-1.5">
                          <Code2 className="h-3.5 w-3.5" /> Problem {idx + 1}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 space-y-1.5 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/40 border border-emerald-500/60" />
                  Answered
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0a1020] border border-slate-700" />
                  Unanswered
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Flagged for review
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirm Submission Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="surface-elevated w-full max-w-md rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-semibold text-white">Submit Assessment?</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Once submitted, your answers are locked and evaluated immediately.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">MCQs Answered</span>
                <span className="font-semibold text-white">
                  {answeredMcqCount} / {mcqQuestions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">MCQs Unanswered</span>
                <span
                  className={cn(
                    "font-semibold",
                    mcqQuestions.length - answeredMcqCount > 0 ? "text-amber-300" : "text-emerald-300"
                  )}
                >
                  {mcqQuestions.length - answeredMcqCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Time Remaining</span>
                <span className="font-mono text-white">{formatTimer(secondsLeft)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
              >
                Keep Working
              </Button>
              <Button variant="success" onClick={submitAssessment} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Evaluating...
                  </>
                ) : (
                  "Confirm & Submit"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
