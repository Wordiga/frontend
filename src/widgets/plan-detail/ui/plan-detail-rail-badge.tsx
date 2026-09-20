import { cn } from "@/shared/lib/utils";

interface Props {
  /** 0부터 시작하는 배열 인덱스. 배지에는 `index + 1`로 표시합니다. */
  index: number;
  /** 마지막 배지면 다음 배지로 이어지는 선을 그리지 않습니다. */
  isLast: boolean;
  /** `muted`(편집 모드)는 회색 배지 — 아직 확정된 순서가 아님을 나타냅니다. */
  tone?: "default" | "muted";
}

/**
 * 번호 배지 + 다음 배지까지 이어지는 세로선 (grid 1열, 28px 폭 기준).
 * 뷰 모드(`plan-detail-day-list.tsx`)와 편집 모드(`plan-detail-edit-days.tsx`)
 * 모두 콘텐츠 칸을 `grid-cols-[28px_1fr]`로 나눠 이 칸과 짝지어 쓰므로, grid
 * 기본 `align-items: stretch`로 카드(또는 콘텐츠 칸) 높이에 맞춰 이 칸도 늘어나고,
 * 그 안의 `flex-1` 선이 카드 높이·간격(`mb-3`)에 관계없이 다음 배지까지 정확히
 * 이어집니다 — JS로 높이를 측정할 필요가 없습니다.
 */
export function PlanDetailRailBadge({
  index,
  isLast,
  tone = "default",
}: Props) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          "m-2 flex size-7 shrink-0 translate-y-2 items-center justify-center rounded-full text-white",
          tone === "muted" ? "bg-zinc-300" : "bg-zinc-900",
        )}
      >
        <span className="text-body-small-bold leading-none!">{index + 1}</span>
      </div>
      {!isLast && <div className="w-[2px] flex-1 translate-y-2 bg-zinc-200" />}
    </div>
  );
}

/** 배지 없이 세로선만 잇는 칸 — 이동시간 배지처럼 번호가 없는 행에 씁니다. */
export function PlanDetailRailLine() {
  return (
    <div className="flex flex-col items-center">
      <div className="w-[2px] flex-1 translate-y-2 bg-zinc-200" />
    </div>
  );
}
