"use client";

import { useParams } from "next/navigation";

import { AuthGuard } from "@/entities/auth/ui/auth-guard";

import { PlanDetailSection } from "@/widgets/plan-detail";

/**
 * 일정생성 결과 화면. `/plan` 장바구니의 "이대로 일정 생성하기" 성공 시 도착합니다
 * (`widgets/plan-design/ui/plan-cart-drawer.tsx`).
 *
 * `GET /api/v1/plans/{planId}`는 인증 필수라 다른 회원 소유 일정에 접근하면 403이 아니라
 * `PLAN_NOT_FOUND`(404)를 받습니다(api-spec.md 9 "본인 소유 일정만 조회") — 화면은 그
 * 오류 메시지를 그대로 보여줍니다(`PlanDetailSection`의 `getApiErrorMessage`).
 */
export default function PlanDetailPage() {
  const { planId: rawPlanId } = useParams<{ planId: string }>();
  const planId = Number(rawPlanId);

  return (
    <AuthGuard>
      {Number.isFinite(planId) ? (
        <PlanDetailSection planId={planId} />
      ) : (
        <p className="text-body-medium w-full py-24 text-center text-zinc-500">
          잘못된 접근입니다.
        </p>
      )}
    </AuthGuard>
  );
}
