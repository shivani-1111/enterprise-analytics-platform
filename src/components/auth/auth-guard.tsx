"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { LOGIN_ROUTE } from "@/services/auth";
import { FullPageLoader } from "./full-page-loader";

/**
 * Layer 2 of route protection. Middleware only sees a cookie; this checks the real session,
 * covers client-side navigations served from the router cache, and handles logout redirects.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { status, signedOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status !== "unauthenticated") return;
    const target = signedOut ? `${LOGIN_ROUTE}?signedOut=1` : `${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`;
    router.replace(target);
  }, [status, signedOut, pathname, router]);

  if (status !== "authenticated") {
    return <FullPageLoader label={status === "loading" ? "Checking your session…" : "Redirecting to sign in…"} />;
  }
  return <>{children}</>;
}
