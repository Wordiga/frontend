"use client";

import { useState } from "react";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Separator } from "@/shared/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { STAY_TYPE_OPTIONS } from "../model/options";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

import { DateSelectPanel } from "./date-select-panel";
import { PeopleSelectPanel } from "./people-select-panel";

const STAY_TYPE_LABEL = Object.fromEntries(
  STAY_TYPE_OPTIONS.map((option) => [option.value, option.label]),
);

function formatMonthLabel(month: string) {
  const [year, monthIndex] = month.split("-");
  return `${year}년 ${Number(monthIndex)}월`;
}

interface WorkshopSearchBarProps {
  onSearch?: () => void;
}

export function WorkshopSearchBar({ onSearch }: WorkshopSearchBarProps) {
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);

  const [submitted, setSubmitted] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [peopleOpen, setPeopleOpen] = useState(false);

  const dateLabel = month
    ? [formatMonthLabel(month), stayType ? STAY_TYPE_LABEL[stayType] : null]
        .filter(Boolean)
        .join(" · ")
    : "언제 떠나시나요?";

  const peopleLabel =
    peopleCount === null
      ? "몇 명이 떠나시나요?"
      : `${peopleCount > 50 ? "50+" : peopleCount}명`;

  const dateTooltipOpen = submitted && month === null && !dateOpen;
  const peopleTooltipOpen = submitted && peopleCount === null && !peopleOpen;

  const handleSearch = () => {
    setSubmitted(true);

    if (month === null || peopleCount === null) return;

    onSearch?.();
  };

  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl bg-white p-1 ring-1 ring-zinc-200">
      <Popover onOpenChange={setDateOpen}>
        <Tooltip open={dateTooltipOpen}>
          <TooltipTrigger
            render={
              <PopoverTrigger
                className={cn(
                  "w-65 flex-1 flex-col items-start gap-0.5 rounded-xl px-6 py-4 text-left hover:bg-muted focus:outline-none",
                  // 팝오버가 열려있을 때 (aria-expanded="true" 일 때) 테두리 유지
                  "aria-expanded:ring-2 aria-expanded:ring-zinc-800 aria-expanded:ring-inset",
                  // 키보드 탭(Tab) 이동 시를 위한 스타일
                  "focus-visible:ring-2 focus-visible:ring-zinc-800 focus-visible:ring-inset",
                )}
              >
                <span className="text-body-small flex items-center gap-1">
                  <CalendarIcon className="size-4.5" />
                  날짜
                </span>
                <span className="text-body-medium text-muted-foreground">
                  {dateLabel}
                </span>
              </PopoverTrigger>
            }
          />
          <TooltipContent
            side="bottom"
            align="start"
            sideOffset={16}
            alignOffset={-4}
          >
            날짜를 선택해주세요.
          </TooltipContent>
        </Tooltip>
        <PopoverContent className="mt-2 w-fit shadow-lg ring-1!" align="start">
          <DateSelectPanel />
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="my-4" />

      <Popover onOpenChange={setPeopleOpen}>
        <Tooltip open={peopleTooltipOpen}>
          <TooltipTrigger
            render={
              <PopoverTrigger
                className={cn(
                  "w-60 flex-1 flex-col items-start gap-0.5 rounded-xl px-6 py-4 text-left hover:bg-muted",
                  "aria-expanded:ring-2 aria-expanded:ring-zinc-800 aria-expanded:ring-inset",
                  "focus-visible:ring-2 focus-visible:ring-zinc-800 focus-visible:ring-inset",
                )}
              >
                <span className="text-body-small flex items-center gap-1.5">
                  <UserIcon className="size-4.5" />
                  인원
                </span>
                <span className="text-body-medium text-muted-foreground">
                  {peopleLabel}
                </span>
              </PopoverTrigger>
            }
          />
          <TooltipContent
            side="bottom"
            align="start"
            sideOffset={16}
            alignOffset={-1}
          >
            인원을 입력해주세요.
          </TooltipContent>
        </Tooltip>
        <PopoverContent className="mt-2 w-fit shadow-lg ring-1!" align="start">
          <PeopleSelectPanel />
        </PopoverContent>
      </Popover>

      <div className="p-3">
        <Button
          variant="primary"
          size="lg"
          onClick={handleSearch}
          className="rounded-xl"
        >
          검색하기
        </Button>
      </div>
    </div>
  );
}
