"use client";

import { ImageOff } from "lucide-react";

import RefreshCw from "@/shared/assets/icons/change.svg?react";
import PlusIcon from "@/shared/assets/icons/plus.svg?react";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { TourismContentSummary } from "@/entities/tourism-content";
import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content";

interface Props {
  content: TourismContentSummary;
  /** "장소 추가"는 워크숍 적합도 + "추가"/"등록됨", "숙소 변경"은 "변경"만
   * 씁니다(일정생성 페이지 작업.txt "숙소 변경" — 문구·아이콘이 다름). */
  mode: "add" | "accommodation";
  /** 이미 일정에 담긴 콘텐츠인지(장소 추가 모드 전용). 버튼을 "등록됨"으로
   * 비활성화합니다(Figma node-id=2490-14243) — 목록에서 지우지 않습니다. */
  isRegistered?: boolean;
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
  isRegistered,
  disabled,
  onSelect,
  onOpenDetail,
}: Props) {
  const category =
    content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];

  return (
    <div className="flex w-full items-center gap-3 rounded-2xl bg-white">
      <Button
        type="button"
        variant="ghost"
        className="flex h-auto min-w-0 flex-1 items-center gap-3 rounded-lg p-0 text-left hover:bg-transparent"
        onClick={onOpenDetail}
      >
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border-1 border-black-6 bg-zinc-50 text-zinc-300">
          {content.firstImage ? (
            <ImageWithFallback
              sizes="56px"
              src={content.firstImage}
              alt={content.title}
              className="h-full w-full"
            />
          ) : (
            <ImageOff className="size-5" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="truncate text-zinc-900">
            <span className="text-body-medium-bold">{content.title}</span>
            {category && (
              <span className="text-body-small ml-1.5 text-zinc-500">
                {category}
              </span>
            )}
          </p>
          {content.satisfactionScore != null && (
            <p className="text-body-small w-fit bg-gradient-to-r from-brand-lv2 to-brand-lv3 bg-clip-text text-transparent">
              워크숍 적합도 {Math.round(content.satisfactionScore)}%
            </p>
          )}
        </div>
      </Button>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="text-body-xsmall-bold w-20 shrink-0"
        disabled={disabled || isRegistered}
        onClick={onSelect}
      >
        {mode === "add" ? (
          <PlusIcon className="size-4" />
        ) : (
          <RefreshCw className="size-4" />
        )}
        {mode === "add" ? (isRegistered ? "등록됨" : "추가") : "변경"}
      </Button>
    </div>
  );
}
