"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { LOGIN_QUERY_PARAM } from "@/shared/config/routes";
import { loginReturnPath } from "@/shared/lib/login-return-path";
import { Button } from "@/shared/ui/button";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { usePlanCartStore } from "@/entities/tourism-content/model/plan-cart-store";

import { toAgeGroupCodes } from "@/features/generate-plan/lib/search-condition-mapper";

import { LoginModal } from "@/widgets/auth-modal";
import { TourismContentCarouselSection } from "@/widgets/tourism-content-carousel";
import {
  getDateLabel,
  getPeopleLabel,
  HeroWorkshopSearchBar,
  useWorkshopSearchStore,
} from "@/widgets/workshop-search-bar";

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

/**
 * 히어로 검색바 아래 "장바구니 바로가기" 배너 (Figma node-id=2073-13961).
 *
 * 장바구니(일정에 담을 장소)에 담긴 게 있을 때만 나타나고, 없으면 아예 렌더링하지
 * 않습니다 — 기획 지시("장바구니에 담긴 요소가 있으면 해당 요소가 나타남"). 문구는
 * 검색바 조건(날짜·인원)을 그대로 보여주는데, 아직 조건을 입력하지 않았으면(날짜·인원
 * 없이 장소만 먼저 담아둔 경우) 대신 담은 개수를 보여줍니다.
 *
 * 장바구니 스토어(`entities/tourism-content`)와 검색조건 스토어
 * (`widgets/workshop-search-bar`)를 함께 조립해야 해서, `SatisfactionNotice`
 * (`app/(routes)/contents/[contentId]/page.tsx`)와 같은 이유로 app 레이어에 둡니다.
 */
function CartShortcutBanner({ onNavigate }: { onNavigate: () => void }) {
  const items = usePlanCartStore((state) => state.items);
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);

  if (items.length === 0) return null;

  const hasSearchInput = month !== null && peopleCount !== null;
  const summary = hasSearchInput
    ? `${getDateLabel(month, stayType)} · ${getPeopleLabel(peopleCount)}`
    : `담은 장소 ${items.length}개`;

  return (
    <div className="flex w-full items-center justify-between gap-6">
      <span className="text-body-large-bold shrink-0 p-2 text-zinc-900">
        최근 담고 있던 일정
      </span>
      <Button
        type="button"
        variant="secondary"
        onClick={onNavigate}
        className="h-auto min-w-0 flex-1 justify-between gap-3 rounded-xl px-3 py-2.5 text-left whitespace-normal"
      >
        <span className="text-body-medium-bold truncate text-zinc-800">
          {summary}
        </span>
        <span className="text-body-xsmall shrink-0 text-zinc-400">
          바로가기
        </span>
      </Button>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();
  // 비로그인 사용자가 콘텐츠 카드의 하트를 눌렀을 때 로그인을 유도합니다.
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // PERSONALIZED 캐러셀은 로그인 회원 전용 — 비로그인이면 백엔드가 401을 반환하므로
  // 하이드레이션 전(미확정)도 비로그인과 동일하게 취급해 아예 렌더링하지 않습니다.
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthHydrated = useAuthStore((state) => state.isHydrated);
  const showPersonalizedCarousel = isAuthHydrated && isAuthenticated;

  // 검색바에 이미 입력된 방문 월·연령대가 있으면 PERSONALIZED 조회에도 실어 보냅니다
  // (백엔드가 받는 값인데 안 보내고 있던 것 — docs/problem/personalized-iswished-backend-bug.md
  // 와는 별개로, 위시가 없을 때의 기본 후보 산정에도 쓰입니다).
  const searchMonth = useWorkshopSearchStore((state) => state.month);
  const searchAgeGroups = useWorkshopSearchStore((state) => state.ageGroups);
  const personalizedAgeGroups = toAgeGroupCodes(searchAgeGroups);

  // 로그인 모달이 뜨는 시점의 화면(현재는 항상 홈)을 저장해둬야, 로그인 완료 후 그 화면으로 돌아갑니다. `LoginQueryWatcher`가 여는 경우는 예외 — AuthGuard·401이 이미 저장해둔 실제 목적지를 여기서 홈으로 덮어쓰면 안 되므로 저장하지 않습니다.
  const openLoginModal = () => {
    loginReturnPath.save(pathname);
    setIsLoginOpen(true);
  };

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

        <div className="grid gap-8">
          <HeroWorkshopSearchBar onSearch={handleSearch} />
          <CartShortcutBanner onNavigate={() => router.push("/plan")} />
        </div>
      </section>

      <div className="flex w-full max-w-324 flex-col gap-16 px-12 pb-24">
        {showPersonalizedCarousel && (
          <TourismContentCarouselSection
            type="PERSONALIZED"
            title="회원님을 위한 맞춤 추천"
            description="위시를 담아두면 더 꼭 맞게, 아직 없다면 인기 지역 위주로 골라봤어요."
            visitMonth={searchMonth ?? undefined}
            ageGroups={
              personalizedAgeGroups.length > 0
                ? personalizedAgeGroups
                : undefined
            }
            onUnauthenticatedWish={openLoginModal}
            showCost={false}
          />
        )}

        <TourismContentCarouselSection
          type="SEASONAL"
          title="지금 떠나기 좋은 곳"
          description="이번 시기에 방문 수요가 높았던 충남 지역을 모았어요."
          onUnauthenticatedWish={openLoginModal}
          showCost={false}
        />

        <TourismContentCarouselSection
          type="POPULAR"
          title="요즘 인기 있는 콘텐츠"
          description="실제 소비와 체류 데이터를 바탕으로 선정한 충남 시군구 대표 콘텐츠예요."
          onUnauthenticatedWish={openLoginModal}
          showCost={false}
        />
      </div>

      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </div>
  );
}
