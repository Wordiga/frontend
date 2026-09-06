"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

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
  /** 다중 선택된 카테고리 코드. 비어 있으면 "전체". */
  selectedCategoryCodes: string[];
  onCategoryToggle: (code: string) => void;
  onClearCategories: () => void;
}

const ALL_REGION_LABEL = "충남 전체";

/** 선택된 칩(전체 포함) 공통 스타일. Figma node-id=1861-17718. */
const CHIP_BASE =
  "text-body-medium flex h-9 shrink-0 items-center justify-center rounded-full px-4 py-2 whitespace-nowrap";
const CHIP_SELECTED = "bg-zinc-800 text-white hover:bg-zinc-800";
const CHIP_UNSELECTED = "border border-zinc-200 text-zinc-800 hover:bg-zinc-50";

export function PlanDesignHeader({
  sigunguList,
  selectedSigunguCode,
  onSigunguChange,
  activeTab,
  onTabChange,
  categories,
  selectedCategoryCodes,
  onCategoryToggle,
  onClearCategories,
}: Props) {
  // 지역을 고르면 팝오버를 닫아야 해서 열림 상태를 직접 들고 있습니다.
  const [isOpen, setIsOpen] = useState(false);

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

      {/* 활성 테마의 세부 카테고리(다중 선택). 추천 탭은 테마가 없어 표시하지 않습니다. */}
      {categories.length > 0 && (
        <div
          className="flex items-center gap-2 overflow-x-auto px-10 py-3"
          aria-label="카테고리"
        >
          <Button
            type="button"
            variant="ghost"
            onClick={onClearCategories}
            aria-current={
              selectedCategoryCodes.length === 0 ? "true" : undefined
            }
            className={cn(
              CHIP_BASE,
              selectedCategoryCodes.length === 0
                ? CHIP_SELECTED
                : CHIP_UNSELECTED,
            )}
          >
            전체
          </Button>

          {categories.map((category) => {
            const isSelected = selectedCategoryCodes.includes(category.code);

            return (
              <Button
                key={category.code}
                type="button"
                variant="ghost"
                onClick={() => onCategoryToggle(category.code)}
                aria-pressed={isSelected}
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
      )}
    </div>
  );
}
