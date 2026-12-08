import { RequiredLabelHint } from "@/components/forms/required-label-hint";

export type FieldRequiredStyle = "hint" | "asterisk";

export function FieldRequiredMark({
  style = "hint",
}: {
  style?: FieldRequiredStyle;
}) {
  if (style === "asterisk") {
    return <span className="font-normal text-destructive"> *</span>;
  }
  return <RequiredLabelHint />;
}
