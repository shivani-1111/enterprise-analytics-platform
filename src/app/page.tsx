import type { Metadata } from "next";
import { LandingPage } from "@/features/marketing/landing-page";

export const metadata: Metadata = {
  title: { absolute: "InsightForge — Turn your business data into actionable insights" },
};

export default function Home() {
  return <LandingPage />;
}
