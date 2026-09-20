import { getApiErrorMessage } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";

interface Props {
  onCancel: () => void;
  onSubmit: () => void;
  /** 변경 사항이 없으면(삭제·추가·순서변경 전) 비활성(일정생성 페이지 작업.txt 명시). */
  submitDisabled: boolean;
  isPending: boolean;
  isError: boolean;
  error: unknown;
}

/** 편집 모드 하단 고정 버튼 (Figma node-id=1935-19659 "취소"/"편집 완료"). */
export function PlanDetailEditFooter({
  onCancel,
  onSubmit,
  submitDisabled,
  isPending,
  isError,
  error,
}: Props) {
  return (
    <div className="sticky bottom-0 -mx-10 mt-auto flex flex-col gap-2 border-t border-zinc-100 bg-white px-10 py-4">
      {isError && (
        <p className="text-body-small text-destructive">
          {getApiErrorMessage(
            error,
            "일정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
          )}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="flex-1"
          disabled={isPending}
          onClick={onCancel}
        >
          취소
        </Button>
        <Button
          type="button"
          size="lg"
          className="flex-1"
          disabled={submitDisabled || isPending}
          onClick={onSubmit}
        >
          편집 완료
        </Button>
      </div>
    </div>
  );
}
