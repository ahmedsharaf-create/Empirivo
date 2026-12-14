import type { Metadata } from "next";
import { AcademyScreen } from "@/components/academy/AcademyScreen";

export const metadata: Metadata = { title: "Academy" };

export default function AcademyPage() {
  return <AcademyScreen />;
}
