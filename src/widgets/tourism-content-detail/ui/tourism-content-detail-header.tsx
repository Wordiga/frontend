"use client";

import { useState } from "react";

import {
  type CommonDetail,
  CONTENT_TYPE_LABEL,
} from "@/entities/tourism-content/model/types";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface TourismContentDetailHeaderProps {
  common: CommonDetail;
  onUnauthenticatedWish?: () => void;
}

export function TourismContentDetailHeader({
  common,
  onUnauthenticatedWish,
}: TourismContentDetailHeaderProps) {
  // 상세 조회 응답에는 isWished가 없어 로컬 상태로 관리합니다.
  // (checklist/backend-pending.md A-5, features/toggle-wishlist/ui/wishlist-button.tsx의 onToggled)
  const [isWished, setIsWished] = useState(false);

  const category = CONTENT_TYPE_LABEL[common.contentTypeId];
  const subtitle = [common.addr1, category].filter(Boolean).join(" · ");

  return (
    <div className="flex w-full items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-body-medium text-zinc-500">{subtitle}</p>
        <h1 className="text-heading-large text-zinc-900">{common.title}</h1>
      </div>
      <WishlistButton
        contentId={common.contentId}
        isWished={isWished}
        onUnauthenticated={onUnauthenticatedWish}
        onToggled={setIsWished}
      />
    </div>
  );
}
