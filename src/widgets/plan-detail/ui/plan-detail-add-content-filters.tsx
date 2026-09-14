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
  TourismThemeCode,
} from "@/entities/tourism-content/model/types";

interface ThemeTab {
  code: TourismThemeCode;
  label: string;
}

/**
 * `plan-design-header.tsx`(`/plan` 화면)의 테마 탭과 같은 코드 체계지만, 이
 * 모달엔 숙소 탭이 없다 — "장소 추가"는 숙소를 이 모달이 아니라 "숙소 변경"
 * 모달에서만 다루기 때문(2026-09-15 필터 추가 작업 결정,
 * `docs/plan-detail-handoff.md` 참고). `widgets/plan-design/model/plan-tabs.ts`의
 * `PLAN_TABS`는 형제 슬라이스라 import할 수 없어 여기 따로 선언한다.
 */
const ADD_MODE_THEME_TABS: readonly ThemeTab[] = [
  { code: "ATTRACTION_EXPERIENCE", label: "관광지/체험" },
  { code: "FOOD_CAFE", label: "맛집/카페" },
];

const ALL_REGION_LABEL = "전체";

/** 선택된 칩(전체 포함) 공통 스타일. `plan-design-header.tsx`의 칩 스타일과 동일. */
const CHIP_BASE =
  "text-body-medium flex h-9 shrink-0 items-center justify-center rounded-full px-4 py-2 whitespace-nowrap";
const CHIP_SELECTED = "bg-zinc-800 text-white hover:bg-zinc-800";
const CHIP_UNSELECTED = "border border-zinc-200 text-zinc-800 hover:bg-zinc-50";

interface Props {
  sigunguList: SigunguArea[];
  selectedSigunguCode: string | null;
  onSigunguChange: (code: string | null) => void;
  mode: "add" | "accommodation";
  /** add 모드에서만 쓰입니다. */
  activeTheme: TourismThemeCode;
  onThemeChange: (theme: TourismThemeCode) => void;
  /** add 모드는 `activeTheme`의 카테고리, accommodation 모드는 숙소 카테고리. */
  categories: CodeName[];
  selectedCategoryCode: string | null;
  onCategorySelect: (code: string) => void;
  onClearCategories: () => void;
}

/**
 * "장소 추가"/"숙소 변경" 모달의 시군구·테마·카테고리 필터
 * (`plan-detail-add-content-modal.tsx` 전용, 2026-09-15 추가). Figma 목업이
 * 없어 `/plan`(plan-design) 화면의 같은 필터 UI를 이 모달 폭(486px)에 맞게
 * 새로 옮겨 왔다 — `plan-design-header.tsx`를 형제 슬라이스라 직접 import할 수
 * 없어 로직만 참고해 다시 작성함.
 */
export function PlanDetailAddContentFilters({
  sigunguList,
  selectedSigunguCode,
  onSigunguChange,
  mode,
  activeTheme,
  onThemeChange,
  categories,
  selectedCategoryCode,
  onCategorySelect,
  onClearCategories,
}: Props) {
  const [isSigunguOpen, setIsSigunguOpen] = useState(false);

  const selectedSigunguName =
    sigunguList.find((area) => area.code === selectedSigunguCode)?.name ??
    ALL_REGION_LABEL;

  const handleSigunguSelect = (code: string | null) => {
    onSigunguChange(code);
    setIsSigunguOpen(false);
  };

  return (
    <div className="flex shrink-0 flex-col gap-2 px-4">
      <div className="flex items-center gap-2">
        <Popover open={isSigunguOpen} onOpenChange={setIsSigunguOpen}>
          <PopoverTrigger
            className="flex h-8 shrink-0 items-center justify-center gap-1 rounded-full border border-zinc-200 px-3 hover:bg-zinc-50"
            aria-label="지역 선택"
          >
            <span className="text-body-small text-zinc-800">
              {selectedSigunguName}
            </span>
            <ChevronDown className="size-4 text-zinc-800" />
          </PopoverTrigger>

          <PopoverContent align="start" className="w-48 p-2">
            <ul className="flex max-h-72 flex-col overflow-y-auto">
              {[{ code: null, name: ALL_REGION_LABEL }, ...sigunguList].map(
                (area) => (
                  <li key={area.code ?? "ALL"}>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => handleSigunguSelect(area.code)}
                      aria-current={
                        area.code === selectedSigunguCode ? "true" : undefined
                      }
                      className={cn(
                        "text-body-small h-auto w-full justify-start rounded-md px-3 py-2 text-left text-zinc-800 hover:bg-zinc-50",
                        area.code === selectedSigunguCode &&
                          "text-body-small-bold bg-zinc-50 hover:bg-zinc-50",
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

        {mode === "add" && (
          <>
            <Separator orientation="vertical" className="h-4 bg-zinc-200" />

            <nav className="flex items-center gap-1" aria-label="테마">
              {ADD_MODE_THEME_TABS.map((tab) => {
                const isActive = tab.code === activeTheme;

                return (
                  <Button
                    key={tab.code}
                    type="button"
                    variant="ghost"
                    onClick={() => onThemeChange(tab.code)}
                    aria-current={isActive ? "page" : undefined}
                    className="h-auto gap-0 rounded-none p-0"
                  >
                    <span
                      className={cn(
                        "text-body-small px-2 py-1.5 whitespace-nowrap text-zinc-400",
                        isActive &&
                          "text-body-small-bold border-b-2 border-zinc-900 text-zinc-800",
                      )}
                    >
                      {tab.label}
                    </span>
                  </Button>
                );
              })}
            </nav>
          </>
        )}
      </div>

      {categories.length > 0 && (
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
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
      )}
    </div>
  );
}
