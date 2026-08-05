import { create } from "zustand";

/**
 * 히어로 영역의 검색바가 헤더 아래로 사라졌는지 여부.
 *
 * 히어로 검색바(페이지 안)와 헤더 검색바(레이아웃 안)는 서로 다른 React 트리에 있어
 * props로 전달할 수 없습니다. 화면에 보이는 순수 UI 상태이므로 서버 데이터가 아니라
 * Zustand로 공유합니다.
 */
interface SearchBarCollapseState {
  isCollapsed: boolean;
  setCollapsed: (isCollapsed: boolean) => void;
}

export const useSearchBarCollapseStore = create<SearchBarCollapseState>(
  (set) => ({
    isCollapsed: false,
    setCollapsed: (isCollapsed) => set({ isCollapsed }),
  }),
);
