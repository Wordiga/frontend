"use client";

import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import { useToggleWishlist } from "../model/use-toggle-wishlist";

interface WishlistButtonProps {
  spotId: string;
  isWishlisted: boolean;
  className?: string;
}

export function WishlistButton({
  spotId,
  isWishlisted,
  className,
}: WishlistButtonProps) {
  const { mutate, isPending } = useToggleWishlist(spotId);

  return (
    <Button
      variant="ghost"
      size="icon-md"
      className={cn("active:scale-100", className)}
      disabled={isPending}
      onClick={(e) => {
        e.stopPropagation(); // 카드 클릭(상세 모달)과 이벤트 분리
        mutate(!isWishlisted);
      }}
      aria-label={isWishlisted ? "위시리스트에서 제거" : "위시리스트에 추가"}
    >
      {isWishlisted ? (
        <Heart_True className="color-keep size-6" />
      ) : (
        <Heart_False className="color-keep size-6" />
      )}
    </Button>
  );
}
