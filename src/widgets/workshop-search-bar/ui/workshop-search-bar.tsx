"use client";

import { useState } from "react";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Separator } from "@/shared/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { getDateLabel, getPeopleLabel } from "../model/labels";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

import { DateSelectPanel } from "./date-select-panel";
import { PeopleSelectPanel } from "./people-select-panel";

interface WorkshopSearchBarProps {
  onSearch?: () => void;
  /** 마운트되자마자 열려있어야 할 팝오버(날짜/인원). 헤더 축소형 검색바에서
   * 날짜/인원 영역을 직접 클릭해 펼친 경우, 해당 팝오버가 바로 열린 채로
   * 나타나야 하므로 사용합니다. */
  autoOpenField?: "date" | "people";
}

export function WorkshopSearchBar({
  onSearch,
  autoOpenField,
}: WorkshopSearchBarProps) {
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);

  const [submitted, setSubmitted] = useState(false);
  const [dateOpen, setDateOpen] = useState(autoOpenField === "date");
  const [peopleOpen, setPeopleOpen] = useState(autoOpenField === "people");

  const dateLabel = getDateLabel(month, stayType);
  const peopleLabel = getPeopleLabel(peopleCount);

  const dateTooltipOpen =
    submitted && (month === null || stayType === null) && !dateOpen;
  const peopleTooltipOpen = submitted && peopleCount === null && !peopleOpen;

  const handleSearch = () => {
    setSubmitted(true);

    if (month === null || stayType === null || peopleCount === null) return;

    onSearch?.();
  };

  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl bg-white p-1 ring-1 ring-zinc-200">
      <Popover
        defaultOpen={autoOpenField === "date"}
        onOpenChange={setDateOpen}
      >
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
            날짜와 숙박 일정을 선택해주세요.
          </TooltipContent>
        </Tooltip>
        <PopoverContent className="mt-2 w-fit shadow-lg ring-1!" align="start">
          <DateSelectPanel />
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="my-4" />

      <Popover
        defaultOpen={autoOpenField === "people"}
        onOpenChange={setPeopleOpen}
      >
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
