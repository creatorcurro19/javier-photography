import { NextResponse } from "next/server";
import { isAuthenticatedRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import {
  AUTHOR_IGNORE_COOKIE_NAME,
  getAnalyticsReport,
  hasAuthorIgnoreCookie,
  type AnalyticsRange,
} from "@/lib/server/impressions-store";

const ALLOWED_RANGES = new Set<AnalyticsRange>(["today", "7d", "30d", "90d", "all"]);

export async function GET(request: Request) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawRange = (searchParams.get("range") || "30d") as AnalyticsRange;
    const range: AnalyticsRange = ALLOWED_RANGES.has(rawRange) ? rawRange : "30d";
    const includeBaseline = searchParams.get("baseline") !== "0";
    const excludeAuditSpikes = searchParams.get("clean") !== "0";
    const authorIgnoredCookie = hasAuthorIgnoreCookie(request);

    const report = await getAnalyticsReport({
      range,
      includeBaseline,
      excludeAuditSpikes,
      authorIgnoredCookie,
    });

    return NextResponse.json(
      { ok: true, report },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[api/admin/analytics] Error generando informe:", err);
    return NextResponse.json(
      { ok: false, error: "No se pudieron cargar las estadísticas." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Origen no permitido" }, { status: 403 });
  }
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || body.action !== "set-author-ignore") {
      return NextResponse.json({ ok: false, error: "Acción no válida" }, { status: 400 });
    }

    const enabled = Boolean(body.enabled);
    const res = NextResponse.json(
      { ok: true, authorIgnoredCookie: enabled },
      { headers: { "Cache-Control": "no-store" } }
    );

    res.cookies.set(AUTHOR_IGNORE_COOKIE_NAME, enabled ? "1" : "0", {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: enabled ? 60 * 60 * 24 * 365 : 0,
    });

    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Error en el servidor" }, { status: 500 });
  }
}
