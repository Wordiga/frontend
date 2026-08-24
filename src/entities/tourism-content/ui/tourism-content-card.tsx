import type { ReactNode } from "react";

import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { cn } from "@/shared/lib/utils";
import { Card, CardContent } from "@/shared/ui/card";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import {
  CONTENT_TYPE_LABEL,
  type TourismContentSummary,
} from "@/entities/tourism-content/model/types";

interface Props {
  content: TourismContentSummary;
  /**
   * 관람 소요시간(분).
   * 목록 API가 아직 제공하지 않는 값이라 도메인 타입이 아닌 prop으로 받습니다.
   * 값이 없으면 해당 줄을 렌더링하지 않습니다.
   */
  durationMinutes?: number | null;
  onCardClick?: (contentId: string) => void;
  wishlistSlot?: ReactNode;
}

export function TourismContentCard({
  content,
  durationMinutes,
  onCardClick,
  wishlistSlot,
}: Props) {
  const category =
    content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];
  const subtitle = [content.addr1, category].filter(Boolean).join(" · ");

  return (
    <Card
      className={cn(
        "flex w-full max-w-[291px] min-w-0 flex-col",
        onCardClick && "cursor-pointer",
      )}
      onClick={() => onCardClick?.(content.contentId)}
    >
      <div className="relative aspect-3/2 w-full shrink-0">
        <ImageWithFallback
          src={content.firstImage}
          alt={content.title}
          className="box-border rounded-2xl border-[1.5px] border-black-6"
        />
        {/* 위시리스트 버튼 (필요한 곳에서 직접 조립). 위치는 카드가 책임집니다. */}
        {wishlistSlot && (
          <div className="absolute top-3 right-3 z-10">{wishlistSlot}</div>
        )}
      </div>
      <CardContent className="flex min-w-0 flex-col">
        <p className="text-body-small h-5.25 w-full min-w-0 truncate text-zinc-500">
          {subtitle}
        </p>
        <p className="text-body-large-bold h-6.75 w-full min-w-0 truncate text-zinc-900">
          {content.title}
        </p>
        {typeof durationMinutes === "number" && (
          <div className="flex h-6 w-full min-w-0 items-center gap-1 truncate">
            <TimeIcon className="inline-block h-4 w-4 shrink-0 [&_path]:fill-zinc-500" />
            <p className="text-body-medium w-full min-w-0 truncate text-zinc-500">
              관람 {durationMinutes}분 소요
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
