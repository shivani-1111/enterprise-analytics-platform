import type { Metadata } from "next";
import { ProfileView } from "@/features/profile/profile-view";

export const metadata: Metadata = { title: "Profile" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <ProfileView focusEdit={params.edit === "1"} />;
}
