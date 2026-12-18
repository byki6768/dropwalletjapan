import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

const APP_NAME = "dropwallet";

const getSchema = z.object({
  userId: z.string().uuid(),
});

const putSchema = z.object({
  userId: z.string().uuid(),
  founderBio: z.string().max(8000).optional(),
  corporateInfo: z.unknown().optional(),
  resumeDocs: z.array(z.unknown()).optional(),
  explorationHistory: z.array(z.unknown()).optional(),
  calendarSchedules: z.array(z.unknown()).optional(),
  alarmPrefs: z.record(z.string(), z.unknown()).optional(),
});

const deleteSchema = z.object({
  userId: z.string().uuid(),
});

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`vault-get:${ip}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = getSchema.safeParse({ userId: searchParams.get("userId") });
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query" }, { status: 400 });
  }

  const client = getSupabaseServiceClient();
  if (!client) {
    return NextResponse.json({ ok: true, mode: "mock", vault: null });
  }

  const { data, error } = await client
    .from("user_my_info_vault")
    .select("*")
    .eq("user_id", parsed.data.userId)
    .eq("app_name", APP_NAME)
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      ok: true,
      mode: "local-fallback",
      message: error.message,
      vault: null,
    });
  }

  return NextResponse.json({ ok: true, mode: "live", vault: data });
}

export async function PUT(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`vault-put:${ip}`, 40, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const parsed = putSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const client = getSupabaseServiceClient();
  if (!client) {
    return NextResponse.json({ ok: true, mode: "mock" });
  }

  const row = {
    user_id: parsed.data.userId,
    app_name: APP_NAME,
    founder_bio: parsed.data.founderBio ?? "",
    corporate_info: parsed.data.corporateInfo ?? {},
    resume_docs: parsed.data.resumeDocs ?? [],
    exploration_history: parsed.data.explorationHistory ?? [],
    calendar_schedules: parsed.data.calendarSchedules ?? [],
    alarm_prefs: parsed.data.alarmPrefs ?? {},
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from("user_my_info_vault")
    .upsert(row, { onConflict: "user_id,app_name" })
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      ok: true,
      mode: "local-fallback",
      message: error.message,
    });
  }

  return NextResponse.json({ ok: true, mode: "live", vault: data });
}

export async function DELETE(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`vault-del:${ip}`, 20, 60_000).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const client = getSupabaseServiceClient();
  if (!client) {
    return NextResponse.json({ ok: true, mode: "mock" });
  }

  const { error } = await client
    .from("user_my_info_vault")
    .delete()
    .eq("user_id", parsed.data.userId)
    .eq("app_name", APP_NAME);

  if (error) {
    return NextResponse.json({
      ok: true,
      mode: "local-fallback",
      message: error.message,
    });
  }

  return NextResponse.json({ ok: true, mode: "live", deleted: true });
}
