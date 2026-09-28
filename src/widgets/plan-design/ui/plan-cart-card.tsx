"use client";

import Trash2 from "@/shared/assets/icons/trash.svg?react";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { TourismContentSummary } from "@/entities/tourism-content";
import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content";

interface Props {
  content: TourismContentSummary;
  regionName: string | null;
  onRemove: (contentId: string) => void;
}

/** 장바구니 안의 장소 한 줄 (Figma node-id=1701-13644). */
export function PlanCartCard({ content, regionName, onRemove }: Props) {
  const category =
    content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];
  const subtitle = [regionName, category].filter(Boolean).join(" · ");

  return (
    <div className="flex w-full items-center gap-3">
      <div className="size-18 shrink-0 overflow-hidden rounded-lg border border-black-6">
        <ImageWithFallback
          sizes="72px"
          src={content.firstImage}
          alt={content.title}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-body-medium-bold line-clamp-2 text-zinc-900">
          {content.title}
        </p>
        <div className="text-body-small flex items-start gap-1 whitespace-nowrap text-zinc-500">
          {subtitle}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon-md"
        aria-label={`${content.title} 장바구니에서 빼기`}
        onClick={() => onRemove(content.contentId)}
        className="rounded-full hover:bg-zinc-50"
      >
        <Trash2 className="size-4.5 text-zinc-700" />
      </Button>
    </div>
  );
}
