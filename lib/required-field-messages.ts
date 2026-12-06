/** Mensagens alinhadas com `lib/validations/link.ts` (campos obrigatórios). */
export const requiredFieldMessages = {
  title: "Informe o título.",
  destinationUrl: "Informe a URL de destino.",
  customSlug: "Informe o slug personalizado.",
  expiresAt: "Informe a data e hora de expiração.",
} as const;

export type RequiredFieldKey = keyof typeof requiredFieldMessages;
