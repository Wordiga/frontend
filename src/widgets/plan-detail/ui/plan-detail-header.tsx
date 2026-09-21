import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import Pencil from "@/shared/assets/icons/pencil.svg?react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

import { usePatchPlan } from "@/entities/plan/api/plan-queries";
import type { PlanDetailResponse } from "@/entities/plan/model/types";
import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content/model/types";

import {
  countTotalContents,
  findAccommodation,
  formatCurrencyAmount,
  formatPeriodLabel,
} from "../model/plan-detail-helpers";

import { PlanDetailProposalButton } from "./plan-detail-proposal-button";
import { PlanDetailTitleMenu } from "./plan-detail-title-menu";

interface Props {
  plan: PlanDetailResponse;
  onCreateProposal?: () => void;
  /** AI 서버가 응답할 때까지 버튼을 로딩 상태로 바꿉니다(일정생성 페이지 작업.txt
   * "버튼 내부에 로딩 아이콘 추가 ... 진행률은 %로 안 되면 로딩 아이콘으로 대체"). */
  isCreatingProposal?: boolean;
  onEnterEdit?: () => void;
}

/** 제목 인라인 수정. `PATCH /api/v1/plans/{planId}`(api-spec.md 10)로 저장합니다. */
function PlanDetailTitleEditor({
  plan,
  onDone,
}: {
  plan: PlanDetailResponse;
  onDone: () => void;
}) {
  const [value, setValue] = useState(plan.title);
  const { mutate, isPending } = usePatchPlan(plan.planId);

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || trimmed === plan.title) {
      onDone();
      return;
    }
    mutate({ title: trimmed }, { onSuccess: onDone });
  };

  return (
    <div className="flex h-8 flex-1 items-center gap-2">
      <Input
        autoFocus
        value={value}
        disabled={isPending}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
          if (event.key === "Escape") onDone();
        }}
        // ⚠️ h-8·py-0으로 평소 h1+메뉴 버튼 줄(icon-md 버튼의 size-8 =
        // 32px)과 높이를 맞춥니다 — 예전엔 h-auto+py-1이라 heading-small
        // 폰트 때문에 이 줄이 더 커져서, 이름 수정 진입/종료마다
        // titleRowRef 높이가 바뀌어 아래 메타 블록·스크롤 접힘 기준선이
        // 같이 밀렸습니다.
        className="text-heading-small h-8 flex-1 px-2 py-0"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-md"
        aria-label="저장"
        disabled={isPending}
        onClick={submit}
        className="rounded-full"
      >
        <Check className="color-keep size-5 fill-none" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-md"
        aria-label="취소"
        disabled={isPending}
        onClick={onDone}
        className="rounded-full"
      >
        <X className="size-5" />
      </Button>
    </div>
  );
}

/** 컴팩트 줄이 나타날 때 쓰는 등장 트랜지션 —
 * `plan-detail-add-content-modal.tsx`의 `REVEAL_TRANSITION`과 같은 스타일. */
const COMPACT_ROW_TRANSITION = {
  type: "spring",
  bounce: 0,
  visualDuration: 0.22,
} as const;

/**
 * 상단 헤더 (Figma node-id=1761-13788 "기본", 스크롤 고정은 node-id=1649-15484
 * "스크롤 시 헤더 고정").
 *
 * `sticky top-16`으로 고정되고, 스크롤하면 컴팩트 줄(축약 "AI 제안서 생성"+
 * "편집")이 나타납니다. 전환 시점은 고정 픽셀 값이 아니라 `titleRowRef`/
 * `metaRef`의 실제 DOM 위치로 계산합니다 — 고정값을 쓰면 메타 블록·"1일차"
 * 편집 버튼이 다 가려지기 전에 컴팩트 줄이 겹쳐 보이는 문제가 있었습니다.
 *
 * ⚠️ "편집" 버튼은 펼친 상태에서는 이 헤더 안에 없고 "1일차" 제목 옆에
 * 있습니다(`plan-detail-day-list.tsx`의 `headingAction`). 접혔을 때만
 * 헤더 쪽에도 나타납니다.
 *
 * "AI 제안서 생성" 버튼은 펼친/접힌 헤더 둘 다 같은 `PlanDetailProposalButton`을
 * 쓰고, `plan.proposal`이 생기면 자동으로 "AI 제안서 다운로드" 버튼(PDF/DOCX
 * 드롭다운)으로 바뀝니다.
 */
