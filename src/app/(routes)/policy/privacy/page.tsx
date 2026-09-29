import type { Metadata } from "next";

import { PolicyPage } from "@/widgets/policy";

export const metadata: Metadata = { title: "개인정보처리방침" };

export default function PrivacyPolicyPage() {
  return <PolicyPage slug="privacy" />;
}
