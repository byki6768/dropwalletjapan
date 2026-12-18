import { GoogleGenAI } from "@google/genai";
import {
  isRetryableGeminiError,
  orderedModelsForAttempt,
} from "@/lib/gemini/models";

/** Gap between failover attempts (ms). Default 0 = switch immediately on congestion. */
const DEFAULT_FAILOVER_GAP_MS = Number(
  process.env.GEMINI_FAILOVER_GAP_MS ?? "0",
);

export type GeminiGenerateOptions = {
  prompt: string;
  /** Override model chain for this call (still failovers in order). */
  models?: string[];
  temperature?: number;
  responseMimeType?: string;
  /** Soft per-model timeout; treated as retryable when exceeded. */
  perModelTimeoutMs?: number;
};

export type GeminiGenerateResult = {
  text: string;
  model: string;
  attempts: string[];
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export function hasGeminiEnv() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

/**
 * Call Gemini with sequential model failover.
 * On overload / 429 / 503 / timeout / not-found, immediately try the next model
 * in `GEMINI_MODELS` (round-robin start across requests).
 */
export async function generateWithFailover(
  options: GeminiGenerateOptions,
): Promise<GeminiGenerateResult | null> {
  const ai = getClient();
  if (!ai) return null;

  const models = options.models?.length
    ? options.models
    : orderedModelsForAttempt();
  const gapMs = Math.max(0, DEFAULT_FAILOVER_GAP_MS);
  const perModelTimeoutMs = options.perModelTimeoutMs ?? 40_000;
  const attempts: string[] = [];
  let lastError: unknown = null;

  for (let i = 0; i < models.length; i += 1) {
    const model = models[i]!;
    attempts.push(model);

    try {
      const text = await withTimeout(
        async () => {
          const response = await ai.models.generateContent({
            model,
            contents: options.prompt,
            config: {
              temperature: options.temperature ?? 0.2,
              ...(options.responseMimeType
                ? { responseMimeType: options.responseMimeType }
                : {}),
            },
          });
          return response.text?.trim() ?? "";
        },
        perModelTimeoutMs,
        model,
      );

      if (!text) {
        lastError = new Error(`empty response from ${model}`);
        if (i < models.length - 1 && gapMs > 0) await sleep(gapMs);
        continue;
      }

      if (attempts.length > 1) {
        console.warn(
          `[gemini] ${model} succeeded after failover: ${attempts.slice(0, -1).join(" → ")}`,
        );
      }

      return { text, model, attempts };
    } catch (error) {
      lastError = error;
      if (!isRetryableGeminiError(error)) {
        break;
      }
      // Congestion / capacity → switch to next agent immediately (gap optional).
      if (i < models.length - 1 && gapMs > 0) await sleep(gapMs);
    }
  }

  if (process.env.NODE_ENV !== "production" && lastError) {
    console.warn(
      "[gemini] all models failed",
      attempts,
      lastError instanceof Error ? lastError.message : lastError,
    );
  }

  return null;
}

async function withTimeout<T>(
  fn: () => Promise<T>,
  ms: number,
  model: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      fn(),
      new Promise<T>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`timeout after ${ms}ms on ${model}`)),
          ms,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
