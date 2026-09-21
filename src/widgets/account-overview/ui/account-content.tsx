import { Separator } from "@/shared/ui/separator";

import type { MemberProfile } from "@/entities/auth/model/types";

import { AccountBasicInfoSection } from "./account-basic-info-section";
import { AccountSocialLoginSection } from "./account-social-login-section";
import { AccountWithdrawButton } from "./account-withdraw-button";

interface Props {
  profile: MemberProfile;
}

export function AccountContent({ profile }: Props) {
  return (
    <div className="flex flex-1 flex-col gap-12 px-12 py-8">
      <h1 className="text-heading-small text-zinc-900">계정 정보</h1>

      <AccountBasicInfoSection profile={profile} />

      <AccountSocialLoginSection provider={profile.provider} />

      <Separator className="-my-4" />

      <div className="flex justify-end">
        <AccountWithdrawButton />
      </div>
    </div>
  );
}
