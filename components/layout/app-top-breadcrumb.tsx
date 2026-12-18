"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function AppTopBreadcrumb() {
  const pathname = usePathname();
  const novoLinkAtivo = pathname === "/links/new";
  const emLinks =
    pathname === "/links" || pathname.startsWith("/links/") || novoLinkAtivo;

  return (
    <Breadcrumb className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap sm:flex-wrap">
        {pathname === "/dashboard" ? (
          <BreadcrumbItem>
            <BreadcrumbPage>Início</BreadcrumbPage>
          </BreadcrumbItem>
        ) : (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/dashboard" />}>
                Início
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}

        {emLinks ? (
          novoLinkAtivo ? (
            <>
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbLink
                  className="truncate"
                  render={<Link href="/links" scroll={false} />}
                >
                  Links
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate font-medium">
                  Novo link
                </BreadcrumbPage>
              </BreadcrumbItem>
            </>
          ) : (
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate font-medium">
                Links
              </BreadcrumbPage>
            </BreadcrumbItem>
          )
        ) : pathname === "/tags" ? (
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate font-medium">
              Tags
            </BreadcrumbPage>
          </BreadcrumbItem>
        ) : pathname !== "/dashboard" ? (
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate font-medium">
              Página
            </BreadcrumbPage>
          </BreadcrumbItem>
        ) : null}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
