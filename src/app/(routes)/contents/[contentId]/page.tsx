"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { Button } from "@/shared/ui/button";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { useTourismContentDetail } from "@/entities/tourism-content/api/tourism-content-queries";
import { usePlanCartStore } from "@/entities/tourism-content/model/plan-cart-store";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import { LoginModal } from "@/widgets/auth-modal";
import { TourismContentCarouselSection } from "@/widgets/tourism-content-carousel";
import { TourismContentDetailSection } from "@/widgets/tourism-content-detail";
import {
  HeaderSearchBarPin,
  useWorkshopSearchStore,
  WorkshopSearchCard,
} from "@/widgets/workshop-search-bar";

/**
 * `WorkshopSearchCard` 상단 안내 영역에 들어갈 만족도 콘텐츠.
 *
 * 날짜(`month`)·인원 둘 다 store에서, 만족도는 tourism-content 엔티티에서 —
 * 서로 다른 위젯의 데이터를 결합해야 해서 app 레이어(이 라우트)에서 조립합니다.
 *
 * `satisfaction`은 비로그인 회원에게 `null`로 내려옵니다
 * (docs/tourism-content-display-fields.md). 로그인 상태에서도 `null`일 수
 * 있어(목 모드는 이 경로 확인을 위해 일부러 4건 중 1건을 `null`로 채워둠 —
 * docs/problem/backend-full-mock-mode.md), "조회 중"과 "값이 없음"을
 * `totalScore === undefined` 하나로 합쳐 판단하면 로그인 여부·데이터 유무와
 * 무관하게 로딩 스켈레톤이 영원히 표시됩니다. 세 상태를 분리합니다.
 */
