"use client";

import { Analytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";
import { optOut, publicPath, scrubPage } from "@/lib/journey";

// Mount before the entry listener, inside the same Suspense boundary.
// Use an explicit public path so arbitrary query keys never become route labels.
export function SiteAnalytics() {
  const path = publicPath(usePathname());
  if (!path || optOut()) return null;
  return <Analytics framework="next" path={path} route={path} beforeSend={scrubPage} />;
}
