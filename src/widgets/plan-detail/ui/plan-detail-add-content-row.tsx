"use client";

import { ImageOff, Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import {
  CONTENT_TYPE_LABEL,
  type TourismContentSummary,
} from "@/entities/tourism-content/model/types";

interface Props {
  content: TourismContentSummary;
  /** "장소 추가"는 %적합 + "담기", "숙소 변경"은 아이콘 없는 "선택"만 씁니다
   * (일정생성 페이지 작업.txt "숙소 변경" — "선택 버튼 옆 아이콘 제거"). */
  mode: "add" | "accommodation";
  disabled?: boolean;
  onSelect: () => void;
  onOpenDetail: () => void;
}

/** 관광 콘텐츠 목록 API가 카테고리명은 줘도 시군구명은 코드로만 줘서(regionName
 * 변환 없이) 여기서는 카테고리만 부제목으로 씁니다 — 검색 결과 행이라 굳이
 * 지역까지 표시할 자리가 부족하기도 합니다. */
export function PlanDetailAddContentRow({
  content,
  mode,
  disabled,
  onSelect,
  onOpenDetail,
}: Props) {
  const category =
    content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];

  return (
    <div className="flex w-full items-center gap-3 rounded-2xl border border-black-6 bg-white p-3">
      <Button
        type="button"
        variant="ghost"
        className="flex h-auto min-w-0 flex-1 items-center gap-3 rounded-lg p-0 text-left hover:bg-transparent"
        onClick={onOpenDetail}
      >
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-50 text-zinc-300">
          {content.firstImage ? (
            <ImageWithFallback
              src={content.firstImage}
              alt={content.title}
              className="h-full w-full"
            />
          ) : (
            <ImageOff className="size-5" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="line-clamp-1 text-zinc-900">
            <span className="text-body-large-bold">{content.title}</span>
            {category && (
              <span className="text-body-medium ml-1.5 text-zinc-500">
                {category}
              </span>
            )}
          </p>
          {mode === "add" && content.satisfaction && (
            <p className="text-body-medium-bold text-zinc-900">
              {Math.round(content.satisfaction.totalScore)}% 적합
            </p>
          )}
        </div>
      </Button>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="shrink-0"
        disabled={disabled}
        onClick={onSelect}
      >
        {mode === "add" && <Plus className="size-4" />}
        {mode === "add" ? "담기" : "선택"}
      </Button>
    </div>
  );
}
