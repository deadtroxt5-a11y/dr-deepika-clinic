"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides the WhatsApp float on the booking flow (`/book`), where it would
 *  compete with the confirm button. The button itself stays a plain
 *  server-rendered link (passed in as children) — this gate is the only
 *  client JS involved, and it exists solely because pathname is required. */
export default function WhatsAppFloatGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/book")) return null;
  return <>{children}</>;
}
