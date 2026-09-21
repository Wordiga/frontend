"use client";

import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

import { useWithdrawAccount } from "../model/use-withdraw-account";

export function AccountWithdrawButton() {
  const {
    isDialogOpen,
    openDialog,
    onOpenChange,
    confirmWithdraw,
    isPending,
    errorMessage,
  } = useWithdrawAccount();

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        variant="ghost"
        size="sm"
        className="text-zinc-400 hover:text-zinc-600"
        onClick={openDialog}
      >
        계정 탈퇴
      </Button>

      {errorMessage && (
        <p className="text-body-small text-destructive">{errorMessage}</p>
      )}

      <ConfirmDialog
        open={isDialogOpen}
        onOpenChange={onOpenChange}
        title="계정 탈퇴"
        description="계정 탈퇴 시 모든 개인 정보와 서비스 이용 기록이 삭제되며, 복구할 수 없습니다. 정말 탈퇴하시겠습니까?"
        confirmLabel="탈퇴"
        cancelLabel="취소"
        destructive
        isConfirming={isPending}
        onConfirm={confirmWithdraw}
      />
    </div>
  );
}
