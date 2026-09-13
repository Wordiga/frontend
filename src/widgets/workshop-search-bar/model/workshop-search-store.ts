import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { GenderRatio, StayType } from "./types";

/** 2026-09-13 팀 결정으로 10명으로 상향 (checklist/team-review-pending.md T-2). */
export const MIN_PEOPLE_COUNT = 10;

interface WorkshopSearchState {
  month: string | null;
  stayType: StayType | null;
  peopleCount: number | null;
  ageGroups: string[];
  genderRatio: GenderRatio | null;
  setMonth: (month: string) => void;
  setStayType: (stayType: StayType | null) => void;
  setPeopleCount: (peopleCount: number) => void;
  setAgeGroups: (ageGroups: string[]) => void;
  setGenderRatio: (genderRatio: GenderRatio | null) => void;
}

/**
 * localStorage에 저장해 탭 간에도 검색 조건을 공유합니다 (콘텐츠 상세 페이지가
 * 새 탭으로 열려도 메인화면에서 고른 날짜·인원을 그대로 읽을 수 있어야 함).
 *
 * `skipHydration: true`로 마운트 즉시 자동 rehydrate를 막습니다 — Next.js는
 * 클라이언트 컴포넌트도 서버에서 1차 렌더링하는데, localStorage는 서버에 없으므로
 * 자동 rehydrate를 켜두면 서버 렌더 결과(초기값)와 클라이언트 rehydrate 결과가
 * 어긋나 hydration mismatch가 납니다. 대신 `WorkshopSearchHydrator`가 마운트 후
 * `useEffect`에서 명시적으로 `persist.rehydrate()`를 호출합니다
 * (`entities/auth/ui/auth-hydrator.tsx`와 동일한 패턴).
 */
export const useWorkshopSearchStore = create<WorkshopSearchState>()(
  persist(
    (set) => ({
      month: null,
      stayType: null,
      peopleCount: MIN_PEOPLE_COUNT,
      ageGroups: [],
      genderRatio: null,

      setMonth: (month) => set({ month }),
      setStayType: (stayType) => set({ stayType }),
      setPeopleCount: (peopleCount) => set({ peopleCount }),
      setAgeGroups: (ageGroups) => set({ ageGroups }),
      setGenderRatio: (genderRatio) => set({ genderRatio }),
    }),
    {
      name: "workshop-search-storage",
      skipHydration: true,
    },
  ),
);
