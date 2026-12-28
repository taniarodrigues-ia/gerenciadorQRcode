import Link from "next/link";
import { AlertTriangleIcon } from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { LinkStatusShell } from "@/components/public/link-status-shell";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import {
  dashboardChartCardClassName,
  qrTheme3dClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

type PublicLinkStatusPageProps = {
  introTitle: string;
  introDescription: string;
  eyebrow: string;
  detail: string;
};

export function PublicLinkStatusPage({
  introTitle,
  introDescription,
  eyebrow,
  detail,
}: PublicLinkStatusPageProps) {
  return (
    <LinkStatusShell>
      <div className="mx-auto flex w-full min-w-0 max-w-[88rem] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <PageIntro title={introTitle} description={introDescription} />

        <div className="flex flex-1 items-start justify-center pt-2 sm:pt-4">
          <Card
            className={cn(
              dashboardChartCardClassName(),
              "dashboard-stat-card-alert w-full max-w-lg ring-0 [--card-spacing:--spacing(5)]",
            )}
          >
            <CardContent className="flex flex-col gap-5 py-6 sm:py-7">
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    qrTheme3dClass,
                    "flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive ring-1 ring-destructive/25",
                  )}
                >
                  <AlertTriangleIcon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 space-y-2 text-left">
                  <p className="text-xs font-semibold uppercase tracking-wide text-destructive/90">
                    {eyebrow}
                  </p>
                  <CardDescription className="text-sm leading-relaxed text-foreground/90">
                    {detail}
                  </CardDescription>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border/80 pt-4">
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ variant: "default" }))}
                >
                  Ir para o gerenciador
                </Link>
                <Link
                  href="/links"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Ver meus links
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </LinkStatusShell>
  );
}
