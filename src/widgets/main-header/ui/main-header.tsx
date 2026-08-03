"use client";

import { ReactNode } from "react";
import Link from "next/link";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { Button } from "@/shared/ui/button";

import { useAuthStore } from "@/entities/auth/model/auth-store";

interface MainHeaderProps {
  /** 로그인/회원가입 버튼 자리에 렌더링할 트리거 엘리먼트 (widgets/auth-modal의 LoginModal).
   *  widgets 레이어는 형제 슬라이스를 import할 수 없어, 상위(app) 레이어에서 주입받는다. */
  loginTrigger: ReactNode;
}

export function MainHeader({ loginTrigger }: MainHeaderProps) {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-white px-6">
      <Link href="/" className="text-heading-small text-zinc-950">
        Wordiga
      </Link>

      <nav className="flex items-center gap-2">
        <Button variant="ghost" size="md" disabled>
          <CalendarIcon />내 일정
        </Button>

        {!isHydrated && <div className="h-10 w-32" />}

        {isHydrated && isAuthenticated && user && (
          <div className="flex items-center gap-2 px-3 py-2">
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt=""
                className="size-4.5 rounded-full object-cover"
              />
            ) : (
              <UserIcon className="size-4.5" />
            )}
            <span className="text-body-small-bold text-zinc-950">
              {user.nickname}님
            </span>
          </div>
        )}

        {isHydrated && !isAuthenticated && loginTrigger}
      </nav>
    </header>
  );
}
