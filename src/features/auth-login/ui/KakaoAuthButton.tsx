import KakaoIcon from "@/shared/assets/icons/simbol/kakao.svg?react";

import { useOAuth } from "../model/useOAuth";

import { SocialAuthButton } from "./SocialAuthButton";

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
