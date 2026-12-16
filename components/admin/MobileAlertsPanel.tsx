"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { getAdminAuthHeaders } from "@/lib/admin-client";
import { BellIcon, CheckIcon } from "./AdminIcons";

interface HealthMobileStatus {
  mobilePush: {
    ntfyConfigured: boolean;
    telegramConfigured: boolean;
    ready: boolean;
  };
  email: {
    resendConfigured: boolean;
    recipientOverride: boolean;
    fallbackRelay: string;
  };
  stripe: {
    configured: boolean;
    webhookConfigured: boolean;
    ready: boolean;
    mode: "live" | "test" | "unconfigured";
  };
  security: {
    distributedRateLimit: boolean;
  };
}

interface MobileAlertsPanelProps {
  onToast: (text: string, type?: "success" | "error" | "warning") => void;
  onStatusLoaded?: (ready: boolean) => void;
}

const subscribeStandalone = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};

const getStandaloneSnapshot = () => {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
};

export default function MobileAlertsPanel({
  onToast,
  onStatusLoaded,
}: MobileAlertsPanelProps) {
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );
  const [status, setStatus] = useState<HealthMobileStatus | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Asistente de configuración Telegram (sin persistir el token en navegador)
  const [tgToken, setTgToken] = useState("");
  const [tgLoading, setTgLoading] = useState(false);
  const [tgDetected, setTgDetected] = useState<{
    botUsername: string | null;
    chatId: string;
    chatLabel: string;
    testSent: boolean;
  } | null>(null);
  const [tgError, setTgError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store", credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.integrations) {
          const next: HealthMobileStatus = {
            mobilePush: data.integrations.mobilePush ?? {
              ntfyConfigured: false,
              telegramConfigured: false,
              ready: false,
            },
            email: {
              resendConfigured: Boolean(data.integrations.email?.resendConfigured),
              recipientOverride: Boolean(data.integrations.email?.recipientOverride),
              fallbackRelay: data.integrations.email?.fallbackRelay ?? "formsubmit",
            },
            stripe: {
              configured: Boolean(data.integrations.stripe?.configured),
              webhookConfigured: Boolean(data.integrations.stripe?.webhookConfigured),
              ready: Boolean(data.integrations.stripe?.ready),
              mode: data.integrations.stripe?.mode ?? "unconfigured",
            },
            security: {
              distributedRateLimit: Boolean(data.integrations.security?.distributedRateLimit),
            },
          };
          setStatus(next);
          onStatusLoaded?.(next.mobilePush.ready);
        }
      })
      .catch(() => null);
  }, [onStatusLoaded]);

  const handleSendTestPush = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/notify-test", {
        method: "POST",
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json().catch(() => null);

      if (data?.ok) {
        const channels: string[] = [];
        if (data.result?.telegramSent) channels.push("Telegram");
        if (data.result?.ntfySent) channels.push("ntfy");
        const msg = `Notificación de prueba enviada (${channels.join(" + ") || "móvil"}). Revisa tu iPhone.`;
        setTestResult({ ok: true, message: msg });
        onToast(msg, "success");
      } else {
        const msg =
          data?.error ||
          "Aún falta configurar TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (o ADMIN_NTFY_TOPIC) en Vercel.";
        setTestResult({ ok: false, message: msg });
        onToast(msg, "warning");
      }
    } catch {
      const msg = "No se pudo conectar con /api/admin/notify-test.";
      setTestResult({ ok: false, message: msg });
      onToast(msg, "error");
    } finally {
      setIsTesting(false);
    }
  };

  const handleDetectTelegramChat = async (e: React.FormEvent) => {
    e.preventDefault();
    setTgLoading(true);
    setTgError(null);
    setTgDetected(null);

    try {
      const res = await fetch("/api/admin/telegram-detect", {
        method: "POST",
        headers: getAdminAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          token: tgToken.trim(),
          sendTest: true,
        }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.ok) {
        setTgDetected({
          botUsername: data.botUsername,
          chatId: data.chatId,
          chatLabel: data.chatLabel,
          testSent: Boolean(data.testSent),
        });
        onToast(`Chat ID detectado: ${data.chatId}`, "success");
      } else {
        setTgError(data?.error || "No se pudo detectar el chat de Telegram.");
      }
    } catch {
      setTgError("Error de conexión al consultar la API de Telegram.");
    } finally {
      setTgLoading(false);
    }
  };

  const allMainChannelsReady = Boolean(
    status &&
      status.mobilePush.ready &&
      status.email.resendConfigured &&
      status.stripe.ready
  );

  return (
    <div className="space-y-6">
      {/* 1. Estado Global & Prueba en Vivo */}
      <section className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-lg font-medium text-[#161614]">
                Estado de Avisos y Canales
              </h2>
              {status ? (
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    allMainChannelsReady
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-[#8C5A3C]/40 bg-[#8C5A3C]/10 text-[#8C5A3C]"
                  }`}
                >
                  {allMainChannelsReady ? "✓ Todo activo" : "Estado parcial"}
                </span>
              ) : (
                <span className="rounded-full border border-[#DDD6C8] bg-[#EAE4D8] px-2.5 py-0.5 font-mono text-[10px] text-[#5E5A51]">
                  Comprobando…
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#5E5A51] leading-relaxed">
              {status?.mobilePush.ready
                ? "Cada compra con Stripe, consulta o nuevo suscriptor envía aviso inmediato a tu Telegram, push al móvil y correo por Resend."
                : "Estado en tiempo real de tus avisos al iPhone, correo transaccional y pasarela de pago."}
            </p>
          </div>

          <button
            type="button"
            disabled={isTesting}
            onClick={handleSendTestPush}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#161614] hover:bg-[#8C5A3C] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] shadow-lg transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            <BellIcon className="h-4 w-4 text-[#161614]" />
            <span>{isTesting ? "Enviando…" : "Enviar notificación de prueba"}</span>
          </button>
        </div>

        {testResult && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs ${
              testResult.ok
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-amber-300 bg-amber-50 text-amber-900"
            }`}
          >
            {testResult.message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
              Bot de Telegram
            </span>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-sm font-medium text-[#161614]">
                {!status
                  ? "Comprobando…"
                  : status.mobilePush.telegramConfigured
                  ? "Conectado"
                  : "Pendiente"}
              </span>
              {status?.mobilePush.telegramConfigured ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                  <CheckIcon className="h-4 w-4" />
                </span>
              ) : status ? (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 font-mono text-[10px] text-amber-900">
                  Pendiente
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
              Respaldo Push · ntfy
            </span>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-sm font-medium text-[#161614]">
                {!status
                  ? "Comprobando…"
                  : status.mobilePush.ntfyConfigured
                  ? "Conectado"
                  : "Inactivo"}
              </span>
              {status?.mobilePush.ntfyConfigured ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                  <CheckIcon className="h-4 w-4" />
                </span>
              ) : status ? (
                <span className="rounded-full bg-[#DDD6C8] px-2 py-0.5 font-mono text-[10px] text-[#5E5A51]">
                  Opcional
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
              Correo · Resend
            </span>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-sm font-medium text-[#161614]">
                {!status
                  ? "Comprobando…"
                  : status.email.resendConfigured
                  ? "Resend Activo"
                  : "FormSubmit"}
              </span>
              {status?.email.resendConfigured ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                  <CheckIcon className="h-4 w-4" />
                </span>
              ) : status ? (
                <span className="rounded-full bg-[#DDD6C8] px-2 py-0.5 font-mono text-[10px] text-[#8C5A3C]">
                  Respaldo
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
              Pagos · Stripe
            </span>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-sm font-medium text-[#161614]">
                {!status
                  ? "Comprobando…"
                  : status.stripe.ready
                  ? status.stripe.mode === "live"
                    ? "Live · Activo"
                    : "Modo Pruebas"
                  : "Pendiente"}
              </span>
              {status?.stripe.ready ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                  <CheckIcon className="h-4 w-4" />
                </span>
              ) : status ? (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 font-mono text-[10px] text-amber-900">
                  Revisar
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
              Protección · Redis
            </span>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-sm font-medium text-[#161614]">
                {!status
                  ? "Comprobando…"
                  : status.security.distributedRateLimit
                  ? "Distribuido"
                  : "Memoria local"}
              </span>
              {status?.security.distributedRateLimit ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                  <CheckIcon className="h-4 w-4" />
                </span>
              ) : status ? (
                <span className="rounded-full bg-[#DDD6C8] px-2 py-0.5 font-mono text-[10px] text-[#5E5A51]">
                  Opcional
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Estado de la App en iPhone (PWA) */}
      <section className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#8C5A3C]/40 bg-[#8C5A3C]/10 text-[#8C5A3C]">
              <BellIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-[#161614]">
                App Estudio en iPhone (PWA)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5A51]">
                {isStandalone
                  ? "Usando la app instalada en pantalla completa. Al abrirla entra directa en tus consultas y sincroniza el contador."
                  : "Accesible como app de pantalla de inicio en iOS sin barras del navegador."}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${
              isStandalone
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51]"
            }`}
          >
            {isStandalone ? "✓ App iOS Activa" : "Navegador Web"}
          </span>
        </div>

        {!isStandalone && (
          <details className="mt-4 rounded-xl border border-[#DDD6C8] bg-[#F4F0E8]/80 px-4 py-3 text-xs text-[#161614]">
            <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C] hover:text-[#161614] transition">
              Cómo instalar o reinstalar el icono en iPhone (opcional) →
            </summary>
            <ol className="mt-3 list-decimal list-inside space-y-1.5 text-[#5E5A51]">
              <li>
                Abre <strong className="text-[#161614]">www.jaraleditions.com/admin</strong> en{" "}
                <strong className="text-[#161614]">Safari</strong> desde el iPhone.
              </li>
              <li>
                Toca <strong className="text-[#161614]">Compartir</strong> →{" "}
                <strong className="text-[#161614]">Añadir a pantalla de inicio</strong> → nombre{" "}
                <span className="font-mono text-[#161614]">J.E. Admin</span> → <strong className="text-[#161614]">Añadir</strong>.
              </li>
            </ol>
          </details>
        )}
      </section>

      {/* 3. Asistente Telegram: abierto solo si falta configurar; plegado si ya está conectado */}
      {status && !status.mobilePush.telegramConfigured ? (
        <section className="rounded-2xl border border-[#DDD6C8] bg-[#F4F0E8] p-5 sm:p-6 space-y-4">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
              Detector automático de Chat ID (Telegram)
            </span>
            <p className="mt-1 text-xs text-[#5E5A51] leading-relaxed">
              1. Crea tu bot en <strong className="text-[#161614]">@BotFather</strong> (<code className="text-[#161614]">/newbot</code>) y copia el token. 2. Abre tu nuevo bot en Telegram y envíale «hola». 3. Pega el token aquí para sacar tu <code className="text-[#8C5A3C]">TELEGRAM_CHAT_ID</code> y probarlo:
            </p>
          </div>

          <form onSubmit={handleDetectTelegramChat} className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="password"
              value={tgToken}
              onChange={(e) => setTgToken(e.target.value)}
              placeholder="Pega aquí el token de @BotFather (ej. 7845123456:AAH...)"
              className="flex-1 rounded-lg border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
            />
            <button
              type="submit"
              disabled={tgLoading}
              className="shrink-0 rounded-lg border border-[#8C5A3C]/60 bg-[#8C5A3C]/15 px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-[#8C5A3C] hover:bg-[#161614] hover:text-[#FAF7F2] disabled:opacity-50 transition cursor-pointer"
            >
              {tgLoading ? "Buscando…" : "Detectar Chat ID y Probar"}
            </button>
          </form>

          {tgError && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              {tgError}
            </p>
          )}

          {tgDetected && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  ✓ Chat encontrado:{" "}
                  <strong className="text-[#161614]">{tgDetected.chatLabel}</strong>
                  {tgDetected.botUsername ? ` via @${tgDetected.botUsername}` : ""}
                </span>
                {tgDetected.testSent && (
                  <span className="font-mono text-[10px] text-emerald-800">
                    ✓ Mensaje de prueba enviado a tu Telegram
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono">
                <span className="text-[#5E5A51]">TELEGRAM_CHAT_ID =</span>
                <code className="rounded bg-[#EAE4D8] border border-[#D5CDBA] px-2.5 py-1 text-sm font-bold text-[#161614] select-all">
                  {tgDetected.chatId}
                </code>
              </div>
              <p className="text-[11px] text-emerald-800">
                Pega <code className="font-semibold text-[#161614]">TELEGRAM_BOT_TOKEN</code> y{" "}
                <code className="font-semibold text-[#161614]">TELEGRAM_CHAT_ID</code> en{" "}
                <strong>Vercel → Settings → Environment Variables</strong> y haz{" "}
                <strong>Redeploy</strong>.
              </p>
            </div>
          )}
        </section>
      ) : status?.mobilePush.telegramConfigured ? (
        <details className="rounded-2xl border border-[#DDD6C8] bg-[#F4F0E8] p-4 sm:p-5 text-xs">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
                ✓ Bot de Telegram ya conectado
              </span>
              <p className="mt-0.5 text-xs text-[#5E5A51]">
                Opciones avanzadas · Pulsa aquí solo si cambias de bot o de cuenta de Telegram
              </p>
            </div>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
              Reconfigurar ▾
            </span>
          </summary>

          <div className="mt-4 border-t border-[#DDD6C8] pt-4 space-y-3">
            <form onSubmit={handleDetectTelegramChat} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="password"
                value={tgToken}
                onChange={(e) => setTgToken(e.target.value)}
                placeholder="Deja vacío para usar el token actual en Vercel o pega otro..."
                className="flex-1 rounded-lg border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
              <button
                type="submit"
                disabled={tgLoading}
                className="shrink-0 rounded-lg border border-[#8C5A3C]/60 bg-[#8C5A3C]/15 px-4 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-[#8C5A3C] hover:bg-[#161614] hover:text-[#FAF7F2] disabled:opacity-50 transition cursor-pointer"
              >
                {tgLoading ? "Buscando…" : "Detectar nuevo Chat ID"}
              </button>
            </form>

            {tgError && (
              <p className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                {tgError}
              </p>
            )}

            {tgDetected && (
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-800 space-y-2">
                <span>
                  ✓ Chat encontrado:{" "}
                  <strong className="text-[#161614]">{tgDetected.chatLabel}</strong> (
                  <code className="text-[#8C5A3C] select-all">{tgDetected.chatId}</code>)
                </span>
              </div>
            )}
          </div>
        </details>
      ) : null}
    </div>
  );
}
