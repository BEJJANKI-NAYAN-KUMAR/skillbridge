import { GoogleGenAI } from "@google/genai";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export async function generateGeminiText(
  prompt: string,
  systemInstruction?: string
): Promise<{ ok: true; text: string } | { ok: false; reason: string }> {
  const client = getClient();
  if (!client) {
    return {
      ok: false,
      reason: "GEMINI_API_KEY is not configured in environment variables.",
    };
  }

  try {
    const response = await client.models.generateContent({
      model: getGeminiModelName(),
      contents: prompt,
      config: systemInstruction ? { systemInstruction } : undefined,
    });
    const text = response.text?.trim();
    if (!text) {
      return { ok: false, reason: "Gemini returned an empty response." };
    }
    return { ok: true, text };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Gemini API error";
    return { ok: false, reason: message };
  }
}

export async function generateGeminiJson<T>(
  prompt: string,
  systemInstruction?: string
): Promise<{ ok: true; data: T } | { ok: false; reason: string }> {
  const client = getClient();
  if (!client) {
    return {
      ok: false,
      reason: "GEMINI_API_KEY is not configured in environment variables.",
    };
  }

  try {
    const response = await client.models.generateContent({
      model: getGeminiModelName(),
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        ...(systemInstruction ? { systemInstruction } : {}),
      },
    });
    const text = response.text?.trim();
    if (!text) {
      return { ok: false, reason: "Gemini returned an empty JSON response." };
    }
    const parsed = JSON.parse(text) as T;
    return { ok: true, data: parsed };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to parse Gemini JSON output";
    return { ok: false, reason: message };
  }
}
