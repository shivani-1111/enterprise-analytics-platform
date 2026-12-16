"use client";

import { useCurrentUser } from "@/context/auth-context";
import { useDashboard } from "@/context/dashboard-context";
import { firstName, getGreeting } from "@/lib/user";

/**
 * Rendered only inside the authenticated, client-hydrated shell, so reading the local
 * clock here cannot cause an SSR hydration mismatch.
 */
export function WelcomeHeader() {
  const user = useCurrentUser();
  const { dataset } = useDashboard();
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight text-ink">
        {getGreeting(new Date())}, {firstName(user.fullName)}
      </h2>
      <p className="mt-1 text-sm text-muted">
        Here’s how {user.company || "your business"} is performing · <span className="text-ink/80">{dataset.name}</span>
      </p>
    </div>
  );
}
