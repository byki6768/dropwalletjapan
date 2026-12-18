import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  userId: z.string().uuid(),
  dropId: z.string().min(1),
  checklist: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        done: z.boolean(),
      }),
    )
    .default([]),
  stampLabel: z.string().default("COPPED!"),
  xp: z.number().int().positive().default(150),
  badge: z.string().default("Drop Copped"),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateLimit(`tear:${ip}`, 30, 60_000).ok) {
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

  const { userId, dropId, checklist, stampLabel, xp, badge } = parsed.data;
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      dropId,
    );

  try {
    let passportSaved = false;
    if (isUuid) {
      const { error: passportError } = await client
        .from("user_drop_passports")
        .upsert(
          {
            user_id: userId,
            drop_id: dropId,
            torn_at: new Date().toISOString(),
            stamp_label: stampLabel,
            xp_awarded: xp,
            checklist,
          },
          { onConflict: "user_id,drop_id" },
        );
      if (passportError) {
        return NextResponse.json({
          ok: true,
          mode: "local-fallback",
          message: passportError.message,
          passportSaved: false,
        });
      }
      passportSaved = true;
    }

    const { data, error } = await client.rpc("award_user_xp", {
      p_user_id: userId,
      p_xp: xp,
      p_badge: badge,
    });

    if (error) {
      return NextResponse.json({
        ok: true,
        mode: "local-fallback",
        message: error.message,
        passportSaved,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "live",
      award: data?.[0] ?? data,
      passportSaved,
    });
  } catch (error) {
    return NextResponse.json({
      ok: true,
      mode: "local-fallback",
      message: error instanceof Error ? error.message : "unknown",
    });
  }
}
