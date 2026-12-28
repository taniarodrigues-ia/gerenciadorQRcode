"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CirclePlusIcon,
  LayoutDashboardIcon,
  Link2Icon,
  QrCodeIcon,
  TagsIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { APP_TOPBAR_HEIGHT_CLASS } from "@/components/layout/app-chrome";
import {
  elevatedAccentCardClassName,
  qrTheme3dClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

const mainNav = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Links",
    href: "/links",
    icon: Link2Icon,
  },
  {
    title: "Novo link",
    href: "/links/new",
    icon: CirclePlusIcon,
  },
  {
    title: "Tags",
    href: "/tags",
    icon: TagsIcon,
  },
] as const;

function isNavItemActive(
  title: (typeof mainNav)[number]["title"],
  pathname: string,
) {
  if (title === "Dashboard") {
    return pathname === "/dashboard";
  }
  if (title === "Novo link") {
    return pathname === "/links/new";
  }
  if (title === "Tags") {
    return pathname === "/tags" || pathname.startsWith("/tags/");
  }
  return (
    (pathname === "/links" || pathname.startsWith("/links/")) &&
    pathname !== "/links/new"
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
      collapsible="icon"
      variant="inset"
      className="z-40 [&_[data-slot=sidebar-inner]]:overflow-x-hidden"
    >
      <SidebarHeader
        className={cn(
          APP_TOPBAR_HEIGHT_CLASS,
          "flex shrink-0 gap-0 overflow-hidden border-b border-border p-0 px-1 group-data-[collapsible=icon]:px-0",
        )}
      >
        <SidebarMenu className="flex h-full w-full items-center gap-1">
          <SidebarMenuItem className="h-full w-full">
            <SidebarMenuButton
              size="default"
              tooltip="QR Links"
              className={cn(
                "h-full min-h-0 items-center gap-2 overflow-hidden px-1.5 py-1",
                "data-active:bg-transparent",
                "group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!",
              )}
              render={<Link href="/dashboard" />}
            >
              <span
                className={cn(
                  qrTheme3dClass,
                  "flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:rounded-lg",
                )}
              >
                <QrCodeIcon className="size-3.5 group-data-[collapsible=icon]:size-4" />
              </span>
              <div className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="block text-[13px] font-semibold leading-tight tracking-tight">
                  QR Links
                </span>
                <span className="mt-0.5 block text-[10px] leading-[1.25] text-muted-foreground whitespace-normal">
                  Gerenciador de QR Code
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="pt-0.5">
        <SidebarGroup className="px-0.5 py-1.5">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {mainNav.map((item) => {
                const active = isNavItemActive(item.title, pathname);

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      className={cn(
                        elevatedAccentCardClassName(),
                        "app-sidebar-nav-button links-elevated-tile",
                        "h-10 rounded-xl shadow-none hover:!text-foreground data-active:!bg-card data-active:!text-foreground data-active:font-semibold",
                      )}
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border">
        <p className="px-2 py-2 text-[11px] leading-snug text-muted-foreground group-data-[collapsible=icon]:hidden">
          Altere o destino sem reimprimir o QR.
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
