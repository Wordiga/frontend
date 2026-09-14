"use client";

import { ComponentProps, ReactElement } from "react";
import { usePathname } from "next/navigation";

import { loginReturnPath } from "@/shared/lib/login-return-path";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import { GoogleAuthButton } from "@/features/auth-login/ui/google-auth-button";
import { KakaoAuthButton } from "@/features/auth-login/ui/kakao-auth-button";

interface LoginModalProps extends Omit<
  ComponentProps<typeof Dialog>,
  "children"
> {
  /** 트리거로 렌더링할 단일 엘리먼트. DialogTrigger가 자신의 클릭 핸들러를
   *  이 엘리먼트에 직접 병합하므로(render prop), <button> 안에 <button>이
   *  중첩되는 잘못된 마크업을 피할 수 있다.
   *
   *  생략하면 트리거 없이 렌더링되므로, open/onOpenChange로 제어하는
   *  호출부(예: 비로그인 사용자가 하트를 눌렀을 때)에서 쓸 수 있다. */
  children?: ReactElement;
}

export const LoginModal = ({
  children,
  onOpenChange,
  ...props
}: LoginModalProps) => {
  const pathname = usePathname();

  // 트리거(헤더의 "로그인/회원가입" 버튼) 클릭으로 열릴 때 현재 경로를 저장해둡니다.
  // controlled 모드에서 부모가 `open`을 직접 바꿔 여는 경우(예: 비로그인 하트 클릭)는
  // Base UI가 이 콜백을 호출하지 않으므로, 그 호출부들이 각자 직접 저장해야 합니다.
  const handleOpenChange: NonNullable<LoginModalProps["onOpenChange"]> = (
    open,
    eventDetails,
  ) => {
    if (open) loginReturnPath.save(pathname);
    onOpenChange?.(open, eventDetails);
  };

  return (
    <Dialog {...props} onOpenChange={handleOpenChange}>
      {children && <DialogTrigger render={children} />}

      <DialogContent className="ring-none! w-[480px] gap-y-8 rounded-2xl px-6 py-16 ring-0!">
        <DialogHeader className="flex flex-col items-center gap-y-3">
          <div className="h-10 w-10 rounded-xl bg-zinc-100" />

          <DialogTitle className="text-heading-medium text-center">
            로그인 또는 회원가입
          </DialogTitle>

          <DialogDescription className="sr-only">
            Google 또는 카카오 계정을 연동하여 빠르고 간편하게 서비스에
            로그인하거나 회원가입을 진행할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <GoogleAuthButton />
          <KakaoAuthButton />
        </div>
      </DialogContent>
    </Dialog>
  );
};
