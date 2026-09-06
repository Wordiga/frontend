"use client";

import { useState } from "react";
import { Inbox, Info, Loader2, Plus, X } from "lucide-react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";

import { useAuthStore } from "@/entities/auth/model/auth-store";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import {
  hasRequiredSearchCondition,
  toGeneratePlanRequest,
} from "@/features/generate-plan/lib/search-condition-mapper";
import type { WorkshopSearchCondition } from "@/features/generate-plan/model/types";
import { useGeneratePlan } from "@/features/generate-plan/model/use-generate-plan";

import { usePlanCartStore } from "../model/plan-cart-store";
import { getPlanTabForContentType, PLAN_TABS } from "../model/plan-tabs";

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
 * 생성 성공 후 결과를 보여줄 "내 일정" 화면이 아직 없어(docs/todo/ai-plan-proposal-frontend.md),
 * drawer 안에서 간단한 완료 안내만 보여주고 닫습니다 → checklist/planning-design-pending.md B-15.
 */
export function PlanCartDrawer({
  searchCondition,
  getRegionName,
  onUnauthenticatedGenerate,
}: Props) {
  const [open, setOpen] = useState(false);
  const items = usePlanCartStore((state) => state.items);
  const removeItem = usePlanCartStore((state) => state.removeItem);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { mutate, isPending, isError, error, isSuccess, data, reset } =
    useGeneratePlan();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) reset(); // 다음에 열 때 이전 생성 결과·에러가 안 남도록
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

    mutate(request);
  };

  const missingSearchCondition = !hasRequiredSearchCondition(searchCondition);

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

        {isSuccess && data ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
            <p className="text-body-large-bold text-zinc-900">
              일정이 생성되었습니다!
            </p>
            <p className="text-body-medium text-zinc-500">
              {data.title} · {data.startDate} ~ {data.endDate}
            </p>
          </div>
        ) : isPending ? (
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
            <div className="flex shrink-0 items-start gap-1 rounded-lg bg-zinc-50 p-3">
              <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />
              <p className="text-body-small text-zinc-600">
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
                      getPlanTabForContentType(item.contentTypeId) === tab.id,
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
          {isSuccess ? (
            <Button
              size="lg"
              className="h-12 w-full"
              onClick={() => handleOpenChange(false)}
            >
              확인
            </Button>
          ) : (
            <Button
              size="lg"
              className="h-12 w-full"
              disabled={
                items.length === 0 || isPending || missingSearchCondition
              }
              onClick={handleGenerate}
            >
              <Plus className="size-5" />
              이대로 일정 생성하기
            </Button>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
