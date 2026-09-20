"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

import ChevronLeftIcon from "@/shared/assets/icons/chevron_left.svg?react";
import ChevronRightIcon from "@/shared/assets/icons/chevron_right.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Separator } from "@/shared/ui/separator";

import type {
  CodeName,
  SigunguArea,
} from "@/entities/tourism-content/model/types";

import { PLAN_TABS, type PlanTabId } from "../model/plan-tabs";

interface Props {
  sigunguList: SigunguArea[];
  /** `null`이면 "충남 전체". */
  selectedSigunguCode: string | null;
  onSigunguChange: (code: string | null) => void;
  activeTab: PlanTabId;
  onTabChange: (tab: PlanTabId) => void;
  /**
   * 활성 탭(테마)의 세부 카테고리 목록. 추천 탭처럼 테마가 없으면 빈 배열을
   * 넘기세요 — 칩 줄 자체를 그리지 않습니다.
   */
  categories: CodeName[];
  /** 단일 선택된 카테고리 코드. `null`이면 "전체". */
  selectedCategoryCode: string | null;
  onCategorySelect: (code: string) => void;
  onClearCategories: () => void;
}

const ALL_REGION_LABEL = "충남 전체";

/** 선택된 칩(전체 포함) 공통 스타일. Figma node-id=1861-17718. */
const CHIP_BASE =
  "text-body-medium flex h-9 shrink-0 items-center justify-center rounded-full px-4 py-2 whitespace-nowrap";
const CHIP_SELECTED = "bg-zinc-800 text-white hover:bg-zinc-800";
const CHIP_UNSELECTED = "border border-zinc-200 text-zinc-800 hover:bg-zinc-50";

/** 카테고리 칩 줄 버튼 클릭 시 한 번에 스크롤할 거리(px). */
const CATEGORY_SCROLL_DISTANCE = 320;

