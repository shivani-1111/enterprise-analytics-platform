import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardProvider } from "@/context/dashboard-context";
import { AppShell } from "@/components/layout/app-shell";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardProvider>
        <AppShell>{children}</AppShell>
      </DashboardProvider>
    </AuthGuard>
  );
}
