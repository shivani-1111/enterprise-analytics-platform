"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { DEFAULT_AUTHENTICATED_ROUTE, LOGIN_ROUTE, SIGNUP_ROUTE } from "@/services/auth";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";
const SIZES = { sm: "h-9 px-3.5 text-sm", lg: "h-11 px-5 text-sm" };
const primary = "bg-brand-600 text-white shadow-sm hover:bg-brand-700";
const secondary = "border border-line bg-white text-ink shadow-sm hover:bg-gray-50";
const ghost = "text-muted hover:bg-gray-100 hover:text-ink";

/** Signed-out: Get started + Sign in. Signed-in: Go to dashboard. */
export function AuthCtas({ size = "sm", className }: { size?: "sm" | "lg"; className?: string }) {
  const { status } = useAuth();

  if (status === "authenticated") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Link href={DEFAULT_AUTHENTICATED_ROUTE} className={cn(base, SIZES[size], primary)}>
          Go to dashboard
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {size === "lg" ? (
        <>
          <Link href={SIGNUP_ROUTE} className={cn(base, SIZES.lg, primary)}>
            Get started
            <ArrowRight className="size-4" />
          </Link>
          <Link href={LOGIN_ROUTE} className={cn(base, SIZES.lg, secondary)}>
            Sign in
          </Link>
        </>
      ) : (
        <>
          <Link href={LOGIN_ROUTE} className={cn(base, SIZES.sm, ghost)}>
            Sign in
          </Link>
          <Link href={SIGNUP_ROUTE} className={cn(base, SIZES.sm, primary)}>
            Get started
          </Link>
        </>
      )}
    </div>
  );
}
