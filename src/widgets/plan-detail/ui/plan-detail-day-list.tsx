import type { PlanDay } from "@/entities/plan/model/types";

import { PlanDetailCard } from "./plan-detail-card";
import { PlanDetailTimeCard } from "./plan-detail-time-card";

interface Props {
  day: PlanDay;
  /** 스크롤로 이 일자가 상단에 걸렸는지 관찰하는 콜백 ref (`useActiveDay`). */
  headingRef?: (element: HTMLHeadingElement | null) => void;
}

/**
 * 일자 하나 (Figma node-id=1649-11921 "Day List"). 카드 사이사이에 이동시간을 넣습니다.
 *
 * ⚠️ 편집(순서변경·추가·삭제) 진입 버튼은 다음 phase(일정 편집 모드)에서 붙입니다.
 */
export function PlanDetailDayList({ day, headingRef }: Props) {
  return (
    <section className="flex w-full flex-col gap-3">
      <h2
        ref={headingRef}
        data-day-number={day.dayNumber}
        className="text-heading-small text-zinc-900"
      >
        {day.dayNumber}일차
      </h2>

      <div className="flex flex-col gap-3">
        {day.contents.map((content, index) => (
          <div key={content.contentId} className="flex flex-col">
            {index > 0 && content.travelTimeMinutes !== null && (
              <PlanDetailTimeCard
                travelTimeMinutes={content.travelTimeMinutes}
                travelDistanceMeters={content.travelDistanceMeters}
              />
            )}
            <PlanDetailCard content={content} index={index + 1} />
          </div>
        ))}
      </div>
    </section>
  );
}
