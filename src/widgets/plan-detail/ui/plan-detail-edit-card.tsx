import { type CSSProperties, forwardRef } from "react";
import { useSortable } from "@dnd-kit/sortable";

import GripVertical from "@/shared/assets/icons/dots_drag.svg?react";
import ImageOff from "@/shared/assets/icons/fallback_image.svg?react";
import Money from "@/shared/assets/icons/money.svg?react";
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
  className?: string;
  /** 드래그 중인 카드는 104% 확대(일정생성 페이지 작업.txt 명시). */
  isDragging?: boolean;
  dragHandle?: DragHandleProps;
  /** 숙소 카드에만 표시하는 "변경" 버튼 (Phase 8 "숙소 변경" 모달을 엽니다). */
  onChangeAccommodation?: () => void;
}

/**
 * 편집 모드 카드 (Figma node-id=1935-19659, 드래그 상태는 1935-20601/-20921/-21241).
 * 기본 카드에 체크박스와 드래그 손잡이가 붙습니다. 숙소 카드는 체크박스가
 * 비활성(일정생성 페이지 작업.txt 명시)이고, 드래그도 비활성입니다(QA 피드백 —
 * `plan-detail-edit-sortable-card.tsx`의 `useSortable({disabled})` 참고).
 *
 * **숙소 카드는 "변경" 버튼과 사진 자리가 (일반 카드의 사진 자리와 비교해)
 * 뒤바뀐 순서로 그려집니다** — QA 피드백으로 확정. "변경" 버튼은 숙소에만
 * 렌더링되므로 이 순서 변경은 일반 카드 레이아웃에는 영향이 없습니다.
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
      className,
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
          "flex w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3",
          isDragging && "scale-[1.04] shadow-lg",
          className,
        )}
      >
        <Checkbox
          checked={checked}
          disabled={isAccommodation}
          onCheckedChange={onCheckedChange}
          aria-label={`${content.title} 선택`}
          className="size-5 rounded-full"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="line-clamp-2 text-zinc-900">
            <span className="text-body-large-bold">{content.title}</span>
            {category && (
              <span className="text-body-medium ml-1.5 text-zinc-500">
                {category}
              </span>
            )}
          </p>
          <p className="text-body-medium flex items-center gap-1 text-zinc-600">
            <Money className="size-4 shrink-0 [&_path]:fill-zinc-300" />
            {formatContentCost(content.cost?.perPersonShare ?? null)}
          </p>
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

        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-300">
          {content.thumbnailUrl ? (
            <img
              src={content.thumbnailUrl}
              alt="Thumbnail"
              className="size-full rounded-lg object-cover"
            />
          ) : (
            <ImageOff className="size-5" />
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          aria-label={
            isAccommodation
              ? `${content.title}은(는) 순서를 변경할 수 없습니다`
              : `${content.title} 순서 변경`
          }
          aria-disabled={isAccommodation}
          className={cn(
            "shrink-0 touch-none",
            isAccommodation
              ? "cursor-not-allowed text-zinc-200"
              : "cursor-grab active:cursor-grabbing [&_svg]:text-zinc-800",
          )}
          {...dragHandle?.attributes}
          {...dragHandle?.listeners}
        >
          <GripVertical aria-hidden />
        </Button>
      </div>
    );
  },
);
