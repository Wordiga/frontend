"use client";

import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import { useToggleWishlist } from "../model/use-toggle-wishlist";

interface WishlistButtonProps {
  contentId: string;
  /**
   * 위시 여부. 목록 API 응답의 `isWished`를 그대로 넘겨주세요. 스냅샷이 아니라
   * 매 렌더마다 최신 값을 전달해야 합니다 — 캐시가 낙관적으로 바뀌면 상위
   * `useTourismContentList` 구독자가 리렌더링되며 이 prop도 같이 갱신됩니다.
   */
  isWished: boolean;
  /** 비로그인 상태에서 눌렀을 때 (예: 로그인 모달 열기) */
  onUnauthenticated?: () => void;
  className?: string;
}

export function WishlistButton({
  contentId,
  isWished,
  onUnauthenticated,
  className,
}: WishlistButtonProps) {
  const { toggle, isPending } = useToggleWishlist(contentId, {
    onUnauthenticated,
  });

  return (
    <Button
      variant="ghost"
      size="icon-md"
      className={cn("hover:bg-transparent active:scale-100", className)}
      disabled={isPending}
      onClick={(e) => {
        e.stopPropagation(); // 카드 클릭(상세 모달)과 이벤트 분리
        toggle(isWished);
      }}
      aria-pressed={isWished}
      aria-label={isWished ? "위시리스트에서 제거" : "위시리스트에 추가"}
    >
      {isWished ? (
        <Heart_True className="color-keep size-6" />
      ) : (
        <Heart_False className="color-keep size-6" />
      )}
    </Button>
  );
}
