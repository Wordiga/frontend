import type { GenderRatio, StayType } from "./types";

export const STAY_TYPE_OPTIONS: { value: StayType; label: string }[] = [
  { value: "day-trip", label: "당일치기" },
  { value: "1n2d", label: "1박 2일" },
  { value: "2n3d", label: "2박 3일" },
];

export const AGE_GROUP_OPTIONS = [
  { value: "20s", label: "20대" },
  { value: "30s", label: "30대" },
  { value: "40s", label: "40대" },
  { value: "50s-plus", label: "50대 이상" },
];

export const GENDER_RATIO_OPTIONS: { value: GenderRatio; label: string }[] = [
  { value: "male", label: "남성 많음" },
  { value: "female", label: "여성 많음" },
  { value: "even", label: "절반" },
];
