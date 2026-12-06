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

type ToastDisplayListener = (toast: ToastItem | null) => void;

const displayListeners = new Set<ToastDisplayListener>();
const queue: ToastItem[] = [];
let isProcessing = false;
let hideTimer: ReturnType<typeof setTimeout> | null = null;

export function subscribeToastDisplay(listener: ToastDisplayListener) {
  displayListeners.add(listener);
  return () => {
    displayListeners.delete(listener);
  };
}

function notifyDisplay(toast: ToastItem | null) {
  displayListeners.forEach((listener) => listener(toast));
}

function processQueue() {
  if (isProcessing || queue.length === 0) return;

  isProcessing = true;
  const next = queue.shift();
  if (!next) {
    isProcessing = false;
    return;
  }

  notifyDisplay(next);

  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    notifyDisplay(null);
    isProcessing = false;
    processQueue();
  }, TOAST_DURATION_MS);
}

function emitToast(input: ToastInput) {
  const item: ToastItem = {
    id: crypto.randomUUID(),
    message: input.message,
    variant: input.variant ?? "info",
  };
  queue.push(item);
  processQueue();
}

export const toast = {
  show: emitToast,
  success: (message: string) => emitToast({ message, variant: "success" }),
  error: (message: string) => emitToast({ message, variant: "error" }),
  info: (message: string) => emitToast({ message, variant: "info" }),
  warning: (message: string) => emitToast({ message, variant: "warning" }),
};
