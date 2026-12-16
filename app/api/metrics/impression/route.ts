import { NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
import { getClientIp, rateLimitAsync } from "@/lib/server/rate-limit";
import { recordImpressions } from "@/lib/server/impressions-store";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, error: "Origen no permitido" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rl = await rateLimitAsync(`imp:${getClientIp(request)}`, 140, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, recorded: false, skippedReason: "rate-limit" },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rl.retryAfter),
        },
      }
    );
  }

  try {
    const rawText = await request.text();
    if (!rawText || rawText.length > 16_384) {
      return NextResponse.json(
        { ok: false, error: "Payload vacío o demasiado grande" },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const body = JSON.parse(rawText) as Record<string, unknown>;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Formato no válido" },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const pathname = typeof body.pathname === "string" ? body.pathname : "/";
    const sessionId = typeof body.sessionId === "string" ? body.sessionId : undefined;
    const referrer = typeof body.referrer === "string" ? body.referrer : undefined;
    const pageView = body.pageView === true;
    const cardSlugs = Array.isArray(body.cardSlugs)
      ? body.cardSlugs.filter((s): s is string => typeof s === "string")
      : undefined;
    const setImprIds = Array.isArray(body.setImprIds)
      ? body.setImprIds.filter((s): s is string => typeof s === "string")
      : undefined;
    const printIntentSlug =
      typeof body.printIntentSlug === "string" ? body.printIntentSlug : undefined;

    const rawSetEvent = body.setEvent as Record<string, unknown> | undefined;
    const setEvent =
      rawSetEvent &&
      typeof rawSetEvent === "object" &&
      (rawSetEvent.kind === "set_add" ||
        rawSetEvent.kind === "wall_share" ||
        rawSetEvent.kind === "room_switch")
        ? {
            kind: rawSetEvent.kind as "set_add" | "wall_share" | "room_switch",
            setId: typeof rawSetEvent.setId === "string" ? rawSetEvent.setId : undefined,
            roomId: typeof rawSetEvent.roomId === "string" ? rawSetEvent.roomId : undefined,
          }
        : undefined;

    const result = await recordImpressions(request, {
      sessionId,
      pathname,
      referrer,
      pageView,
      cardSlugs,
      setImprIds,
      printIntentSlug,
      setEvent,
    });

    return NextResponse.json(
      { ok: true, ...result },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON no válido" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
