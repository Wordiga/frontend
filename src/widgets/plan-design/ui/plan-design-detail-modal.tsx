"use client";

import { Check, Plus } from "lucide-react";

import { MAX_SELECTED_CONTENT_COUNT } from "@/shared/config/plan-limits";
import { Button } from "@/shared/ui/button";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { usePlanCartStore } from "@/entities/tourism-content/model/plan-cart-store";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentDetailPanel } from "@/entities/tourism-content/ui/tourism-content-detail-panel";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface Props {
  content: TourismContentSummary;
  regionName: string | null;
  onClose: () => void;
  onUnauthenticatedWish?: () => void;
  /** "근처 축제 정보" 섹션용 — 검색바에서 사용자가 실제로 고른 방문 월. */
  visitMonth: string | null;
}

/**
 * 일정설계 장바구니용 상세 모달. 화면 뼈대는 `entities/tourism-content/ui/
 * tourism-content-detail-panel.tsx`가 담당하고, 여기서는 장바구니 담기 CTA만
 * 조립합니다(일정생성 결과 화면의 "장소 추가" 모달도 같은 패널을 재사용하되
 * CTA만 다르게 조립함 — `widgets/plan-detail/ui/plan-detail-content-detail-modal.tsx`).
 */
export function PlanDesignDetailModal({
  content,
  regionName,
  onClose,
  onUnauthenticatedWish,
  visitMonth,
}: Props) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthPending = useAuthStore((state) => !state.isHydrated);

  const cartItems = usePlanCartStore((state) => state.items);
  const addToCart = usePlanCartStore((state) => state.addItem);
  const removeFromCart = usePlanCartStore((state) => state.removeItem);
  const isInCart = cartItems.some(
    (item) => item.contentId === content.contentId,
  );
  const isCartFull = cartItems.length >= MAX_SELECTED_CONTENT_COUNT;

  /**
   * 담김 상태의 버튼 모양(라벨·variant)은 목업에 없어 임의로 정했습니다 —
   * 다시 누르면 장바구니에서 뺍니다 → checklist/planning-design-pending.md B-16.
   * 최대 개수(`MAX_SELECTED_CONTENT_COUNT`)에 닿으면 새로 담는 것만 막습니다.
   */
  const addToPlanButton = (
    <div className="flex w-full flex-col gap-1.5">
      <Button
        size="lg"
        variant={isInCart ? "secondary" : "primary"}
        className="w-full"
        disabled={!isInCart && isCartFull}
        onClick={() =>
          isInCart ? removeFromCart(content.contentId) : addToCart(content)
        }
      >
        {isInCart && <Check className="color-keep size-4.5 fill-none" />}
        {!isInCart && <Plus className="size-4.5" />}
        {isInCart ? "담기 완료" : "일정에 장소 담기"}
      </Button>
      {!isInCart && isCartFull && (
        <p className="text-body-small text-center text-zinc-500">
          최대 {MAX_SELECTED_CONTENT_COUNT}개까지 담을 수 있습니다.
        </p>
      )}
    </div>
  );

  return (
    <TourismContentDetailPanel
      content={content}
      regionName={regionName}
      onClose={onClose}
      actionSlot={addToPlanButton}
      visitMonth={visitMonth}
      isAuthenticated={isAuthenticated}
      isAuthPending={isAuthPending}
      onLoginClick={onUnauthenticatedWish}
      wishlistSlot={
        <WishlistButton
          contentId={content.contentId}
          isWished={content.isWished}
          onUnauthenticated={onUnauthenticatedWish}
        />
      }
    />
  );
}
