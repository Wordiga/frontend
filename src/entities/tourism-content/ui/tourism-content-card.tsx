import { Card, CardContent } from "@/shared/ui/card";
import { ImageWithFallback } from "@/shared/lib/image-with-fallback";
import type { TourismContent } from "@/entities/tourism-content/model/types";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import type { ReactNode } from "react";

interface Props {
  content: TourismContent;
  onCardClick?: (id: string) => void;
  wishlistSlot?: ReactNode;
}

export function TourismContentCard({
  content,
  onCardClick,
  wishlistSlot,
}: Props) {
  return (
    <Card onClick={() => onCardClick?.(content.id)}>
      <div className="relative aspect-3/2 w-full">
        <ImageWithFallback
          src={content.imageUrl}
          alt={content.name}
          fallbackSrc="/images/fallback-image.png" // 대체 이미지 경로 (추후 추가)
          className="box-border rounded-2xl border-[1.5px] border-black-6"
        />
        {/* 위시리스트 버튼 (필요한 곳에서 직접 조립) */}
        <div>
          {wishlistSlot}
        </div>
      </div>
      <CardContent className="flex flex-col">
        <p className="text-body-small h-5.25 truncate text-zinc-500">
          {content.location} · {content.category}
        </p>
        <p className="text-body-large-bold h-6.75 truncate text-zinc-900">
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
