"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LoaderCircle, LogOut, Pencil, Settings, UserRound } from "lucide-react";
import { useAuth, useCurrentUser } from "@/context/auth-context";
import { useClickOutside } from "@/hooks/use-click-outside";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/profile", label: "View profile", icon: UserRound },
  { href: "/profile?edit=1", label: "Edit profile", icon: Pencil },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** Profile dropdown. All user data comes from the auth context, so edits show up instantly. */
export function UserMenu() {
  const user = useCurrentUser();
  const { signOut, isDemo } = useAuth();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setConfirming(false);
  }, []);
  useClickOutside(ref, close, open);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut(); // AuthGuard performs the redirect to /login
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        className="ml-1 flex items-center gap-2.5 rounded-full py-0.5 pr-1 pl-0.5 transition-colors hover:bg-gray-100 md:rounded-lg md:pr-2"
        aria-label={`Account menu for ${user.fullName}`}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
        <span className="hidden max-w-[160px] text-left md:block">
          <span className="block truncate text-sm leading-tight font-medium text-ink">{user.fullName}</span>
          <span className="block truncate text-[11px] leading-tight text-muted">{user.jobTitle || user.role}</span>
        </span>
        <ChevronDown className={cn("hidden size-4 text-muted transition-transform md:block", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-white shadow-pop"
        >
          <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <Avatar name={user.fullName} src={user.avatarUrl} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                <Badge tone="brand">{user.role}</Badge>
                {isDemo && <Badge tone="neutral">Demo</Badge>}
              </div>
            </div>
          </div>

          <div className="p-1.5">
            {LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={close}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-gray-50"
              >
                <Icon className="size-4 text-muted" />
                {label}
              </Link>
            ))}
          </div>

          <div className="border-t border-line p-1.5">
            {confirming ? (
              <div className="rounded-lg bg-canvas p-3">
                <p className="text-sm font-medium text-ink">Sign out of InsightForge?</p>
                <p className="mt-0.5 text-xs text-muted">You’ll need to sign in again to view your dashboards.</p>
                <div className="mt-3 flex justify-end gap-2">
                  <Button size="sm" onClick={() => setConfirming(false)} disabled={signingOut}>
                    Cancel
                  </Button>
                  <Button size="sm" variant="danger" onClick={handleSignOut} disabled={signingOut} autoFocus>
                    {signingOut ? <LoaderCircle className="animate-spin" /> : <LogOut />}
                    Sign out
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => setConfirming(true)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-red-700 hover:bg-red-50"
              >
                <LogOut className="size-4" />
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
