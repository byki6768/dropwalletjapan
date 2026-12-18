/**
 * Gemini model failover / round-robin for DropWallet Japan.
 *
 * Prefer env `GEMINI_MODELS` (comma-separated, 6+). `GEMINI_MODEL` is always tried first.
 * Defaults are Dec-2026 text models confirmed against this project's API key via ListModels
 * + live generateContent probes (congested models stay in the chain for later retries).
 */

export const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.5-flash",
  "gemini-3.7-flash",
  "gemini-4-hydrogen",
  "gemini-omni-1.2-flash",
  "gemma-4-31b-it",
] as const;

const MIN_CHAIN_LENGTH = 6;

let roundRobinCursor = 0;

function uniqPreserveOrder(models: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of models) {
    const model = raw.trim();
    if (!model || seen.has(model)) continue;
    seen.add(model);
    out.push(model);
  }
  return out;
}

export function resolveGeminiModels(
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const fromList = (env.GEMINI_MODELS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const preferred = env.GEMINI_MODEL?.trim();
  const base =
    fromList.length >= MIN_CHAIN_LENGTH
      ? fromList
      : [...fromList, ...DEFAULT_GEMINI_MODELS];

  const ordered = preferred
    ? [preferred, ...base.filter((m) => m !== preferred)]
    : base;

  const models = uniqPreserveOrder(ordered);
  return models.length >= MIN_CHAIN_LENGTH
    ? models
    : uniqPreserveOrder([...models, ...DEFAULT_GEMINI_MODELS]);
}

/** Rotate the starting model across requests, then failover sequentially on errors. */
export function orderedModelsForAttempt(
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const models = resolveGeminiModels(env);
  if (models.length <= 1) return models;
  const start = roundRobinCursor % models.length;
  roundRobinCursor = (roundRobinCursor + 1) % models.length;
  return [...models.slice(start), ...models.slice(0, start)];
}

/** Connection / capacity / quota / missing-model failures → try next agent immediately. */
export function isRetryableGeminiError(error: unknown): boolean {
  if (!error) return true;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error);
  const lower = message.toLowerCase();

  const patterns = [
    "fetch failed",
    "econnreset",
    "econnrefused",
    "etimedout",
    "socket",
    "network",
    "unavailable",
    "overloaded",
    "high demand",
    "resource_exhausted",
    "rate limit",
    "quota",
    "429",
    "500",
    "502",
    "503",
    "504",
    "499",
    "deadline",
    "timeout",
    "internal error",
    "server error",
    "model_not_found",
    "not found",
    "is not found",
    "not supported",
    "aborted",
  ];
  return patterns.some((p) => lower.includes(p));
}
