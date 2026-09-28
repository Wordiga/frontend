"use client";

import { Button } from "@/shared/ui/button";

import { usePlanCartStore } from "../model/plan-cart-store";
import { getDateLabel, getPeopleLabel } from "../model/search-labels";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

interface PlanDraftShortcutBannerProps {
  onNavigate: () => void;
}

/**
 * 히어로 검색바 아래 "장바구니 바로가기" 배너 (Figma node-id=2073-13961).
 *
 * 장바구니(일정에 담을 장소)에 담긴 게 있을 때만 나타나고, 없으면 아예 렌더링하지
 * 않습니다 — 기획 지시("장바구니에 담긴 요소가 있으면 해당 요소가 나타남"). 문구는
 * 검색바 조건(날짜·인원)을 그대로 보여주는데, 아직 조건을 입력하지 않았으면(날짜·인원
 * 없이 장소만 먼저 담아둔 경우) 대신 담은 개수를 보여줍니다.
 */
export function PlanDraftShortcutBanner({
  onNavigate,
}: PlanDraftShortcutBannerProps) {
  const items = usePlanCartStore((state) => state.items);
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);

  if (items.length === 0) return null;

  const hasSearchInput = month !== null && peopleCount !== null;
  const summary = hasSearchInput
    ? `${getDateLabel(month, stayType)} · ${getPeopleLabel(peopleCount)}`
    : `담은 장소 ${items.length}개`;

  return (
    <div className="flex w-full items-center justify-between gap-6">
      <span className="text-body-large-bold shrink-0 p-2 text-zinc-900">
        최근 담고 있던 일정
      </span>
      <Button
        type="button"
        variant="secondary"
        onClick={onNavigate}
        className="h-auto min-w-0 flex-1 justify-between gap-3 rounded-xl px-3 py-2.5 text-left whitespace-normal"
      >
        <span className="text-body-medium-bold truncate text-zinc-800">
          {summary}
        </span>
        <span className="text-body-xsmall shrink-0 text-zinc-400">
          바로가기
        </span>
      </Button>
    </div>
  );
}
