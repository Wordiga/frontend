"use client";

import { useState } from "react";

import { LoginModal } from "@/widgets/auth-modal";
import { TourismContentCarouselSection } from "@/widgets/tourism-content-carousel";
import { HeroWorkshopSearchBar } from "@/widgets/workshop-search-bar";

export default function Home() {
  // 비로그인 사용자가 콘텐츠 카드의 하트를 눌렀을 때 로그인을 유도합니다.
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const handleSearch = () => {
    // TODO: 일정설계 페이지가 만들어지면 검색 조건(workshop-search-store)을 넘겨 이동합니다.
    // 해당 화면이 아직 기획되지 않아 라우팅을 붙이지 않았습니다. (docs/todo/schedule-design-page.md 참고)
  };

  return (
    <div className="flex flex-1 flex-col items-center bg-white">
      <section className="flex w-full flex-col items-center gap-8 px-6 pt-20 pb-16">
        <h1 className="text-heading-large max-w-2xl text-center text-balance text-zinc-950">
          충청남도 워크숍 일정을 만들어 보세요
        </h1>

        <HeroWorkshopSearchBar onSearch={handleSearch} />
      </section>

      <div className="flex w-full max-w-324 flex-col gap-16 px-12 pb-24">
        <TourismContentCarouselSection
          type="SEASONAL"
          title="지금 떠나기 좋은 곳"
          description="이번 시기에 방문 수요가 높았던 충남 지역을 모았어요."
          onUnauthenticatedWish={() => setIsLoginOpen(true)}
        />

        <TourismContentCarouselSection
          type="POPULAR"
          title="요즘 인기 있는 콘텐츠"
          description="소비와 체류가 활발한 충남 시군구의 대표 콘텐츠예요."
          onUnauthenticatedWish={() => setIsLoginOpen(true)}
        />
      </div>

      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </div>
  );
}
