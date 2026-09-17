"use client";

import { useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";

import { loginReturnPath } from "@/shared/lib/login-return-path";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { useTourismContentDetail } from "@/entities/tourism-content/api/tourism-content-queries";
import { usePlanCartStore } from "@/entities/tourism-content/model/plan-cart-store";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";
import { TourismContentSatisfactionNotice } from "@/entities/tourism-content/ui/tourism-content-satisfaction-notice";

import { LoginModal } from "@/widgets/auth-modal";
import { TourismContentCarouselSection } from "@/widgets/tourism-content-carousel";
import { TourismContentDetailSection } from "@/widgets/tourism-content-detail";
import {
  HeaderSearchBarPin,
  useWorkshopSearchStore,
  WorkshopSearchCard,
} from "@/widgets/workshop-search-bar";

export default function ContentDetailPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // 로그인 완료 후 이 화면으로 돌아오도록 현재 경로를 저장해둡니다.
  const openLoginModal = () => {
    loginReturnPath.save(pathname);
    setIsLoginOpen(true);
  };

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
      // 상세 조회 응답엔 estimatedCost/cost가 없어 각각 0/null로 둡니다 — 카드 표시
      // 정확성보다 장바구니 담기 동작을 우선한 임시값입니다.
      estimatedCost: 0,
      cost: null,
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
        onUnauthenticatedWish={openLoginModal}
        searchCardSlot={
          <WorkshopSearchCard
            ctaLabel="이 장소로 일정 설계하기"
            noticeText="날짜를 입력하고 예상 만족도를 확인하세요."
            onSearch={handleSearch}
            satisfactionSlot={
              <TourismContentSatisfactionNotice
                isPending={
                  !isAuthHydrated ||
                  (hasSearchInput && satisfactionQuery.isPending)
                }
                isAuthenticated={isAuthenticated}
                totalScore={satisfactionQuery.data?.satisfaction?.totalScore}
                reasons={satisfactionQuery.data?.satisfaction?.reasons}
                onLoginClick={openLoginModal}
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
            onUnauthenticatedWish={openLoginModal}
          />
        }
      />

      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </div>
  );
}
