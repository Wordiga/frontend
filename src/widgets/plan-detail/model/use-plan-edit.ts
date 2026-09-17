"use client";

import { useState } from "react";

import { MAX_SELECTED_CONTENT_COUNT } from "@/shared/config/plan-limits";

import { usePutPlanContents } from "@/entities/plan/api/plan-queries";
import type {
  PlanContent,
  PlanContentsUpdateRequest,
  PlanDay,
} from "@/entities/plan/model/types";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

export interface EditableDay {
  dayNumber: number;
  contents: PlanContent[];
}

/** 하루 당 콘텐츠 최대 개수(일정생성 페이지 작업.txt 명시). */
export const MAX_CONTENTS_PER_DAY = 8;

/**
 * 새로 담는 장소는 시간·이동정보는 여전히 모릅니다(동선을 다시 짜야 알 수 있는
 * AI 의존 값이라 "편집 완료" 저장 시에야 채워짐) — 그 값들만 `null`로 둡니다.
 * 비용은 장소 추가/숙소 변경 모달이 이미 들고 있는 `TourismContentSummary.cost`로
 * 결정적(deterministic)으로 정해지는 값이라 저장을 기다릴 필요 없이 바로 채웁니다
 * (2026-09-16 백엔드 커밋 `b670886`).
 *
 * `sequence`는 호출부가 넘겨야 합니다 — 지도 마커 번호가 이 값을 그대로 쓰므로
 * (`plan-detail-map.tsx`) 하드코딩하면 저장 전까지 마커가 "0"으로 잘못 뜹니다.
 */
function toPlaceholderContent(
  content: TourismContentSummary,
  sequence: number,
): PlanContent {
  return {
    sequence,
    contentId: content.contentId,
    title: content.title,
    contentTypeId: content.contentTypeId,
    addr1: content.addr1,
    mapx: content.mapx,
    mapy: content.mapy,
    startTime: null,
    endTime: null,
    durationMinutes: null,
    travelTimeMinutes: null,
    travelDistanceMeters: null,
    // 주의: content.estimatedCost(TourismContentSummary, 1인 기준)가 아니라
    // content.cost.totalAmount를 씁니다 — PlanContent.estimatedCost는 총액
    // 기준이라 단위가 다릅니다.
    estimatedCost: content.cost?.totalAmount ?? null,
    cost: content.cost,
    memo: null,
    thumbnailUrl: content.firstImage,
  };
}

/** 체크박스 선택 키. 같은 콘텐츠가 다른 일자에도 배치될 수 있어 일자+콘텐츠로 구분합니다. */
export function toSelectionKey(dayNumber: number, contentId: string): string {
  return `${dayNumber}-${contentId}`;
}

function toEditableDays(days: PlanDay[]): EditableDay[] {
  return days.map((day) => ({
    dayNumber: day.dayNumber,
    contents: [...day.contents],
  }));
}

function toUpdateRequest(days: EditableDay[]): PlanContentsUpdateRequest {
  return {
    days: days.map((day) => ({
      dayNumber: day.dayNumber,
      contentIds: day.contents.map((content) => content.contentId),
    })),
  };
}

/**
 * 일정 편집 모드 상태 (Figma node-id=1935-19659). "편집 완료" 클릭 시에만
 * `PUT /api/v1/plans/{planId}/contents`를 1회 호출합니다 — 체크박스 선택·삭제는
 * 전부 로컬 상태로만 들고 있다가 그때 한 번에 반영합니다(일정생성 페이지
 * 작업.txt 명시). 드래그 순서 변경(다음 phase)도 이 `editDays`를 그대로 재사용해
 * 이어붙이면 됩니다.
 */
