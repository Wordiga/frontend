import type { Metadata } from "next";

import { PolicyPage } from "@/widgets/policy";

export const metadata: Metadata = { title: "쿠키 정책" };

export default function CookiesPolicyPage() {
  return <PolicyPage slug="cookies" />;
}
