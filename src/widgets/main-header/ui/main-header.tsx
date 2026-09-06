"use client";

import { ReactNode } from "react";
import Link from "next/link";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { Button } from "@/shared/ui/button";

import { useMyProfile } from "@/entities/auth/api/auth-queries";
import { useAuthStore } from "@/entities/auth/model/auth-store";

import { useLogout } from "@/features/auth-logout/model/use-logout";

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

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-white px-6">
      <Link href="/" className="text-heading-small text-zinc-950">
        Wordiga
      </Link>

      {searchSlot}

      <nav className="flex items-center gap-2">
        <Button variant="ghost" size="md" disabled>
          <CalendarIcon />내 일정
        </Button>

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
