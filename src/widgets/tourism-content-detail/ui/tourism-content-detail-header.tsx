"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/shared/lib/utils";

import { useSigunguList } from "@/entities/tourism-content/api/tourism-content-queries";
import {
  type CommonDetail,
  CONTENT_TYPE_LABEL,
} from "@/entities/tourism-content/model/types";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface TourismContentDetailHeaderProps {
  common: CommonDetail;
  /**
   * 상세 조회 응답의 `isWished`(있으면). 실 API는 이 필드를 안 내려주지만
   * (checklist/backend-pending.md A-5) 목 모드는 실제 위시 여부를 줍니다.
   * 초기값으로만 쓰고 이후 토글은 로컬 상태로 관리합니다 — 서버 값이
   * 없어 캐시로 나타낼 수 없기 때문입니다(위와 동일한 이유).
   */
  initialWished?: boolean;
  onUnauthenticatedWish?: () => void;
  /** 스크롤로 헤더가 sticky 상태일 때 지역명·카테고리 줄을 접어 높이를 줄입니다. */
  collapsed?: boolean;
}

export function TourismContentDetailHeader({
  common,
  initialWished = false,
  onUnauthenticatedWish,
  collapsed = false,
}: TourismContentDetailHeaderProps) {
  // 상세 조회 응답에는 (실 API 기준) isWished가 없어 로컬 상태로 관리합니다.
  // (checklist/backend-pending.md A-5, features/toggle-wishlist/ui/wishlist-button.tsx의 onToggled)
  const [isWished, setIsWished] = useState(initialWished);

  const { data: sigunguList } = useSigunguList();
  const regionName =
    sigunguList?.find((area) => area.code === common.lDongSignguCd)?.name ??
    common.lDongSignguCd;

  const category = CONTENT_TYPE_LABEL[common.contentTypeId];
  const subtitle = [regionName, category].filter(Boolean).join(" · ");

  return (
    <div className="flex w-full items-center justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.p
              key="subtitle"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="text-body-medium overflow-hidden text-zinc-500"
            >
              {subtitle}
            </motion.p>
          )}
        </AnimatePresence>
        <h1
          className={cn(
            "truncate text-zinc-900 transition-[font-size,line-height,letter-spacing] duration-200 ease-in-out",
            collapsed ? "text-heading-medium" : "text-heading-large",
          )}
        >
          {common.title}
        </h1>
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
