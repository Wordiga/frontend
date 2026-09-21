"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import ChevronLeft from "@/shared/assets/icons/chevron_left.svg?react";
import X from "@/shared/assets/icons/close.svg?react";
import { useIsOutOfView } from "@/shared/lib/use-is-out-of-view";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import { useTourismContentDetail } from "@/entities/tourism-content/api/tourism-content-queries";
import { getDetailGalleryImages } from "@/entities/tourism-content/lib/detail-gallery-images";
import { buildDetailRows } from "@/entities/tourism-content/lib/intro-display";
import { buildRoomCards } from "@/entities/tourism-content/lib/room-display";
import {
  CONTENT_TYPE_LABEL,
  type TourismContentSummary,
} from "@/entities/tourism-content/model/types";

import { TourismContentDetailInfo } from "./tourism-content-detail-info";
import { TourismContentGalleryGrid } from "./tourism-content-gallery-grid";
import { TourismContentNearbyFestivalList } from "./tourism-content-nearby-festival-list";
import { TourismContentRoomList } from "./tourism-content-room-list";
import { TourismContentSatisfactionNotice } from "./tourism-content-satisfaction-notice";

interface Props {
  content: TourismContentSummary;
  regionName: string | null;
  onClose: () => void;
  /**
   * 하단 CTA(예: "일정에 장소 담기"). 화면마다 담는 대상·상한 로직이 달라
   * (일정설계 장바구니 vs 일정생성 결과 화면의 일자별 추가) 패널이 직접 만들지
   * 않고 호출부가 조립해서 넘깁니다.
   */
  actionSlot: ReactNode;
  /** 위시리스트 버튼. 기능 자체가 `features/toggle-wishlist`라 패널(entities)이
   * 직접 import할 수 없어 호출부(widgets)가 조립해서 넘깁니다. */
  wishlistSlot?: ReactNode;
  /** 기본 위치(`inset-y-4 left-4`)를 덮어씁니다 — 호출부 화면에 이미 다른
   * 오버레이(예: 편집 모드 sticky 헤더)가 있어 겹치지 않게 다시 잡아야 할 때. */
  positionClassName?: string;
  /** 만족도 카드의 로그인 상태. 인증 스토어(`entities/auth`)는 형제
   * 엔티티라 이 패널(entities)이 직접 import할 수 없어 호출부(widgets)가
   * 전달합니다. */
  isAuthenticated: boolean;
  /** 인증 상태 확인 전(auth store hydration 전)이면 true — 만족도 카드가
   * "비로그인"으로 잘못 단정하지 않도록 스켈레톤을 보여줍니다. 이미 인증이
   * 확정된 화면(로그인 전용 라우트)이라면 생략해도 됩니다. */
  isAuthPending?: boolean;
  /** 비로그인 상태에서 만족도 카드를 눌렀을 때 (예: 로그인 모달 열기). */
  onLoginClick?: () => void;
  /**
   * "근처 축제 정보" 섹션에 쓸, 사용자가 실제로 입력한 방문 월(`YYYY-MM`).
   * 화면마다 소스가 달라(검색바 조건 vs 저장된 일정) 호출부가 조립해 넘깁니다.
   * 오늘 날짜로 대체하는 `resolveVisitMonth()` 폴백을 거치지 않은 원본 값이어야
   * 합니다 — 없으면 그 섹션이 API 호출 없이 숨겨집니다.
   */
  visitMonth: string | null;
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

/**
 * 관광 콘텐츠 상세 패널 (일정설계 장바구니 상세 모달 Figma 스펙 그대로).
 *
 * 원래 `widgets/plan-design/ui/plan-design-detail-modal.tsx`에 있던 화면
 * 그대로입니다 — 일정생성 결과 화면(Phase 8 "장소 추가" 모달)도 관광지를
 * 클릭하면 이 화면을 그대로 재사용합니다(일정생성 페이지 작업.txt "장소 추가
 * 모달에서 관광지 클릭 시" 명시). 두 화면(위젯)은 FSD 규칙상 서로를 import할 수
 * 없어(같은 widgets 레이어의 다른 슬라이스), 실제로 공유되는 뼈대만 이 entities
 * 레이어로 옮기고 화면마다 다른 부분(CTA 버튼·위시리스트 버튼)은 props로
 * 주입받습니다. 각 화면의 얇은 래퍼는 `plan-design-detail-modal.tsx`/
 * `plan-detail-content-detail-modal.tsx` 참고.
 */
export function TourismContentDetailPanel({
  content,
  regionName,
  onClose,
  actionSlot,
  wishlistSlot,
  positionClassName,
  isAuthenticated,
  isAuthPending,
  onLoginClick,
  visitMonth,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const { data, isPending, isError, error } = useTourismContentDetail(
    content.contentId,
  );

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
  const roomCards = data
    ? buildRoomCards(content.contentTypeId, data.details)
    : [];

  return (
    <motion.div
      role="dialog"
      aria-label={`${content.title} 상세정보`}
      initial={{ opacity: 0, transform: "translateX(-12px)" }}
      animate={{ opacity: 1, transform: "translateX(0px)" }}
      exit={{ opacity: 0, transform: "translateX(-12px)" }}
      transition={REVEAL_TRANSITION}
      className={cn(
        "absolute z-40 flex w-[486px] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl",
        positionClassName ?? "inset-y-4 left-4",
      )}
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

        {wishlistSlot}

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
            <TourismContentGalleryGrid
              images={getDetailGalleryImages(
                data.common,
                data.images,
                content.title,
              )}
              title={content.title}
              size="sm"
            />

            <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
              <div ref={ctaRef}>{actionSlot}</div>

              <TourismContentSatisfactionNotice
                isPending={isAuthPending}
                isAuthenticated={isAuthenticated}
                totalScore={data.satisfaction?.totalScore}
                reasons={data.satisfaction?.reasons}
                onLoginClick={onLoginClick}
              />

              <TourismContentDetailInfo rows={detailRows} />

              <TourismContentRoomList rooms={roomCards} />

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

              <TourismContentNearbyFestivalList
                theme={content.theme}
                lDongSignguCd={content.lDongSignguCd}
                visitMonth={visitMonth}
              />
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
            {actionSlot}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
