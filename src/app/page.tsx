import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Map as MapIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";

const STEPS = [
  {
    num: "01",
    title: "Select Career Domains",
    desc: "Pick from 11 core CS, AI, Data, Cloud, Web, and Cybersecurity domains with structured subtopics.",
  },
  {
    num: "02",
    title: "Take Verified Assessments",
    desc: "Every test pairs 10 verified MCQs and 2 coding problems from our built-in 660-item question bank.",
  },
  {
    num: "03",
    title: "Map Real Skill Gaps",
    desc: "Paste any target job description to compare required skills directly against your assessment evidence.",
  },
  {
    num: "04",
    title: "Follow Roadmap & Track Growth",
    desc: "Complete phased tasks synced with your study calendar, consult the AI Assistant, and retake to measure delta.",
  },
];

const FEATURES = [
  {
    icon: ClipboardCheck,
    title: "Structured Question Bank",
    desc: "550 verified MCQs and 110 coding problems stored locally in SQLite for instant, reliable assessments — no random AI hallucinations.",
  },
  {
    icon: Code2,
    title: "Monaco Coding Workspace",
    desc: "Solve programming challenges with syntax highlighting, multi-language support, and honest Judge0 remote execution integration.",
  },
  {
    icon: Briefcase,
    title: "Evidence-Based Gap Analysis",
    desc: "Categorizes requirements into Skills You Have, Skills to Improve, and Missing Skills without ever assuming unassessed mastery.",
  },
  {
    icon: MapIcon,
    title: "Personalised Learning Roadmap",
    desc: "3-phase action plans with topics, estimated study durations, mini-projects, and bidirectional progress tracking.",
  },
  {
    icon: CalendarDays,
    title: "Interactive Study Calendar",
    desc: "Monthly, weekly, and daily views with automatic task distribution and instant rescheduling synced to your roadmap.",
  },
  {
    icon: Bot,
    title: "Data-Grounded AI Assistant",
    desc: "Answers questions using your actual scores, weak topics, career analyses, and roadmap tasks — never fabricated numbers.",
  },
];

export default async function LandingPage() {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-[#070b14]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#benefits" className="hover:text-white transition-colors">
              Skill Tiers
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            {session ? (
              <Button asChild size="sm">
                <Link href="/dashboard">
                  Open Dashboard <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="indigo-glow">
                  <Link href="/register">
                    Get Started <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/60">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.16),transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                Close the exact gaps between your skills and your target role.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                SkillBridge combines a verified 660-question assessment bank, Monaco coding tests,
                evidence-based career gap analysis, and a personalised roadmap synced to your
                learning calendar.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg" className="indigo-glow">
                  <Link href={session ? "/dashboard" : "/register"}>
                    {session ? "Go to Dashboard" : "Get Started Free"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/login">Sign In to Your Account</Link>
                </Button>
              </div>
              <div className="mt-9 grid grid-cols-3 gap-6 border-t border-slate-800/80 pt-7 max-w-lg">
                <div>
                  <div className="text-2xl font-semibold text-white">11</div>
                  <div className="text-xs text-slate-400">CS &amp; AI Domains</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-white">550+</div>
                  <div className="text-xs text-slate-400">Verified MCQs</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-white">110</div>
                  <div className="text-xs text-slate-400">Coding Problems</div>
                </div>
              </div>
            </div>

            {/* Clean SaaS Product Preview Card */}
            <div className="lg:col-span-5">
              <div className="surface-elevated rounded-2xl p-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
                      Assessment Snapshot
                    </p>
                    <p className="mt-1 text-base font-semibold text-white">
                      Full Stack Readiness Check
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    10 MCQ + 2 Code
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Skill Classification</span>
                    <span className="font-medium text-sky-300">Good (60–79%)</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-indigo-500 to-sky-400" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-3.5">
                      <p className="text-xs text-slate-400">MCQ Weight</p>
                      <p className="mt-1 text-xl font-semibold text-white">50%</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-3.5">
                      <p className="text-xs text-slate-400">Coding Weight</p>
                      <p className="mt-1 text-xl font-semibold text-white">50%</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Auto-saved state with refresh recovery</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Verified answer keys &amp; topic explanations</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span>Isolated student records &amp; transparent scoring</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            How It Works
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            From baseline assessment to measurable career readiness
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.num} className="surface-card rounded-2xl p-6 transition-transform duration-150 hover:-translate-y-0.5">
              <span className="font-mono text-xs font-semibold text-indigo-400">{s.num}</span>
              <h3 className="mt-3 text-base font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-slate-800/60 bg-[#090e1a]/70">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Built for honest evaluation and real learning momentum
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="surface-card rounded-2xl p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/25">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Skill Bands / Benefits */}
      <section id="benefits" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Transparent Classification
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Clear proficiency tiers backed by verified answers
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Every completed assessment classifies your performance into four calibrated tiers so
              you know exactly which subtopics need revision and which are ready for portfolio work.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <BarChart3 className="h-4 w-4 text-indigo-400" />
                Live Recharts analytics powered strictly by SQLite records
              </li>
              <li className="flex items-center gap-2.5">
                <Award className="h-4 w-4 text-indigo-400" />
                Separate account isolation with bcrypt hashing &amp; JWT sessions
              </li>
              <li className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Optional Gemini AI integration with honest deterministic fallbacks
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {[
              { tier: "Bot / Beginner", range: "0 – 39%", color: "text-rose-300", bar: "bg-rose-500 w-[30%]", desc: "Build core definitions and solve guided exercises." },
              { tier: "Average", range: "40 – 59%", color: "text-amber-300", bar: "bg-amber-500 w-[52%]", desc: "Solid intuition; close conceptual gaps and edge cases." },
              { tier: "Good", range: "60 – 79%", color: "text-sky-300", bar: "bg-sky-500 w-[72%]", desc: "Job-ready foundation; focus on applied mini-projects." },
              { tier: "Pro", range: "80 – 100%", color: "text-emerald-300", bar: "bg-emerald-500 w-[92%]", desc: "Strong mastery across fundamentals and problem solving." },
            ].map((b) => (
              <div key={b.tier} className="surface-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${b.color}`}>{b.tier}</span>
                  <span className="font-mono text-xs text-slate-400">{b.range}</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className={`h-full rounded-full ${b.bar}`} />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="surface-elevated rounded-3xl p-8 sm:p-12 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Start measuring your real learning progress today
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
            Create your free student account, pick your career domains, and complete your first
            10-MCQ + 2-Coding SkillBridge assessment in minutes.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="indigo-glow">
              <Link href="/register">
                Create Free Account <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-xs text-slate-500">
            SkillBridge — AI-Powered Personalised Learning Gap Identifier. Built with Next.js,
            Prisma, SQLite &amp; Gemini API.
          </p>
        </div>
      </footer>
    </div>
  );
}
