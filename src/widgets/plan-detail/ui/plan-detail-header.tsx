import { useEffect, useState } from "react";
import { Check, Loader2, Pencil, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/shared/lib/utils";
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
    <div className="flex flex-1 items-center gap-2">
      <Input
        autoFocus
        value={value}
        disabled={isPending}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
          if (event.key === "Escape") onDone();
        }}
        className="text-heading-large h-auto flex-1 px-2 py-1"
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
        <Check className="size-5" />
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

/** 전역 `MainHeader`(`sticky top-0 h-16`) 높이. 이 값만큼 스크롤하면 헤더를 접습니다. */
const MAIN_HEADER_HEIGHT = 64;

/**
 * 상단 헤더 (Figma node-id=1761-13788 "기본", 스크롤 고정은 node-id=1649-15484
 * "스크롤 시 헤더 고정").
 *
 * 전역 헤더 바로 아래(`sticky top-16`)에 고정되고, 그 아래로 스크롤하면 기간·
 * 인원·비용·숙소 줄과 전체폭 "AI 제안서 생성" 버튼을 접습니다 — `tourism-content-
 * detail-header.tsx`와 같은 이유로 `IntersectionObserver`(`useIsOutOfView`) 대신
 * 스크롤 리스너를 씁니다: 이 헤더 자체가 sticky라 그 안에 있는 요소를 관찰하면
 * 한 번 고정된 뒤로는 뷰포트 기준 위치가 그대로 얼어붙어(그래서 벗어났는지 다시
 * 판단이 안 됨) 옵저버가 더 이상 반응하지 않습니다.
 *
 * ⚠️ **"편집" 버튼은 기본(펼친) 상태에서는 이 헤더 안에 없습니다.** Figma를
 * 실측해보니 기본 상태의 헤더에는 제목/메뉴와 전체폭 "AI 제안서 생성" 버튼만
 * 있고, "편집"은 "1일차" 제목 옆에 별도로 붙어 있습니다(`plan-detail-day-
 * list.tsx`의 `headingAction`, `plan-detail-section.tsx`가 첫 번째 일자에만
 * 넘김). 스크롤로 헤더가 접히면 그때는 이 헤더 제목 줄 오른쪽에 "AI 제안서
 * 생성"(축약)과 "편집"이 같이 나타납니다 — "1일차" 옆 버튼은 이 시점엔 이미
 * 스크롤로 화면 밖으로 나가 있어 겹치지 않습니다.
 */
export function PlanDetailHeader({
  plan,
  onCreateProposal,
  isCreatingProposal = false,
  onEnterEdit,
}: Props) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const contentCount = countTotalContents(plan.days);
  const accommodation = findAccommodation(plan.days);
  const totalAmount = formatCurrencyAmount(
    plan.estimatedBudget?.totalAmount ?? null,
  );
  const perPersonAmount = formatCurrencyAmount(
    plan.estimatedBudget?.perPersonAmount ?? null,
  );

  useEffect(() => {
    let rafId: number | null = null;

    const checkScroll = () => {
      rafId = null;
      setIsCollapsed(window.scrollY > MAIN_HEADER_HEIGHT);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(checkScroll);
    };

    checkScroll(); // 새로고침으로 이미 스크롤된 상태로 열렸을 수도 있어 초기값도 확인
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={cn(
        "sticky top-16 z-20 -mx-10 flex w-[calc(100%+5rem)] flex-col gap-4 bg-white px-10 py-4 transition-shadow",
        isCollapsed && "shadow-[0_1px_0_0] shadow-zinc-100",
      )}
    >
      <div className="flex flex-col gap-4">
        {isRenaming ? (
          <PlanDetailTitleEditor
            plan={plan}
            onDone={() => setIsRenaming(false)}
          />
        ) : (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <h1 className="text-heading-small truncate text-zinc-900">
              {plan.title}
            </h1>
            <PlanDetailTitleMenu onRename={() => setIsRenaming(true)} />
          </div>
        )}
        {/* 접힌 상태에서만 이 자리에 "AI 제안서 생성"(축약)+"편집"이 나타남 —
            펼친 상태의 이 둘은 각각 아래 전체폭 버튼과 "1일차" 옆으로 자리를
            옮깁니다(위 docstring 참고). */}
        {isCollapsed && (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <Button
              type="button"
              size="md"
              disabled={isCreatingProposal}
              onClick={onCreateProposal}
            >
              {isCreatingProposal ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {isCreatingProposal ? "AI 제안서 생성 중" : "AI 제안서 생성"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onEnterEdit}
            >
              <Pencil className="size-4" />
              편집
            </Button>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            key="meta"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4">
              <div className="text-body-small flex flex-col gap-1.5 text-zinc-600">
                <div className="flex items-center gap-1">
                  <span>
                    {formatPeriodLabel(plan.visitMonth, plan.stayDays)}
                  </span>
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

              <Button
                type="button"
                size="md"
                className="w-full"
                disabled={isCreatingProposal || !!plan.proposal}
                onClick={onCreateProposal}
              >
                {isCreatingProposal ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                AI 제안서 생성
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
