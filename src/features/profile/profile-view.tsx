"use client";

import { Building2, CalendarDays, Clock, KeyRound, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useAuth, useCurrentUser } from "@/context/auth-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ProfileForm } from "./profile-form";

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function ProfileView({ focusEdit }: { focusEdit: boolean }) {
  const user = useCurrentUser();
  const { session, isDemo } = useAuth();

  const details = [
    { icon: Mail, label: "Email", value: user.email },
    { icon: UserRound, label: "Job title", value: user.jobTitle || "—" },
    { icon: Building2, label: "Company", value: user.company || "—" },
    { icon: CalendarDays, label: "Member since", value: formatDate(user.createdAt) },
    { icon: Clock, label: "Last updated", value: formatDate(user.updatedAt) },
    {
      icon: KeyRound,
      label: "Session",
      value: session?.remember ? `Remembered until ${formatDate(session.expiresAt)}` : "Ends when the browser closes",
    },
  ];

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="min-w-0 space-y-6">
        <Card className="overflow-hidden">
          <div className="h-20 bg-gradient-to-r from-brand-700 to-brand-500" aria-hidden />
          <div className="-mt-12 px-5 pb-5">
            <Avatar name={user.fullName} src={user.avatarUrl} size="xl" className="ring-4" />
            <h2 className="mt-3 text-lg font-semibold tracking-tight text-ink">{user.fullName}</h2>
            <p className="text-sm text-muted">
              {[user.jobTitle, user.company].filter(Boolean).join(" · ") || user.email}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone="brand">{user.role}</Badge>
              {isDemo && <Badge tone="neutral">Demo account</Badge>}
            </div>
          </div>
          <dl className="divide-y divide-line border-t border-line">
            {details.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-3">
                <Icon className="size-4 shrink-0 text-muted" />
                <dt className="w-28 shrink-0 text-xs text-muted">{label}</dt>
                <dd className="min-w-0 truncate text-sm text-ink" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        {isDemo && (
          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="size-4 text-brand-600" />
              Demo authentication
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Your profile is stored in this browser only. Sign-in, sessions and profile updates run through a pluggable
              auth service, which can be swapped for a production provider such as Auth.js, OAuth or a JWT backend.
            </p>
          </Card>
        )}
      </div>

      <div className="min-w-0 xl:col-span-2">
        <Card>
          <CardHeader title="Edit profile" description="Changes apply across the dashboard as soon as you save." />
          <ProfileForm user={user} focusEdit={focusEdit} />
        </Card>
      </div>
    </div>
  );
}
