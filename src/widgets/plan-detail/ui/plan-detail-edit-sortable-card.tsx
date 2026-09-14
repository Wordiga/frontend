import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import type { PlanContent } from "@/entities/plan/model/types";

import { ACCOMMODATION_CONTENT_TYPE_ID } from "../model/plan-detail-helpers";

import { PlanDetailEditCard } from "./plan-detail-edit-card";

interface Props {
  id: string;
  content: PlanContent;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onChangeAccommodation?: () => void;
  className?: string;
}

/**
 * `PlanDetailEditCard`를 `@dnd-kit/sortable`에 등록만 하는 얇은 래퍼.
 *
 * 숙소 카드는 체크박스처럼 드래그도 비활성입니다 — 숙소는 "변경" 버튼으로만
 * 바꾸는 대상이라 순서 이동 자체가 의미가 없습니다(일정생성 페이지 작업.txt
 * 명시는 아니지만, QA 피드백으로 확정).
 */
export function PlanDetailEditSortableCard({
  id,
  content,
  checked,
  onCheckedChange,
  onChangeAccommodation,
  className,
}: Props) {
  const isAccommodation =
    content.contentTypeId === ACCOMMODATION_CONTENT_TYPE_ID;
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: isAccommodation });

  return (
    <PlanDetailEditCard
      ref={setNodeRef}
      content={content}
      checked={checked}
      onCheckedChange={onCheckedChange}
      dragHandle={{ attributes, listeners }}
      onChangeAccommodation={onChangeAccommodation}
      className={className}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition ?? undefined,
        // 드래그 중인 카드가 나머지 위로 올라오게(스택 컨텍스트) 합니다.
        zIndex: isDragging ? 10 : undefined,
        // 실제로 손에 들려 움직이는 카드는 DragOverlay(104% 확대)가 그리므로,
        // 원래 자리는 자리만 남기고 투명하게 감춰 두 장이 겹쳐 보이지 않게
        // 합니다 — display:none은 그 순간 목록 길이가 줄어 레이아웃이
        // 튀므로 opacity만 낮춥니다.
        opacity: isDragging ? 0 : 1,
      }}
    />
  );
}
