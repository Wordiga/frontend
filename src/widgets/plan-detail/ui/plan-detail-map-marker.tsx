"use client";

import { cn } from "@/shared/lib/utils";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content";

interface MarkerProps {
  label: number;
  isActive: boolean;
  isHovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

/** 일자 숫자 배지 마커. 포커싱된 일자만 진하게(`isActive`), hover는 카드만 띄우고 배지 자체는 변하지 않습니다. */
export function PlanDetailMapMarker({
  label,
  isActive,
  isHovered,
  onEnter,
  onLeave,
}: MarkerProps) {
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={cn(
        "flex size-6 items-center justify-center rounded-full text-white shadow-md transition-colors",
        isActive ? "bg-zinc-900" : "bg-zinc-300",
        isHovered && "ring-2 ring-zinc-900 ring-offset-1",
      )}
    >
      <span className="text-body-small-bold leading-none!">{label}</span>
    </div>
  );
}

interface PreviewCardProps {
  title: string;
  addr1: string | null;
  contentTypeId: string | null;
  thumbnailUrl: string | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

/**
 * 마커 위에 뜨는 미리보기 카드. 클릭 인터랙션은 없습니다(이 화면의 마커 클릭이
 * 원래 아무 동작도 하지 않는 것과 동일하게 유지).
 */
export function PlanDetailMapPreviewCard({
  title,
  addr1,
  contentTypeId,
  thumbnailUrl,
  onMouseEnter,
  onMouseLeave,
}: PreviewCardProps) {
  const category = contentTypeId
    ? (CONTENT_TYPE_LABEL[contentTypeId] ?? contentTypeId)
    : null;
  const subtitle = [addr1, category].filter(Boolean).join(" · ");

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="flex w-[274px] flex-col gap-3 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg"
    >
      <div className="relative aspect-3/2 w-full shrink-0">
        <ImageWithFallback sizes="274px" src={thumbnailUrl} alt={title} />
      </div>
      <div className="flex min-w-0 flex-col px-4 pb-3">
        <p className="text-body-small w-full min-w-0 truncate text-zinc-500">
          {subtitle}
        </p>
        <p className="text-body-large-bold w-full min-w-0 truncate text-zinc-900">
          {title}
        </p>
      </div>
    </div>
  );
}