function SatisfactionNotice({
  isPending,
  isAuthenticated,
  totalScore,
  onLoginClick,
  reasons,
}: {
  isPending: boolean;
  isAuthenticated: boolean;
  totalScore?: number;
  onLoginClick: () => void;
  reasons?: string[];
}) {
  if (isPending) {
    return (
      <div className="h-11.25 w-full animate-pulse rounded-lg bg-gradient-to-r from-zinc-300 to-zinc-100" />
    );
  }

  if (!isAuthenticated) {
    return (
      <Button
        variant="ghost"
        onClick={onLoginClick}
        className="h-auto w-full flex-col items-start justify-start gap-1 rounded-xl border border-zinc-200 p-3 text-left whitespace-normal"
      >
        <p className="text-body-small-bold text-zinc-800">
          로그인하면 이 콘텐츠의 워크샵 예상 만족도를 볼 수 있어요.
        </p>
      </Button>
    );
  }

  if (totalScore === undefined) {
    return (
      <div className="flex w-full flex-col gap-1 rounded-xl border border-zinc-200 p-3">
        <p className="text-body-small-bold text-zinc-800">
          아직 이 콘텐츠의 만족도를 계산할 데이터가 부족해요.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-1 rounded-xl border border-zinc-200 p-3">
      <p className="text-body-small-bold text-zinc-800">
        워크샵 예상 만족도 {Math.round(totalScore)}%
      </p>
      {/* 네 구성요소가 전부 중립값(imputed)이면 `reasons`가 빈 배열로 옵니다
          (undefined 아님) — length로 판단해야지 배열 자체의 진리값(빈 배열도
          truthy)으로 판단하면 이 케이스에서 안내 문구가 통째로 사라집니다. */}
      {reasons && reasons.length > 0 ? (
        <ul className="list-disc pl-5.25">
          {reasons.map((reason) => (
            <li key={reason} className="text-body-small text-zinc-500">
              {reason}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="list-disc pl-5.25">
          <li className="text-body-small text-zinc-500">
            인기도·연령 적합도·체류 적합도·쾌적도를 종합해 예상한 값이에요.
          </li>
        </ul>
      )}
    </div>
  );
}

export default function ContentDetailPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const router = useRouter();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthHydrated = useAuthStore((state) => state.isHydrated);
  const addToCart = usePlanCartStore((state) => state.addItem);

  const month = useWorkshopSearchStore((state) => state.month);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);
  const hasSearchInput = month !== null && peopleCount !== null;

  // participantCount는 만족도 점수에 반영되지 않아(api-spec.md a71e639) 보내지
  // 않습니다 — 인원수 입력을 만족도 조회에 쓸지는 기획 확인 필요
  // (checklist/planning-design-pending.md B-9).
  const satisfactionQuery = useTourismContentDetail(
    contentId,
    {
      // 검색바 값(`2026-08`)이 백엔드 `visitMonth` 형식(`YYYY-MM`)과 이미
      // 같아 변환 없이 그대로 보냅니다.
      visitMonth: month ?? undefined,
    },
    { enabled: hasSearchInput },
  );

  // "이 장소로 일정 설계하기": 이 화면은 목록에서 넘어온 TourismContentSummary가
  // 없어(URL로 바로 들어올 수 있음), 장바구니에 담을 요약은 상세 조회 응답의
  // common/satisfaction/isWished로 직접 조립합니다. categoryName·theme·category는
  // 상세 응답에 없어 null로 두는데, PlanCartCard·plan-cart-drawer 둘 다 이미 그 경우를
  // 다루도록 돼 있습니다(각각 CONTENT_TYPE_LABEL 폴백, getPlanTabForTheme(null) →
  // "ATTRACTION" 폴백).
  const handleSearch = () => {
    const detail = satisfactionQuery.data;
    if (!detail) return;

    const summary: TourismContentSummary = {
      contentId: detail.common.contentId,
      contentTypeId: detail.common.contentTypeId,
      title: detail.common.title,
      addr1: detail.common.addr1,
      firstImage: detail.common.firstImage,
      lDongSignguCd: detail.common.lDongSignguCd,
      mapx: detail.common.mapx,
      mapy: detail.common.mapy,
      categoryName: null,
      theme: null,
      category: null,
      recommendationScore: 0,
      satisfaction: detail.satisfaction,
      isWished: detail.isWished ?? false,
      // 상세 조회 응답엔 estimatedCost가 없어 0으로 둡니다 — 카드 표시 정확성보다
      // 장바구니 담기 동작을 우선한 임시값입니다.
      estimatedCost: 0,
    };

    addToCart(summary);
    router.push("/plan");
  };

  return (
    <div className="flex flex-1 flex-col items-center bg-white">
      {/* 이 화면에는 히어로 검색바가 없어, 헤더의 축소형 검색바를 항상 펼쳐 보여줍니다. */}
      <HeaderSearchBarPin />

      <TourismContentDetailSection
        contentId={contentId}
        onUnauthenticatedWish={() => setIsLoginOpen(true)}
        searchCardSlot={
          <WorkshopSearchCard
            ctaLabel="이 장소로 일정 설계하기"
            noticeText="날짜를 입력하고 예상 만족도를 확인하세요."
            onSearch={handleSearch}
            satisfactionSlot={
              <SatisfactionNotice
                isPending={
                  !isAuthHydrated ||
                  (hasSearchInput && satisfactionQuery.isPending)
                }
                isAuthenticated={isAuthenticated}
                totalScore={satisfactionQuery.data?.satisfaction?.totalScore}
                reasons={satisfactionQuery.data?.satisfaction?.reasons}
                onLoginClick={() => setIsLoginOpen(true)}
              />
            }
          />
        }
        relatedContentSlot={
          <TourismContentCarouselSection
            type="RELATED"
            referenceContentId={contentId}
            title="이런 관광지는 어때요?"
            description="함께 둘러보기 좋은 콘텐츠예요."
            onUnauthenticatedWish={() => setIsLoginOpen(true)}
          />
        }
      />

      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </div>
  );
}
