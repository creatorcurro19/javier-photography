"use client";

import { useState } from "react";
import type { InboxItem, InboxStatus, InboxType } from "@/data/inbox";
import { getAdminAuthHeaders } from "@/lib/admin-client";
import { cleanPhoneForWhatsApp } from "@/lib/phone";

interface InboxSectionProps {
  initialItems: InboxItem[];
  onToast: (text: string, type?: "success" | "error" | "warning") => void;
  onItemsChange?: (items: InboxItem[]) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const TYPE_LABELS: Record<InboxType, { label: string; color: string }> = {
  pedido: {
    label: "Pedido Fine Art",
    color: "border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  rally: {
    label: "Rally & Prensa",
    color: "border-sky-300 bg-sky-50 text-sky-800",
  },
  licencia: {
    label: "Licencia de Uso",
    color: "border-purple-300 bg-purple-50 text-purple-800",
  },
  consulta: {
    label: "Consulta General",
    color: "border-[#8C5A3C]/40 bg-[#8C5A3C]/15 text-[#8C5A3C]",
  },
  desistimiento: {
    label: "Desistimiento (14d)",
    color: "border-rose-300 bg-rose-50 text-rose-800",
  },
};

const STATUS_CONFIG: Record<
  InboxStatus,
  { label: string; badgeClass: string; actionLabel: string }
> = {
  pendiente: {
    label: "Pendiente",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
    actionLabel: "Marcar Pendiente",
  },
  pagado: {
    label: "Pagado (Stripe)",
    badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-800 font-medium",
    actionLabel: "Marcar Pagado",
  },
  atendido: {
    label: "Atendido / En contacto",
    badgeClass: "border-sky-300 bg-sky-50 text-sky-800",
    actionLabel: "Marcar Atendido",
  },
  enviado: {
    label: "Enviado / Completado",
    badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-800",
    actionLabel: "Marcar Enviado",
  },
  archivado: {
    label: "Archivado",
    badgeClass: "border-[#DDD6C8] bg-[#EAE4D8] text-[#5E5A51]",
    actionLabel: "Archivar",
  },
};

export default function InboxSection({
  initialItems,
  onToast,
  onItemsChange,
  onRefresh,
  isRefreshing = false,
}: InboxSectionProps) {
  const [localItems, setLocalItems] = useState<InboxItem[]>(initialItems);
  const items = onItemsChange ? initialItems : localItems;
  const applyItemsUpdate = (updater: (prev: InboxItem[]) => InboxItem[]) => {
    const next = updater(items);
    if (onItemsChange) {
      onItemsChange(next);
    } else {
      setLocalItems(next);
    }
  };
  const [activeFilter, setActiveFilter] = useState<InboxType | "all">("all");
  const [activeStatus, setActiveStatus] = useState<InboxStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const pendingCount = items.filter((it) => it.status === "pendiente").length;
  const paidCount = items.filter((it) => it.status === "pagado").length;
  const attendedCount = items.filter((it) => it.status === "atendido").length;
  const completedCount = items.filter((it) => it.status === "enviado").length;

  const filteredItems = items.filter((it) => {
    if (activeFilter !== "all" && it.type !== activeFilter) return false;
    if (activeStatus !== "all" && it.status !== activeStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const haystack = `${it.customerName} ${it.customerEmail} ${
        it.customerPhone || ""
      } ${it.subject} ${it.message} ${it.notes || ""} ${
        it.photoTitle || ""
      }`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });

  const handleUpdateStatus = async (id: string, newStatus: InboxStatus) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/inbox", {
        method: "PATCH",
        headers: getAdminAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.ok && data.item) {
        applyItemsUpdate((prev) => prev.map((it) => (it.id === id ? data.item : it)));
        onToast(`Registro ${id} marcado como "${STATUS_CONFIG[newStatus].label}"`);
      } else {
        onToast(data.error || "No se pudo actualizar el estado", "error");
      }
    } catch {
      onToast("Error de conexión al actualizar", "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/inbox", {
        method: "PATCH",
        headers: getAdminAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ id, notes: notesDraft }),
      });
      const data = await res.json();
      if (data.ok && data.item) {
        applyItemsUpdate((prev) => prev.map((it) => (it.id === id ? data.item : it)));
        setEditingNotesId(null);
        onToast(`Notas privadas guardadas para ${id}`);
      } else {
        onToast(data.error || "No se pudo guardar la nota", "error");
      }
    } catch {
      onToast("Error al guardar la nota", "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm(`¿Eliminar definitivamente el registro ${id}?`)) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/inbox?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json();
      if (data.ok) {
        applyItemsUpdate((prev) => prev.filter((it) => it.id !== id));
        onToast(`Registro ${id} eliminado`, "success");
      } else {
        onToast(data.error || "No se pudo eliminar", "error");
      }
    } catch {
      onToast("Error de conexión al eliminar", "error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Resumen Superior de Estado */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => setActiveStatus("pendiente")}
          className={`flex flex-col items-start rounded-xl border p-4 text-left transition cursor-pointer ${
            activeStatus === "pendiente"
              ? "border-amber-300 bg-amber-50 text-amber-900 ring-1 ring-amber-500"
              : "border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-amber-300"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-amber-900">
            Pendientes
          </span>
          <span className="mt-1 font-serif text-3xl font-light text-[#161614]">
            {pendingCount}
          </span>
          <span className="mt-1 text-[11px] text-amber-900 font-mono">
            {pendingCount > 0 ? "Requieren respuesta rápida" : "Al día"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveStatus("pagado")}
          className={`flex flex-col items-start rounded-xl border p-4 text-left transition cursor-pointer ${
            activeStatus === "pagado"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500"
              : "border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-emerald-300"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
            Pagados (Stripe)
          </span>
          <span className="mt-1 font-serif text-3xl font-light text-[#161614]">
            {paidCount}
          </span>
          <span className="mt-1 text-[11px] text-emerald-800 font-mono">
            {paidCount > 0 ? "Cobro Stripe verificado" : "Al día"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveStatus("atendido")}
          className={`flex flex-col items-start rounded-xl border p-4 text-left transition cursor-pointer ${
            activeStatus === "atendido"
              ? "border-sky-300 bg-sky-50 text-sky-800 ring-1 ring-sky-500"
              : "border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-sky-300"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-sky-800">
            En conversación
          </span>
          <span className="mt-1 font-serif text-3xl font-light text-[#161614]">
            {attendedCount}
          </span>
          <span className="mt-1 text-[11px] text-[#5E5A51] font-mono">
            Presupuesto o prueba enviada
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveStatus("enviado")}
          className={`flex flex-col items-start rounded-xl border p-4 text-left transition cursor-pointer ${
            activeStatus === "enviado"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500"
              : "border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-emerald-300"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
            Enviados / Listos
          </span>
          <span className="mt-1 font-serif text-3xl font-light text-[#161614]">
            {completedCount}
          </span>
          <span className="mt-1 text-[11px] text-[#5E5A51] font-mono">
            Tubo rígido o archivo entregado
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveStatus("all");
            setActiveFilter("all");
            setSearchQuery("");
          }}
          className={`flex flex-col items-start rounded-xl border p-4 text-left transition cursor-pointer ${
            activeStatus === "all" && activeFilter === "all" && !searchQuery
              ? "border-[#8C5A3C] bg-[#8C5A3C]/15 text-[#161614] ring-1 ring-[#8C5A3C]"
              : "border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-[#8C5A3C]/40"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
            Total Registro
          </span>
          <span className="mt-1 font-serif text-3xl font-light text-[#161614]">
            {items.length}
          </span>
          <span className="mt-1 text-[11px] text-[#5E5A51] font-mono">
            Ver todas las entradas
          </span>
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "Todos los tipos" },
              { id: "pedido", label: "Pedidos Fine Art" },
              { id: "rally", label: "Rally & Escuderías" },
              { id: "consulta", label: "Consultas" },
              { id: "licencia", label: "Licencias" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition cursor-pointer ${
                activeFilter === tab.id
                  ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                  : "border border-[#DDD6C8] bg-[#F4F0E8] text-[#5E5A51] hover:text-[#FAF7F2]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, obra o email..."
            className="w-full sm:w-64 rounded-lg border border-[#DDD6C8] bg-[#F4F0E8] px-3.5 py-2 font-mono text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
          />
          {onRefresh && (
            <button
              type="button"
              disabled={isRefreshing}
              onClick={onRefresh}
              className="shrink-0 rounded-lg border border-[#DDD6C8] bg-[#F4F0E8] px-3 py-2 font-mono text-xs text-[#8C5A3C] hover:border-[#8C5A3C] disabled:opacity-50 transition cursor-pointer"
              title="Actualizar bandeja ahora"
            >
              {isRefreshing ? "…" : "↻"}
            </button>
          )}
        </div>
      </div>

      {/* Lista de Registros */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDD6C8] bg-[#FAF7F2] p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-[#5E5A51]">
            {items.length === 0
              ? "Aún no hay pedidos ni mensajes reales recibidos"
              : "No hay registros con los filtros seleccionados"}
          </p>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveFilter("all");
                setActiveStatus("all");
                setSearchQuery("");
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#8C5A3C]/50 bg-[#8C5A3C]/15 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#8C5A3C] hover:bg-[#161614] hover:text-[#FAF7F2] transition cursor-pointer"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const typeInfo = TYPE_LABELS[item.type];
            const statusInfo = STATUS_CONFIG[item.status];
            const waNumber = cleanPhoneForWhatsApp(item.customerPhone);
            const waGreeting = encodeURIComponent(
              `Hola ${item.customerName}, soy Javier Espinosa. Te contacto respecto a tu mensaje en mi web (${item.subject}).`
            );
            const isEditingNotes = editingNotesId === item.id;

            return (
              <article
                key={item.id}
                className={`rounded-2xl border bg-[#FAF7F2] p-5 sm:p-6 transition ${
                  item.status === "pendiente"
                    ? "border-amber-300 shadow-lg shadow-amber-500/5"
                    : "border-[#DDD6C8] hover:border-[#D5CDBA]"
                }`}
              >
                {/* Cabecera del Registro */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDD6C8] pb-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider font-semibold ${typeInfo.color}`}
                    >
                      {typeInfo.label}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusInfo.badgeClass}`}
                    >
                      {statusInfo.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#6B665D]">
                      Ref: {item.id}
                    </span>
                  </div>

                  <span className="font-mono text-[11px] text-[#5E5A51]">
                    {new Date(item.createdAt).toLocaleString("es-ES", {
                      timeZone: "Europe/Madrid",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {/* Cuerpo Principal */}
                <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Datos del Cliente y Botones Rápidos (4 cols) */}
                  <div className="space-y-3 lg:col-span-5 border-b border-[#DDD6C8] pb-4 lg:border-b-0 lg:border-r lg:pr-6">
                    <div>
                      <h3 className="font-serif text-xl font-light text-[#161614]">
                        {item.customerName}
                      </h3>
                      <div className="mt-1.5 space-y-1 font-mono text-xs">
                        <div className="flex items-center gap-2 text-[#5E5A51]">
                          <span className="text-[#6B665D]">✉</span>
                          <a
                            href={`mailto:${item.customerEmail}?subject=Re: ${encodeURIComponent(
                              item.subject
                            )}`}
                            className="hover:text-[#8C5A3C] transition underline underline-offset-2 truncate"
                          >
                            {item.customerEmail}
                          </a>
                        </div>
                        {item.customerPhone ? (
                          <div className="flex items-center gap-2 text-[#5E5A51]">
                            <span className="text-[#6B665D]">☎</span>
                            <a
                              href={`tel:${item.customerPhone}`}
                              className="hover:text-[#8C5A3C] transition"
                            >
                              {item.customerPhone}
                            </a>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#6B665D]">
                            Sin teléfono facilitado
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Acciones Directas de Contacto */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {waNumber && (
                        <a
                          href={`https://wa.me/${waNumber}?text=${waGreeting}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-800 hover:bg-emerald-600 hover:text-white transition"
                          title="Abrir chat de WhatsApp con saludo automático"
                        >
                          <span>WhatsApp Directo →</span>
                        </a>
                      )}
                      <a
                        href={`mailto:${item.customerEmail}?subject=Re: ${encodeURIComponent(
                          item.subject
                        )}`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs text-[#161614] hover:border-[#8C5A3C] hover:text-[#8C5A3C] transition"
                      >
                        <span>Responder Email</span>
                      </a>
                    </div>

                    {/* Dirección de Envío si es pedido */}
                    {item.shippingAddress && (
                      <div className="rounded-lg border border-[#DDD6C8] bg-[#F4F0E8] p-2.5 font-mono text-[11px] text-[#5E5A51]">
                        <span className="block text-[9px] uppercase tracking-wider text-[#6B665D]">
                          Dirección de Envío:
                        </span>
                        <span className="text-[#161614] leading-tight block mt-0.5">
                          {item.shippingAddress}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Asunto, Obra y Mensaje del Cliente (7 cols) */}
                  <div className="space-y-3 lg:col-span-7">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
                        Asunto / Obra de Referencia:
                      </span>
                      <h4 className="mt-0.5 font-serif text-base text-[#161614]">
                        {item.subject}
                      </h4>
                    </div>

                    {/* Si es pedido, mostrar desglose de copias */}
                    {item.items && item.items.length > 0 && (
                      <div className="rounded-xl border border-white/[0.08] bg-[#F4F0E8] p-3 space-y-1.5 font-mono text-xs">
                        <span className="block text-[10px] uppercase tracking-wider text-[#5E5A51]">
                          Desglose de Obras Solicitadas:
                        </span>
                        {item.items.map((it, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-[#161614] border-b border-white/[0.04] pb-1 last:border-b-0"
                          >
                            <span>
                              {it.quantity}× {it.title} ({it.format})
                            </span>
                            <span className="font-semibold text-[#8C5A3C]">
                              {it.price}&nbsp;€
                            </span>
                          </div>
                        ))}
                        {typeof item.orderTotal === "number" && (
                          <div className="pt-1.5 flex items-center justify-between text-sm font-semibold border-t border-white/[0.08]">
                            <span className="text-[#161614]">Total a Tramitar:</span>
                            <span className="text-[#8C5A3C] font-serif text-base">
                              {item.orderTotal}&nbsp;€
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Mensaje */}
                    {item.message && (
                      <div className="rounded-xl border border-[#DDD6C8] bg-[#F4F0E8] p-3.5">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6B665D]">
                          Mensaje del Cliente:
                        </span>
                        <p className="mt-1 text-xs text-[#161614]/90 font-light leading-relaxed whitespace-pre-wrap">
                          {item.message}
                        </p>
                      </div>
                    )}

                    {/* Notas Privadas del Autor */}
                    <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
                          Notas Privadas del Autor (Seguimiento, envío, pago):
                        </span>
                        {!isEditingNotes && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNotesId(item.id);
                              setNotesDraft(item.notes || "");
                            }}
                            className="font-mono text-[10px] text-[#5E5A51] hover:text-[#8C5A3C] underline cursor-pointer"
                          >
                            {item.notes ? "Editar nota" : "+ Añadir nota"}
                          </button>
                        )}
                      </div>

                      {isEditingNotes ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            rows={2}
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                            placeholder="Ej. Llamado el martes, tubo enviado con seguimiento Correos, pago confirmado por Bizum..."
                            className="w-full rounded-lg border border-[#D5CDBA] bg-[#F4F0E8] p-2 font-mono text-xs text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={savingId === item.id}
                              onClick={() => handleSaveNotes(item.id)}
                              className="rounded bg-[#8C5A3C] px-3 py-1 font-mono text-[10px] uppercase tracking-wider font-semibold text-[#FAF7F2] hover:opacity-90 cursor-pointer"
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNotesId(null)}
                              className="font-mono text-[10px] text-[#5E5A51] hover:text-[#161614] cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 font-mono text-xs text-[#5E5A51] italic">
                          {item.notes || "Sin notas adicionales."}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Barra de Acciones y Cambio de Estado */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD6C8] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B665D] mr-1">
                      Cambiar estado:
                    </span>
                    {(
                      [
                        "pendiente",
                        "atendido",
                        "enviado",
                        "archivado",
                      ] as InboxStatus[]
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={savingId === item.id || item.status === st}
                        onClick={() => handleUpdateStatus(item.id, st)}
                        className={`rounded-lg px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition cursor-pointer ${
                          item.status === st
                            ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                            : "border border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51] hover:text-[#FAF7F2] disabled:opacity-30"
                        }`}
                      >
                        {STATUS_CONFIG[st].actionLabel}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={savingId === item.id}
                    onClick={() => handleDeleteItem(item.id)}
                    className="font-mono text-[10px] uppercase tracking-wider text-rose-400/80 hover:text-rose-300 transition cursor-pointer"
                  >
                    Eliminar registro ✕
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
