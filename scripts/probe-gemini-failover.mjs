import { readFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";

const envText = readFileSync(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  if (!line || line.startsWith("#") || !line.includes("=")) continue;
  const i = line.indexOf("=");
  const key = line.slice(0, i).trim();
  const value = line.slice(i + 1).trim().replace(/^"|"$/g, "");
  if (!(key in process.env)) process.env[key] = value;
}

const models = (process.env.GEMINI_MODELS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const attempts = [];
let winner = null;

for (const model of models) {
  attempts.push(model);
  try {
    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents: "Reply with exactly: DROPWALLET_OK",
        config: { temperature: 0 },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 25_000),
      ),
    ]);
    const text = (response.text || "").trim();
    if (!text) throw new Error("empty");
    winner = { model, text: text.slice(0, 60) };
    break;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`FAIL ${model} :: ${message.slice(0, 100)}`);
  }
}

console.log(
  JSON.stringify(
    {
      winner,
      attemptsUntilWin: attempts,
      chainLength: models.length,
      primary: process.env.GEMINI_MODEL,
    },
    null,
    2,
  ),
);
