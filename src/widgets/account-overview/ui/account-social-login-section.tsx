import GoogleIcon from "@/shared/assets/icons/simbol/google.svg?react";
import KakaoIcon from "@/shared/assets/icons/simbol/kakao.svg?react";
import { Switch } from "@/shared/ui/switch";

import type { MemberProfile } from "@/entities/auth/model/types";

interface Props {
  provider: MemberProfile["provider"];
}

export function AccountSocialLoginSection({ provider }: Props) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-body-large-bold text-zinc-800">소셜 로그인 관리</h2>

      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full border-1 border-zinc-200 bg-white">
              <GoogleIcon className="color-keep size-5" />
            </div>
            <span className="text-body-medium text-zinc-800">Google</span>
          </div>
          <Switch disabled checked={provider === "GOOGLE"} />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-[#FEE500]">
              <KakaoIcon className="color-keep size-5" />
            </div>
            <span className="text-body-medium text-zinc-800">Kakao</span>
          </div>
          <Switch disabled checked={provider === "KAKAO"} />
        </div>
      </div>
    </section>
  );
}
