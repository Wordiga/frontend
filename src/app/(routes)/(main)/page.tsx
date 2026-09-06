"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { LOGIN_QUERY_PARAM } from "@/shared/config/routes";

import { LoginModal } from "@/widgets/auth-modal";
import { TourismContentCarouselSection } from "@/widgets/tourism-content-carousel";
import { HeroWorkshopSearchBar } from "@/widgets/workshop-search-bar";

/**
 * `?login=1` 쿼리를 감지해 로그인 모달을 자동으로 엽니다. `/login` 페이지가
 * 없어(docs/problem/login-route-missing.md) 401·AuthGuard·콜백 실패가 전부
 * 여기로 리다이렉트됩니다. `useSearchParams()`를 쓰므로 정적 프리렌더링을
 * 위해 <Suspense>로 감싸 부모(Home)와 분리합니다.
 */
function LoginQueryWatcher({
  onLoginRequested,
}: {
  onLoginRequested: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get(LOGIN_QUERY_PARAM) !== "1") return;

    onLoginRequested();
    router.replace("/");
  }, [searchParams, onLoginRequested, router]);

  return null;
}

export default function Home() {
  const router = useRouter();
  // 비로그인 사용자가 콘텐츠 카드의 하트를 눌렀을 때 로그인을 유도합니다.
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const handleSearch = () => {
    // 검색 조건은 `workshop-search-store`(localStorage persist)에 남아 있어
    // 일정설계 화면이 그대로 읽습니다 — 여기서 따로 실어 보낼 것이 없습니다.
    router.push("/plan");
  };

  return (
    <div className="flex flex-1 flex-col items-center bg-white">
      <Suspense fallback={null}>
        <LoginQueryWatcher onLoginRequested={() => setIsLoginOpen(true)} />
      </Suspense>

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
