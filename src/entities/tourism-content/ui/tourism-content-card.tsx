import { Card, CardContent } from "@/shared/ui/card";
import { ImageWithFallback } from "@/shared/lib/image-with-fallback";
import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";
import type { TourismContent } from "@/entities/tourism-content/model/types";
import TimeIcon from "@/shared/assets/icons/time.svg?react";

interface Props {
  content: TourismContent;
}

export function TourismContentCard({ content }: Props) {
  return (
    <Card>
      <div className="relative aspect-3/2 w-full">
        <ImageWithFallback
          src={content.imageUrl}
          alt={content.name}
          fallbackSrc="/images/fallback-image.png" // 대체 이미지 경로 (추후 추가)
          className="box-border rounded-2xl border-[1.5px] border-black-6"
        />
        <WishlistButton
          spotId={content.id}
          isWishlisted={content.isWishlisted}
          className="absolute top-3 right-3 z-10 hover:bg-transparent"
        />
      </div>
      <CardContent className="flex flex-col">
        <p className="text-body-small h-5.25 text-zinc-500 truncate">
          {content.location} · {content.category}
        </p>
        <p className="text-body-large-bold h-6.75 text-zinc-900 truncate">
          {content.name}
        </p>
        <div className="flex h-6 items-center gap-1">
          <TimeIcon className="inline-block h-4 w-4 [&_path]:fill-zinc-500" />
          <p className="text-body-medium text-zinc-500">
            관람 {content.durationMinutes}분 소요
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
