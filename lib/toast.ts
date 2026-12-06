export const TOAST_DURATION_MS = 3_000;

export type ToastVariant = "success" | "error" | "info" | "warning";

export type ToastInput = {
  message: string;
  variant?: ToastVariant;
};

export type ToastItem = ToastInput & {
  id: string;
  variant: ToastVariant;
};

type ToastListener = (toast: ToastItem) => void;

const listeners = new Set<ToastListener>();

export function subscribeToasts(listener: ToastListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitToast(input: ToastInput) {
  const toast: ToastItem = {
    id: crypto.randomUUID(),
    message: input.message,
    variant: input.variant ?? "info",
  };
  listeners.forEach((listener) => listener(toast));
}

export const toast = {
  show: emitToast,
  success: (message: string) => emitToast({ message, variant: "success" }),
  error: (message: string) => emitToast({ message, variant: "error" }),
  info: (message: string) => emitToast({ message, variant: "info" }),
  warning: (message: string) => emitToast({ message, variant: "warning" }),
};
