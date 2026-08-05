"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthStore } from "../model/auth-store";

import { getMyProfile } from "./auth-api";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

/** 로그인 상태일 때만 유저 프로필(닉네임, 프로필 이미지 등)을 조회합니다. */
export function useMyProfile() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: getMyProfile,
    enabled: isAuthenticated,
  });
}
