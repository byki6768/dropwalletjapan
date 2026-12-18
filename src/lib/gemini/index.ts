export {
  generateWithFailover,
  hasGeminiEnv,
  type GeminiGenerateOptions,
  type GeminiGenerateResult,
} from "@/lib/gemini/client";
export {
  DEFAULT_GEMINI_MODELS,
  isRetryableGeminiError,
  orderedModelsForAttempt,
  resolveGeminiModels,
} from "@/lib/gemini/models";
