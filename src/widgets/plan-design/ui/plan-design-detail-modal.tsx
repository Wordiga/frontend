"use client";

import { useEffect, useRef } from "react";
import { Check, ChevronLeft, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { useIsOutOfView } from "@/shared/lib/use-is-out-of-view";
import { Button } from "@/shared/ui/button";

import { useTourismContentDetail } from "@/entities/tourism-content/api/tourism-content-queries";
import { buildDetailRows } from "@/entities/tourism-content/lib/intro-display";
import {
  CONTENT_TYPE_LABEL,
  type TourismContentSummary,
} from "@/entities/tourism-content/model/types";

import { MAX_SELECTED_CONTENT_COUNT } from "@/features/generate-plan/lib/search-condition-mapper";
import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

import { usePlanCartStore } from "../model/plan-cart-store";

import { PlanDesignDetailGallery } from "./plan-design-detail-gallery";
import { PlanDesignDetailInfo } from "./plan-design-detail-info";
import { PlanDesignFitScore } from "./plan-design-fit-score";

interface Props {
  content: TourismContentSummary;
  regionName: string | null;
  onClose: () => void;
  onUnauthenticatedWish?: () => void;
}

/**
 * 스크롤에 따라 나타나는 헤더·푸터의 등장 트랜지션.
 *
 * 정보 탐색 화면이라 오버슈트 없는 짧은 스프링을 씁니다 — 헤더가 튕기면
 * 스크롤 중에 시선을 뺏깁니다.
 */
const REVEAL_TRANSITION = {
  type: "spring",
  bounce: 0,
  visualDuration: 0.22,
} as const;

export function PlanDesignDetailModal({
  content,
  regionName,
  onClose,
  onUnauthenticatedWish,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const { data, isPending, isError, error } = useTourismContentDetail(
    content.contentId,
  );

  const cartItems = usePlanCartStore((state) => state.items);
  const addToCart = usePlanCartStore((state) => state.addItem);
  const removeFromCart = usePlanCartStore((state) => state.removeItem);
  const isInCart = cartItems.some(
    (item) => item.contentId === content.contentId,
  );
  const isCartFull = cartItems.length >= MAX_SELECTED_CONTENT_COUNT;

  // 모달은 닫혔다 열리는 게 아니라 내용만 바뀌므로(AnimatePresence에 key를
  // 주지 않음) 이전 콘텐츠의 스크롤 위치가 그대로 남습니다. 다른 장소를
  // 골랐는데 중간부터 보이지 않도록 맨 위로 되돌립니다.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [content.contentId]);

  const isTitleHidden = useIsOutOfView(titleRef, { root: scrollRef });
  // 본문이 아직 없으면 CTA도 없어서, 있지도 않은 버튼이 "안 보인다"는 이유로
  // 푸터가 뜨는 걸 막습니다.
  const isCtaHidden = useIsOutOfView(ctaRef, {
    root: scrollRef,
    enabled: !isPending && !isError,
  });

  const category =
    content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];
  const subtitle = [regionName, category].filter(Boolean).join(" · ");

  const detailRows = data
    ? buildDetailRows(content.contentTypeId, data.intro, data.common)
    : [];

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
        {isInCart ? (
          <Check className="size-4.5" />
        ) : (
          <Plus className="size-4.5" />
        )}
        {isInCart ? "담았어요" : "일정에 장소 담기"}
      </Button>
      {!isInCart && isCartFull && (
        <p className="text-body-small text-center text-zinc-500">
          최대 {MAX_SELECTED_CONTENT_COUNT}개까지 담을 수 있습니다.
        </p>
      )}
    </div>
  );

  return (
    <motion.div
      role="dialog"
      aria-label={`${content.title} 상세정보`}
      initial={{ opacity: 0, transform: "translateX(-12px)" }}
      animate={{ opacity: 1, transform: "translateX(0px)" }}
      exit={{ opacity: 0, transform: "translateX(-12px)" }}
      transition={REVEAL_TRANSITION}
      className="absolute inset-y-4 left-4 z-40 flex w-[486px] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
    >
      {/* 상단 바는 스크롤과 무관하게 항상 자리를 지키고, 제목만 나중에 들어옵니다. */}
      <div className="flex shrink-0 items-center gap-2 px-4 py-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          aria-label="뒤로"
          onClick={onClose}
          className="rounded-full hover:bg-zinc-50"
        >
          <ChevronLeft className="size-5 text-zinc-800" />
        </Button>

        <div className="min-w-0 flex-1">
          <AnimatePresence>
            {isTitleHidden && (
              <motion.p
                initial={{ opacity: 0, transform: "translateY(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{ opacity: 0, transform: "translateY(6px)" }}
                transition={REVEAL_TRANSITION}
                className="text-body-large-bold truncate text-zinc-900"
              >
                {content.title}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <WishlistButton
          contentId={content.contentId}
          isWished={content.isWished}
          onUnauthenticated={onUnauthenticatedWish}
        />

        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          aria-label="닫기"
          onClick={onClose}
          className="rounded-full hover:bg-zinc-50"
        >
          <X className="size-5 text-zinc-800" />
        </Button>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div ref={titleRef} className="flex flex-col gap-1 px-4 pt-1 pb-4">
          <h2 className="text-heading-small text-zinc-900">{content.title}</h2>
          {subtitle && (
            <p className="text-body-small text-zinc-500">{subtitle}</p>
          )}
        </div>

        {isPending && (
          <div className="flex flex-col gap-4 px-4 pb-6" aria-hidden>
            <div className="h-50 w-full animate-pulse rounded-lg bg-zinc-100" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-zinc-100" />
            <div className="h-24 w-full animate-pulse rounded-lg bg-zinc-100" />
          </div>
        )}

        {isError && (
          <p className="text-body-medium px-4 py-16 text-center text-zinc-500">
            {getApiErrorMessage(
              error,
              "상세정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
            )}
          </p>
        )}

        {data && (
          <>
            <PlanDesignDetailGallery
              images={data.images}
              title={content.title}
            />

            <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
              <div ref={ctaRef}>{addToPlanButton}</div>

              {content.satisfaction && (
                <PlanDesignFitScore satisfaction={content.satisfaction} />
              )}

              <PlanDesignDetailInfo rows={detailRows} />

              {data.common.overview && (
                <div className="flex flex-col gap-2 border-t border-zinc-100 pt-4">
                  <p className="text-body-large-bold text-zinc-800">
                    상세 정보
                  </p>
                  <p className="text-body-medium whitespace-pre-line text-zinc-800">
                    {data.common.overview}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {isCtaHidden && (
          <motion.div
            initial={{ opacity: 0, transform: "translateY(100%)" }}
            animate={{ opacity: 1, transform: "translateY(0%)" }}
            exit={{ opacity: 0, transform: "translateY(100%)" }}
            transition={REVEAL_TRANSITION}
            className="shrink-0 border-t border-zinc-100 bg-white px-4 py-3"
          >
            {addToPlanButton}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
