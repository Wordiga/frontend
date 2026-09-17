"use client";

import type { InfiniteData } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { tourismContentKeys } from "@/entities/tourism-content/api/tourism-content-queries";
import type { TourismContentListResponse } from "@/entities/tourism-content/model/types";
import { addWish, removeWish } from "@/entities/wish/api/wish-api";
import { wishKeys } from "@/entities/wish/api/wish-queries";
import type { Wish } from "@/entities/wish/model/types";

interface UseToggleWishlistOptions {
  /** 비로그인 상태에서 하트를 눌렀을 때. 요청은 보내지 않습니다. */
  onUnauthenticated?: () => void;
  /**
   * 위시 폴더 상세 화면(`/wishlist/[folderName]`)에서 호출할 때 지정합니다.
   * 해제(unwish) 시 `tourismContentKeys` 패치만으로는 이 화면에 반영되지
   * 않으므로(docs/problem/wishlist-toggle-residual-risks.md 3번), 지정된
   * 폴더의 `wishKeys` 캐시에서도 해당 항목을 낙관적으로 제거합니다.
   */
  folderName?: string;
}

/**
 * `tourismContentKeys.lists()` 하위엔 카테고리 탭의 평범한 목록
 * (`TourismContentListResponse`)과 추천 구획의 무한 스크롤 캐시
 * (`InfiniteData<TourismContentListResponse>`, `{pages, pageParams}` 모양)가
 * 함께 있어 둘 다 다룰 수 있어야 합니다.
 */
type CachedList =
  TourismContentListResponse | InfiniteData<TourismContentListResponse>;
type ListSnapshot = [readonly unknown[], CachedList | undefined];
type FolderSnapshot = [readonly unknown[], Wish[] | undefined];

function patchIsWished(
  old: CachedList | undefined,
  contentId: string,
  next: boolean,
): CachedList | undefined {
  if (!old) return old;

  const applyToItems = (items: TourismContentListResponse["items"]) =>
    items.map((item) =>
      item.contentId === contentId ? { ...item, isWished: next } : item,
    );

  if ("pages" in old) {
    return {
      ...old,
      pages: old.pages.map((page) => ({
        ...page,
        items: applyToItems(page.items),
      })),
    };
  }

  return { ...old, items: applyToItems(old.items) };
}

/**
 * 콘텐츠 하나의 위시 등록/삭제 토글.
 *
 * 낙관적 상태를 컴포넌트 로컬 state가 아니라 `tourismContentKeys` 목록 캐시에
 * 직접 반영합니다. 이 캐시를 구독하는 `useTourismContentList`/`useTourismContentSection`
 * 호출부(예: `TourismContentCarouselSection`, `/plan` 추천 구획)가 전부 자동으로
 * 리렌더링되므로, 같은 contentId가 화면 여러 곳에 동시에 떠 있어도 한 번에
 * 동기화됩니다. 호출부는 `isWished`를 이 훅이 아니라 목록 데이터
 * (`content.isWished`)에서 그대로 받아 렌더링해야 합니다.
 *
 * `onSettled`에서 `tourismContentKeys`는 일부러 invalidate하지 않습니다 — 위시
 * 등록/삭제는 서버의 개인화 추천 캐시도 지우므로(`evictUserPreferenceCache`),
 * 여기서 목록을 다시 불러오면 PERSONALIZED 목록이 클릭 직후 재정렬될 수
 * 있습니다. 낙관적으로 써둔 `isWished` 값을 최종값으로 신뢰합니다.
 * (docs/issue/2026-08-19-wishlist-cache-coherence.md 참고)
 */
export function useToggleWishlist(
  contentId: string,
  { onUnauthenticated, folderName }: UseToggleWishlistOptions = {},
) {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { mutate, isPending } = useMutation<
    void,
    Error,
    boolean,
    { snapshots: ListSnapshot[]; folderSnapshot?: FolderSnapshot }
  >({
    mutationFn: async (next) => {
      if (next) {
        await addWish({ contentId });
        return;
      }
      await removeWish({ contentId });
    },
    onMutate: async (next) => {
      await queryClient.cancelQueries({
        queryKey: tourismContentKeys.lists(),
      });

      const snapshots = queryClient.getQueriesData<CachedList>({
        queryKey: tourismContentKeys.lists(),
      });

      queryClient.setQueriesData<CachedList>(
        { queryKey: tourismContentKeys.lists() },
        (old) => patchIsWished(old, contentId, next),
      );

      let folderSnapshot: FolderSnapshot | undefined;

      if (folderName && !next) {
        const folderKey = wishKeys.folder(folderName);
        await queryClient.cancelQueries({ queryKey: folderKey });

        folderSnapshot = [
          folderKey,
          queryClient.getQueryData<Wish[]>(folderKey),
        ];

        queryClient.setQueryData<Wish[]>(folderKey, (old) =>
          old?.filter((wish) => wish.contentId !== contentId),
        );
      }

      return { snapshots, folderSnapshot };
    },
    onError: (_error, _next, context) => {
      context?.snapshots.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      if (context?.folderSnapshot) {
        const [key, data] = context.folderSnapshot;
        queryClient.setQueryData(key, data);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: wishKeys.all });
    },
  });

  const toggle = (current: boolean) => {
    // 비로그인 상태에서 요청을 보내면 공통 401 처리가 페이지를 통째로 이동시킵니다.
    // 사용자가 메인 화면에서 이유 없이 튕기지 않도록 여기서 먼저 막습니다.
    if (!isAuthenticated) {
      onUnauthenticated?.();
      return;
    }
    mutate(!current);
  };

  return { toggle, isPending, isAuthenticated };
}
