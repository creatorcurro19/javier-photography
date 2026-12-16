"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getCartSummary,
  subscribeCart,
  getCartSnapshot,
  getCartServerSnapshot,
} from "@/lib/cart";
import { useLanguage } from "@/lib/i18n";

export default function CartButton({
  surface = "light",
}: {
  surface?: "dark" | "light";
}) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
  const { totalItems } = useMemo(() => getCartSummary(items), [items]);
  const { t } = useLanguage();
  const isDark = surface === "dark";

  const openDrawer = () => {
    window.dispatchEvent(new Event("open-cart-drawer"));
  };

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={t(
        `Ver cesta de la compra (${totalItems} ${totalItems === 1 ? "obra" : "obras"})`,
        `View shopping bag (${totalItems} ${totalItems === 1 ? "print" : "prints"})`
      )}
      className={`group relative flex min-h-[42px] min-w-[42px] items-center justify-center gap-2 border px-2.5 sm:px-3.5 py-1.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8C5A3C] cursor-pointer ${
        isDark
          ? "border-[#F4F0E8]/20 bg-[#1B1A17]/80 text-[#F4F0E8] hover:border-[#F4F0E8]/50"
          : "border-[#D5CDBA] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
      }`}
    >
      <svg
        className="h-4 w-4 transition group-hover:scale-105"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>

      <span className="hidden sm:inline text-xs font-medium">
        {t("Bolsa", "Bag")}
      </span>

      {totalItems > 0 && (
        <span
          className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
            isDark
              ? "bg-[#F4F0E8] text-[#161614]"
              : "bg-[#8C5A3C] text-[#FAF7F2]"
          }`}
        >
          {totalItems}
        </span>
      )}
    </button>
  );
}
