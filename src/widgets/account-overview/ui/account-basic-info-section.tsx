import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { MemberProfile } from "@/entities/auth";

interface Props {
  profile: MemberProfile;
}

export function AccountBasicInfoSection({ profile }: Props) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-body-large-bold text-zinc-800">기본 정보</h2>

      <div className="flex h-29 items-center justify-between">
        <div className="flex items-center gap-6 p-6">
          <ImageWithFallback
            sizes="116px"
            src={profile.profileImage}
            alt={profile.nickname}
            className="size-29 shrink-0 rounded-full border-2 border-zinc-200 object-cover"
          />
          <div className="flex flex-col">
            <p className="text-body-large-bold text-zinc-900">
              {profile.nickname}
            </p>
            <p className="text-body-small text-zinc-500">{profile.email}</p>
          </div>
        </div>

        <Button variant="outline" size="md" className="h-10 w-24" disabled>
          프로필 편집
        </Button>
      </div>
    </section>
  );
}
