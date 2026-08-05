"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { Separator } from "@/shared/ui/separator";

import { getDateLabel, getPeopleLabel } from "../model/labels";
import { useSearchBarCollapseStore } from "../model/search-bar-collapse-store";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

/**
 * 헤더에 들어가는 축소형 검색바.
 *
 * 히어로 검색바가 헤더 아래로 사라지면 그 자리를 대신합니다.
 * 클릭하면 다시 맨 위로 올라가 원래 검색바에서 조건을 수정할 수 있습니다.
 */
export function HeaderWorkshopSearchBar() {
  const isCollapsed = useSearchBarCollapseStore((state) => state.isCollapsed);
  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);
  const shouldReduceMotion = useReducedMotion();

  const hasSelection = month !== null || peopleCount !== null;
  const dateLabel = month === null ? "날짜" : getDateLabel(month, stayType);
  const peopleLabel =
    peopleCount === null ? "인원" : getPeopleLabel(peopleCount);

  const hidden = shouldReduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: -14, scale: 0.94 };
  const visible = shouldReduceMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, scale: 1 };

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  return (
    // 로고·네비게이션과 같은 줄에서 정확히 가운데 정렬되도록 오버레이로 띄웁니다.
    // 좁은 화면에서는 겹칠 수 있어 lg 이상에서만 노출합니다.
    <div className="pointer-events-none absolute inset-x-0 hidden justify-center lg:flex">
      <AnimatePresence initial={false}>
        {isCollapsed && (
          <motion.button
            key="header-workshop-search-bar"
            type="button"
            onClick={handleClick}
            initial={hidden}
            animate={visible}
            exit={hidden}
            transition={
              shouldReduceMotion
                ? { duration: 0.15 }
                : { type: "spring", bounce: 0.18, visualDuration: 0.32 }
            }
            aria-label="검색 조건 수정하기"
            className="pointer-events-auto flex items-center gap-1 rounded-full bg-white py-1.5 pr-5 pl-5 ring-1 ring-zinc-200 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-zinc-800 focus-visible:outline-none"
          >
            <span className="text-body-small-bold flex items-center gap-1.5 text-zinc-950">
              <CalendarIcon className="size-4" />
              {dateLabel}
            </span>

            <Separator orientation="vertical" className="mx-2 my-1.5" />

            <span className="text-body-small-bold flex items-center gap-1.5 text-zinc-950">
              <UserIcon className="size-4" />
              {peopleLabel}
            </span>

            {!hasSelection && (
              <span className="text-body-small ml-2 text-zinc-500">
                워크숍 일정 검색
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
