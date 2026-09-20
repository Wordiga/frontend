import { ImageOff } from "lucide-react";

import Money from "@/shared/assets/icons/money.svg?react";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { cn } from "@/shared/lib/utils";

import type { PlanContent } from "@/entities/plan/model/types";
import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content/model/types";

import {
  formatContentCost,
  formatContentTimeRange,
} from "../model/plan-detail-helpers";

interface Props {
  content: PlanContent;
  className?: string;
}

/**
 * 일자별 콘텐츠 카드. Figma에 있던 4 states는 모두 데이터값만으로 자연스럽게
 * 갈립니다 — 별도 state prop 없이 `startTime`/`cost`가 `null`인지로 분기합니다.
 *
 * - default(node-id=1649-15671): `startTime`이 없으면(값 자체가 없는 경우) 시간 배지를
 *   생략하고 비용만 보여줍니다
 * - long title(node-id=1649-15711): 제목이 길면 카테고리가 다음 줄로 자연스럽게 밀립니다
 * - 입장료 무료(node-id=1761-15468): `cost?.perPersonShare === 0`
 * - error(node-id=1761-15499): `cost`가 `null`이면 "-" — `cost` 필드 도입(2026-09-16
 *   백엔드 커밋 `b670886`) 이전의 레거시 일정 데이터에만 해당합니다. 편집 저장
 *   (`PUT /plans/{planId}/contents`)은 이제 항상 즉시 비용을 채워서 돌려주므로,
 *   편집 직후 이 상태가 나타나는 경우는 더 이상 없습니다.
 *
 * ⚠️ 실내여부·우천시 추천 배지(Figma의 "Sub Contents" 줄)는 백엔드가 아직 안 줘서
 * 구현하지 않았습니다(작업 지시서 명시) → `docs/checklist/backend-pending.md`에 기록.
 *
 * ⚠️ 비용 앞 원화 아이콘(`Banknote`)은 디자인 시스템에 원화 아이콘 asset이 없어
 * lucide-react로 임시 대체했습니다 — 디자이너 asset이 오면 교체하세요.
 */
export function PlanDetailCard({ content, className }: Props) {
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
        "flex w-full gap-3 rounded-2xl border border-black-6 p-3",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          {/* 제목이 길면 카테고리가 다음 줄로 자연스럽게 밀리도록 flex 대신
              일반 텍스트 흐름을 씁니다(Figma node-id=1649-15711 "long title").
              최대 2줄(title 1줄 + category 1줄)로 묶습니다. */}
          <p className="line-clamp-2 text-zinc-900">
            <span className="text-body-large-bold">{content.title}</span>
            {category && (
              <span className="text-body-medium ml-1.5 text-zinc-500">
                {category}
              </span>
            )}
          </p>

          <div className="text-body-medium flex flex-col gap-1 text-zinc-600">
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
    </div>
  );
}
