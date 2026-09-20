"use client";

import { getApiErrorMessage } from "@/shared/api/api-error";

import { useTourismContentList } from "@/entities/tourism-content/api/tourism-content-queries";
import type { TourismListType } from "@/entities/tourism-content/model/types";

import { TourismContentCarousel } from "./tourism-content-carousel";

const SKELETON_COUNT = 4;

interface TourismContentCarouselSectionProps {
  type: TourismListType;
  title: string;
  description: string;
  /** 계절 정렬 기준 월 (`YYYY-MM`). 없으면 백엔드가 현재 월을 사용합니다. */
  visitMonth?: string;
  /**
   * 만족도(`PERSONALIZED`는 연령 적합도) 산출에 쓰는 연령대 코드 (`10S`~`70S`).
   * 프론트 연령대 옵션 → 이 코드로의 변환은 `toAgeGroupCodes()`(호출부)를 씁니다.
   */
  ageGroups?: string[];
  /** `type="RELATED"`일 때 기준이 되는 콘텐츠 ID. */
  referenceContentId?: string;
  size?: number;
  onUnauthenticatedWish?: () => void;
  /** `TourismContentCard`의 같은 이름 prop 그대로 전달 (기본값 true). */
  showCost?: boolean;
}

function CarouselSkeleton() {
  return (
    <div className="flex w-full gap-4" aria-hidden>
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div key={index} className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="aspect-3/2 w-full animate-pulse rounded-2xl bg-zinc-100" />
          <div className="flex flex-col gap-2">
            <div className="h-4 w-1/2 animate-pulse rounded bg-zinc-100" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TourismContentCarouselSection({
  type,
  title,
  description,
  visitMonth,
  ageGroups,
  referenceContentId,
  size,
  onUnauthenticatedWish,
  showCost,
}: TourismContentCarouselSectionProps) {
  const { data, isPending, isError, error } = useTourismContentList({
    type,
    visitMonth,
    ageGroups,
    referenceContentId,
    size,
  });

  const contents = data?.items ?? [];

  return (
    <section className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading-small text-zinc-950">{title}</h2>
        <p className="text-body-medium text-zinc-500">{description}</p>
      </div>

      {isPending && <CarouselSkeleton />}

      {isError && (
        <p className="text-body-medium py-10 text-center text-zinc-500">
          {getApiErrorMessage(
            error,
            "콘텐츠를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          )}
        </p>
      )}

      {!isPending && !isError && contents.length === 0 && (
        <p className="text-body-medium py-10 text-center text-zinc-500">
          표시할 콘텐츠가 없습니다.
        </p>
      )}

      {!isPending && !isError && contents.length > 0 && (
        <TourismContentCarousel
          contents={contents}
          onUnauthenticatedWish={onUnauthenticatedWish}
          showCost={showCost}
        />
      )}
    </section>
  );
}