export function usePlanEdit(planId: number, days: PlanDay[]) {
  const [isEditing, setIsEditing] = useState(false);
  const [editDays, setEditDays] = useState<EditableDay[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [isDirty, setIsDirty] = useState(false);

  const { mutate, isPending, isError, error, reset } =
    usePutPlanContents(planId);

  const startEdit = () => {
    setEditDays(toEditableDays(days));
    setSelectedKeys(new Set());
    setIsDirty(false);
    reset();
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
  };

  const toggleSelect = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const deleteSelected = () => {
    if (selectedKeys.size === 0) return;

    setEditDays((prev) =>
      prev.map((day) => ({
        ...day,
        contents: day.contents.filter(
          (content) =>
            !selectedKeys.has(toSelectionKey(day.dayNumber, content.contentId)),
        ),
      })),
    );
    setSelectedKeys(new Set());
    setIsDirty(true);
  };

  const submitEdit = () => {
    mutate(toUpdateRequest(editDays), {
      onSuccess: () => setIsEditing(false),
    });
  };

  /**
   * 드래그 순서 변경(같은 일자 내부·다른 일자로 이동 모두)에 씁니다. 실제 배열
   * 조작은 호출부(`plan-detail-edit-days.tsx`)가 맡고, 여기서는 반영 + dirty
   * 표시만 합니다 — `deleteSelected`와 같은 이유로 "편집 완료" 전까지는 로컬
   * 상태로만 들고 있습니다. 호출부가 실제로 뭔가 바뀔 때만 불러야 합니다(8개
   * 제한 등으로 이동이 막히면 호출하지 않음).
   */
  const reorderDays = (updater: (days: EditableDay[]) => EditableDay[]) => {
    setEditDays(updater);
    setIsDirty(true);
  };

  const totalContentCount = editDays.reduce(
    (sum, day) => sum + day.contents.length,
    0,
  );
  /**
   * "장소 추가" 모달의 담기 버튼 상한 (일정생성 페이지 작업.txt "장소 추가 모달"
   * 명시). 모든 일자가 8개씩 꽉 찼거나 총 개수가 `MAX_SELECTED_CONTENT_COUNT`
   * (장바구니와 같은 선례)에 닿으면 더 담을 자리가 없습니다.
   */
  const isAddContentFull =
    totalContentCount >= MAX_SELECTED_CONTENT_COUNT ||
    editDays.every((day) => day.contents.length >= MAX_CONTENTS_PER_DAY);

  /** 1일차부터 순서대로, 아직 8개가 안 찬 첫 일자에 추가합니다. */
  const addContent = (content: TourismContentSummary) => {
    if (isAddContentFull) return;

    setEditDays((prev) => {
      const targetIndex = prev.findIndex(
        (day) => day.contents.length < MAX_CONTENTS_PER_DAY,
      );
      if (targetIndex === -1) return prev;

      const next = prev.map((day) => ({ ...day, contents: [...day.contents] }));
      const nextSequence = next[targetIndex].contents.length + 1;
      next[targetIndex].contents.push(
        toPlaceholderContent(content, nextSequence),
      );
      return next;
    });
    setIsDirty(true);
  };

  /**
   * 숙소 변경. 같은 숙소가 여러 일자에 반복 배치될 수 있어(api-spec.md 11)
   * 기존 숙소 `contentId`가 나오는 모든 자리를 같은 위치에서 새 숙소로
   * 바꿉니다.
   */
  const replaceAccommodation = (
    previousContentId: string,
    content: TourismContentSummary,
  ) => {
    setEditDays((prev) =>
      prev.map((day) => ({
        ...day,
        contents: day.contents.map((existing) =>
          existing.contentId === previousContentId
            ? toPlaceholderContent(content, existing.sequence)
            : existing,
        ),
      })),
    );
    setIsDirty(true);
  };

  return {
    isEditing,
    editDays,
    selectedKeys,
    isDirty,
    isPending,
    isError,
    error,
    isAddContentFull,
    startEdit,
    cancelEdit,
    toggleSelect,
    deleteSelected,
    reorderDays,
    addContent,
    replaceAccommodation,
    submitEdit,
  };
}
