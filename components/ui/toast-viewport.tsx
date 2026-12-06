"use client";

import {
  TOAST_DURATION_MS,
  subscribeToasts,
  type ToastItem,
} from "@/lib/toast";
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
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    return subscribeToasts((toast) => {
      setToasts((current) => [...current, toast]);

      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== toast.id));
      }, TOAST_DURATION_MS);
    });
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed top-16 right-4 z-[100] flex w-[min(100vw-2rem,22rem)] flex-col gap-2 sm:top-4"
      aria-live="polite"
      aria-relevant="additions"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            "pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-lg",
            variantClasses[item.variant],
          )}
        >
          {item.message}
        </div>
      ))}
    </div>
  );
}
