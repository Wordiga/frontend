"use client";

import { Fragment, useState } from "react";
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { cn } from "@/shared/lib/utils";

import type { PlanContent } from "@/entities/plan/model/types";

import { ACCOMMODATION_CONTENT_TYPE_ID } from "../model/plan-detail-helpers";
import {
  type EditableDay,
  MAX_CONTENTS_PER_DAY,
  toSelectionKey,
} from "../model/use-plan-edit";

import { PlanDetailEditCard } from "./plan-detail-edit-card";
import { PlanDetailEditSortableCard } from "./plan-detail-edit-sortable-card";
import { PlanDetailRailBadge } from "./plan-detail-rail-badge";

interface Props {
  days: EditableDay[];
  onReorder: (updater: (days: EditableDay[]) => EditableDay[]) => void;
  selectedKeys: Set<string>;
  onToggleSelect: (key: string) => void;
  registerDay: (
    dayNumber: number,
  ) => (element: HTMLHeadingElement | null) => void;
  onChangeAccommodation?: (contentId: string) => void;
}

interface Location {
  dayIndex: number;
  contentIndex: number;
}

/**
 * 콘텐츠가 하나도 없는 일자에 드롭할 자리. `SortableContext`의 `items`에만
 * 넣어서는 실제 드롭 영역이 생기지 않아(콘텐츠가 없으면 `useSortable`을 호출할
 * 카드 자체가 없음) `useDroppable`로 별도 드롭 영역을 만듭니다.
 */
function EmptyDayDropZone({ dayNumber }: { dayNumber: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: `day-${dayNumber}` });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "text-body-small flex h-14 items-center justify-center rounded-2xl border border-dashed text-center",
        isOver
          ? "border-zinc-400 bg-zinc-50 text-zinc-500"
          : "border-zinc-200 text-zinc-300",
      )}
    >
      여기로 끌어다 놓으세요
    </div>
  );
}

function findLocation(days: EditableDay[], key: string): Location | null {
  for (let dayIndex = 0; dayIndex < days.length; dayIndex += 1) {
    const contentIndex = days[dayIndex].contents.findIndex(
      (content) =>
        toSelectionKey(days[dayIndex].dayNumber, content.contentId) === key,
    );
    if (contentIndex !== -1) return { dayIndex, contentIndex };
  }
  return null;
}

/**
 * 일정 편집 모드의 드래그 순서 변경 (Figma node-id=1935-20601/-20921/-21241).
 *
 * - 같은 일자 안에서는 `arrayMove`로 순서만 바꿉니다.
 * - 다른 일자 위로 드래그하면(`onDragOver`) 그 자리에서 바로 옮겨서 카드가
 *   밀리는 걸 보여줍니다 — 단, 대상 일자가 이미 8개 꽉 찼으면 막습니다.
 * - 카드 하나(`DragOverlay`)만 104% 확대해 떠다니고, 나머지는 제자리에서
 *   자연스럽게 반응합니다(dnd-kit이 기본으로 한 번에 하나만 드래그 가능하게 함).
 */
