import Link from "next/link";

import { AuthGuard } from "@/entities/auth/ui/auth-guard";

import { PlanListSection } from "@/widgets/plan-list";

export default function PlansPage() {
  return (
    <AuthGuard>
      <div className="flex w-full flex-1 flex-col bg-white">
        <nav className="text-heading-small flex items-center gap-6 px-10 py-6">
          <span className="text-zinc-800">내 일정</span>
          <Link href="/wishlist" className="text-zinc-400 hover:text-zinc-600">
            위시리스트
          </Link>
        </nav>

        <PlanListSection />
      </div>
    </AuthGuard>
  );
}
