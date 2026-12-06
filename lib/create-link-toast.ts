import { toast } from "@/lib/toast";
import type { CreateLinkState } from "@/app/actions/create-link";

export function notifyCreateLinkState(state: CreateLinkState) {
  if (state.status === "success") {
    toast.success("Cadastro concluído.");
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
