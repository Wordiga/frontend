"use client";

import { ReactNode } from "react";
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
 * 비로그인 시 비활성화되는 헤더 nav 링크("내 일정"·"위시리스트" 공통). 비활성일 땐
 * 내비게이션이 없는 `<span>`으로 대체합니다 — `disabled:` 유사 스타일은 실제 폼
 * 엘리먼트가 아니라 직접 재현해야 해서 `cn()`(tailwind-merge)으로 `ghost` variant의
 * 기본 텍스트색 위에 `zinc-300`을 덮어씁니다.
 */
function HeaderNavLink({
  href,
  enabled,
  icon,
  label,
  count,
}: {
  href: string;
  enabled: boolean;
  icon: ReactNode;
  label: string;
  count?: number;
}) {
  if (enabled) {
    return (
      <Link
        href={href}
        className={buttonVariants({ variant: "ghost", size: "md" })}
      >
        {icon}
        {label}
        {count !== undefined && <span>{count}</span>}
      </Link>
    );
  }

  return (
    <span
      aria-disabled="true"
      className={cn(
        buttonVariants({ variant: "ghost", size: "md" }),
        "pointer-events-none text-zinc-300",
      )}
    >
      {icon}
      {label}
    </span>
  );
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
        <HeaderNavLink
          href="/plans"
          enabled={isAuthNavEnabled}
          icon={<CalendarIcon />}
          label="내 일정"
          count={isAuthNavEnabled ? planList?.totalCount : undefined}
        />
        <HeaderNavLink
          href="/wishlist"
          enabled={isAuthNavEnabled}
          icon={<HeartIcon className="color-keep size-5" />}
          label="위시리스트"
        />

        {!isHydrated && <div className="h-10 w-32" />}

        {isHydrated && isAuthenticated && profile && (
          <div className="flex items-center gap-2 px-3 py-2">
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
          </div>
        )}

        {isHydrated && isAuthenticated && (
          <Button variant="ghost" size="md" onClick={logout}>
            로그아웃
          </Button>
        )}

        {isHydrated && !isAuthenticated && loginTrigger}
      </nav>
    </header>
  );
}
