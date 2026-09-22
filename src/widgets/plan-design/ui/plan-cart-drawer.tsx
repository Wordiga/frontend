"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Inbox, Loader2 } from "lucide-react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import X from "@/shared/assets/icons/close.svg?react";
import Info from "@/shared/assets/icons/info_filled.svg?react";
import Plus from "@/shared/assets/icons/plus.svg?react";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import { usePlanCartStore } from "@/entities/tourism-content/model/plan-cart-store";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import {
  hasRequiredSearchCondition,
  toGeneratePlanRequest,
} from "@/features/generate-plan/lib/search-condition-mapper";
import type { WorkshopSearchCondition } from "@/features/generate-plan/model/types";
import { useGeneratePlan } from "@/features/generate-plan/model/use-generate-plan";

import { getPlanTabForTheme, PLAN_TABS } from "../model/plan-tabs";

import { PlanCartCard } from "./plan-cart-card";

interface Props {
  searchCondition: WorkshopSearchCondition;
  getRegionName: (content: TourismContentSummary) => string | null;
  /** 비로그인 상태에서 일정 생성을 눌렀을 때 (로그인 모달 열기). */
  onUnauthenticatedGenerate?: () => void;
}

/** 추천 탭은 그룹이 아니라 나머지 세 탭만 순서대로 보여줍니다. */
const CART_GROUP_TABS = PLAN_TABS.filter((tab) => tab.id !== "RECOMMENDED");

/**
 * 장바구니(내가 담은 장소) drawer. Figma node-id=1487-9828(담김)/1487-9776(빈 상태).
 *
 * 생성 성공 시 장바구니를 비우고 일정생성 결과 화면(`/plans/{planId}`)으로 이동합니다
 * (checklist/planning-design-pending.md B-15 해결). 전용 로딩 화면은 아직 없어
 * (일정생성 페이지 작업.txt에 "추후 디자인 수정 시 작업 예정" 명시) 대기 중에는
 * 기존처럼 drawer 안 스피너를 보여줍니다.
 */
export function PlanCartDrawer({
  searchCondition,
  getRegionName,
  onUnauthenticatedGenerate,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const items = usePlanCartStore((state) => state.items);
  const removeItem = usePlanCartStore((state) => state.removeItem);
  const clearAll = usePlanCartStore((state) => state.clearAll);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { mutate, isPending, isError, error, reset } = useGeneratePlan();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) reset(); // 다음에 열 때 이전 에러가 안 남도록
  };

  const handleGenerate = () => {
    if (!isAuthenticated) {
      onUnauthenticatedGenerate?.();
      return;
    }

    const request = toGeneratePlanRequest(
      searchCondition,
      items.map((item) => item.contentId),
    );
    if (request === null) return; // 버튼이 disabled라 사실상 도달하지 않음

    mutate(request, {
      onSuccess: (plan) => {
        clearAll();
        handleOpenChange(false);
        router.push(`/plans/${plan.planId}`);
      },
    });
  };

  const missingSearchCondition = !hasRequiredSearchCondition(searchCondition);
  // 로딩(isPending)으로 인한 비활성화는 정상 상태라 안내 대상이 아닙니다 —
  // 검색조건·담은 장소가 비어 생성 자체가 불가능한 경우에만 툴팁을 띄웁니다.
  const missingRequiredInput = items.length === 0 || missingSearchCondition;

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      swipeDirection="right"
      showSwipeHandle={false}
    >
      <DrawerTrigger render={<Button size="md" />}>
        <CalendarIcon />
        담은 장소 {items.length}
      </DrawerTrigger>

      <DrawerContent className="sm:[--drawer-content-width:412px]">
        <div className="flex shrink-0 items-center justify-end py-3 pr-4 pl-6">
          <DrawerTitle className="text-heading-small flex-1 text-zinc-900">
            내가 담은 장소
          </DrawerTitle>
          <DrawerClose
            aria-label="닫기"
            className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-zinc-50"
          >
            <X className="size-5 text-zinc-800" />
          </DrawerClose>
        </div>

        {isPending ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <Loader2 className="size-8 animate-spin text-zinc-400" />
            <p className="text-body-medium text-zinc-600">
              AI가 일정을 만들고 있어요.
              <br />
              최대 45초 정도 걸릴 수 있어요.
            </p>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6">
            <div className="flex shrink-0 items-start gap-1 rounded-lg bg-[#E4F5FD] p-3">
              <Info className="mt-0.5 size-4 shrink-0 text-[#3193CD] [&_path]:fill-[#3193CD]" />
              <p className="text-body-small text-[#3193CD]">
                담은 장소가 많을수록 AI가 더 적합한 일정을 세우는데 도움을 줄 수
                있습니다.
              </p>
            </div>

            {isError && (
              <p className="text-body-small shrink-0 text-destructive">
                {getApiErrorMessage(
                  error,
                  "일정을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.",
                )}
              </p>
            )}

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2">
                <div className="flex size-18 items-center justify-center rounded-full bg-zinc-100">
                  <Inbox className="size-8 text-zinc-400" />
                </div>
                <p className="text-body-medium text-center text-zinc-600">
                  아직 담은 장소가 없습니다.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4 pb-6">
                {CART_GROUP_TABS.map((tab) => {
                  const groupItems = items.filter(
                    (item) =>
                      getPlanTabForTheme(item.theme?.code ?? null) === tab.id,
                  );

                  return (
                    <div key={tab.id} className="flex flex-col gap-3">
                      <div className="text-body-small flex items-center gap-1">
                        <p className="text-zinc-600">{tab.label}</p>
                        <p
                          className={
                            groupItems.length > 0
                              ? "text-body-small-bold text-zinc-800"
                              : "text-body-small-bold text-zinc-400"
                          }
                        >
                          {groupItems.length}
                        </p>
                      </div>

                      {groupItems.length > 0 && (
                        <div className="flex flex-col gap-3">
                          {groupItems.map((item) => (
                            <PlanCartCard
                              key={item.contentId}
                              content={item}
                              regionName={getRegionName(item)}
                              onRemove={removeItem}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="shrink-0 px-6 py-4">
          <Tooltip>
            <TooltipTrigger render={<span className="block w-full" />}>
              <Button
                size="lg"
                className="h-12 w-full"
                disabled={missingRequiredInput || isPending}
                onClick={handleGenerate}
              >
                <Plus className="size-5" />
                이대로 일정 생성하기
              </Button>
            </TooltipTrigger>
            {missingRequiredInput && (
              <TooltipContent side="top">
                일정 생성을 위해 워크샵 조건(월, 숙박, 인원) 및 방문 장소를 1곳
                이상 선택해 주세요.
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
