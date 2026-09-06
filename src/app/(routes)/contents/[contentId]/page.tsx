"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

import { useTourismContentDetail } from "@/entities/tourism-content/api/tourism-content-queries";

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
 */
function SatisfactionNotice({
  isPending,
  totalScore,
}: {
  isPending: boolean;
  totalScore?: number;
}) {
  if (isPending || totalScore === undefined) {
    return (
      <div className="h-11.25 w-full animate-pulse rounded-lg bg-gradient-to-r from-zinc-300 to-zinc-100" />
    );
  }

  return (
    <div className="flex w-full flex-col gap-1 rounded-xl border border-zinc-200 p-3">
      <p className="text-body-small-bold text-zinc-800">
        워크샵 예상 만족도 {Math.round(totalScore)}%
      </p>
      <ul className="list-disc pl-5.25">
        <li className="text-body-small text-zinc-500">
          인기도·연령 적합도·체류 적합도·쾌적도를 종합해 예상한 값이에요.
        </li>
      </ul>
    </div>
  );
}

export default function ContentDetailPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const month = useWorkshopSearchStore((state) => state.month);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);
  const hasSearchInput = month !== null && peopleCount !== null;

  // 월만 고른 경우 방문일을 해당 월 1일로 고정합니다 (checklist/planning-design-pending.md B-1).
  //
  // participantCount는 만족도 점수에 반영되지 않아(api-spec.md a71e639) 보내지
  // 않습니다 — 인원수 입력을 만족도 조회에 쓸지는 기획 확인 필요
  // (checklist/planning-design-pending.md B-9).
  const satisfactionQuery = useTourismContentDetail(
    contentId,
    {
      visitDate: month ? `${month}-01` : undefined,
    },
    { enabled: hasSearchInput },
  );

  const handleSearch = () => {
    // TODO: 일정설계 페이지가 만들어지면 검색 조건(workshop-search-store)을 넘겨 이동합니다.
    // 해당 화면이 아직 기획되지 않아 라우팅을 붙이지 않았습니다. (docs/todo/schedule-design-page.md 참고)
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
                isPending={hasSearchInput && satisfactionQuery.isPending}
                totalScore={satisfactionQuery.data?.satisfaction?.totalScore}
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
