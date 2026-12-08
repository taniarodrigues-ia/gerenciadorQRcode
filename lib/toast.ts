import { toast as sonnerToast } from "sonner";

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

/** Compatível com o código existente; exibe via Sonner (shadcn). */
export const toast = {
  show(input: ToastInput) {
    const variant = input.variant ?? "info";
    const opts = { duration: TOAST_DURATION_MS };
    switch (variant) {
      case "success":
        sonnerToast.success(input.message, opts);
        break;
      case "error":
        sonnerToast.error(input.message, opts);
        break;
      case "warning":
        sonnerToast.warning(input.message, opts);
        break;
      default:
        sonnerToast.info(input.message, opts);
    }
  },
  success: (message: string) => {
    sonnerToast.success(message, { duration: TOAST_DURATION_MS });
  },
  error: (message: string) => {
    sonnerToast.error(message, { duration: TOAST_DURATION_MS });
  },
  info: (message: string) => {
    sonnerToast.info(message, { duration: TOAST_DURATION_MS });
  },
  warning: (message: string) => {
    sonnerToast.warning(message, { duration: TOAST_DURATION_MS });
  },
};
