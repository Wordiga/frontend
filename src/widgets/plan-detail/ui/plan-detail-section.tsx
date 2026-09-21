"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";

import { getApiErrorMessage } from "@/shared/api/api-error";
import Pencil from "@/shared/assets/icons/pencil.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import {
  useCreateProposal,
  usePlan,
  useRainAlternatives,
} from "@/entities/plan/api/plan-queries";
import { useSigunguList } from "@/entities/tourism-content/api/tourism-content-queries";
import {
  resolveRegionCode,
  resolveRegionName,
} from "@/entities/tourism-content/lib/region-name";
import type { TourismContentSummary } from "@/entities/tourism-content/model/types";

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
  // 일정 상세 응답에 제안서가 없으면(`plan.proposal === null`) "AI 제안서 보기"
  // 탭을 비활성화합니다(Figma "AI 제안서 생성 전" 상태).
  //
  // `usePlan` 응답은 첫 렌더 땐 아직 로딩 중이라(`plan`이 `undefined`) 이
  // 기본값을 `useState` 초기값으로 두면 "제안서가 이미 있는 채로 페이지에
  // 들어온 경우"를 못 잡습니다(React가 초기값을 첫 렌더에서만 씀) — 그래서
  // 사용자가 직접 탭을 바꾼 적이 있는지만 상태로 들고, 없으면 매 렌더
  // `plan.proposal` 유무로 기본값을 다시 계산합니다.
  const [viewOverride, setViewOverride] = useState<PlanDetailView | null>(null);
  const view = viewOverride ?? (plan?.proposal ? "proposal" : "map");
  const [addContentMode, setAddContentMode] = useState<AddContentMode | null>(
    null,
  );
  // "변경" 버튼을 누른 그 숙소 카드의 contentId를 클릭 시점에 고정해둡니다 —
  // editDays에서 매번 다시 찾으면(findAccommodation) 항상 "첫 번째로 발견된
  // 숙소"만 나와서, 두 번째 숙소 카드의 "변경"을 눌러도 첫 번째 숙소가
  // 바뀌는 오동작이 생깁니다.
  const [changeTargetAccommodationId, setChangeTargetAccommodationId] =
    useState<string | null>(null);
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
  const { data: rainAlternativesData } = useRainAlternatives(planId);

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

  // "장소 추가"/"숙소 변경" 검색을 이 일정의 지역으로 좁히는 데 씁니다 —
  // PlanContent 응답엔 lDongSignguCd가 없어(entities/plan/model/types.ts)
  // 첫 콘텐츠의 addr1으로 역추출합니다(백엔드가 일정 제목을 지을 때 쓰는
  // "첫 번째 선택 콘텐츠의 시군구"와 같은 기준). 못 찾으면 필터 없이 검색.
  const firstContent = plan.days[0]?.contents[0];
  const planRegionCode = firstContent
    ? resolveRegionCode(
        { lDongSignguCd: null, addr1: firstContent.addr1 },
        sigunguList ?? [],
      )
    : null;
  const latestProposal = plan.proposal ?? null;
  // "장소 추가" 모달 목록에서 이미 담은 콘텐츠를 제외하는 데 씁니다 — 인라인
  // 행 버튼·상세 모달 CTA 두 경로 모두에서 추가될 수 있어, 항상 최신
  // `editDays` 기준으로 다시 계산합니다(early return 이후라 `useMemo`가 아닌
  // 일반 계산 — 이 컴포넌트가 조기 반환하는 지점보다 뒤라 훅으로 두면 규칙
  // 위반입니다).
  const existingContentIds = new Set(
    edit.editDays.flatMap((day) => day.contents.map((c) => c.contentId)),
  );
  // 우천시 추천 최상위 후보만 뽑아 조회용 맵으로. `alternatives`가 빈 배열이면
  // 맵에 안 넣어 "후보 0개면 줄 자체를 숨김" 요구사항을 여기서 해소합니다
  // (사용자 확인, `plan-detail-card.tsx` docstring 참고). 뷰 모드에만 내려주므로
  // 편집 모드에선 계산해도 실제로 쓰이지 않습니다.
  const rainAlternativeByContentId = new Map(
    (rainAlternativesData?.items ?? [])
      .filter((source) => source.alternatives.length > 0)
      .map((source) => [source.sourceContentId, source.alternatives[0]]),
  );

  const handleCreateProposal = () => {
    createProposal.mutate(undefined, {
      onSuccess: () => setViewOverride("proposal"),
    });
  };

  return (
    <div className="relative flex w-full flex-1">
      <div
        className={cn(
          "flex min-w-0 flex-col gap-8 px-10",
          // Figma Overview(node-id=1649-11921, "일정 생성 (좌측 fixed)")를 실측한
          // 좌우 비율(약 467:813 = 1280 프레임 기준)을 따릅니다 — 지도가 있을 땐
          // 이 좌측 목록 칸이 고정폭이고 지도가 남은 폭을 채웁니다. 당일치기라
          // 지도 자체가 없으면(`isDayTrip`) 목록이 전체 폭을 씁니다.
          isDayTrip ? "flex-1" : "w-[468px] shrink-0",
          // ⚠️ 편집 모드에선 `pb-16`을 빼야 합니다 — `PlanDetailEditFooter`가
          // `sticky bottom-0`인데, 이 여백이 있으면 끝까지 스크롤해도 그
          // 만큼(64px) 바닥에서 떨어져 나갑니다.
          !edit.isEditing && "pb-16",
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
              onChangeAccommodation={(contentId) => {
                setChangeTargetAccommodationId(contentId);
                setAddContentMode("accommodation");
              }}
            />
            <PlanDetailEditFooter
              onCancel={edit.cancelEdit}
              onSubmit={edit.submitEdit}
              submitDisabled={!edit.isDirty}
              isPending={edit.isPending}
              errorMessage={edit.errorMessage}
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

            {plan.days.map((day, index) => (
              <PlanDetailDayList
                key={day.dayNumber}
                day={day}
                headingRef={registerDay(day.dayNumber)}
                rainAlternatives={rainAlternativeByContentId}
                // "편집" 버튼은 기본 상태에선 헤더가 아니라 첫 일자 제목 옆에
                // 있습니다(Figma node-id=1761-13788 실측, `plan-detail-header.tsx`
                // docstring 참고). 제안서 생성 후엔 일정을 더 편집할 수 없어
                // 버튼 자체를 숨깁니다(`plan-detail-header.tsx`의 접힌 헤더
                // "편집" 버튼과 동일).
                headingAction={
                  index === 0 && !plan.proposal ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={edit.startEdit}
                    >
                      <Pencil className="size-4" />
                      편집
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </>
        )}
      </div>

      {/* {!isDayTrip && ( */}
      <div className="sticky top-16 hidden h-[calc(100vh-4rem)] min-w-0 flex-1 flex-col lg:flex">
        <PlanDetailViewTabs
          active={view}
          onChange={setViewOverride}
          proposalDisabled={!plan.proposal}
        />
        {/* `/plan` 장바구니 상세 모달과 같은 원리 — `plan-design-map.tsx`의
              `detailModalSlot`처럼, 이 우측 패널(지도/제안서) 자신의 relative
              박스 안에 겹쳐 그립니다. 그래서 좌측 목록·좌측 sticky 헤더와는
              전혀 안 겹치고, `inset-y-4 left-4` 기본값 그대로 써도 됩니다
              (아래 "확정한 것"의 이전 시도— 좌측 헤더를 피하려던 top 오프셋
              — 는 이제 필요 없어 지웠습니다). */}
        <div className="relative min-h-0 flex-1">
          {view === "map" && (
            <PlanDetailMap
              days={mapDays}
              activeDayNumber={activeDay}
              weatherRegionCode={planRegionCode}
              visitMonth={plan.visitMonth}
            />
          )}
          {view === "proposal" && latestProposal && (
            <PlanDetailProposalViewer proposal={latestProposal} />
          )}

          <AnimatePresence>
            {edit.isEditing && addContentMode && (
              <PlanDetailAddContentModal
                mode={addContentMode}
                currentAccommodationId={changeTargetAccommodationId}
                visitMonth={plan.visitMonth}
                participantCount={plan.participantCount}
                stayDays={plan.stayDays}
                lDongSignguCd={planRegionCode}
                isAddContentFull={edit.isAddContentFull}
                existingContentIds={existingContentIds}
                onClose={() => {
                  setAddContentMode(null);
                  setChangeTargetAccommodationId(null);
                }}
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
                visitMonth={plan.visitMonth}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* )} */}

      {/* 당일치기는 우측 패널 자체가 없어(위 `isDayTrip` 분기) 앵커로 쓸 map/
          제안서 패널이 없습니다 — 이 드문 경우에만 좌측 칸 기준으로 대신
          띄웁니다(왼쪽 sticky 헤더를 가리지 않도록 위쪽 여백을 더 둠). */}
      {/* {isDayTrip && (
        <>
          <AnimatePresence>
            {edit.isEditing && addContentMode && (
              <PlanDetailAddContentModal
                mode={addContentMode}
                currentAccommodationId={currentAccommodationId}
                visitMonth={plan.visitMonth}
                participantCount={plan.participantCount}
                stayDays={plan.stayDays}
                lDongSignguCd={planRegionCode}
                isAddContentFull={edit.isAddContentFull}
                existingContentIds={existingContentIds}
                onClose={() => setAddContentMode(null)}
                onAddContent={edit.addContent}
                onReplaceAccommodation={edit.replaceAccommodation}
                onOpenDetail={setDetailContent}
                positionClassName="top-[7.5rem] bottom-4 left-4"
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
                positionClassName="top-[7.5rem] bottom-4 left-4"
                visitMonth={plan.visitMonth}
              />
            )}
          </AnimatePresence>
        </>
      )} */}
    </div>
  );
}
