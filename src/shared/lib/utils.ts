import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * 기본 tailwind-merge는 `text-body-medium-bold` 같은 커스텀 타이포그래피
 * 유틸리티(globals.css `@layer utilities`)를 이름이 `text-`로 시작한다는
 * 이유만으로 text color 그룹으로 오인해, `text-zinc-800`과 함께 쓰면 둘 중
 * 하나를 조용히 지워버립니다(예: bold가 안 먹히는 버그). 별도 그룹으로
 * 등록해 text color와 충돌하지 않게 하되, 타이포그래피 클래스끼리는
 * (예: text-body-medium ↔ text-body-medium-bold) 여전히 마지막 것만
 * 남도록 합니다.
 */
const twMerge = extendTailwindMerge<"wordiga-typography">({
  extend: {
    classGroups: {
      "wordiga-typography": [
        "text-heading-large",
        "text-heading-medium",
        "text-heading-small",
        "text-body-large",
        "text-body-medium",
        "text-body-small",
        "text-body-xsmall",
        "text-body-large-bold",
        "text-body-medium-bold",
        "text-body-small-bold",
        "text-body-xsmall-bold",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
