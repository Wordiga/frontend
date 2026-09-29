"use client";

import ThumbUp from "@/shared/assets/icons/thumb-up1.svg?react";
import { Button } from "@/shared/ui/button";

interface Props {
  /** 인증 상태 확인 전(auth store hydration 전)이면 true — 스켈레톤을 보여줍니다. */
  isPending?: boolean;
  isAuthenticated: boolean;
  totalScore?: number;
  reasons?: string[];
  /** 비로그인 상태에서 카드를 눌렀을 때 (예: 로그인 모달 열기). */
  onLoginClick?: () => void;
}

/**
 * 만족도(워크숍 예상 만족도) 카드. "조회 중" · "비로그인" · "데이터 부족" ·
 * "값 있음" 네 상태를 분리해서 보여줍니다.
 *
 * `totalScore === undefined`와 "조회 중"을 하나로 합쳐 판단하면 로그인
 * 여부·데이터 유무와 무관하게 로딩 스켈레톤이 영원히 표시되므로 반드시
 * `isPending`을 별도로 받습니다.
 */
export function TourismContentSatisfactionNotice({
  isPending = false,
  isAuthenticated,
  totalScore,
  reasons,
  onLoginClick,
}: Props) {
  if (isPending) {
    return (
      <div className="h-11.25 w-full animate-pulse rounded-lg bg-gradient-to-r from-zinc-300 to-zinc-100" />
    );
  }

  if (!isAuthenticated) {
    return (
      <Button
        variant="ghost"
        onClick={onLoginClick}
        className="h-auto w-full flex-col items-start justify-start gap-1 rounded-xl border border-zinc-200 p-3 text-left whitespace-normal"
      >
        <p className="text-body-medium-bold text-zinc-800">
          로그인하면 이 콘텐츠의 워크숍 예상 만족도를 볼 수 있어요.
        </p>
      </Button>
    );
  }

  if (totalScore === undefined) {
    return (
      <div className="flex w-full flex-col gap-1 rounded-xl border border-zinc-200 p-3">
        <p className="text-body-medium-bold text-zinc-800">
          아직 이 콘텐츠의 만족도를 계산할 데이터가 부족해요.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-1 rounded-xl border border-zinc-200 p-3">
      <div className="flex w-fit items-center gap-1">
        <ThumbUp className="h-4 w-4 text-brand-lv2 [&_path]:fill-brand-lv2" />
        <p className="text-body-medium-bold w-fit bg-gradient-to-r from-brand-lv2 to-brand-lv3 bg-clip-text text-transparent">
          워크숍 예상 만족도 {Math.round(totalScore)}%
        </p>
      </div>
      {/* 네 구성요소가 전부 중립값(imputed)이면 `reasons`가 빈 배열로 옵니다
          (undefined 아님) — length로 판단해야지 배열 자체의 진리값(빈 배열도
          truthy)으로 판단하면 이 케이스에서 안내 문구가 통째로 사라집니다. */}
      {reasons && reasons.length > 0 ? (
        <ul className="list-disc pl-5.25">
          {reasons.map((reason) => (
            <li key={reason} className="text-body-small text-zinc-500">
              {reason}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="list-disc pl-5.25">
          <li className="text-body-small text-zinc-500">
            인기도·연령 적합도·체류 적합도·쾌적도를 종합해 예상한 값이에요.
          </li>
        </ul>
      )}
    </div>
  );
}
