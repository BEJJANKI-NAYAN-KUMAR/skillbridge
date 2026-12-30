export type SkillCategory = "Bot / Beginner" | "Average" | "Good" | "Pro";

export const SKILL_BANDS: Array<{
  min: number;
  max: number;
  label: SkillCategory;
  shortLabel: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  description: string;
}> = [
  {
    min: 0,
    max: 39,
    label: "Bot / Beginner",
    shortLabel: "Beginner",
    color: "#f43f5e",
    bgClass: "bg-rose-500/15",
    textClass: "text-rose-300",
    borderClass: "border-rose-500/30",
    description: "Needs foundational concepts and guided practice.",
  },
  {
    min: 40,
    max: 59,
    label: "Average",
    shortLabel: "Average",
    color: "#f59e0b",
    bgClass: "bg-amber-500/15",
    textClass: "text-amber-300",
    borderClass: "border-amber-500/30",
    description: "Understands core ideas; needs consistency on edge cases.",
  },
  {
    min: 60,
    max: 79,
    label: "Good",
    shortLabel: "Good",
    color: "#38bdf8",
    bgClass: "bg-sky-500/15",
    textClass: "text-sky-300",
    borderClass: "border-sky-500/30",
    description: "Solid command of core concepts; ready for deeper mastery.",
  },
  {
    min: 80,
    max: 100,
    label: "Pro",
    shortLabel: "Pro",
    color: "#10b981",
    bgClass: "bg-emerald-500/15",
    textClass: "text-emerald-300",
    borderClass: "border-emerald-500/30",
    description: "Strong mastery across fundamentals and problem solving.",
  },
];

export function classifySkill(score: number): SkillCategory {
  const s = Math.max(0, Math.min(100, score));
  if (s >= 80) return "Pro";
  if (s >= 60) return "Good";
  if (s >= 40) return "Average";
  return "Bot / Beginner";
}

export function getSkillBand(score: number) {
  const label = classifySkill(score);
  return SKILL_BANDS.find((b) => b.label === label) ?? SKILL_BANDS[0];
}

export interface SupportedLanguage {
  id: string;
  label: string;
  monacoLang: string;
  judge0Id: number;
  extension: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { id: "python", label: "Python 3", monacoLang: "python", judge0Id: 71, extension: "py" },
  { id: "javascript", label: "JavaScript (Node)", monacoLang: "javascript", judge0Id: 63, extension: "js" },
  { id: "java", label: "Java", monacoLang: "java", judge0Id: 62, extension: "java" },
  { id: "cpp", label: "C++ (GCC)", monacoLang: "cpp", judge0Id: 54, extension: "cpp" },
  { id: "c", label: "C (GCC)", monacoLang: "c", judge0Id: 50, extension: "c" },
];

export function getLanguageById(id: string): SupportedLanguage {
  return SUPPORTED_LANGUAGES.find((l) => l.id === id) ?? SUPPORTED_LANGUAGES[0];
}

export const ASSESSMENT_CONFIG = {
  MIN_DURATION_MINUTES: 30,
  MAX_DURATION_MINUTES: 180,
  EXACT_MCQ_COUNT: 10,
  EXACT_CODING_COUNT: 2,
  MCQ_WEIGHT: 0.5,
  CODING_WEIGHT: 0.5,
  DEFAULT_DURATION_MINUTES: 45,
};

export interface DomainSeedMeta {
  slug: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  subtopics: string[];
}

export const DOMAIN_LIST: DomainSeedMeta[] = [
  {
    slug: "programming",
    name: "Programming",
    category: "Core CS",
    description: "C, C++, Java, and Python fundamentals, memory, OOP, and standard libraries.",
    icon: "Code2",
    subtopics: ["C Fundamentals", "C++ & STL", "Java & JVM", "Python Core", "OOP Principles", "Memory Management"],
  },
  {
    slug: "web-development",
    name: "Web Development",
    category: "Engineering",
    description: "HTML, CSS, JavaScript, TypeScript, React, Next.js, REST APIs, and web security.",
    icon: "Globe",
    subtopics: ["HTML & Semantics", "CSS & Layout", "JavaScript & Async", "React & State", "APIs & HTTP", "Web Performance"],
  },
  {
    slug: "dsa",
    name: "Data Structures & Algorithms",
    category: "Core CS",
    description: "Arrays, linked lists, trees, graphs, dynamic programming, greedy, and complexity.",
    icon: "GitBranch",
    subtopics: ["Arrays & Strings", "Linked Lists & Stacks", "Trees & Heaps", "Graphs & BFS/DFS", "Dynamic Programming", "Sorting & Searching"],
  },
  {
    slug: "dbms-sql",
    name: "DBMS & SQL",
    category: "Data",
    description: "Relational algebra, normalization, indexing, ACID transactions, and SQL queries.",
    icon: "Database",
    subtopics: ["SQL Queries & Joins", "Normalization", "Indexing & B-Trees", "Transactions & ACID", "Concurrency Control", "Schema Design"],
  },
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    category: "AI & Data",
    description: "Search algorithms, heuristics, knowledge representation, LLMs, and prompt engineering.",
    icon: "BrainCircuit",
    subtopics: ["Search Algorithms", "Knowledge & Logic", "Heuristics & A*", "NLP & Transformers", "LLM Systems", "AI Ethics & Safety"],
  },
  {
    slug: "machine-learning",
    name: "Machine Learning",
    category: "AI & Data",
    description: "Supervised and unsupervised learning, regularization, evaluation metrics, and neural nets.",
    icon: "Sparkles",
    subtopics: ["Regression & Classification", "Model Evaluation", "Overfitting & Regularization", "Ensemble Methods", "Clustering & PCA", "Neural Networks"],
  },
  {
    slug: "data-science",
    name: "Data Science",
    category: "AI & Data",
    description: "Statistics, probability, exploratory data analysis, Pandas, visualization, and A/B testing.",
    icon: "BarChart3",
    subtopics: ["Probability & Stats", "Hypothesis Testing", "Data Cleaning & EDA", "Feature Engineering", "Visualization", "A/B Testing"],
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    category: "Systems",
    description: "OWASP Top 10, cryptography, authentication, network defense, and threat modeling.",
    icon: "ShieldCheck",
    subtopics: ["OWASP & AppSec", "Cryptography", "Auth & Access Control", "Network Security", "Threat Modeling", "Incident Response"],
  },
  {
    slug: "cloud-computing",
    name: "Cloud Computing",
    category: "Infrastructure",
    description: "IaaS/PaaS/SaaS, Docker, Kubernetes, serverless, CI/CD, and distributed resilience.",
    icon: "Cloud",
    subtopics: ["Cloud Models & IAM", "Containers & Docker", "Kubernetes Basics", "Serverless & Scaling", "CI/CD Pipelines", "Reliability & Caching"],
  },
  {
    slug: "operating-systems",
    name: "Operating Systems",
    category: "Core CS",
    description: "Processes, threads, CPU scheduling, synchronization, deadlocks, memory, and file systems.",
    icon: "Cpu",
    subtopics: ["Processes & Threads", "CPU Scheduling", "Synchronization", "Deadlocks", "Virtual Memory", "File Systems"],
  },
  {
    slug: "computer-networks",
    name: "Computer Networks",
    category: "Core CS",
    description: "OSI/TCP-IP layers, IP addressing, routing, TCP/UDP, HTTP/HTTPS, DNS, and TLS.",
    icon: "Network",
    subtopics: ["OSI & TCP/IP", "IP & Subnetting", "TCP vs UDP", "HTTP & DNS", "TLS & Handshakes", "Routing & NAT"],
  },
];
