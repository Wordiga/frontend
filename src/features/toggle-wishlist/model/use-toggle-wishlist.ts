"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { addWish, removeWish } from "@/entities/wish/api/wish-api";
import { wishKeys } from "@/entities/wish/api/wish-queries";

interface UseToggleWishlistOptions {
  /**
   * 초기 위시 여부.
   *
   * ⚠️ 목록 API(`GET /api/v1/tourism/contents`) 응답에 위시 여부 필드가 없어서
   * 현재는 호출부가 알 수 있는 방법이 없습니다. 백엔드에 `isWishlisted` 추가 또는
   * "내 위시 전체 조회" API가 생기면 그 값을 넣어주세요. (docs/TODO.md 참고)
   */
  initialWishlisted?: boolean;
  /** 비로그인 상태에서 하트를 눌렀을 때. 요청은 보내지 않습니다. */
  onUnauthenticated?: () => void;
}

/**
 * 콘텐츠 하나의 위시 등록/삭제 토글.
 *
 * 서버가 위시 여부를 내려주지 않으므로 낙관적 상태를 이 훅이 직접 들고 있습니다.
 * (서버 캐시를 낙관적으로 덮어쓰던 기존 구현은 목록 응답 형태가
 *  `{ items: [...] }`로 바뀌면서 더 이상 맞지 않습니다)
 */
export function useToggleWishlist(
  contentId: string,
  {
    initialWishlisted = false,
    onUnauthenticated,
  }: UseToggleWishlistOptions = {},
) {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // 이름 그대로 "초기값"입니다. 이후 변경은 따라가지 않으므로, 나중에 서버가
  // 위시 여부를 내려주게 되면 호출부에서 key로 리마운트하거나 여기서 동기화를 추가하세요.
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);

  const { mutate, isPending } = useMutation<
    void,
    Error,
    boolean,
    { previous: boolean }
  >({
    mutationFn: async (next) => {
      if (next) {
        await addWish({ contentId });
        return;
      }
      await removeWish({ contentId });
    },
    onMutate: (next) => {
      const previous = isWishlisted;
      setIsWishlisted(next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context) setIsWishlisted(context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: wishKeys.all });
    },
  });

  const toggle = () => {
    // 비로그인 상태에서 요청을 보내면 공통 401 처리가 페이지를 통째로 이동시킵니다.
    // 사용자가 메인 화면에서 이유 없이 튕기지 않도록 여기서 먼저 막습니다.
    if (!isAuthenticated) {
      onUnauthenticated?.();
      return;
    }
    mutate(!isWishlisted);
  };

  return { isWishlisted, toggle, isPending };
}
