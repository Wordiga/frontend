"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

import type {
  SigunguArea,
  TourismListType,
} from "@/entities/tourism-content/model/types";

const ALL_REGION_LABEL = "전체";

/** 선택된 칩 공통 스타일. `plan-design-header.tsx`의 칩 스타일과 동일. */
const CHIP_BASE =
  "text-body-small-bold flex h-9 shrink-0 items-center justify-center rounded-full px-4 py-2 whitespace-nowrap";
const CHIP_SELECTED = "bg-zinc-800 text-white hover:bg-zinc-800";
const CHIP_UNSELECTED = "border border-zinc-200 text-zinc-800 hover:bg-zinc-50";

interface TypeTab {
  code: TourismListType;
  label: string;
}

/**
 * Figma(node-id=2490-13061) 실측 — 세 번째 탭은 디자인에도 한글 카피 없이
 * "SEASONAL" 그대로 적혀 있다(다른 둘은 번역됨). 지시서에 없는 카피를 임의로
 * 새로 짓지 않고 원문 그대로 둔다 — 나중에 한글 카피가 정해지면 label만 바꾸면 됨.
 */
const LIST_TYPE_TABS: readonly TypeTab[] = [
  { code: "POPULAR", label: "인기 장소" },
  { code: "PERSONALIZED", label: "추천 장소" },
  { code: "SEASONAL", label: "SEASONAL" },
];

interface RegionSelectProps {
  sigunguList: SigunguArea[];
  selectedSigunguCode: string | null;
  onSigunguChange: (code: string | null) => void;
}

/**
 * "장소 추가"/"숙소 변경" 모달의 시군구 필터(`plan-detail-add-content-modal.tsx`
 * 전용). Figma(node-id=2490-13061) 실측 결과 검색 입력과 같은 줄, 왼쪽에
 * 놓이므로 호출부가 검색 입력과 나란히 배치한다 — 트리거 높이(`h-10`)를 검색
 * 입력과 맞췄다.
 */
export function PlanDetailAddContentRegionSelect({
  sigunguList,
  selectedSigunguCode,
  onSigunguChange,
}: RegionSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedSigunguName =
    sigunguList.find((area) => area.code === selectedSigunguCode)?.name ??
    ALL_REGION_LABEL;

  const handleSelect = (code: string | null) => {
    onSigunguChange(code);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        className="flex h-10 shrink-0 items-center justify-center gap-1 rounded-lg border border-zinc-200 px-3 hover:bg-zinc-50"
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
                  onClick={() => handleSelect(area.code)}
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
  );
}

interface TypeTabsProps {
  activeListType: TourismListType;
  onListTypeChange: (type: TourismListType) => void;
}

/**
 * "장소 추가"/"숙소 변경" 모달의 인기/추천/시즌 정렬 탭(Figma
 * node-id=2490-13061 "categori" — 카테고리 칩을 대체함). `plan-design-header.tsx`의
 * 칩 스타일(`CHIP_BASE` 등)을 그대로 재사용한다.
 */
export function PlanDetailAddContentTypeTabs({
  activeListType,
  onListTypeChange,
}: TypeTabsProps) {
  return (
    <div
      className="flex items-center gap-2 overflow-x-auto pt-2 pb-4"
      role="radiogroup"
      aria-label="정렬"
    >
      {LIST_TYPE_TABS.map((tab) => {
        const isSelected = tab.code === activeListType;

        return (
          <Button
            key={tab.code}
            type="button"
            variant="ghost"
            onClick={() => onListTypeChange(tab.code)}
            role="radio"
            aria-checked={isSelected}
            className={cn(
              CHIP_BASE,
              isSelected ? CHIP_SELECTED : CHIP_UNSELECTED,
            )}
          >
            {tab.label}
          </Button>
        );
      })}
    </div>
  );
}
