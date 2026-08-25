import { cn } from "@/shared/lib/utils";
import { Card, CardContent } from "@/shared/ui/card";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content/model/types";
import type { Wish } from "@/entities/wish/model/types";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface Props {
  wish: Wish;
  onCardClick?: (contentId: string) => void;
}

export function WishFolderDetailCard({ wish, onCardClick }: Props) {
  const category = wish.contentTypeId
    ? (CONTENT_TYPE_LABEL[wish.contentTypeId] ?? wish.contentTypeId)
    : null;
  const subtitle = [wish.sigunguName ?? wish.folderName, category]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card
      className={cn(
        "flex w-full min-w-0 flex-col",
        onCardClick && "cursor-pointer",
      )}
      onClick={() => onCardClick?.(wish.contentId)}
    >
      <div className="relative aspect-3/2 w-full shrink-0">
        <ImageWithFallback
          src={wish.firstImage}
          alt={wish.title}
          className="box-border rounded-2xl border-[1.5px] border-black-6"
        />
        <div className="absolute top-3 right-3 z-10">
          {/* 이 화면의 콘텐츠는 전부 위시 등록 상태이므로 항상 켜진 하트로
              시작합니다. 해제 시 folderName을 넘겨 이 폴더 캐시에서도
              즉시 제거되도록 합니다. */}
          <WishlistButton
            contentId={wish.contentId}
            isWished
            folderName={wish.folderName}
          />
        </div>
      </div>
      <CardContent className="flex min-w-0 flex-col">
        <p className="text-body-small h-5.25 w-full min-w-0 truncate text-zinc-500">
          {subtitle}
        </p>
        <p className="text-body-medium-bold h-6.75 w-full min-w-0 truncate text-zinc-900">
          {wish.title}
        </p>
        {/* 요금(1인 N원)은 백엔드가 아직 제공하지 않습니다 — 제공되면 이 자리에
            시간 아이콘 행으로 추가하세요 (tourism-content-card.tsx의
            durationMinutes와 동일한 패턴). */}
      </CardContent>
    </Card>
  );
}
