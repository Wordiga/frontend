import { type CSSProperties, forwardRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { GripVertical, ImageOff } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";

import type { PlanContent } from "@/entities/plan/model/types";
import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content/model/types";

import {
  ACCOMMODATION_CONTENT_TYPE_ID,
  formatContentCost,
} from "../model/plan-detail-helpers";

/** `useSortable()`이 주는 값 중 드래그 손잡이에 그대로 붙일 부분만 뽑은 타입. */
type DragHandleProps = Pick<
  ReturnType<typeof useSortable>,
  "attributes" | "listeners"
>;

interface Props {
  content: PlanContent;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  style?: CSSProperties;
  /** 드래그 중인 카드는 104% 확대(일정생성 페이지 작업.txt 명시). */
  isDragging?: boolean;
  dragHandle?: DragHandleProps;
  /** 숙소 카드에만 표시하는 "변경" 버튼 (Phase 8 "숙소 변경" 모달을 엽니다). */
  onChangeAccommodation?: () => void;
}

/**
 * 편집 모드 카드 (Figma node-id=1935-19659, 드래그 상태는 1935-20601/-20921/-21241).
 * 기본 카드에 체크박스와 드래그 손잡이가 붙습니다. 숙소 카드는 체크박스가
 * 비활성(일정생성 페이지 작업.txt 명시).
 *
 * `ref`/`style`은 `useSortable()`이 계산한 transform을 그대로 받기 위한
 * 자리입니다 — 실제 드래그 배선은 `plan-detail-edit-sortable-card.tsx`에서 합니다.
 */
export const PlanDetailEditCard = forwardRef<HTMLDivElement, Props>(
  function PlanDetailEditCard(
    {
      content,
      checked,
      onCheckedChange,
      style,
      isDragging,
      dragHandle,
      onChangeAccommodation,
    },
    ref,
  ) {
    const category = content.contentTypeId
      ? CONTENT_TYPE_LABEL[content.contentTypeId]
      : null;
    const isAccommodation =
      content.contentTypeId === ACCOMMODATION_CONTENT_TYPE_ID;

    return (
      <div
        ref={ref}
        style={style}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl border border-black-6 bg-white p-3",
          isDragging && "scale-[1.04] shadow-lg",
        )}
      >
        <Checkbox
          checked={checked}
          disabled={isAccommodation}
          onCheckedChange={onCheckedChange}
          aria-label={`${content.title} 선택`}
          className="size-5 rounded-full"
        />

        <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="line-clamp-2 text-zinc-900">
              <span className="text-body-large-bold">{content.title}</span>
              {category && (
                <span className="text-body-medium ml-1.5 text-zinc-500">
                  {category}
                </span>
              )}
            </p>
            <p className="text-body-medium text-zinc-600">
              {formatContentCost(content.estimatedCost)}
            </p>
          </div>

          <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-300">
            <ImageOff className="size-5" />
          </div>
        </div>

        {isAccommodation && onChangeAccommodation && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={onChangeAccommodation}
          >
            변경
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`${content.title} 순서 변경`}
          className="shrink-0 cursor-grab touch-none text-zinc-300 active:cursor-grabbing"
          {...dragHandle?.attributes}
          {...dragHandle?.listeners}
        >
          <GripVertical aria-hidden />
        </Button>
      </div>
    );
  },
);
