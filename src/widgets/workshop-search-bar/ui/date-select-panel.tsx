"use client";

import { useMemo } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/shared/ui/carousel";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

import { STAY_TYPE_OPTIONS } from "../model/options";
import type { StayType } from "../model/types";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

import { MonthOptionCard } from "./month-option-card";

const MONTH_OPTION_COUNT = 12;

function getUpcomingMonths(count: number) {
  const now = new Date();

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() + index, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = `${date.getFullYear()}년 ${date.getMonth() + 1}월`;

    return { value, label };
  });
}

export function DateSelectPanel() {
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const setMonth = useWorkshopSearchStore((state) => state.setMonth);
  const setStayType = useWorkshopSearchStore((state) => state.setStayType);

  const monthOptions = useMemo(() => getUpcomingMonths(MONTH_OPTION_COUNT), []);

  return (
    <div className="flex w-[720px] flex-col gap-8 px-7 py-6">
      <div className="flex flex-col gap-4">
        <p className="text-body-medium-bold text-center">
          워크샵 갈 날짜를 선택하세요
        </p>

        <Carousel
          opts={{ align: "start", slidesToScroll: 5 }}
          className="w-full"
        >
          <CarouselContent className="-ml-2">
            {monthOptions.map((option) => (
              <CarouselItem key={option.value} className="basis-1/5 pl-2">
                <div className="p-1">
                  <MonthOptionCard
                    label={option.label}
                    selected={month === option.value}
                    onSelect={() => setMonth(option.value)}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-0 z-10 -translate-x-4 shadow-lg disabled:pointer-events-none disabled:opacity-0" />
          <CarouselNext className="right-0 z-10 translate-x-4 shadow-lg disabled:pointer-events-none disabled:opacity-0" />
        </Carousel>
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-body-medium-bold text-center">
          숙박 일정을 선택하세요
        </p>

        <ToggleGroup
          variant="outline"
          value={stayType ? [stayType] : []}
          onValueChange={(values) =>
            setStayType((values[0] as StayType) ?? null)
          }
          className="w-fit justify-center self-center"
        >
          {STAY_TYPE_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="text-body-medium h-auto flex-1 border-none px-9 py-2 ring-1 ring-zinc-200 hover:bg-transparent aria-pressed:bg-transparent aria-pressed:ring-2 aria-pressed:ring-zinc-800 data-[state=on]:bg-transparent"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );
}
