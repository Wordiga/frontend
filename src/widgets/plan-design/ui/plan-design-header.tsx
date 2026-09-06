"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

import type { SigunguArea } from "@/entities/tourism-content/model/types";

import { PLAN_TABS, type PlanTabId } from "../model/plan-tabs";

interface Props {
  sigunguList: SigunguArea[];
  /** `null`이면 "충남 전체". */
  selectedSigunguCode: string | null;
  onSigunguChange: (code: string | null) => void;
  activeTab: PlanTabId;
  onTabChange: (tab: PlanTabId) => void;
}

const ALL_REGION_LABEL = "충남 전체";

export function PlanDesignHeader({
  sigunguList,
  selectedSigunguCode,
  onSigunguChange,
  activeTab,
  onTabChange,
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
    <div className="flex w-full items-center gap-3 bg-white pt-2 pl-10">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-full px-4 py-2 hover:bg-zinc-50"
          aria-label="지역 선택"
        >
          <span className="text-body-medium text-zinc-800">{selectedName}</span>
          <ChevronDown className="size-4.5 text-zinc-800" />
        </PopoverTrigger>

        <PopoverContent align="start" className="w-56 p-2">
          <ul className="flex max-h-80 flex-col overflow-y-auto">
            {[{ code: null, name: ALL_REGION_LABEL }, ...sigunguList].map(
              (area) => (
                <li key={area.code ?? "ALL"}>
                  <button
                    type="button"
                    onClick={() => handleSelect(area.code)}
                    aria-current={
                      area.code === selectedSigunguCode ? "true" : undefined
                    }
                    className={cn(
                      "text-body-medium w-full rounded-md px-3 py-2 text-left text-zinc-800 hover:bg-zinc-50",
                      area.code === selectedSigunguCode &&
                        "text-body-medium-bold bg-zinc-50",
                    )}
                  >
                    {area.name}
                  </button>
                </li>
              ),
            )}
          </ul>
        </PopoverContent>
      </Popover>

      <div className="h-4 w-px shrink-0 bg-zinc-200" />

      {/* 상세분류 칩(카테고리1~4)은 기획에서 관련분류체계를 받은 뒤 이 아래에 붙입니다. */}
      <nav
        className="flex min-w-0 flex-1 items-center"
        aria-label="콘텐츠 분류"
      >
        {PLAN_TABS.map((tab) => {
          const isActive = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className="flex min-w-0 flex-1 items-center justify-center"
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
            </button>
          );
        })}
      </nav>
    </div>
  );
}
