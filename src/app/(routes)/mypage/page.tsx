import { AuthGuard } from "@/entities/auth/ui/auth-guard";

import { AccountOverviewSection } from "@/widgets/account-overview";

export default function MyPage() {
  return (
    <AuthGuard>
      <AccountOverviewSection />
    </AuthGuard>
  );
}
