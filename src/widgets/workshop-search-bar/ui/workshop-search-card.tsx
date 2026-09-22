"use client";

import { type ReactNode, useState } from "react";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { getDateLabel, getPeopleLabel } from "../model/labels";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

import { DateSelectPanel } from "./date-select-panel";
import { PeopleSelectPanel } from "./people-select-panel";

interface WorkshopSearchCardProps {
  /** 하단 버튼 라벨. 화면마다 문구가 달라 호출부에서 넘겨받습니다. */
  ctaLabel: string;
  /** 날짜·인원을 아직 입력하지 않았을 때 보여줄 안내 문구. 없으면 안내 영역을 그리지 않습니다. */
  noticeText?: string;
  /**
   * 날짜·인원을 모두 입력했을 때 `noticeText` 대신 보여줄 콘텐츠 (예: 만족도
   * 로딩 스켈레톤·점수). 이 컴포넌트는 스토어의 날짜·인원 값만 알고 만족도
   * 같은 다른 도메인 데이터는 모르므로, 실제 콘텐츠는 호출부(app 레이어)가
   * 만들어 주입합니다 — `widgets/main-header`의 searchSlot과 같은 이유입니다.
   */
  satisfactionSlot?: ReactNode;
  onSearch?: () => void;
  className?: string;
}

/**
 * `WorkshopSearchBar`와 같은 스토어·패널을 세로 카드 레이아웃으로 보여주는 변형.
 * 콘텐츠 상세 화면 우측 사이드바처럼 가로 알약 형태가 맞지 않는 곳에서 씁니다.
 * 인터랙션(팝오버, 검증, 툴팁 넛지)은 `WorkshopSearchBar.handleSearch`와 동일합니다.
 */
export function WorkshopSearchCard({
  ctaLabel,
  noticeText,
  satisfactionSlot,
  onSearch,
  className,
}: WorkshopSearchCardProps) {
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);

  const hasSearchInput = month !== null && peopleCount !== null;

  const [submitted, setSubmitted] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [peopleOpen, setPeopleOpen] = useState(false);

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

  const fieldTriggerClassName = cn(
    "flex w-full flex-col items-start gap-1 rounded-2xl px-6 py-4 text-left hover:bg-muted focus:outline-none",
    "aria-expanded:ring-2 aria-expanded:ring-zinc-800 aria-expanded:ring-inset",
    "focus-visible:ring-2 focus-visible:ring-zinc-800 focus-visible:ring-inset",
  );

  return (
    <div
      className={cn(
        "flex w-[340px] flex-col rounded-2xl border border-zinc-200 bg-white p-1",
        className,
      )}
    >
      {hasSearchInput && satisfactionSlot ? (
        <div className="flex flex-col items-start px-4 pt-4 pb-2">
          {satisfactionSlot}
        </div>
      ) : (
        noticeText && (
          <div className="flex flex-col items-start px-4 pt-4 pb-2">
            <div className="w-full rounded-lg bg-zinc-100 p-3">
              <p className="text-body-small w-full text-center text-zinc-500">
                {noticeText}
              </p>
            </div>
          </div>
        )
      )}

      <Popover onOpenChange={setDateOpen}>
        <Tooltip open={dateTooltipOpen}>
          <TooltipTrigger
            render={
              <PopoverTrigger className={fieldTriggerClassName}>
                <span className="text-body-small flex items-center gap-1 text-zinc-600">
                  <CalendarIcon className="size-4.5" />
                  날짜
                </span>
                <span
                  className={cn(
                    "w-full",
                    month === null
                      ? "text-body-medium text-zinc-400"
                      : "text-body-medium-bold text-zinc-900",
                  )}
                >
                  {dateLabel}
                </span>
              </PopoverTrigger>
            }
          />
          <TooltipContent side="bottom" align="start" sideOffset={8}>
            날짜와 숙박 일정을 선택해주세요.
          </TooltipContent>
        </Tooltip>
        <PopoverContent className="mt-2 w-fit shadow-lg ring-1!" align="start">
          <DateSelectPanel />
        </PopoverContent>
      </Popover>

      <Popover onOpenChange={setPeopleOpen}>
        <Tooltip open={peopleTooltipOpen}>
          <TooltipTrigger
            render={
              <PopoverTrigger className={fieldTriggerClassName}>
                <span className="text-body-small flex items-center gap-1.5 text-zinc-600">
                  <UserIcon className="size-4.5" />
                  인원
                </span>
                <span
                  className={cn(
                    "w-full",
                    peopleCount === null
                      ? "text-body-medium text-zinc-400"
                      : "text-body-medium-bold text-zinc-900",
                  )}
                >
                  {peopleLabel}
                </span>
              </PopoverTrigger>
            }
          />
          <TooltipContent side="bottom" align="start" sideOffset={8}>
            인원을 입력해주세요.
          </TooltipContent>
        </Tooltip>
        <PopoverContent className="mt-2 w-fit shadow-lg ring-1!" align="start">
          <PeopleSelectPanel />
        </PopoverContent>
      </Popover>

      <div className="p-4">
        <Button
          variant="primary"
          size="lg"
          onClick={handleSearch}
          className="w-full rounded-xl"
        >
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}
