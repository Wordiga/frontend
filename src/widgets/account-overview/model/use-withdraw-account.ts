"use client";

import { useState } from "react";

import { getApiErrorMessage } from "@/shared/api/api-error";

import { useLogout } from "@/features/auth-logout/model/use-logout";
import { useDeleteAccount } from "@/features/delete-account/model/use-delete-account";

/**
 * 계정 탈퇴 모달 상태 + 탈퇴 확정 플로우.
 *
 * `useDeleteAccount`(DELETE /api/v1/me)와 `useLogout`(토큰/캐시 정리 후 홈 이동)은
 * 둘 다 features 슬라이스라 서로 import할 수 없어(FSD 규칙), 이 widget 레이어에서
 * 조합한다.
 */
export function useWithdrawAccount() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const logout = useLogout();
  const { mutate, isPending, isError, error } = useDeleteAccount();

  const confirmWithdraw = () => {
    mutate(undefined, {
      onSuccess: () => {
        setIsDialogOpen(false);
        logout();
      },
    });
  };

  return {
    isDialogOpen,
    openDialog: () => setIsDialogOpen(true),
    onOpenChange: setIsDialogOpen,
    confirmWithdraw,
    isPending,
    errorMessage: isError
      ? getApiErrorMessage(
          error,
          "계정 탈퇴에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        )
      : null,
  };
}
