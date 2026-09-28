import { AuthGuard } from "@/entities/auth";

import { AccountOverviewSection } from "@/widgets/account-overview";

export default function MyPage() {
  return (
    <AuthGuard>
      <AccountOverviewSection />
    </AuthGuard>
  );
}
