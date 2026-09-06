"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import { cn } from "@/shared/lib/utils";

import {
  useCreateProposal,
  usePlan,
  useProposals,
} from "@/entities/plan/api/plan-queries";
import { useSigunguList } from "@/entities/tourism-content/api/tourism-content-queries";
import { resolveRegionName } from "@/entities/tourism-content/lib/region-name";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

import { findAccommodation } from "../model/plan-detail-helpers";
import { useActiveDay } from "../model/use-active-day";
import { usePlanEdit } from "../model/use-plan-edit";

import { PlanDetailAddContentModal } from "./plan-detail-add-content-modal";
import { PlanDetailContentDetailModal } from "./plan-detail-content-detail-modal";
import { PlanDetailDayList } from "./plan-detail-day-list";
import { PlanDetailEditDays } from "./plan-detail-edit-days";
import { PlanDetailEditFooter } from "./plan-detail-edit-footer";
import { PlanDetailEditHeader } from "./plan-detail-edit-header";
import { PlanDetailHeader } from "./plan-detail-header";
import { PlanDetailMap } from "./plan-detail-map";
import { PlanDetailProposalViewer } from "./plan-detail-proposal-viewer";
import {
  type PlanDetailView,
  PlanDetailViewTabs,
} from "./plan-detail-view-tabs";

type AddContentMode = "add" | "accommodation";

interface Props {
  planId: number;
}

function PlanDetailSkeleton() {
  return (
    <div className="flex w-full flex-1 flex-col gap-6 px-10 pt-6" aria-hidden>
      <div className="h-9 w-72 animate-pulse rounded bg-zinc-100" />
      <div className="h-5 w-56 animate-pulse rounded bg-zinc-100" />
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="h-[74px] w-full animate-pulse rounded-2xl bg-zinc-100"
        />
      ))}
    </div>
  );
}

/**
 * 일정생성 결과 화면 (일정설계 장바구니의 "이대로 일정 생성하기" 도착지).
 * 메인 레이아웃·카드 4 states·미트볼 이름수정·지도 인터랙션·편집 모드(체크박스
 * 다중선택·삭제·드래그 순서변경·장소 추가/숙소 변경·`PUT contents` 저장)·헤더
 * 스크롤 고정·AI 제안서 생성·뷰어까지 전부 구현했습니다(`docs/plan-detail-handoff.md`
 * 참고).
 */
