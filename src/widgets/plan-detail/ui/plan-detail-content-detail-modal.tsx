"use client";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentDetailPanel } from "@/entities/tourism-content/ui/tourism-content-detail-panel";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface Props {
  content: TourismContentSummary;
  regionName: string | null;
  onClose: () => void;
  isFull: boolean;
  onAdd: (content: TourismContentSummary) => void;
  /** `PlanDetailAddContentModal`과 같은 자리에 겹쳐 그려야 해서 호출부가
   * 그대로 전달합니다(기본값은 `TourismContentDetailPanel`의 `inset-y-4
   * left-4`). */
  positionClassName?: string;
  /** "근처 축제 정보" 섹션용 — 이 일정의 방문 월(`plan.visitMonth`). */
  visitMonth: string | null;
}

/**
 * "장소 추가" 모달에서 관광지를 클릭하면 뜨는 상세 화면 (일정생성 페이지
 * 작업.txt "장소 추가 모달에서 관광지 클릭 시" — "/plan 페이지에서 콘텐츠 클릭
 * 시 나타나는 모달과 동일하니 그대로 가져와 사용"). 화면 뼈대는 일정설계
 * 장바구니 모달과 같은 `TourismContentDetailPanel`을 재사용하고, CTA만 이
 * 화면 전용 로직(1일차부터 채우기 + 8·25개 상한 초과 시 문구 변경)으로
 * 바꿔 조립합니다.
 */
export function PlanDetailContentDetailModal({
  content,
  regionName,
  onClose,
  isFull,
  onAdd,
  positionClassName,
  visitMonth,
}: Props) {
  // 이 화면(/plans/[planId])은 AuthGuard로 감싸여 있어 로그인 상태 확정
  // 전에는 렌더되지 않습니다 — isAuthPending/onLoginClick을 따로 넘길
  // 필요가 없습니다.
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const addButton = (
    <Button
      size="lg"
      variant="primary"
      className="w-full"
      disabled={isFull}
      onClick={() => onAdd(content)}
    >
      <Plus className="size-4.5" />
      {isFull ? "최대 일정 개수(25개)를 초과했습니다." : "일정에 장소 담기"}
    </Button>
  );

  return (
    <TourismContentDetailPanel
      content={content}
      regionName={regionName}
      onClose={onClose}
      actionSlot={addButton}
      positionClassName={positionClassName}
      visitMonth={visitMonth}
      isAuthenticated={isAuthenticated}
      wishlistSlot={
        <WishlistButton
          contentId={content.contentId}
          isWished={content.isWished}
        />
      }
    />
  );
}
