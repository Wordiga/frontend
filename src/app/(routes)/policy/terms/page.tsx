import type { Metadata } from "next";

import { PolicyPage } from "@/widgets/policy";

export const metadata: Metadata = { title: "이용약관" };

export default function TermsPolicyPage() {
  return <PolicyPage slug="terms" />;
}
