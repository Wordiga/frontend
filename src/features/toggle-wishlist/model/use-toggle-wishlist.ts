"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toggleWishlistRequest } from "../api/wishlist-api";

export function useToggleWishlist(spotId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (next: boolean) => toggleWishlistRequest(spotId, next),
    onMutate: async (next) => {
      // 캐러셀 리스트 쿼리키 추후 조정
      await queryClient.cancelQueries({ queryKey: ["tourism-contents"] });
      const previous = queryClient.getQueryData(["tourism-contents"]);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queryClient.setQueryData(["tourism-contents"], (old: any) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        old?.map((spot: any) =>
          spot.id === spotId ? { ...spot, isWishlisted: next } : spot,
        ),
      );

      return { previous };
    },
    onError: (_err, _next, context) => {
      // 실패 시 롤백
      if (context?.previous) {
        queryClient.setQueryData(["tourism-contents"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tourism-contents"] });
    },
  });
}
