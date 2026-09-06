import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export type PlanDetailView = "map" | "proposal";

interface Props {
  active: PlanDetailView;
  onChange: (view: PlanDetailView) => void;
  /** 제안서가 하나도 없으면 "AI 제안서 보기" 탭을 비활성화합니다. */
  proposalDisabled: boolean;
}

const TAB_BASE =
  "h-auto min-w-0 flex-1 gap-0 rounded-none p-0 disabled:cursor-not-allowed";
const LABEL_BASE =
  "text-body-medium p-3 text-center whitespace-nowrap text-zinc-400";
const LABEL_ACTIVE =
  "text-body-medium-bold border-b-2 border-zinc-900 text-zinc-800";
const LABEL_DISABLED = "text-zinc-300";

/**
 * 지도/AI 제안서 뷰 전환 탭 (Figma "우측 탭 버튼 State"). 스타일은 기존
 * `plan-design-header.tsx`의 테마 탭과 같은 밑줄 탭 패턴을 재사용합니다.
 *
 * "AI 제안서 보기"는 제안서가 하나도 없으면 비활성화됩니다(Figma의 "AI 제안서
 * 생성 전" 상태). Phase 9(AI 제안서 뷰어)까지는 이 값이 항상 `true`라 실제로는
 * 눌리지 않습니다.
 */
export function PlanDetailViewTabs({
  active,
  onChange,
  proposalDisabled,
}: Props) {
  return (
    <nav
      className="flex w-full items-center border-b border-zinc-100"
      aria-label="일정 화면 전환"
    >
      <Button
        type="button"
        variant="ghost"
        onClick={() => onChange("map")}
        aria-current={active === "map" ? "page" : undefined}
        className={TAB_BASE}
      >
        <span className={cn(LABEL_BASE, active === "map" && LABEL_ACTIVE)}>
          지도 보기
        </span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={proposalDisabled}
        onClick={() => onChange("proposal")}
        aria-current={active === "proposal" ? "page" : undefined}
        className={TAB_BASE}
      >
        <span
          className={cn(
            LABEL_BASE,
            active === "proposal" && LABEL_ACTIVE,
            proposalDisabled && LABEL_DISABLED,
          )}
        >
          AI 제안서 보기
        </span>
      </Button>
    </nav>
  );
}
