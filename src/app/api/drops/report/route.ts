import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  userId: z.string().uuid(),
  dropId: z.string().uuid(),
  reportType: z.enum(["sold_out", "ticket_ended"]).default("sold_out"),
  note: z.string().max(500).optional(),
  xp: z.number().int().positive().default(20),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`drop-report:${ip}`, 30, 60_000).ok) {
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

  const { userId, dropId, reportType, note, xp } = parsed.data;

  const { error } = await client.from("drop_user_reports").upsert(
    {
      user_id: userId,
      drop_id: dropId,
      report_type: reportType,
      note: note ?? null,
    },
    { onConflict: "drop_id,user_id" },
  );

  if (error) {
    return NextResponse.json({
      ok: true,
      mode: "local-fallback",
      message: error.message,
    });
  }

  await client.rpc("award_user_xp", {
    p_user_id: userId,
    p_xp: xp,
    p_badge: "Crowd Scout",
  });

  const { data: drop } = await client
    .from("drops")
    .select("id,stock_status")
    .eq("id", dropId)
    .maybeSingle();

  return NextResponse.json({
    ok: true,
    mode: "live",
    stockStatus: drop?.stock_status ?? null,
  });
}
