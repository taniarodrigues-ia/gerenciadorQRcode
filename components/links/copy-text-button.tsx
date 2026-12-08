"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CopyTextButtonProps = {
  text: string;
  label?: string;
  className?: string;
};

export function CopyTextButton({
  text,
  label = "Copiar",
  className,
}: CopyTextButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className={cn("shrink-0", className)}
    >
      {copied ? "Copiado!" : label}
    </Button>
  );
}
