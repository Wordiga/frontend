"use client";

import { useState } from "react";

import { getApiErrorMessage } from "@/shared/api/api-error";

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
 * 백엔드 `PlanContentsUpdateRequest.Day.contentIds`는 `@NotEmpty`라 일자를
 * 전부 비운 채로 저장하면 400이 납니다("요청값을 확인해 주세요." — 어느 일자가
 * 문제인지 알려주지 않는 일반 메시지). 서버까지 왕복하지 않고 "편집 완료"를
 * 누르는 즉시 더 구체적인 문구로 막습니다.
 */
const EMPTY_DAY_ERROR_MESSAGE =
  "각 일차에는 최소 1개 이상의 장소가 포함되어야 합니다.";

/**
 * 새로 담는 장소는 시간·이동정보는 여전히 모릅니다(동선을 다시 짜야 알 수 있는
 * AI 의존 값이라 "편집 완료" 저장 시에야 채워짐) — 그 값들만 `null`로 둡니다.
 * 비용은 장소 추가/숙소 변경 모달이 이미 들고 있는 `TourismContentSummary.cost`로
 * 결정적(deterministic)으로 정해지는 값이라 저장을 기다릴 필요 없이 바로 채웁니다
 * (2026-09-16 백엔드 커밋 `b670886`).
 *
 * `sequence`는 임시값입니다 — 호출부가 `editDays`를 갱신한 뒤 `renumberSequences`로
 * 바로 다시 매겨지므로 여기서 정확할 필요가 없습니다.
 */
function toPlaceholderContent(content: TourismContentSummary): PlanContent {
  return {
    sequence: 0,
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
 * 각 일자의 `sequence`를 배열 순서(1부터)로 다시 매깁니다. 지도 마커 번호가
 * `sequence`를 그대로 쓰는데(`plan-detail-map.tsx`), 좌측 카드 목록 배지는
 * 배열 인덱스를 써서 삭제·순서변경 즉시 맞게 보이는 것과 달리 지도만 서버가
 * 마지막으로 내려준 값에 머물러 있었습니다 — `editDays`를 바꾸는 모든 곳에서
 * 이 함수로 정규화해 둘을 일치시킵니다.
 *
 * `sequence`는 화면 표시 전용이라 안전합니다 — `PUT` 요청은 `contentIds` 순서만
 * 보내고, 서버(mock 포함)도 저장 시 제출된 순서의 인덱스+1로 다시 매기므로
 * 여기서 미리 계산한 값이 나중에 저장되는 값과 달라질 일이 없습니다.
 */
function renumberSequences(days: EditableDay[]): EditableDay[] {
  return days.map((day) => ({
    ...day,
    contents: day.contents.map((content, index) => ({
      ...content,
      sequence: index + 1,
    })),
  }));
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
  const [validationError, setValidationError] = useState<string | null>(null);

  const { mutate, isPending, isError, error, reset } =
    usePutPlanContents(planId);

  const startEdit = () => {
    setEditDays(toEditableDays(days));
    setSelectedKeys(new Set());
    setIsDirty(false);
    setValidationError(null);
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
      renumberSequences(
        prev.map((day) => ({
          ...day,
          contents: day.contents.filter(
            (content) =>
              !selectedKeys.has(
                toSelectionKey(day.dayNumber, content.contentId),
              ),
          ),
        })),
      ),
    );
    setSelectedKeys(new Set());
    setIsDirty(true);
  };

  const submitEdit = () => {
    const emptyDay = editDays.find((day) => day.contents.length === 0);
    if (emptyDay) {
      setValidationError(EMPTY_DAY_ERROR_MESSAGE);
      return;
    }
    setValidationError(null);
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
    setEditDays((prev) => renumberSequences(updater(prev)));
    setIsDirty(true);
  };

  /**
   * "장소 추가" 모달의 담기 버튼 상한. 백엔드 PR #51 이후 `PUT
   * /plans/{planId}/contents`는 일자별 `contentIds` 최대 8개만 검증하고 전체
   * 총합 상한은 없습니다(자연 상한은 stayDays×8) — 모든 일자가 8개씩 꽉 찼을
   * 때만 더 담을 자리가 없습니다.
   */
  const isAddContentFull = editDays.every(
    (day) => day.contents.length >= MAX_CONTENTS_PER_DAY,
  );

  /** 1일차부터 순서대로, 아직 8개가 안 찬 첫 일자에 추가합니다. */
  const addContent = (content: TourismContentSummary) => {
    if (isAddContentFull) return;

    setEditDays((prev) => {
      const targetIndex = prev.findIndex(
        (day) => day.contents.length < MAX_CONTENTS_PER_DAY,
      );
      if (targetIndex === -1) return prev;

      const next = prev.map((day) => ({ ...day, contents: [...day.contents] }));
      next[targetIndex].contents.push(toPlaceholderContent(content));
      return renumberSequences(next);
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
      renumberSequences(
        prev.map((day) => ({
          ...day,
          contents: day.contents.map((existing) =>
            existing.contentId === previousContentId
              ? toPlaceholderContent(content)
              : existing,
          ),
        })),
      ),
    );
    setIsDirty(true);
  };

  // 클라이언트에서 먼저 막은 경우(일자 비움)엔 서버를 왕복하지 않고 그 문구를
  // 그대로 보여주고, 그 외의 저장 실패는 기존처럼 서버 메시지를 보여줍니다.
  const errorMessage =
    validationError ??
    (isError
      ? getApiErrorMessage(
          error,
          "일정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        )
      : null);

  return {
    isEditing,
    editDays,
    selectedKeys,
    isDirty,
    isPending,
    errorMessage,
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
