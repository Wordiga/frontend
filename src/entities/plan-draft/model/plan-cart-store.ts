import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { TourismContentSummary } from "@/entities/tourism-content/@x/plan-draft";

import { MAX_SELECTED_CONTENT_COUNT } from "./plan-limits";

interface PlanCartState {
  items: TourismContentSummary[];
  /**
   * 장바구니에 담습니다. 이미 담겨 있으면 아무것도 하지 않고, 최대 개수
   * (`MAX_SELECTED_CONTENT_COUNT`)에 닿아 있으면 담지 않습니다.
   * 담았는지 여부를 그대로 반환합니다 — 호출부가 실패 사유를 안내할 때 씁니다.
   */
  addItem: (content: TourismContentSummary) => boolean;
  removeItem: (contentId: string) => void;
  /** 일정 생성 성공 후 비웁니다(일정생성 결과 페이지로 이동하며 호출). */
  clearAll: () => void;
}

/**
 * 장바구니(일정에 담을 장소) 상태.
 *
 * **지금은 로컬 저장(zustand persist, localStorage)뿐입니다** —
 * `workshop-search-store.ts`와 같은 패턴입니다. 배열 순서가 그대로 AI 생성
 * 우선순위로 쓰이므로(`toGeneratePlanRequest`), 새로 담은 항목은 항상 배열
 * 끝에 붙이고 순서를 임의로 바꾸지 않습니다.
 *
 * **저장 방식이 바뀔 예정입니다** — 백엔드가 회원 전용 장바구니 DB(로그인)와
 * `cookie-sid` 기반 비회원 장바구니를 지원하게 되면 이 스토어를 서버 동기화로
 * 바꿉니다. 계획: docs/todo/cart-storage-migration.md. 그 전환을 쉽게 하려고
 * 공개 API를 `items`/`addItem`/`removeItem` 세 가지로 좁게 유지합니다 — 호출부가
 * 이 이상을 알아야 한다면(예: 배열 직접 조작) 그건 이 스토어에 메서드를 추가할
 * 신호입니다.
 *
 * **`entities/plan-draft`에 있는 이유**: 검색조건(`workshop-search-store.ts`)과
 * 함께 "아직 생성 전인 일정의 재료"라는 한 도메인입니다. 메인·콘텐츠 상세·일정설계
 * 화면이 모두 읽으므로 entities에 둡니다. 항목 타입은
 * `entities/tourism-content/@x/plan-draft.ts`로만 가져옵니다.
 *
 * `skipHydration: true`인 이유는 `workshop-search-store.ts` 주석 참고
 * (서버·클라이언트 첫 렌더 hydration mismatch 방지). `PlanCartHydrator`가
 * 마운트 후 명시적으로 rehydrate합니다.
 */
export const usePlanCartStore = create<PlanCartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (content) => {
        const { items } = get();
        if (items.some((item) => item.contentId === content.contentId)) {
          return true;
        }
        if (items.length >= MAX_SELECTED_CONTENT_COUNT) {
          return false;
        }

        set({ items: [...items, content] });
        return true;
      },

      removeItem: (contentId) => {
        set((state) => ({
          items: state.items.filter((item) => item.contentId !== contentId),
        }));
      },

      clearAll: () => set({ items: [] }),
    }),
    {
      name: "plan-cart-storage",
      skipHydration: true,
    },
  ),
);
