import { toast } from "@/lib/toast";
import type { UpdateLinkState } from "@/app/actions/update-link";

export function notifyUpdateLinkState(state: UpdateLinkState) {
  if (state.status === "success") {
    toast.success("Link atualizado.");
    return;
  }

  if (state.status !== "error") return;

  const fieldErrors = state.fieldErrors;
  const messages = [
    fieldErrors?.title?.[0],
    fieldErrors?.destinationUrl?.[0],
    fieldErrors?.customSlug?.[0],
    fieldErrors?.tagIds?.[0],
    fieldErrors?.expiresAt?.[0],
  ].filter((message): message is string => Boolean(message));

  if (messages.length > 0) {
    toast.error("Validação de campos.");
    return;
  }

  toast.error(state.message);
}
