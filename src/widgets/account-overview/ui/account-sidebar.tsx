"use client";

import { cn } from "@/shared/lib/utils";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";

import { useLogout } from "@/features/auth-logout/model/use-logout";

/**
 * `/mypage` 좌측 사이드 내비게이션 (Figma "좌측 메뉴바").
 *
 * 지금은 계정 관련 하위 화면이 "계정 정보" 하나뿐이라 selected 상태로 고정 노출하고,
 * 로그아웃 액션을 같은 메뉴에 divider로 구분해 둡니다.
 *
 * "계정 정보"는 이 위젯이 렌더링되는 시점에 이미 현재 페이지이므로 Link가 아닌
 * 현재 위치 표시(aria-current)로만 둡니다 — 같은 경로를 가리키는 Link는
 * Next.js Link 프리페치가 반복 재시도되는 문제가 있었습니다.
 */
export function AccountSidebar() {
  const logout = useLogout();

  return (
    <nav
      className="sticky top-16 flex w-70 shrink-0 flex-col self-start p-8"
      aria-label="계정 관리"
    >
      <span
        aria-current="page"
        className={cn(
          buttonVariants({ variant: "ghost", size: "md" }),
          "text-body-medium-bold h-12 w-full justify-start text-zinc-900 hover:cursor-pointer hover:bg-zinc-100",
        )}
      >
        계정 정보
      </span>

      <Separator className="my-2" />

      <Button
        variant="ghost"
        size="md"
        onClick={logout}
        className="text-body-medium-bold h-12 w-full justify-start text-zinc-400 hover:cursor-pointer hover:bg-zinc-100"
      >
        로그아웃
      </Button>
    </nav>
  );
}
