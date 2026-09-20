import type { ReactNode } from "react";
import { Banknote } from "lucide-react";

import Money from "@/shared/assets/icons/money.svg?react";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { formatContentCost } from "@/shared/lib/format-content-cost";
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
  /**
   * 제목 줄 오른쪽에 붙일 내용 (예: 일정설계 화면의 "90% 적합").
   * 화면마다 문구·스타일이 달라 카드가 모양을 정하지 않고 자리만 내줍니다.
   */
  trailingSlot?: ReactNode;
  /**
   * 지역명(시군구). 주면 전체 주소(`addr1`) 대신 이 값으로 부제목을 만듭니다
   * — 목록 API가 `lDongSignguCd`만 주므로 시군구명 변환은 호출부가 합니다.
   */
  regionName?: string | null;
  /**
   * 1인 예상 비용 줄을 보여줄지. 일정설계 화면(가격 비교가 목적)은 기본값(true)을
   * 쓰고, 메인화면 캐러셀처럼 둘러보기 목적인 화면은 `false`로 꺼서 숨깁니다.
   */
  showCost?: boolean;
  className?: string;
}

export function TourismContentCard({
  content,
  durationMinutes,
  onCardClick,
  wishlistSlot,
  trailingSlot,
  regionName,
  showCost = true,
  className,
}: Props) {
  const category =
    content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];
  const subtitle = [regionName ?? content.addr1, category]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card
      className={cn(
        "flex w-full max-w-[291px] min-w-0 flex-col",
        onCardClick && "cursor-pointer",
        className,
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
        <div className="flex min-w-0 items-start gap-1">
          <p className="text-body-small h-5.25 min-w-0 flex-1 truncate text-zinc-500">
            {subtitle}
          </p>
          {trailingSlot && <div className="shrink-0">{trailingSlot}</div>}
        </div>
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
        {/* 원화 아이콘(Banknote)은 디자인 시스템에 원화 아이콘 asset이 없어
            lucide-react로 임시 대체했습니다 — 디자이너 asset이 오면 교체하세요. */}
        {showCost && (
          <div className="flex h-6 w-full min-w-0 items-center gap-1 truncate">
            <Money className="inline-block h-4 w-4 shrink-0 text-zinc-300 [&_path]:fill-zinc-300" />
            <p className="text-body-medium w-full min-w-0 truncate text-zinc-500">
              {formatContentCost(content.estimatedCost)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
