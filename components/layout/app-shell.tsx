"use client";

import { Suspense, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { APP_TOPBAR_HEIGHT_CLASS } from "@/components/layout/app-chrome";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopBreadcrumb } from "@/components/layout/app-top-breadcrumb";
import {
  SpotlightProvider,
  SpotlightTrigger,
} from "@/components/search/spotlight";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <SpotlightProvider>
      <SidebarProvider>
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <SidebarInset className="flex h-svh min-h-0 flex-col overflow-hidden bg-muted/40">
          <header
            className={cn(
              "z-10 flex shrink-0 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/75",
              APP_TOPBAR_HEIGHT_CLASS,
            )}
          >
            <SidebarTrigger className="shrink-0" />
            <Separator
              orientation="vertical"
              className="hidden h-5 shrink-0 sm:block"
            />
            <Suspense fallback={null}>
              <AppTopBreadcrumb />
            </Suspense>
            <SpotlightTrigger className="shrink-0" />
            <ThemeToggle showLabel className="ml-2 shrink-0" />
          </header>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </SpotlightProvider>
  );
}
