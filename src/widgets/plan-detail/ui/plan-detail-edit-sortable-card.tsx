import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import type { PlanContent } from "@/entities/plan/model/types";

import { PlanDetailEditCard } from "./plan-detail-edit-card";

interface Props {
  id: string;
  content: PlanContent;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onChangeAccommodation?: () => void;
}

/** `PlanDetailEditCard`를 `@dnd-kit/sortable`에 등록만 하는 얇은 래퍼. */
export function PlanDetailEditSortableCard({
  id,
  content,
  checked,
  onCheckedChange,
  onChangeAccommodation,
}: Props) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <PlanDetailEditCard
      ref={setNodeRef}
      content={content}
      checked={checked}
      onCheckedChange={onCheckedChange}
      isDragging={isDragging}
      dragHandle={{ attributes, listeners }}
      onChangeAccommodation={onChangeAccommodation}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition ?? undefined,
        // 드래그 중인 카드가 나머지 위로 올라오게(스택 컨텍스트) 합니다.
        zIndex: isDragging ? 10 : undefined,
      }}
    />
  );
}
