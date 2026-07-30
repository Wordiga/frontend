import GoogleIcon from "@/shared/assets/icons/simbol/google.svg?react";

import { useOAuth } from "../model/use-oauth";

import { SocialAuthButton } from "./social-auth-button";

export const GoogleAuthButton = () => {
  const { loginWith } = useOAuth();

  return (
    <SocialAuthButton onClick={() => loginWith("google")} variant="secondary">
      <GoogleIcon className="color-keep" />
      Google 계정으로 계속하기
    </SocialAuthButton>
  );
};
