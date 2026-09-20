import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export type PlanDetailView = "map" | "proposal";

interface Props {
  active: PlanDetailView;
  onChange: (view: PlanDetailView) => void;
  /** 제안서가 하나도 없으면 "AI 제안서 보기" 탭을 비활성화합니다. */
  proposalDisabled: boolean;
}

/**
 * 지도/AI 제안서 뷰 전환 탭 (Figma "우측 탭 버튼 State").
 *
 * Figma를 실측해보니 밑줄 탭이 아니라, 각 탭이 자기 글자 폭만큼만 차지하고
 * 선택된 탭에 옅은 회색 알약(pill) 배경이 붙는 형태였습니다(왼쪽 정렬,
 * 균등폭 아님) — 그에 맞춰 다시 그렸습니다.
 *
 * "AI 제안서 보기"는 제안서가 하나도 없으면 비활성화됩니다(Figma의 "AI 제안서
 * 생성 전" 상태).
 */
export function PlanDetailViewTabs({
  active,
  onChange,
  proposalDisabled,
}: Props) {
  return (
    <nav
      className="flex w-full items-center gap-1 border-b border-zinc-100 p-3"
      aria-label="일정 화면 전환"
    >
      <Button
        type="button"
        variant="ghost"
        onClick={() => onChange("map")}
        aria-current={active === "map" ? "page" : undefined}
        className={cn(
          "text-body-small-bold h-auto w-auto rounded-lg px-4 py-2 text-zinc-300",
          active === "map" && "text-body-medium-bold bg-zinc-100 text-zinc-800",
        )}
      >
        지도 보기
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={proposalDisabled}
        onClick={() => onChange("proposal")}
        aria-current={active === "proposal" ? "page" : undefined}
        className={cn(
          "text-body-small-bold h-auto w-auto rounded-lg px-4 py-2 text-zinc-300",
          active === "proposal" &&
            "text-body-medium-bold bg-zinc-100 text-zinc-800",
          proposalDisabled && "text-zinc-300",
        )}
      >
        AI 제안서 보기
      </Button>
    </nav>
  );
}
