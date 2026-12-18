import { readFileSync } from "node:fs";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  if (!line || line.startsWith("#") || !line.includes("=")) continue;
  const i = line.indexOf("=");
  const k = line.slice(0, i).trim();
  const v = line.slice(i + 1).trim().replace(/^"|"$/g, "");
  if (!(k in process.env)) process.env[k] = v;
}

const base = process.env.VERIFY_BASE || "http://localhost:3000";
const userId = "a144d6f2-dfab-4d26-9fa5-b9d04156c624";
const steps = [];

const dropsRes = await fetch(`${base}/api/drops?areaCode=shibuya`);
const dropsJson = await dropsRes.json();
const dropId = dropsJson.drops?.[0]?.id;
if (!dropId || !/^[0-9a-f-]{36}$/i.test(dropId)) {
  throw new Error(`No live drop UUID from ${base}: ${dropId}`);
}
steps.push(["search drops", dropsRes.status, dropsJson.mode, dropsJson.drops.length]);

async function step(name, init) {
  const r = await fetch(init.url, init);
  const j = await r.json();
  steps.push([name, r.status, j.mode, j.deleted ?? j.passportSaved ?? Boolean(j.vault) ?? (j.drops?.length ?? j.passports?.length)]);
  return j;
}

await step("vault PUT", {
  url: `${base}/api/vault`,
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId, founderBio: "api-crud-check" }),
});
await step("vault GET", { url: `${base}/api/vault?userId=${userId}` });
await step("passport tear", {
  url: `${base}/api/passport/tear`,
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId, dropId, stampLabel: "COPPED!", xp: 150 }),
});
await step("passport GET", { url: `${base}/api/passport?userId=${userId}` });
await step("report POST", {
  url: `${base}/api/drops/report`,
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId, dropId, reportType: "sold_out", note: "api-crud" }),
});
await step("passport DEL", {
  url: `${base}/api/passport`,
  method: "DELETE",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId, dropId }),
});
await step("vault DEL", {
  url: `${base}/api/vault`,
  method: "DELETE",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId }),
});
await step("quest search", {
  url: `${base}/api/quest`,
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    category: "tokyo_popups",
    areaCode: "shibuya",
    hype: 70,
    lang: "ja",
  }),
});

console.log(JSON.stringify({ base, dropId, steps }, null, 2));
