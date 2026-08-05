"use client";

import { ComponentProps, ReactElement } from "react";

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

export const LoginModal = ({ children, ...props }: LoginModalProps) => {
  return (
    <Dialog {...props}>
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
