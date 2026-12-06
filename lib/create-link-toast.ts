import { toast } from "@/lib/toast";
import type { CreateLinkState } from "@/app/actions/create-link";

export function notifyCreateLinkState(state: CreateLinkState) {
  if (state.status === "success") {
    toast.success("Link criado com sucesso.");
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
    for (const message of messages) {
      toast.error(message);
    }
    return;
  }

  toast.error(state.message);
}
