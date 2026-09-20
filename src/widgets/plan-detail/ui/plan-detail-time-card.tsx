import Car from "@/shared/assets/icons/car.svg?react";

interface Props {
  travelTimeMinutes: number;
  travelDistanceMeters: number | null;
}

/**
 * 카드 사이 이동시간 표시 (Figma node-id=1649-11921의 "Time Card").
 *
 * Figma 실측 결과 테두리 있는 알약(pill) 모양이고, 왼쪽 끝이 위아래 카드의
 * 번호 배지와 같은 위치에서 시작합니다 — 배지 칸이 그대로 아래로 이어지는
 * 느낌을 주는 디자인이라, 여기에 별도 들여쓰기를 주지 않습니다
 * (`plan-detail-day-list.tsx`에서 배지·카드와 같은 레벨로 렌더링).
 */
export function PlanDetailTimeCard({
  travelTimeMinutes,
  travelDistanceMeters,
}: Props) {
  const km =
    travelDistanceMeters !== null
      ? `${(travelDistanceMeters / 1000).toFixed(travelDistanceMeters < 1000 ? 1 : 0)}km`
      : null;

  return (
    <div className="flex w-full py-2">
      <div className="text-body-small z-10 inline-flex -translate-x-12 -translate-y-1.5 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-zinc-500">
        <Car className="size-4 [&_path]:fill-zinc-500" />
        <span>
          {travelTimeMinutes}분 이동
          {km && <span> · {km}</span>}
        </span>
      </div>
    </div>
  );
}
