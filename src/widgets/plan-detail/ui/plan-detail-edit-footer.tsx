import { Button } from "@/shared/ui/button";

interface Props {
  onCancel: () => void;
  onSubmit: () => void;
  /** 변경 사항이 없으면(삭제·추가·순서변경 전) 비활성(일정생성 페이지 작업.txt 명시). */
  submitDisabled: boolean;
  isPending: boolean;
  /** 클라이언트 검증 실패(예: 일자 비움) 또는 서버 저장 실패 메시지. 없으면 `null`. */
  errorMessage: string | null;
}

/** 편집 모드 하단 고정 버튼 (Figma node-id=1935-19659 "취소"/"편집 완료"). */
export function PlanDetailEditFooter({
  onCancel,
  onSubmit,
  submitDisabled,
  isPending,
  errorMessage,
}: Props) {
  return (
    <div className="sticky bottom-0 -mx-10 mt-auto flex flex-col gap-2 border-t border-zinc-100 bg-white px-10 py-4">
      {errorMessage && (
        <p className="text-body-small text-destructive">{errorMessage}</p>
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