export function PlanDesignHeader({
  sigunguList,
  selectedSigunguCode,
  onSigunguChange,
  activeTab,
  onTabChange,
  categories,
  selectedCategoryCode,
  onCategorySelect,
  onClearCategories,
}: Props) {
  // 지역을 고르면 팝오버를 닫아야 해서 열림 상태를 직접 들고 있습니다.
  const [isOpen, setIsOpen] = useState(false);

  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateCategoryScrollState = useCallback(() => {
    const el = categoryScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = categoryScrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    // `categories`는 탭이 바뀔 때만 참조가 바뀌는 배열입니다(`useMemo`).
    // 같은 DOM 요소를 탭 사이에서 계속 재사용하므로, 이전 탭에서 스크롤한
    // 위치가 그대로 남아있지 않도록 탭이 바뀔 때 스크롤을 처음으로 되돌립니다.
    el.scrollLeft = 0;
    updateCategoryScrollState();

    el.addEventListener("scroll", updateCategoryScrollState);
    const resizeObserver = new ResizeObserver(updateCategoryScrollState);
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener("scroll", updateCategoryScrollState);
      resizeObserver.disconnect();
    };
  }, [categories, updateCategoryScrollState]);

  const scrollCategories = (direction: "left" | "right") => {
    categoryScrollRef.current?.scrollBy({
      left:
        direction === "left"
          ? -CATEGORY_SCROLL_DISTANCE
          : CATEGORY_SCROLL_DISTANCE,
      behavior: "smooth",
    });
  };

  const selectedName =
    sigunguList.find((area) => area.code === selectedSigunguCode)?.name ??
    ALL_REGION_LABEL;

  const handleSelect = (code: string | null) => {
    onSigunguChange(code);
    setIsOpen(false);
  };

  return (
    <div className="flex w-full flex-col bg-white">
      <div className="flex w-full items-center gap-3 pt-2 pl-10">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger
            className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-full px-4 py-2 hover:bg-zinc-50"
            aria-label="지역 선택"
          >
            <span className="text-body-medium text-zinc-800">
              {selectedName}
            </span>
            <ChevronDown className="size-4.5 text-zinc-800" />
          </PopoverTrigger>

          <PopoverContent align="start" className="w-56 p-2">
            <ul className="flex max-h-80 flex-col overflow-y-auto">
              {[{ code: null, name: ALL_REGION_LABEL }, ...sigunguList].map(
                (area) => (
                  <li key={area.code ?? "ALL"}>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => handleSelect(area.code)}
                      aria-current={
                        area.code === selectedSigunguCode ? "true" : undefined
                      }
                      className={cn(
                        "text-body-medium h-auto w-full justify-start rounded-md px-3 py-2 text-left text-zinc-800 hover:bg-zinc-50",
                        area.code === selectedSigunguCode &&
                          "text-body-medium-bold bg-zinc-50 hover:bg-zinc-50",
                      )}
                    >
                      {area.name}
                    </Button>
                  </li>
                ),
              )}
            </ul>
          </PopoverContent>
        </Popover>

        <Separator
          orientation="vertical"
          className="h-4 self-auto bg-zinc-200"
        />

        <nav className="flex min-w-0 flex-1 items-center" aria-label="테마">
          {PLAN_TABS.map((tab) => {
            const isActive = tab.id === activeTab;

            return (
              <Button
                key={tab.id}
                type="button"
                variant="ghost"
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className="h-auto min-w-0 flex-1 gap-0 rounded-none p-0"
              >
                <span
                  className={cn(
                    "text-body-medium p-3 text-center whitespace-nowrap text-zinc-400",
                    isActive &&
                      "text-body-medium-bold border-b-2 border-zinc-900 text-zinc-800",
                  )}
                >
                  {tab.label}
                </span>
              </Button>
            );
          })}
        </nav>
      </div>

      {/* 활성 테마의 세부 카테고리(단일 선택). 추천 탭은 테마가 없어 표시하지 않습니다. */}
      {categories.length > 0 && (
        <div className="relative px-10">
          {/*
           * 세로 패딩은 overflow-x-auto가 걸린 이 div 자신에게 줘야 합니다.
           * overflow-x를 auto로 두면 스펙상 overflow-y도 자동으로 auto가 돼서,
           * 패딩이 바깥 컨테이너에만 있으면 칩 높이(h-9)와 여백 없이 딱 맞아
           * 줄높이 오차·hover 시 미세한 확대분이 하단에서 잘려 보입니다.
           */}
          <div
            ref={categoryScrollRef}
            className="flex scrollbar-none items-center gap-2 overflow-x-auto py-3"
            role="radiogroup"
            aria-label="카테고리"
          >
            <Button
              type="button"
              variant="ghost"
              onClick={onClearCategories}
              role="radio"
              aria-checked={selectedCategoryCode === null}
              className={cn(
                CHIP_BASE,
                selectedCategoryCode === null ? CHIP_SELECTED : CHIP_UNSELECTED,
              )}
            >
              전체
            </Button>

            {categories.map((category) => {
              const isSelected = selectedCategoryCode === category.code;

              return (
                <Button
                  key={category.code}
                  type="button"
                  variant="ghost"
                  onClick={() => onCategorySelect(category.code)}
                  role="radio"
                  aria-checked={isSelected}
                  className={cn(
                    CHIP_BASE,
                    isSelected ? CHIP_SELECTED : CHIP_UNSELECTED,
                  )}
                >
                  {category.name}
                </Button>
              );
            })}
          </div>

          {/*
           * 화살표 버튼은 카테고리 스크롤 컨테이너와 형제(flex row)로 두지 않고
           * absolute 오버레이로 분리합니다. 같은 flex row에 두면 버튼이
           * 나타나거나 사라질 때 scrollDiv의 clientWidth가 버튼 폭만큼
           * 변하고, 그 변화가 ResizeObserver로 다시 감지돼 스크롤 가능
           * 범위 계산과 실제 이동 거리(CATEGORY_SCROLL_DISTANCE)가 흔들립니다.
           */}
          {canScrollLeft && (
            <Button
              type="button"
              variant="outline"
              size="icon-md"
              className="absolute top-1/2 left-2 z-10 size-9 translate-x-4 -translate-y-1/2 rounded-full shadow-sm"
              onClick={() => scrollCategories("left")}
              aria-label="이전 카테고리 보기"
            >
              <ChevronLeftIcon className="size-4! [&_path]:fill-zinc-800" />
            </Button>
          )}

          {canScrollRight && (
            <Button
              type="button"
              variant="outline"
              size="icon-md"
              className="absolute top-1/2 right-2 z-10 size-9 -translate-x-4 -translate-y-1/2 rounded-full shadow-sm"
              onClick={() => scrollCategories("right")}
              aria-label="다음 카테고리 보기"
            >
              <ChevronRightIcon className="size-4! [&_path]:fill-zinc-800" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
