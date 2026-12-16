"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { DEFAULT_AUTHENTICATED_ROUTE, HOME_ROUTE } from "@/services/auth";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

interface BrandLogoProps {
  /** Icon only (collapsed sidebar). */
  collapsed?: boolean;
  /** "inverse" for dark/emerald backgrounds. */
  tone?: "default" | "inverse";
  onClick?: () => void;
  className?: string;
}

/**
 * The single clickable InsightForge logo. Destination depends on auth state, so it behaves the
 * same everywhere: signed in → dashboard, signed out → public home. Client-side via <Link>.
 */
export function BrandLogo({ collapsed = false, tone = "default", onClick, className }: BrandLogoProps) {
  const { status } = useAuth();
  const href = status === "authenticated" ? DEFAULT_AUTHENTICATED_ROUTE : HOME_ROUTE;
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={status === "authenticated" ? "InsightForge — go to dashboard" : "InsightForge — go to home page"}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-offset-4 transition-opacity hover:opacity-90",
        tone === "inverse" ? "text-white" : "text-ink",
        className,
      )}
    >
      <BrandMark className={cn("transition-transform group-hover:scale-[1.04]", tone === "inverse" && "bg-white text-brand-700")} />
      {!collapsed && <span className="text-[15px] font-semibold tracking-tight">InsightForge</span>}
    </Link>
  );
}
