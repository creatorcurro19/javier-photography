"use client";

import React, { useState } from "react";
import Link from "next/link";
import JaralEmblem from "@/components/ui/JaralEmblem";
import { EyeIcon, EyeOffIcon } from "./AdminIcons";

interface AdminLoginProps {
  onLoginSuccess: (user: string) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState("Javier");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin.trim()) {
      setError("Introduce la clave de acceso de 5 dígitos.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          pin: pin.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.ok) {
        try {
          localStorage.removeItem("je_admin_token");
        } catch {
          // ignore
        }
        onLoginSuccess(data.user || "Javier");
      } else {
        setError(data.error || "Usuario o clave de acceso incorrectos.");
      }
    } catch {
      setError("Error de red conectando con el portal de autor.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeypadPress = (val: string) => {
    setError(null);
    if (val === "clear") {
      setPin("");
    } else if (val === "back") {
      setPin((prev) => prev.slice(0, -1));
    } else {
      if (pin.length < 8) {
        setPin(pin + val);
      }
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md border border-[#DDD6C8] bg-[#FAF7F2] p-7 shadow-[0_18px_50px_rgba(22,22,20,0.08)] sm:p-9">
        {/* Encabezado editorial JARAL */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex items-center justify-center text-[#161614]">
            <JaralEmblem className="h-9 w-9 text-[#161614]" label="JARAL" />
          </div>
          <p className="font-serif text-sm font-medium tracking-[0.18em] text-[#8C5A3C] uppercase">
            JARAL · Estudio
          </p>
          <h1 className="mt-1 font-serif text-3xl font-normal tracking-tight text-[#161614]">
            Panel de Gestión
          </h1>
          <p className="mt-1.5 text-xs text-[#635E54]">
            Introduce tu clave PIN de acceso
          </p>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-center text-xs text-red-800 animate-fadeIn">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="hidden">
            <label className="block text-xs font-medium text-[#5E5A51] uppercase tracking-wider mb-1.5">
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Javier"
              autoComplete="username"
              className="w-full rounded-lg border border-[#D5CDBA] bg-[#FFFFFF] px-4 py-3 text-sm text-[#161614] placeholder-[#6B665D] transition focus:border-[#8C5A3C] focus:outline-none focus:ring-1 focus:ring-[#8C5A3C]"
            />
          </div>

          <div>
            <label className="sr-only">
              Clave de Acceso (PIN)
            </label>
            <div className="relative">
              <input
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                maxLength={64}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                autoFocus
                className="w-full rounded-lg border border-[#D5CDBA] bg-[#FFFFFF] px-4 py-3.5 text-center font-mono text-lg tracking-[0.4em] text-[#161614] placeholder-[#6B665D] transition focus:border-[#8C5A3C] focus:outline-none focus:ring-1 focus:ring-[#8C5A3C]"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E5A51] hover:text-[#161614] p-1 transition"
                aria-label={showPin ? "Ocultar clave" : "Mostrar clave"}
              >
                {showPin ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Teclado numérico táctil rápido (oculto en versión minimalista) */}
          <div className="hidden pt-2">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#5E5A51] uppercase tracking-wider">
                Teclado rápido táctil
              </span>
              <span className="font-mono text-[10px] text-[#8C5A3C]/70">
                {pin.length} dígitos
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeypadPress(k)}
                  className="flex h-11 items-center justify-center rounded-lg border border-[#DDD6C8] bg-[#FFFFFF] font-mono text-base font-medium text-[#FAF7F2] active:bg-[#161614] active:text-[#FAF7F2] transition-colors"
                >
                  {k === "clear" ? (
                    <span className="text-[10px] uppercase tracking-wider text-[#5E5A51]">Borrar</span>
                  ) : k === "back" ? (
                    <span className="text-sm text-[#5E5A51]">&larr;</span>
                  ) : (
                    k
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#161614] py-3.5 px-4 font-sans text-xs font-semibold tracking-[0.2em] text-[#FAF7F2] uppercase transition hover:bg-[#8C5A3C] disabled:opacity-50 mt-2 cursor-pointer"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="mt-5 border-t border-[#DDD6C8] pt-4 text-center">
          <Link
            href="/"
            className="font-mono text-[11px] text-[#5E5A51] hover:text-[#8C5A3C] transition"
          >
            &larr; Volver a la web pública
          </Link>
        </div>
      </div>
    </div>
  );
}
