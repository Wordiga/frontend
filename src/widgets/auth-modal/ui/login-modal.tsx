import { ComponentProps, ReactNode } from "react";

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
  children: ReactNode;
}

export const LoginModal = ({ children, ...props }: LoginModalProps) => {
  return (
    <Dialog {...props}>
      <DialogTrigger>{children}</DialogTrigger>

      <DialogContent className="w-[480px] gap-y-8 rounded-2xl px-6 py-16">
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
