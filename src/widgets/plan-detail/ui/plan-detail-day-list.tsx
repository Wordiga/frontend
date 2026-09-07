import type { ReactNode } from "react";

import type { PlanDay } from "@/entities/plan/model/types";

import { PlanDetailCard } from "./plan-detail-card";
import { PlanDetailTimeCard } from "./plan-detail-time-card";

interface Props {
  day: PlanDay;
  /** 스크롤로 이 일자가 상단에 걸렸는지 관찰하는 콜백 ref (`useActiveDay`). */
  headingRef?: (element: HTMLHeadingElement | null) => void;
  /** 일자 제목 옆에 붙일 내용. 첫 일자에만 "편집" 버튼을 붙이는 데 씁니다
   * (`plan-detail-section.tsx`, `plan-detail-header.tsx` docstring 참고). */
  headingAction?: ReactNode;
}

/**
 * 일자 하나 (Figma node-id=1649-11921 "Day List"). 카드 사이사이에 이동시간을 넣습니다.
 *
 * 번호 배지는 카드 테두리 **밖** 왼쪽에 별도로 그립니다 — Figma를 실측해보니
 * 배지가 카드와 같은 테두리 상자 안에 있지 않고, 카드 왼쪽에 간격을 두고
 * 떨어져 있어 아래로 쭉 이어지는 "타임라인" 느낌을 줍니다. 카드 사이 이동시간
 * 배지(`PlanDetailTimeCard`)도 이 번호 배지와 같은 왼쪽 위치에서 시작해
 * 세로 줄이 자연스럽게 이어지는 것처럼 보입니다.
 */
export function PlanDetailDayList({ day, headingRef, headingAction }: Props) {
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

      <div className="flex flex-col gap-3">
        {day.contents.map((content, index) => (
          <div key={content.contentId} className="flex flex-col">
            {index > 0 && content.travelTimeMinutes !== null && (
              <PlanDetailTimeCard
                travelTimeMinutes={content.travelTimeMinutes}
                travelDistanceMeters={content.travelDistanceMeters}
              />
            )}
            <div className="flex w-full items-start gap-3">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white">
                <span className="text-body-small-bold">{index + 1}</span>
              </div>
              <PlanDetailCard content={content} className="flex-1" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