export function PlanDetailHeader({
  plan,
  onCreateProposal,
  isCreatingProposal = false,
  onEnterEdit,
}: Props) {
  const [isRenaming, setIsRenaming] = useState(false);
  const contentCount = countTotalContents(plan.days);
  const accommodation = findAccommodation(plan.days);
  const totalAmount = formatCurrencyAmount(
    plan.estimatedBudget?.totalAmount ?? null,
  );
  const perPersonAmount = formatCurrencyAmount(
    plan.estimatedBudget?.perPersonAmount ?? null,
  );

  // `titleRowRef`는 컴팩트 줄을 제외한 제목 줄만 가리켜야 합니다 — 컴팩트
  // 줄까지 포함하면 그게 나타날 때 자기 높이가 늘어나 기준선이 같이
  // 밀리는 피드백 루프가 생깁니다.
  const titleRowRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const titleRow = titleRowRef.current;
    const meta = metaRef.current;
    if (!titleRow || !meta) return;

    // `metaBottom`은 스크롤할수록 줄어드는 값이라, 기준선을 `titleRow`
    // 바닥보다 낮게(더하지 말고 빼서) 당겨야 더 많이 스크롤해야 접힙니다 —
    // 반대로 더하면 메타 블록·1일차 편집 버튼이 다 가려지기 전에 일찍
    // 접힙니다. 72px = 부모 gap-8(32px) + 1일차 줄 높이(≈33px) 여유분.
    const COLLAPSE_MARGIN_PX = 72;
    // 경계 바로 위에서 스크롤이 위아래로 살짝만 흔들려도 반복 토글되지
    // 않도록 접힘→펼침 쪽에만 약간의 여유를 더 둡니다.
    const HYSTERESIS_PX = 12;
    let rafId: number | null = null;

    const check = () => {
      rafId = null;
      const collapseLine =
        titleRow.getBoundingClientRect().bottom - COLLAPSE_MARGIN_PX;
      const metaBottom = meta.getBoundingClientRect().bottom;
      setIsCollapsed((prev) =>
        prev
          ? metaBottom <= collapseLine + HYSTERESIS_PX
          : metaBottom <= collapseLine,
      );
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(check);
    };

    // 새로고침으로 이미 스크롤된 상태로 열렸을 수도 있어 초기값도 확인합니다
    // — 이펙트 본문에서 곧장 `setState`를 부르면 캐스케이드 렌더링을 경고하는
    // 린트 규칙이 있어, 스크롤 이벤트와 동일하게 `requestAnimationFrame`으로
    // 한 프레임 미룹니다.
    rafId = requestAnimationFrame(check);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, []);

  // ⚠️ 아래 두 블록을 감싸는 별도 div를 두지 마세요 — sticky는 부모 높이
  // 안에서만 고정되는데, 감싸는 div가 짧으면 스크롤하다 제목 줄까지 같이
  // 사라집니다. `PlanDetailSection`의 키 큰 목록 칸에 형제로 직접 얹어야
  // 그 칸 전체 높이를 기준으로 고정됩니다.
  return (
    <>
      <div className="sticky top-16 z-20 -mx-10 w-[calc(100%+5rem)] bg-white px-10 pt-4 pb-4">
        <div ref={titleRowRef}>
          {isRenaming ? (
            <PlanDetailTitleEditor
              plan={plan}
              onDone={() => setIsRenaming(false)}
            />
          ) : (
            <div className="flex h-8 min-w-0 flex-1 items-center justify-between gap-2">
              <h1 className="text-heading-small truncate text-zinc-900">
                {plan.title}
              </h1>
              <PlanDetailTitleMenu onRename={() => setIsRenaming(true)} />
            </div>
          )}
        </div>
        {/* 제안서 생성 후엔 편집 불가라 "편집" 버튼을 숨깁니다. ⚠️ `absolute`로
            문서 흐름 밖에 둬야 합니다 — flex 흐름 안에 있으면 마운트돼 있는
            동안(퇴장 애니메이션 몇십 ms 포함) 항상 sticky 박스 자체의 문서
            높이를 키워서 그 아래 메타 블록을 밀어내는데, 애니메이션 길이를
            아무리 줄여도 그 몇십 ms보다 빠르게 스크롤하면 제목-메타 사이에
            순간적으로 빈 틈이 보입니다. */}
        <AnimatePresence>
          {isCollapsed && (
            <motion.div
              key="compact-actions"
              initial={{ opacity: 0, transform: "translateY(-6px)" }}
              animate={{
                opacity: 1,
                transform: "translateY(0px)",
                transition: COMPACT_ROW_TRANSITION,
              }}
              exit={{
                opacity: 0,
                transform: "translateY(-6px)",
                transition: { duration: 0.08 },
              }}
              className="absolute inset-x-0 top-full flex min-w-0 items-center justify-between gap-2 bg-white px-10 pb-2 shadow-[0_1px_0_0] shadow-zinc-100"
            >
              <PlanDetailProposalButton
                proposal={plan.proposal}
                isCreatingProposal={isCreatingProposal}
                onCreateProposal={onCreateProposal}
                className="h-10"
              />
              {!plan.proposal && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  className="h-10"
                  onClick={onEnterEdit}
                >
                  <Pencil className="size-4" />
                  편집
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* sticky가 아닌 일반 흐름 콘텐츠라 스크롤하면 위 sticky 줄 아래로
          가려집니다(애니메이션 없음). ⚠️ `-mt-8`은 `PlanDetailSection` 부모의
          `gap-8`을 상쇄해서 sticky 줄과의 간격을 16px(그 줄 자체 `pb-4`)로
          맞추는 용도입니다 — 지우면 위 제목 줄과 이 블록 사이가 32px로
          벌어집니다. */}
      <div
        ref={metaRef}
        className="-mx-10 -mt-4 flex w-[calc(100%+5rem)] flex-col gap-4 bg-white px-10 pb-4"
      >
        <div className="text-body-small flex flex-col gap-1.5 text-zinc-600">
          <div className="flex items-center gap-1">
            <span>{formatPeriodLabel(plan.visitMonth, plan.stayDays)}</span>
            <span>·</span>
            <span>{plan.participantCount}명</span>
            <span>·</span>
            <span>{contentCount}개의 장소</span>
          </div>

          {totalAmount && (
            <div className="flex items-center gap-1">
              <span className="text-zinc-500">예상 비용</span>
              <span className="text-body-small-bold text-zinc-700">
                {totalAmount}
              </span>
              {perPersonAmount && (
                <>
                  <span>·</span>
                  <span>1인당 {perPersonAmount}</span>
                </>
              )}
            </div>
          )}

          {accommodation && (
            <div className="flex items-center gap-1">
              <span className="text-zinc-500">
                {/* {CONTENT_TYPE_LABEL[accommodation.contentTypeId ?? ""] ??
                  "숙소"} */}
                숙소
              </span>
              <span>{accommodation.title}</span>
            </div>
          )}
        </div>

        <PlanDetailProposalButton
          proposal={plan.proposal}
          isCreatingProposal={isCreatingProposal}
          onCreateProposal={onCreateProposal}
          className="self-start"
        />
      </div>
    </>
  );
}
