"use client";

import { MouseEvent, ReactNode, useState } from "react";
import Link from "next/link";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import HeartIcon from "@/shared/assets/icons/toggle/heart_false.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import LogoIcon from "@/shared/assets/logo/logo_color.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button, buttonVariants } from "@/shared/ui/button";

import { useMyProfile } from "@/entities/auth/api/auth-queries";
import { useAuthStore } from "@/entities/auth/model/auth-store";
import { usePlanList } from "@/entities/plan/api/plan-queries";

import { useLogout } from "@/features/auth-logout/model/use-logout";

/**
 * 헤더는 라우트가 바뀌어도 언마운트되지 않는 고정 레이아웃이라, 클릭한 링크의
 * DOM 엘리먼트가 같은 화면 좌표에 그대로 남습니다. 마우스가 움직이지 않으면
 * 브라우저는 클릭 후에도 CSS `:hover`를 계속 true로 유지해(pointer-events를
 * 잠깐 껐다 켜도 커서가 그대로면 다시 hover로 잡힘), 다른 페이지로 이동한
 * 뒤에도 방금 클릭한 버튼이 계속 hover 배경을 띤 것처럼 보입니다.
 *
 * CSS `:hover` 대신 hover 상태를 직접 state로 들고, 클릭 시 무조건 꺼서
 * "마우스를 실제로 다시 움직여야만" 배경이 재적용되도록 합니다.
 */
function useClickResettableHover() {
  const [isHovered, setIsHovered] = useState(false);

  return {
    isHovered,
    bind: {
      onMouseEnter: () => setIsHovered(true),
      onMouseLeave: () => setIsHovered(false),
      onClick: (event: MouseEvent<HTMLElement>) => {
        event.currentTarget.blur();
        setIsHovered(false);
      },
    },
  };
}

interface MainHeaderProps {
  /** 로그인/회원가입 버튼 자리에 렌더링할 트리거 엘리먼트 (widgets/auth-modal의 LoginModal).
   *  widgets 레이어는 형제 슬라이스를 import할 수 없어, 상위(app) 레이어에서 주입받는다. */
  loginTrigger: ReactNode;
  /** 헤더 가운데에 렌더링할 축소형 검색바 (widgets/workshop-search-bar).
   *  loginTrigger와 같은 이유로 상위(app) 레이어에서 주입받는다.
   *  표시 여부와 애니메이션은 주입된 컴포넌트가 스스로 판단한다. */
  searchSlot?: ReactNode;
}

export function MainHeader({ loginTrigger, searchSlot }: MainHeaderProps) {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: profile } = useMyProfile();
  const logout = useLogout();

  const plansHover = useClickResettableHover();
  const profileHover = useClickResettableHover();

  // 하이드레이션 전(로그인 여부 미확정)도 비활성으로 취급해, 확정 후 갑자기
  // 활성화되는 깜빡임을 막습니다.
  const isAuthNavEnabled = isHydrated && isAuthenticated;

  const { data: planList } = usePlanList(
    { size: 1 },
    { enabled: isAuthNavEnabled },
  );

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-white px-10">
      <Link href="/" aria-label="Wordiga">
        <LogoIcon className="h-7 w-30" />
      </Link>

      {searchSlot}

      <nav className="flex items-center gap-2">
        {/* base-ui Button은 `render`로 `<a>`(Link)를 받으면 버튼 시맨틱과 충돌한다고
            경고합니다(문서: "Links have their own semantics and should not be
            rendered as buttons through the render prop") — 링크는 Button을 감싸지
            않고 buttonVariants()로 직접 스타일링합니다. */}
        <div className="group relative">
          <Link
            href="/plans"
            {...plansHover.bind}
            className={cn(
              buttonVariants({ variant: "ghost", size: "md" }),
              "hover:bg-transparent",
              plansHover.isHovered && "bg-zinc-100",
            )}
          >
            <CalendarIcon />내 일정
            {isAuthNavEnabled && planList?.totalCount !== undefined && (
              <span>{planList.totalCount}</span>
            )}
          </Link>

          {/* 위시리스트: 헤더에서 상시 노출하지 않고 "내 일정" hover 시에만
              드롭다운으로 노출합니다. 트리거·패널 사이 hover가 끊기지 않도록
              패널에 pt-1(간격)만큼 위로 겹치는 투명 여백을 둡니다. */}
          <div className="invisible absolute top-full left-0 z-50 w-max pt-1 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div className="rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
              <Link
                href="/wishlist"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "md" }),
                  "w-full justify-start",
                )}
              >
                <HeartIcon className="color-keep size-5" />
                위시리스트
              </Link>
            </div>
          </div>
        </div>

        {!isHydrated && <div className="h-10 w-32" />}

        {isHydrated && isAuthenticated && profile && (
          <div className="group relative">
            <Link
              href="/mypage"
              {...profileHover.bind}
              className={cn(
                buttonVariants({ variant: "ghost", size: "md" }),
                "hover:bg-transparent",
                profileHover.isHovered && "bg-zinc-100",
              )}
            >
              {profile.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.profileImage}
                  alt=""
                  className="size-4.5 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="size-4.5" />
              )}
              <span className="text-body-small-bold text-zinc-950">
                {profile.nickname}님
              </span>
            </Link>

            {/* 로그아웃: 상시 노출하지 않고 프로필 hover 시에만 드롭다운으로
                노출합니다. 트리거·패널 사이 hover가 끊기지 않도록 패널에
                pt-1(간격)만큼 위로 겹치는 투명 여백을 둡니다. */}
            <div className="invisible absolute top-full right-0 z-50 w-max pt-1 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
                <Button
                  variant="ghost"
                  size="md"
                  onClick={logout}
                  className="w-full justify-start"
                >
                  로그아웃
                </Button>
              </div>
            </div>
          </div>
        )}

        {isHydrated && !isAuthenticated && loginTrigger}
      </nav>
    </header>
  );
}
