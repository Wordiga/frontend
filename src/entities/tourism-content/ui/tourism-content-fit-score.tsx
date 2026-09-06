"use client";

import { ThumbsUp } from "lucide-react";

import type { Satisfaction } from "@/entities/tourism-content/model/types";

/** 목업이 근거를 최대 2줄까지 보여줍니다. */
const MAX_REASON_COUNT = 2;

interface Props {
  satisfaction: Satisfaction;
}

/**
 * 워크샵 적합도 박스.
 *
 * 근거 문구는 만족도 항목별 `reason`에서 가져옵니다. 원천 데이터가 없어
 * 중립값으로 채워진 항목(`imputed`)은 근거로 쓰지 않습니다 — 계산 근거가 아니라
 * "값이 없었다"는 뜻이라서입니다.
 */
export function TourismContentFitScore({ satisfaction }: Props) {
  const reasons = [
    satisfaction.popularityScore,
    satisfaction.ageFitScore,
    satisfaction.stayFitScore,
    satisfaction.comfortScore,
  ]
    .filter((component) => !component.imputed && component.reason)
    .map((component) => component.reason as string)
    .slice(0, MAX_REASON_COUNT);

  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border border-zinc-200 p-4">
      <p className="text-body-medium-bold flex items-center gap-1 text-zinc-900">
        <ThumbsUp className="size-4.5 text-zinc-900" />
        워크샵 적합도 {Math.round(satisfaction.totalScore)}%
      </p>

      {reasons.length > 0 && (
        <ul className="flex flex-col gap-1">
          {reasons.map((reason) => (
            <li
              key={reason}
              className="text-body-small flex gap-2 text-zinc-600"
            >
              <span aria-hidden>·</span>
              <span className="min-w-0 flex-1">{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
