import Link from "next/link";
import { QrCodeIcon } from "lucide-react";
import type { ReactNode } from "react";
import { APP_TOPBAR_HEIGHT_CLASS } from "@/components/layout/app-chrome";
import { qrTheme3dClass } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

type LinkStatusShellProps = {
  children: ReactNode;
};

export function LinkStatusShell({ children }: LinkStatusShellProps) {
  return (
    <div className="link-status-theme flex min-h-svh flex-col bg-muted/40 text-foreground">
      <header
        className={cn(
          "flex shrink-0 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:px-6",
          APP_TOPBAR_HEIGHT_CLASS,
        )}
      >
        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={cn(
              qrTheme3dClass,
              "flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground",
            )}
          >
            <QrCodeIcon className="size-4" aria-hidden />
          </span>
          <span className="min-w-0 text-left">
            <span className="block text-sm font-semibold leading-tight tracking-tight">
              QR Links
            </span>
            <span className="block text-[11px] leading-snug text-muted-foreground">
              Gerenciador de QR Code
            </span>
          </span>
        </Link>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain">
        {children}
      </div>
    </div>
  );
}
