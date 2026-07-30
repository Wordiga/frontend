import KakaoIcon from "@/shared/assets/icons/simbol/kakao.svg?react";

import { useOAuth } from "../model/use-oauth";

import { SocialAuthButton } from "./social-auth-button";

export const KakaoAuthButton = () => {
  const { loginWith } = useOAuth();

  return (
    <SocialAuthButton
      onClick={() => loginWith("kakao")}
      variant="primary"
      className="bg-[#fee500]! text-black!"
    >
      <KakaoIcon className="color-keep" />
      카카오 계정으로 계속하기
    </SocialAuthButton>
  );
};
