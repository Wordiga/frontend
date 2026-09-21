import Plus from "@/shared/assets/icons/plus.svg?react";
import Trash2 from "@/shared/assets/icons/trash.svg?react";
import { Button } from "@/shared/ui/button";

interface Props {
  title: string;
  /** 장소 하나도 선택 안 하면 비활성(일정생성 페이지 작업.txt 명시). */
  deleteDisabled: boolean;
  onDelete: () => void;
  onAddPlace: () => void;
}

/**
 * 편집 모드 헤더 (Figma node-id=1935-19659, 스크롤 고정은 node-id=1935-20006).
 * 한 줄짜리 헤더라 접을 내용이 없어(일반 헤더와 달리) 그냥 sticky만 겁니다.
 */
export function PlanDetailEditHeader({
  title,
  deleteDisabled,
  onDelete,
  onAddPlace,
}: Props) {
  return (
    <div className="sticky top-16 z-20 -mx-10 flex w-[calc(100%+5rem)] flex-col gap-2 bg-white px-10 py-4">
      <h1 className="text-heading-small truncate text-zinc-900">{title}</h1>

      <div className="flex h-10 shrink-0 justify-end gap-2">
        <Button
          type="button"
          variant="destructive"
          size="md"
          disabled={deleteDisabled}
          onClick={onDelete}
        >
          <Trash2 className="size-4" />
          삭제
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={onAddPlace}
        >
          <Plus className="size-4" />
          장소 추가
        </Button>
      </div>
    </div>
  );
}
