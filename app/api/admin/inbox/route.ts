import { NextResponse } from "next/server";
import type { InboxStatus } from "@/data/inbox";
import { isAuthenticatedRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import {
  getInboxItems,
  updateInboxItem,
  deleteInboxItem,
} from "@/lib/server/inbox-store";

const ALLOWED_INBOX_STATUSES = new Set<InboxStatus>([
  "pendiente",
  "pagado",
  "atendido",
  "enviado",
  "archivado",
]);

export async function GET(request: Request) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  const items = getInboxItems();
  return NextResponse.json(
    { ok: true, items },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Origen no permitido" }, { status: 403 });
  }
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Cuerpo JSON no válido" }, { status: 400 });
    }

    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return NextResponse.json({ ok: false, error: "ID requerido" }, { status: 400 });
    }

    let nextStatus: InboxStatus | undefined;
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !ALLOWED_INBOX_STATUSES.has(body.status as InboxStatus)
      ) {
        return NextResponse.json({ ok: false, error: "Estado no válido" }, { status: 400 });
      }
      nextStatus = body.status as InboxStatus;
    }

    let nextNotes: string | undefined;
    if (body.notes !== undefined) {
      if (typeof body.notes !== "string") {
        return NextResponse.json({ ok: false, error: "Notas no válidas" }, { status: 400 });
      }
      nextNotes = body.notes.slice(0, 2000);
    }

    if (nextStatus === undefined && nextNotes === undefined) {
      return NextResponse.json(
        { ok: false, error: "Indica estado o notas a actualizar" },
        { status: 400 }
      );
    }

    const updated = await updateInboxItem(id, { status: nextStatus, notes: nextNotes });
    if (!updated) {
      return NextResponse.json({ ok: false, error: "Registro no encontrado" }, { status: 404 });
    }

    return NextResponse.json(
      { ok: true, item: updated },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[api/admin/inbox] Error actualizando:", err);
    return NextResponse.json({ ok: false, error: "Error en el servidor" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Origen no permitido" }, { status: 403 });
  }
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "ID requerido" }, { status: 400 });
    }

    const deleted = await deleteInboxItem(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (err) {
    console.error("[api/admin/inbox] Error eliminando:", err);
    return NextResponse.json({ ok: false, error: "Error en el servidor" }, { status: 500 });
  }
}
