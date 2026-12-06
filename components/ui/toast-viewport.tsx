"use client";

import { subscribeToastDisplay, type ToastItem } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const variantClasses: Record<ToastItem["variant"], string> = {
  success:
    "border-emerald-200 bg-white text-emerald-950 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-100",
  error:
    "border-red-200 bg-white text-red-900 dark:border-red-900 dark:bg-zinc-900 dark:text-red-200",
  info: "border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
  warning:
    "border-amber-200 bg-white text-amber-950 dark:border-amber-900 dark:bg-zinc-900 dark:text-amber-100",
};

export function ToastViewport() {
  const [activeToast, setActiveToast] = useState<ToastItem | null>(null);

  useEffect(() => {
    return subscribeToastDisplay(setActiveToast);
  }, []);

  if (!activeToast) return null;

  return (
    <div
      className="pointer-events-none fixed top-16 right-4 z-[100] w-[min(100vw-2rem,22rem)] sm:top-4"
      aria-live="polite"
      aria-relevant="additions"
    >
      <div
        role="status"
        className={cn(
          "pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-lg",
          variantClasses[activeToast.variant],
        )}
      >
        {activeToast.message}
      </div>
    </div>
  );
}
