import { getLanguageById } from "./constants";

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  description?: string;
}

export interface TestCaseResult {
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
  time?: string | null;
  memory?: number | null;
}

export interface ExecutionResponse {
  available: boolean;
  provider: "judge0" | "none";
  status: "PASSED" | "PARTIAL" | "FAILED" | "COMPILE_ERROR" | "UNVERIFIED_NO_EXECUTOR";
  passedCount: number;
  totalCount: number;
  scorePercent: number | null;
  stdout: string;
  stderr: string;
  compileOutput: string;
  testResults: TestCaseResult[];
  message: string;
}

export function isJudge0Configured(): boolean {
  const url = process.env.JUDGE0_API_URL?.trim();
  return Boolean(url);
}

function normalizeOutput(str: string | null | undefined): string {
  return (str ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

export async function runWithJudge0(
  sourceCode: string,
  languageId: string,
  testCases: TestCase[]
): Promise<ExecutionResponse> {
  const baseUrl = process.env.JUDGE0_API_URL?.trim().replace(/\/$/, "");
  const apiKey = process.env.JUDGE0_API_KEY?.trim();
  const apiHost = process.env.JUDGE0_API_HOST?.trim();

  if (!baseUrl) {
    return {
      available: false,
      provider: "none",
      status: "UNVERIFIED_NO_EXECUTOR",
      passedCount: 0,
      totalCount: testCases.length,
      scorePercent: null,
      stdout: "",
      stderr: "",
      compileOutput: "",
      testResults: [],
      message:
        "Judge0 code execution service is not configured (JUDGE0_API_URL missing). Your code is saved for review, but test cases were NOT executed on this server.",
    };
  }

  const lang = getLanguageById(languageId);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey) {
    headers["X-RapidAPI-Key"] = apiKey;
    if (apiHost) {
      headers["X-RapidAPI-Host"] = apiHost;
    }
  }

  const testResults: TestCaseResult[] = [];
  let passedCount = 0;
  let firstCompileOutput = "";
  let firstStderr = "";
  let firstStdout = "";

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      const res = await fetch(`${baseUrl}/submissions?base64_encoded=false&wait=true`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: lang.judge0Id,
          stdin: tc.input,
          expected_output: tc.expectedOutput,
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        return {
          available: true,
          provider: "judge0",
          status: "FAILED",
          passedCount,
          totalCount: testCases.length,
          scorePercent: 0,
          stdout: firstStdout,
          stderr: `Judge0 request failed (${res.status}): ${errText.slice(0, 300)}`,
          compileOutput: firstCompileOutput,
          testResults,
          message: `Judge0 returned HTTP ${res.status}. Verify JUDGE0_API_URL and credentials.`,
        };
      }

      const data = await res.json();
      const stdout = normalizeOutput(data.stdout);
      const expected = normalizeOutput(tc.expectedOutput);
      const stderr = data.stderr ?? "";
      const compileOutput = data.compile_output ?? "";
      const statusId: number = data.status?.id ?? 0;
      const statusDesc: string = data.status?.description ?? "Unknown";

      if (!firstStdout && stdout) firstStdout = stdout;
      if (!firstStderr && stderr) firstStderr = stderr;
      if (!firstCompileOutput && compileOutput) firstCompileOutput = compileOutput;

      if (statusId === 6) {
        // Compilation Error
        testResults.push({
          index: i + 1,
          description: tc.description || `Test case ${i + 1}`,
          isHidden: Boolean(tc.isHidden),
          passed: false,
          status: "Compilation Error",
          input: tc.isHidden ? "[Hidden]" : tc.input,
          expectedOutput: tc.isHidden ? "[Hidden]" : tc.expectedOutput,
          actualOutput: "",
          stderr,
          compileOutput,
          time: data.time,
          memory: data.memory,
        });
        return {
          available: true,
          provider: "judge0",
          status: "COMPILE_ERROR",
          passedCount: 0,
          totalCount: testCases.length,
          scorePercent: 0,
          stdout: firstStdout,
          stderr,
          compileOutput,
          testResults,
          message: "Compilation failed. Review the compiler output below.",
        };
      }

      const passed = statusId === 3 || (statusId !== 5 && statusId !== 11 && stdout === expected && !stderr);
      if (passed) passedCount++;

      testResults.push({
        index: i + 1,
        description: tc.description || `Test case ${i + 1}`,
        isHidden: Boolean(tc.isHidden),
        passed,
        status: passed ? "Accepted" : statusDesc,
        input: tc.isHidden ? "[Hidden]" : tc.input,
        expectedOutput: tc.isHidden ? "[Hidden]" : tc.expectedOutput,
        actualOutput: tc.isHidden ? (passed ? "[Matched]" : "[Mismatch]") : stdout,
        stderr,
        compileOutput,
        time: data.time,
        memory: data.memory,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Network error";
      return {
        available: true,
        provider: "judge0",
        status: "FAILED",
        passedCount,
        totalCount: testCases.length,
        scorePercent: testCases.length > 0 ? Math.round((passedCount / testCases.length) * 100) : 0,
        stdout: firstStdout,
        stderr: `Execution service error: ${msg}`,
        compileOutput: firstCompileOutput,
        testResults,
        message: `Could not reach Judge0 execution service: ${msg}`,
      };
    }
  }

  const totalCount = testCases.length;
  const scorePercent = totalCount > 0 ? Math.round((passedCount / totalCount) * 1000) / 10 : 0;
  const status =
    passedCount === totalCount && totalCount > 0
      ? "PASSED"
      : passedCount > 0
        ? "PARTIAL"
        : "FAILED";

  return {
    available: true,
    provider: "judge0",
    status,
    passedCount,
    totalCount,
    scorePercent,
    stdout: firstStdout,
    stderr: firstStderr,
    compileOutput: firstCompileOutput,
    testResults,
    message:
      status === "PASSED"
        ? `All ${totalCount} test cases passed!`
        : `${passedCount} of ${totalCount} test cases passed.`,
  };
}
