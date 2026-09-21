import { type CSSProperties, forwardRef } from "react";
import { useSortable } from "@dnd-kit/sortable";

import Change from "@/shared/assets/icons/change.svg?react";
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
 * `plan-detail-edit-sortable-card.tsx`의 `useSortable({disabled})` 참고). 체크
 * 대상이 아님을 옅은 opacity 대신 회색 채움으로 표현하고, 드래그 손잡이 버튼
 * 자체를 렌더링하지 않습니다(사용자 지시, 2026-09-21).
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
          "flex min-w-0 items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3",
          isDragging && "scale-[1.04] shadow-lg",
          className,
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Checkbox
            checked={checked}
            disabled={isAccommodation}
            onCheckedChange={onCheckedChange}
            aria-label={`${content.title} 선택`}
            className={cn(
              "size-4 -translate-y-3 rounded-full",
              // 숙소는 체크 대상이 아님을 옅은 opacity 대신 회색 채움으로 표현
              // (사용자 지시, 2026-09-21). Base UI Checkbox.Root는 실제
              // `disabled` 폼 속성이 아니라 `data-disabled` 속성을 쓰는 `<span>`이라
              // `disabled:` variant(`:disabled` 의사클래스)는 매칭되지 않습니다 —
              // `data-checked:`와 같은 방식으로 `data-disabled:`를 써야 합니다.
              isAccommodation &&
                "data-disabled:border-zinc-200 data-disabled:bg-zinc-200 data-disabled:opacity-100",
            )}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex min-w-0 items-baseline gap-2 text-zinc-900">
              <span className="text-body-medium-bold min-w-0 truncate">
                {content.title}
              </span>
              {category && (
                <span className="text-body-small shrink-0 text-zinc-500">
                  {category}
                </span>
              )}
            </div>
            <p className="text-body-small flex items-center gap-1 text-zinc-600">
              <Money className="size-4 [&_path]:fill-zinc-300" />
              {formatContentCost(content.cost?.perPersonShare ?? null)}
            </p>
          </div>
        </div>

        {isAccommodation && onChangeAccommodation && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex shrink-0 flex-col px-1 text-zinc-500 hover:text-zinc-800"
            onClick={onChangeAccommodation}
          >
            <Change className="size-4" />
            변경
          </Button>
        )}

        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-300">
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

        {!isAccommodation && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`${content.title} 순서 변경`}
            className="shrink-0 cursor-grab touch-none active:cursor-grabbing [&_svg]:text-zinc-800"
            {...dragHandle?.attributes}
            {...dragHandle?.listeners}
          >
            <GripVertical aria-hidden />
          </Button>
        )}
      </div>
    );
  },
);
