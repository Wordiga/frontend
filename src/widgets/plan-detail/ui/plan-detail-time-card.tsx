import TimeIcon from "@/shared/assets/icons/time.svg?react";

interface Props {
  travelTimeMinutes: number;
  travelDistanceMeters: number | null;
}

/** 카드 사이 이동시간 표시 (Figma node-id=1649-11921의 "Time Card"). */
export function PlanDetailTimeCard({
  travelTimeMinutes,
  travelDistanceMeters,
}: Props) {
  const km =
    travelDistanceMeters !== null
      ? `${(travelDistanceMeters / 1000).toFixed(travelDistanceMeters < 1000 ? 1 : 0)}km`
      : null;

  return (
    <div className="flex items-center gap-2 py-2 pl-3.5">
      <div className="h-3 w-px bg-zinc-200" />
      <TimeIcon className="size-4 text-zinc-400" />
      <p className="text-body-small text-zinc-500">
        {travelTimeMinutes}분 이동
        {km && <span> · {km}</span>}
      </p>
    </div>
  );
}