export function PlanDetailSection({ planId }: Props) {
  const { data: plan, isPending, isError, error } = usePlan(planId);
  // AI 제안서가 하나도 없으면 "AI 제안서 보기" 탭을 비활성화합니다(Figma "AI 제안서
  // 생성 전" 상태).
  const { data: proposals } = useProposals(planId);
  const [view, setView] = useState<PlanDetailView>("map");
  const [addContentMode, setAddContentMode] = useState<AddContentMode | null>(
    null,
  );
  const [detailContent, setDetailContent] =
    useState<TourismContentSummary | null>(null);
  // plan이 아직 없어도(로딩 중) hooks는 매 렌더 같은 순서로 불러야 해서 이 아래
  // 조기 return들보다 먼저 호출합니다.
  const { activeDay, registerDay } = useActiveDay(
    plan?.days.map((day) => day.dayNumber) ?? [],
  );
  const edit = usePlanEdit(planId, plan?.days ?? []);
  const { data: sigunguList } = useSigunguList();
  const createProposal = useCreateProposal(planId);

  if (isPending) return <PlanDetailSkeleton />;

  if (isError) {
    return (
      <p className="text-body-medium w-full py-24 text-center text-zinc-500">
        {getApiErrorMessage(
          error,
          "일정을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        )}
      </p>
    );
  }

  // 당일치기(1일)는 스크롤로 넘어갈 일자가 없어 지도를 축소해 안 보이게 둡니다
  // (일정생성 페이지 작업.txt "당일치기인 경우: 스크롤 인터랙션 X, 지도가 축소되어
  // 보이지 않게 조정함").
  const isDayTrip = plan.days.length <= 1;
  // 편집 중엔 지도 마킹이 로컬 편집 상태를 따라갑니다(삭제 시 즉시 반영 —
  // 일정생성 페이지 작업.txt "지도 마킹 업데이트는 장소 추가, 순서 변경, 삭제 시에만 반영").
  const mapDays = edit.isEditing ? edit.editDays : plan.days;

  const currentAccommodationId =
    findAccommodation(edit.editDays)?.contentId ?? null;
  // 목록은 `createdAt DESC`로 옵니다(api-spec.md 14) — 맨 앞이 가장 최근 제안서.
  const latestProposal = proposals?.[0] ?? null;

  const handleCreateProposal = () => {
    createProposal.mutate({}, { onSuccess: () => setView("proposal") });
  };

  return (
    <div className="relative flex w-full flex-1">
      <div
        className={cn(
          "flex min-w-0 flex-col gap-8 px-10 pt-6 pb-16",
          // Figma Overview(node-id=1649-11921, "일정 생성 (좌측 fixed)")를 실측한
          // 좌우 비율(약 467:813 = 1280 프레임 기준)을 따릅니다 — 지도가 있을 땐
          // 이 좌측 목록 칸이 고정폭이고 지도가 남은 폭을 채웁니다. 당일치기라
          // 지도 자체가 없으면(`isDayTrip`) 목록이 전체 폭을 씁니다.
          isDayTrip ? "flex-1" : "w-[468px] shrink-0",
        )}
      >
        {edit.isEditing ? (
          <>
            <PlanDetailEditHeader
              title={plan.title}
              deleteDisabled={edit.selectedKeys.size === 0}
              onDelete={edit.deleteSelected}
              onAddPlace={() => setAddContentMode("add")}
            />
            <PlanDetailEditDays
              days={edit.editDays}
              onReorder={edit.reorderDays}
              selectedKeys={edit.selectedKeys}
              onToggleSelect={edit.toggleSelect}
              registerDay={registerDay}
              onChangeAccommodation={() => setAddContentMode("accommodation")}
            />
            <PlanDetailEditFooter
              onCancel={edit.cancelEdit}
              onSubmit={edit.submitEdit}
              submitDisabled={!edit.isDirty}
              isPending={edit.isPending}
              isError={edit.isError}
              error={edit.error}
            />
          </>
        ) : (
          <>
            <PlanDetailHeader
              plan={plan}
              onEnterEdit={edit.startEdit}
              onCreateProposal={handleCreateProposal}
              isCreatingProposal={createProposal.isPending}
            />

            {plan.days.map((day) => (
              <PlanDetailDayList
                key={day.dayNumber}
                day={day}
                headingRef={registerDay(day.dayNumber)}
              />
            ))}
          </>
        )}
      </div>

      {!isDayTrip && (
        <div className="sticky top-16 hidden h-[calc(100vh-4rem)] min-w-0 flex-1 flex-col lg:flex">
          <PlanDetailViewTabs
            active={view}
            onChange={setView}
            proposalDisabled={!proposals || proposals.length === 0}
          />
          <div className="min-h-0 flex-1">
            {view === "map" && (
              <PlanDetailMap days={mapDays} activeDayNumber={activeDay} />
            )}
            {view === "proposal" && latestProposal && (
              <PlanDetailProposalViewer proposal={latestProposal} />
            )}
          </div>
        </div>
      )}

      {/* "장소 추가"/"숙소 변경" 모달과, 그 안에서 관광지를 클릭하면 뜨는 상세
          화면. 편집 모드에서만 열 수 있어 `edit.isEditing`을 함께 확인합니다. */}
      <AnimatePresence>
        {edit.isEditing && addContentMode && (
          <PlanDetailAddContentModal
            mode={addContentMode}
            currentAccommodationId={currentAccommodationId}
            visitDate={plan.startDate}
            participantCount={plan.participantCount}
            isAddContentFull={edit.isAddContentFull}
            onClose={() => setAddContentMode(null)}
            onAddContent={edit.addContent}
            onReplaceAccommodation={edit.replaceAccommodation}
            onOpenDetail={setDetailContent}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {edit.isEditing && detailContent && (
          <PlanDetailContentDetailModal
            content={detailContent}
            regionName={resolveRegionName(detailContent, sigunguList ?? [])}
            onClose={() => setDetailContent(null)}
            isFull={edit.isAddContentFull}
            onAdd={(content) => {
              edit.addContent(content);
              setDetailContent(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
