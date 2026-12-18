"use client";

import { usePathname } from "next/navigation";
import { FloatingNav } from "@/components/home/mac/floating-nav";

/**
 * Route-aware chrome.
 *
 * The homepage is a desktop scene with its own menubar and brings in the
 * floating pills itself once you scroll. Every other route shows the same
 * pills from the top of the page.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDesk = pathname === "/";

  return (
    <>
      {!isDesk && <FloatingNav always />}
      {children}
    </>
  );
}
