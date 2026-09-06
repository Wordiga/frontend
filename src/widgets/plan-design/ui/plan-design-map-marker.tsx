"use client";

import { Coffee, MapPin, Utensils } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

/**
 * 관광타입별 마커 아이콘.
 *
 * ⚠️ 임시입니다 — 디자이너가 SVG를 제공하면 `shared/assets/icons`에 넣고
 * 이 표만 갈아끼우세요. 컴포넌트 구조는 그대로 둘 수 있습니다.
 */
const MARKER_ICON_BY_CONTENT_TYPE: Record<string, typeof MapPin | undefined> = {
  "32": Coffee,
  "39": Utensils,
};

interface MarkerProps {
  content: TourismContentSummary;
  isHovered: boolean;
  isSelected: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onClick: () => void;
}

export function PlanDesignMapMarker({
  content,
  isHovered,
  isSelected,
  onEnter,
  onLeave,
  onClick,
}: MarkerProps) {
  const Icon = MARKER_ICON_BY_CONTENT_TYPE[content.contentTypeId] ?? MapPin;

  return (
    <Button
      type="button"
      variant="ghost"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onClick}
      aria-label={content.title}
      className={cn(
        "size-8 rounded-full border border-zinc-300 bg-white shadow-lg transition-colors hover:bg-white",
        (isHovered || isSelected) &&
          "border-zinc-900 bg-zinc-900 hover:bg-zinc-900",
      )}
    >
      <Icon
        className={cn(
          "size-4 text-zinc-800",
          (isHovered || isSelected) && "text-white",
        )}
      />
    </Button>
  );
}

interface PreviewCardProps {
  content: TourismContentSummary;
  regionName?: string | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick: () => void;
}

/** 마커 위에 뜨는 미리보기 카드. 크기는 `PREVIEW_CARD_SIZE`와 맞춰야 합니다. */
export function PlanDesignMapPreviewCard({
  content,
  regionName,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: PreviewCardProps) {
  const subtitle = [regionName ?? content.addr1, content.categoryName]
    .filter(Boolean)
    .join(" · ");

  return (
    <Button
      type="button"
      variant="ghost"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      className="h-auto w-[274px] flex-col items-stretch gap-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-0 text-left whitespace-normal shadow-lg hover:bg-white"
    >
      <div className="relative aspect-3/2 w-full shrink-0">
        <ImageWithFallback src={content.firstImage} alt={content.title} />
      </div>
      <div className="flex min-w-0 flex-col px-4 py-3">
        <p className="text-body-small w-full min-w-0 truncate text-zinc-500">
          {subtitle}
        </p>
        <p className="text-body-large-bold w-full min-w-0 truncate text-zinc-900">
          {content.title}
        </p>
      </div>
    </Button>
  );
}
