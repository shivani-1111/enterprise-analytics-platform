import type { Metadata } from "next";
import { SignupView } from "@/features/auth/signup-view";

export const metadata: Metadata = { title: "Create your account" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <SignupView next={typeof params.next === "string" ? params.next : null} />;
}
