"use client";

import CoffeeIcon from "@/shared/assets/icons/map/coffee.svg?react";
import LandmarkIcon from "@/shared/assets/icons/map/landmark.svg?react";
import RestaurantIcon from "@/shared/assets/icons/map/restaurant.svg?react";
import ShoppingIcon from "@/shared/assets/icons/map/shopping.svg?react";
import StayIcon from "@/shared/assets/icons/map/stay.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { TourismContentSummary } from "@/entities/tourism-content";

/** 맛집/카페(39) 안에서 카페만 따로 구분하는 세부 카테고리 코드. */
const CAFE_CATEGORY_CODE = "FD05";

/**
 * 관광타입별 마커 아이콘. `shared/assets/icons/map`에 있는 아이콘만 씁니다.
 *
 * 관광지(12)·문화시설(14)·축제공연행사(15)·여행코스(25)·레포츠(28)는 마땅한
 * 전용 아이콘이 없어 랜드마크로 묶습니다. 숙박(32)=stay, 쇼핑(38)=shopping,
 * 음식점(39)=restaurant(단, 카테고리가 카페면 coffee)로 매핑합니다.
 */
const MARKER_ICON_BY_CONTENT_TYPE: Record<
  string,
  typeof LandmarkIcon | undefined
> = {
  "12": LandmarkIcon,
  "14": LandmarkIcon,
  "15": LandmarkIcon,
  "25": LandmarkIcon,
  "28": LandmarkIcon,
  "32": StayIcon,
  "38": ShoppingIcon,
  "39": RestaurantIcon,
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
  const isCafe =
    content.contentTypeId === "39" &&
    content.category?.code === CAFE_CATEGORY_CODE;
  const Icon = isCafe
    ? CoffeeIcon
    : (MARKER_ICON_BY_CONTENT_TYPE[content.contentTypeId] ?? LandmarkIcon);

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
          "size-4 [&_path]:fill-zinc-800! [&_rect]:fill-zinc-800!",
          (isHovered || isSelected) &&
            "[&_path]:fill-white! [&_rect]:fill-white!",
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
        <ImageWithFallback
          sizes="274px"
          src={content.firstImage}
          alt={content.title}
        />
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
