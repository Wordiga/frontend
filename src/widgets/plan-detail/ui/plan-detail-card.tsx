import { ImageOff } from "lucide-react";

import InfoIcon from "@/shared/assets/icons/info.svg?react";
import Money from "@/shared/assets/icons/money.svg?react";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { cn } from "@/shared/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import type {
  PlanContent,
  RainAlternativeCandidate,
} from "@/entities/plan/model/types";
import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content/model/types";

import {
  formatContentCost,
  formatContentTimeRange,
} from "../model/plan-detail-helpers";

interface Props {
  content: PlanContent;
  className?: string;
  /** 우천시 추천 대체 장소(최상위 후보 1개). 없으면 줄 자체를 렌더링하지 않습니다. */
  rainAlternative?: RainAlternativeCandidate | null;
}

/**
 * 일자별 콘텐츠 카드. Figma에 있던 4 states는 모두 데이터값만으로 자연스럽게
 * 갈립니다 — 별도 state prop 없이 `startTime`/`cost`가 `null`인지로 분기합니다.
 *
 * - default(node-id=1649-15671): `startTime`이 없으면(값 자체가 없는 경우) 시간 배지를
 *   생략하고 비용만 보여줍니다
 * - long title(node-id=1649-15711): 제목이 길면 줄바꿈 없이 ...으로 잘리고, 카테고리는
 *   항상 온전히 보입니다
 * - 입장료 무료(node-id=1761-15468): `cost?.perPersonShare === 0`
 * - error(node-id=1761-15499): `cost`가 `null`이면 "-" — `cost` 필드 도입(2026-09-16
 *   백엔드 커밋 `b670886`) 이전의 레거시 일정 데이터에만 해당합니다. 편집 저장
 *   (`PUT /plans/{planId}/contents`)은 이제 항상 즉시 비용을 채워서 돌려주므로,
 *   편집 직후 이 상태가 나타나는 경우는 더 이상 없습니다.
 *
 * "우천시 추천" 줄(Figma의 "Sub Contents", node-id=2008-19390)은 2026-09-21
 * 백엔드 PR #54의 `GET /plans/{planId}/rain-alternatives`로 구현했습니다
 * (`docs/checklist/backend-pending.md` C-1). 백엔드가 대체 후보를 최대 3개
 * 주지만 Figma 목업엔 콘텐츠명 1개만 있어 최상위 후보만 표시하고(사용자 확인),
 * 비클릭형(정보 표시만)입니다 — 상세 모달 연결 없음. 편집 모드에선 이 컴포넌트
 * 자체를 안 쓰므로(`PlanDetailEditCard`가 대신 렌더링) 별도 방어가 필요 없습니다.
 *
 * ⚠️ 비용 앞 원화 아이콘(`Banknote`)은 디자인 시스템에 원화 아이콘 asset이 없어
 * lucide-react로 임시 대체했습니다 — 디자이너 asset이 오면 교체하세요.
 */
export function PlanDetailCard({ content, className, rainAlternative }: Props) {
  const category = content.contentTypeId
    ? CONTENT_TYPE_LABEL[content.contentTypeId]
    : null;
  const timeRangeLabel = formatContentTimeRange(
    content.startTime,
    content.endTime,
  );

  return (
    <div
      className={cn(
        "flex w-full min-w-0 gap-3 rounded-lg border border-zinc-200 p-3",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col items-center justify-between gap-1">
        <div className="flex w-full min-w-0 gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {/* 제목+카테고리는 한 줄 고정(Figma node-id=1649-15711 "long title" —
              줄바꿈 대신 제목만 ...으로 잘립니다). 카테고리는 shrink-0으로 항상
              온전히 보이고, 제목만 min-w-0 + truncate로 남는 공간에서 줄어듭니다. */}
            <div className="flex min-w-0 items-baseline gap-2 text-zinc-900">
              <span className="text-body-medium-bold min-w-0 truncate">
                {content.title}
              </span>
              {category && (
                <span className="text-body-small shrink-0 text-zinc-500">
                  {category}
                </span>
              )}
            </div>

            <div className="text-body-small flex flex-col gap-1 text-zinc-600">
              {/* {timeRangeLabel && (
              <span className="flex items-center gap-1">
                <TimeIcon className="size-4" />
                {timeRangeLabel}
              </span>
            )} */}
              <span className="flex items-center gap-1">
                <Money className="size-4 [&_path]:fill-zinc-300" />
                {formatContentCost(content.cost?.perPersonShare ?? null)}
              </span>
            </div>
          </div>
          <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-300">
            {content.thumbnailUrl ? (
              <img
                src={content.thumbnailUrl}
                alt="Thumbnail"
                className="size-full rounded-lg object-cover"
              />
            ) : (
              <ImageOff className="size-5" />
            )}
          </div>
        </div>

        {rainAlternative && (
          <div className="text-body-xsmall mt-1 flex w-full items-center gap-1.5 rounded-lg border border-zinc-100 bg-zinc-50 px-2 py-1.5 text-zinc-800">
            <span className="flex shrink-0 items-center gap-1">
              우천시 추천
              <Tooltip>
                <TooltipTrigger className="inline-flex">
                  <InfoIcon className="size-3.5 text-zinc-400" />
                </TooltipTrigger>
                <TooltipContent>
                  비 오는 날에도 가기 좋은 실내 대체 장소예요
                </TooltipContent>
              </Tooltip>
            </span>
            <span className="truncate text-zinc-700">
              {rainAlternative.title}
            </span>
            <div className="ml-auto flex size-5 shrink-0 items-center justify-center overflow-hidden rounded text-zinc-300">
              {rainAlternative.thumbnailUrl ? (
                <img
                  src={rainAlternative.thumbnailUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <ImageOff className="size-3.5" />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
