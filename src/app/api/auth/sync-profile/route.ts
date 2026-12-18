import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  userId: z.string().uuid(),
  authProvider: z.string().min(1).default("email"),
  identifier: z.string().optional(),
  nickname: z.string().max(80).optional(),
  preferredLocale: z.enum(["ja", "en", "ko"]).default("ja"),
  isGuest: z.boolean().default(false),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`sync-profile:${ip}`, 40, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const client = getSupabaseServiceClient();
  if (!client) {
    return NextResponse.json({ ok: true, mode: "mock" });
  }

  const row = {
    id: parsed.data.userId,
    auth_provider: parsed.data.authProvider,
    identifier: parsed.data.identifier ?? null,
    nickname: parsed.data.nickname ?? null,
    preferred_locale: parsed.data.preferredLocale,
    is_guest: parsed.data.isGuest,
    origin_app: "dropwallet",
    last_active_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from("app_users")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      ok: true,
      mode: "local-fallback",
      message: error.message,
    });
  }

  return NextResponse.json({ ok: true, mode: "live", user: data });
}
