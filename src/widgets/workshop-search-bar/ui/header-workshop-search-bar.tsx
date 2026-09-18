"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";

import { getDateLabel, getPeopleLabel } from "../model/labels";
import { useSearchBarCollapseStore } from "../model/search-bar-collapse-store";
import { useWorkshopSearchStore } from "../model/workshop-search-store";

import { WorkshopSearchBar } from "./workshop-search-bar";

/** 일정 상세 페이지(`/plans/{planId}`)만 헤더 검색바를 숨깁니다 — 그 화면은
 * `PlanDetailHeader`가 자체 축소줄을 갖고 있어 겹치면 안 됩니다. 목록 화면인
 * `/plans`는 매치되지 않아야 하므로 세그먼트를 정확히 하나만 허용합니다. */
const PLAN_DETAIL_PATH = /^\/plans\/[^/]+$/;

/** 커튼(펼침 패널)의 등장/퇴장 트랜지션. `plan-detail-header.tsx`의
 * `COMPACT_ROW_TRANSITION`과 동일한 값 — `height`로 열어야 흰 배경이 항상
 * 불투명하게 그려져, 뒤에 있는 실제 페이지 콘텐츠가 비쳐 보이지 않습니다. */
const CURTAIN_TRANSITION = {
  type: "spring",
  bounce: 0,
  visualDuration: 0.2,
} as const;

/**
 * 헤더에 들어가는 축소형 검색바.
 *
 * - `/plans/{planId}`(일정 상세)에서는 렌더링하지 않습니다.
 * - 메인 페이지(`/`)에서는 히어로 검색바가 스크롤로 가려질 때만 나타납니다.
 * - 그 외 모든 페이지에서는 항상 축소형으로 고정 노출됩니다.
 *
 * 클릭하면 헤더 바로 아래로 커튼처럼 검색바 전체(`WorkshopSearchBar`)가
 * 펼쳐지고, 그 아래 영역은 dimmed 처리됩니다. dimmed 영역을 클릭하면 다시
 * 접힙니다.
 */
export function HeaderWorkshopSearchBar() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const storeCollapsed = useSearchBarCollapseStore(
    (state) => state.isCollapsed,
  );
  const isMainPage = pathname === "/";
  const isPlanDetailPage = PLAN_DETAIL_PATH.test(pathname);
  const isCollapsed = isMainPage ? storeCollapsed : true;

  const month = useWorkshopSearchStore((state) => state.month);
  const stayType = useWorkshopSearchStore((state) => state.stayType);
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);

  // null이면 접힌 상태(pill), "date"/"people"이면 그 필드의 팝오버가 열린 채로
  // 커튼이 펼쳐진 상태입니다.
  const [expandedField, setExpandedField] = useState<"date" | "people" | null>(
    null,
  );
  const isExpanded = expandedField !== null;

  // 페이지를 이동하거나(메인에서 스크롤 위로 올라와) pill이 사라지면 열려있던
  // 커튼도 같이 닫아야 다음 화면/스크롤 위치에서 잔상처럼 남지 않습니다. 렌더
  // 도중 값 변화를 비교해 바로 반영합니다(React가 권장하는 "prop 변화에 맞춰
  // state 조정" 패턴) — effect에서 setState하면 캐스케이드 렌더링 경고가 뜹니다.
  const collapseResetKey = `${pathname}:${isCollapsed}`;
  const [prevCollapseResetKey, setPrevCollapseResetKey] =
    useState(collapseResetKey);
  if (collapseResetKey !== prevCollapseResetKey) {
    setPrevCollapseResetKey(collapseResetKey);
    if (isExpanded) setExpandedField(null);
  }

  if (isPlanDetailPage) return null;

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

  const handleSearch = () => {
    setExpandedField(null);
    router.push("/plan");
  };

  return (
    <>
      {/* 로고·네비게이션과 같은 줄에서 정확히 가운데 정렬되도록 오버레이로 띄웁니다.
          좁은 화면에서는 겹칠 수 있어 lg 이상에서만 노출합니다. 커튼이 펼쳐진
          동안엔 그 안의 WorkshopSearchBar가 같은 자리를 대신하므로 pill은
          숨깁니다. */}
      <div className="pointer-events-none absolute inset-x-0 hidden justify-center lg:flex">
        <AnimatePresence initial={false}>
          {isCollapsed && !isExpanded && (
            <motion.div
              key="header-workshop-search-bar"
              initial={hidden}
              animate={visible}
              exit={hidden}
              transition={
                shouldReduceMotion
                  ? { duration: 0.15 }
                  : { type: "spring", bounce: 0.18, visualDuration: 0.32 }
              }
              className="pointer-events-auto flex items-center overflow-hidden rounded-full bg-zinc-100 transition-shadow hover:shadow-md"
            >
              <Button
                type="button"
                variant="ghost"
                onClick={() => setExpandedField("date")}
                aria-label="날짜 검색 조건 펼치기"
                className="text-body-small-bold h-auto gap-1.5 rounded-none px-4 py-2 text-zinc-950 hover:bg-zinc-100"
              >
                <CalendarIcon className="size-4" />
                {dateLabel}
              </Button>

              <Separator orientation="vertical" className="my-2.5" />

              <Button
                type="button"
                variant="ghost"
                onClick={() => setExpandedField("people")}
                aria-label="인원 검색 조건 펼치기"
                className="text-body-small-bold h-auto gap-1.5 rounded-none px-4 py-2 text-zinc-950 hover:bg-zinc-100"
              >
                <UserIcon className="size-4" />
                {peopleLabel}
                {!hasSelection && (
                  <span className="text-body-small ml-1 text-zinc-500">
                    워크숍 일정 검색
                  </span>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {expandedField !== null && (
          <>
            {/* 헤더(h-16=64px) 바로 아래부터 화면 끝까지 dimmed 처리, 클릭 시 접힘 */}
            <motion.div
              key="header-search-curtain-overlay"
              onClick={() => setExpandedField(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-x-0 top-16 bottom-0 z-30 bg-black/40"
            />

            <motion.div
              key="header-search-curtain"
              initial={{ height: 0 }}
              animate={{ height: "auto", transition: CURTAIN_TRANSITION }}
              exit={{ height: 0, transition: CURTAIN_TRANSITION }}
              className="absolute inset-x-0 top-full z-40 hidden justify-center overflow-hidden bg-white shadow-lg lg:flex"
            >
              <div className="py-6">
                <WorkshopSearchBar
                  autoOpenField={expandedField}
                  onSearch={handleSearch}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
