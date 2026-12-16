import type { Metadata } from "next";
import { LoginView } from "@/features/auth/login-view";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : null;
  return <LoginView next={next} signedOut={params.signedOut === "1"} />;
}