export function PlanDetailEditDays({
  days,
  onReorder,
  selectedKeys,
  onToggleSelect,
  registerDay,
  onChangeAccommodation,
}: Props) {
  const [activeContent, setActiveContent] = useState<PlanContent | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const location = findLocation(days, String(event.active.id));
    if (location) {
      setActiveContent(days[location.dayIndex].contents[location.contentIndex]);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeKey = String(active.id);
    const overKey = String(over.id);

    const from = findLocation(days, activeKey);
    if (!from) return;

    const overIsDayPlaceholder = overKey.startsWith("day-");
    const toDayIndex = overIsDayPlaceholder
      ? days.findIndex((day) => day.dayNumber === Number(overKey.slice(4)))
      : findLocation(days, overKey)?.dayIndex;
    if (toDayIndex === undefined || toDayIndex === -1) return;
    if (toDayIndex === from.dayIndex) return; // 같은 일자 내부는 onDragEnd가 처리

    // 8개/일 제한 — 대상 일자가 이미 가득 차 있으면 다른 일자로의 이동을 막습니다.
    if (days[toDayIndex].contents.length >= MAX_CONTENTS_PER_DAY) return;

    onReorder((prev) => {
      const source = findLocation(prev, activeKey);
      if (!source) return prev;

      const next = prev.map((day) => ({ ...day, contents: [...day.contents] }));
      const [moved] = next[source.dayIndex].contents.splice(
        source.contentIndex,
        1,
      );

      const targetContentIndex = overIsDayPlaceholder
        ? next[toDayIndex].contents.length
        : next[toDayIndex].contents.findIndex(
            (content) =>
              toSelectionKey(next[toDayIndex].dayNumber, content.contentId) ===
              overKey,
          );

      next[toDayIndex].contents.splice(
        targetContentIndex === -1
          ? next[toDayIndex].contents.length
          : targetContentIndex,
        0,
        moved,
      );
      return next;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveContent(null);
    const { active, over } = event;
    if (!over) return;

    const activeKey = String(active.id);
    const overKey = String(over.id);
    if (activeKey === overKey || overKey.startsWith("day-")) return;

    const from = findLocation(days, activeKey);
    const to = findLocation(days, overKey);
    // 다른 일자로의 이동은 onDragOver에서 이미 반영했습니다 — 여기서는 같은
    // 일자 내부에서 최종 위치로 재정렬하는 것만 처리합니다.
    if (!from || !to || from.dayIndex !== to.dayIndex) return;
    if (from.contentIndex === to.contentIndex) return;

    onReorder((prev) => {
      const day = prev[from.dayIndex];
      const reordered = arrayMove(
        day.contents,
        from.contentIndex,
        to.contentIndex,
      );
      const next = [...prev];
      next[from.dayIndex] = { ...day, contents: reordered };
      return next;
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      {days.map((day) => {
        const isFull = day.contents.length >= MAX_CONTENTS_PER_DAY;
        const itemIds =
          day.contents.length > 0
            ? day.contents.map((content) =>
                toSelectionKey(day.dayNumber, content.contentId),
              )
            : [`day-${day.dayNumber}`];

        return (
          <section key={day.dayNumber} className="flex w-full flex-col gap-3">
            <div className="flex items-center gap-2">
              <h2
                ref={registerDay(day.dayNumber)}
                data-day-number={day.dayNumber}
                className="text-heading-small text-zinc-900"
              >
                {day.dayNumber}일차
              </h2>
              {isFull && (
                <span className="text-body-small text-zinc-400">
                  최대 {MAX_CONTENTS_PER_DAY}개
                </span>
              )}
            </div>

            <SortableContext
              items={itemIds}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid min-h-3 grid-cols-[28px_1fr] gap-x-3">
                {day.contents.length === 0 ? (
                  <div className="col-span-2">
                    <EmptyDayDropZone dayNumber={day.dayNumber} />
                  </div>
                ) : (
                  day.contents.map((content, index) => {
                    const key = toSelectionKey(
                      day.dayNumber,
                      content.contentId,
                    );
                    const isAccommodation =
                      content.contentTypeId === ACCOMMODATION_CONTENT_TYPE_ID;
                    const isLast = index === day.contents.length - 1;
                    return (
                      <Fragment key={content.contentId}>
                        <PlanDetailRailBadge
                          index={index}
                          isLast={isLast}
                          tone="muted"
                        />
                        <PlanDetailEditSortableCard
                          id={key}
                          content={content}
                          checked={selectedKeys.has(key)}
                          onCheckedChange={() => onToggleSelect(key)}
                          onChangeAccommodation={
                            isAccommodation && onChangeAccommodation
                              ? () => onChangeAccommodation(content.contentId)
                              : undefined
                          }
                          className={cn(!isLast && "mb-3")}
                        />
                      </Fragment>
                    );
                  })
                )}
              </div>
            </SortableContext>
          </section>
        );
      })}

      <DragOverlay>
        {activeContent && (
          <PlanDetailEditCard
            content={activeContent}
            checked={false}
            onCheckedChange={() => {}}
            isDragging
            className="w-full"
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}
