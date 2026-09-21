import { Fragment, type ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

import type {
  PlanDay,
  RainAlternativeCandidate,
} from "@/entities/plan/model/types";

import { PlanDetailCard } from "./plan-detail-card";
import {
  PlanDetailRailBadge,
  PlanDetailRailLine,
} from "./plan-detail-rail-badge";
import { PlanDetailTimeCard } from "./plan-detail-time-card";

interface Props {
  day: PlanDay;
  /** 스크롤로 이 일자가 상단에 걸렸는지 관찰하는 콜백 ref (`useActiveDay`). */
  headingRef?: (element: HTMLHeadingElement | null) => void;
  /** 일자 제목 옆에 붙일 내용. 첫 일자에만 "편집" 버튼을 붙이는 데 씁니다
   * (`plan-detail-section.tsx`, `plan-detail-header.tsx` docstring 참고). */
  headingAction?: ReactNode;
  /** `contentId` → 우천시 추천 최상위 후보. 뷰 모드에서만 내려받습니다
   * (`plan-detail-section.tsx`) — 편집 모드는 `PlanDetailEditDays`를 대신 씁니다. */
  rainAlternatives?: Map<string, RainAlternativeCandidate>;
}

/**
 * 일자 하나 (Figma node-id=1649-11921 "Day List"). 카드 사이사이에 이동시간을 넣습니다.
 *
 * 번호 배지 칸(28px)과 카드 칸(1fr)을 `grid`로 나눠 각 행의 높이를 카드 쪽에
 * 맞춰 자동으로 맞춥니다 — 배지 칸은 grid 기본 `align-items: stretch`로 같은
 * 행의 카드와 항상 같은 높이가 되므로, 그 안에서 배지 아래 `flex-1` 줄을
 * 그리면 카드 높이가 제각각이어도(썸네일 유무, 제목 줄바꿈 등) JS 측정 없이
 * 다음 배지까지 정확히 이어집니다. 이동시간 배지(`PlanDetailTimeCard`)가 있는
 * 행도 같은 grid 행이라 배지 칸이 비어 있어도 줄이 그 구간을 통과합니다.
 * 카드에 준 `mb-3`(마지막 카드 제외)가 grid 행 높이에도 포함되므로 간격
 * 구간까지 선이 자연스럽게 늘어납니다.
 */
export function PlanDetailDayList({
  day,
  headingRef,
  headingAction,
  rainAlternatives,
}: Props) {
  return (
    <section className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2
          ref={headingRef}
          data-day-number={day.dayNumber}
          className="text-heading-small text-zinc-900"
        >
          {day.dayNumber}일차
        </h2>
        {headingAction}
      </div>

      <div className="grid grid-cols-[28px_1fr] gap-x-3">
        {day.contents.map((content, index) => {
          const isLast = index === day.contents.length - 1;

          return (
            <Fragment key={content.contentId}>
              {index > 0 && content.travelTimeMinutes !== null && (
                <>
                  <PlanDetailRailLine />
                  <PlanDetailTimeCard
                    travelTimeMinutes={content.travelTimeMinutes}
                    travelDistanceMeters={content.travelDistanceMeters}
                  />
                </>
              )}

              <PlanDetailRailBadge index={index} isLast={isLast} />
              <PlanDetailCard
                content={content}
                className={cn(!isLast && "mb-3")}
                rainAlternative={rainAlternatives?.get(content.contentId)}
              />
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
