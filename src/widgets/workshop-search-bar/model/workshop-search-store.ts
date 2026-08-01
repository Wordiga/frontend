import { create } from "zustand";

import type { GenderRatio, StayType } from "./types";

export const MIN_PEOPLE_COUNT = 2;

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

export const useWorkshopSearchStore = create<WorkshopSearchState>((set) => ({
  month: null,
  stayType: null,
  peopleCount: null,
  ageGroups: [],
  genderRatio: null,

  setMonth: (month) => set({ month }),
  setStayType: (stayType) => set({ stayType }),
  setPeopleCount: (peopleCount) => set({ peopleCount }),
  setAgeGroups: (ageGroups) => set({ ageGroups }),
  setGenderRatio: (genderRatio) => set({ genderRatio }),
}));
