export type Difficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface McqSeed {
  code: string;
  domainSlug: string;
  subtopic: string;
  difficulty: Difficulty;
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface CodingTestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  description: string;
}

export interface CodingSeed {
  code: string;
  domainSlug: string;
  subtopic: string;
  difficulty: Difficulty;
  title: string;
  prompt: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  explanation: string;
  starterCode: {
    python: string;
    javascript: string;
    java: string;
    cpp: string;
    c: string;
  };
  testCases: CodingTestCase[];
}

export function mcq(
  code: string,
  domainSlug: string,
  subtopic: string,
  difficulty: Difficulty,
  prompt: string,
  options: [string, string, string, string],
  correctOptionIndex: 0 | 1 | 2 | 3,
  explanation: string
): McqSeed {
  return {
    code,
    domainSlug,
    subtopic,
    difficulty,
    prompt,
    options,
    correctOptionIndex,
    explanation,
  };
}

export function defaultStarter(fnComment: string) {
  return {
    python: `# ${fnComment}\nimport sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here\n    print(data)\n\nif __name__ == "__main__":\n    solve()\n`,
    javascript: `// ${fnComment}\nconst fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n\nfunction solve(raw) {\n  // Write your solution here\n  console.log(raw);\n}\n\nsolve(input);\n`,
    java: `// ${fnComment}\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n        if (sc.hasNextLine()) {\n            System.out.println(sc.nextLine().trim());\n        }\n    }\n}\n`,
    cpp: `// ${fnComment}\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
    c: `// ${fnComment}\n#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n`,
  };
}

export function coding(
  code: string,
  domainSlug: string,
  subtopic: string,
  difficulty: Difficulty,
  title: string,
  prompt: string,
  inputFormat: string,
  outputFormat: string,
  constraints: string,
  explanation: string,
  testCases: CodingTestCase[],
  starterCode?: CodingSeed["starterCode"]
): CodingSeed {
  return {
    code,
    domainSlug,
    subtopic,
    difficulty,
    title,
    prompt,
    inputFormat,
    outputFormat,
    constraints,
    explanation,
    starterCode: starterCode ?? defaultStarter(title),
    testCases,
  };
}
