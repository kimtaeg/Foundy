"use client";

import { FoundyApplication } from "@/components/layout";
import { FoundyProvider } from "@/providers/FoundyProvider";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function FoundyAppBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/sentry-example-page") return children;

  return (
    <FoundyProvider>
      <FoundyApplication>{children}</FoundyApplication>
    </FoundyProvider>
  );
}
