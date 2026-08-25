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
  /**
   * 이 인스턴스만의 로컬 상태도 함께 갱신해야 할 때 씁니다. (예: 콘텐츠 상세
   * 화면 — 상세 조회 API는 `isWished`를 내려주지 않아 목록 캐시가 아니라
   * 로컬 상태로 하트를 표시하므로, 캐시 낙관적 업데이트만으로는 반영되지
   * 않습니다. docs/problem/wishlist-toggle-residual-risks.md 3번)
   * 낙관적으로 바뀔 다음 값을 그대로 전달합니다.
   */
  onToggled?: (next: boolean) => void;
  /** 위시 폴더 상세 화면에서 호출할 때 지정. {@link useToggleWishlist} 참고. */
  folderName?: string;
  className?: string;
}

export function WishlistButton({
  contentId,
  isWished,
  onUnauthenticated,
  onToggled,
  folderName,
  className,
}: WishlistButtonProps) {
  const { toggle, isPending, isAuthenticated } = useToggleWishlist(contentId, {
    onUnauthenticated,
    folderName,
  });

  return (
    <Button
      variant="ghost"
      size="icon-md"
      className={cn("hover:bg-transparent active:scale-100", className)}
      disabled={isPending}
      onClick={(e) => {
        e.stopPropagation(); // 카드 클릭(상세 모달)과 이벤트 분리
        // 비로그인 상태는 toggle()이 실제로는 아무것도 저장하지 않고
        // onUnauthenticated만 호출합니다 — 이때는 로컬 상태를 낙관적으로
        // 바꾸면 안 됩니다 (저장되지 않았는데 하트만 채워지는 불일치).
        if (isAuthenticated) onToggled?.(!isWished);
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
