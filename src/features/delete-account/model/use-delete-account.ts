"use client";

import { useMutation } from "@tanstack/react-query";

import { deleteMyAccount } from "../api/delete-account-api";

/**
 * 회원탈퇴 mutation.
 *
 * 성공 후 인증 상태 정리(토큰 삭제·쿼리 캐시 비우기·홈 이동)는 `features/auth-logout`이
 * 이미 담당하지만, features끼리는 서로 import할 수 없어(CLAUDE.md FSD 규칙) 여기서
 * 묶지 않습니다. 이 훅을 쓰는 화면(widgets/app 레이어)에서 `onSuccess`로
 * `useLogout()`을 함께 호출해 조합하세요.
 */
export function useDeleteAccount() {
  return useMutation({
    mutationFn: deleteMyAccount,
  });
}
