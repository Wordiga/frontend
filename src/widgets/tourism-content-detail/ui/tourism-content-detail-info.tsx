"use client";

import { type ReactNode, useState } from "react";

import ChevronDownIcon from "@/shared/assets/icons/chevron_down.svg?react";
import ChevronUpIcon from "@/shared/assets/icons/chevron_up.svg?react";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import type {
  CommonDetail,
  DetailInfo,
} from "@/entities/tourism-content/model/types";

/**
 * 이 길이를 넘는 반복정보 텍스트는 한 줄로 접어두고 chevron으로 펼칩니다.
 * Figma의 "휴관 공지" 더보기·"관람료" 펼치기가 특정 필드명이 아니라 텍스트
 * 길이에 반응하는 것으로 보여, `infoName`을 하드코딩하지 않고 길이 기준으로
 * 일반화했습니다.
 */
const LONG_TEXT_THRESHOLD = 30;
const CLOSED_DAY_PATTERN = /휴무|쉬는/;

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      className="text-body-small h-auto shrink-0 rounded px-1 py-0 text-zinc-500 underline"
      onClick={() => {
        void navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? "복사됨" : "복사"}
    </Button>
  );
}

function InfoRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full items-center gap-2">
      <div className="flex h-6 w-[18px] shrink-0 items-center justify-center">
        <TimeIcon className="size-4.5 [&_path]:fill-zinc-400" />
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
    </div>
  );
}

function DetailInfoRow({ info }: { info: DetailInfo }) {
  const [expanded, setExpanded] = useState(false);
  const text = info.infoText ?? "";
  const isLong = text.length > LONG_TEXT_THRESHOLD;
  const isClosedDay = CLOSED_DAY_PATTERN.test(info.infoName ?? "");

  return (
    <InfoRow>
      <div className="flex min-w-0 flex-1 items-center gap-1">
        {info.infoName && (
          <span className="text-body-medium shrink-0 text-zinc-800">
            {info.infoName}
          </span>
        )}
        <span
          className={cn(
            "text-body-medium min-w-0",
            isClosedDay ? "text-red-500" : "text-zinc-800",
            !expanded && isLong && "truncate",
          )}
        >
          {text}
        </span>
      </div>
      {isLong && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={expanded ? "접기" : "펼치기"}
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="shrink-0"
        >
          {expanded ? (
            <ChevronUpIcon className="size-4.5" />
          ) : (
            <ChevronDownIcon className="size-4.5" />
          )}
        </Button>
      )}
    </InfoRow>
  );
}

interface TourismContentDetailInfoProps {
  common: CommonDetail;
  details: DetailInfo[];
}

/**
 * 주소·홈페이지·전화 + 반복정보(`details[]`) 목록 + 개요 문단.
 *
 * `details[]`는 관광타입마다 다른 반복정보를 담는 범용 배열(`infoName`/`infoText`)이라,
 * 특정 필드를 하드코딩하지 않고 그대로 순회 렌더링합니다.
 */
export function TourismContentDetailInfo({
  common,
  details,
}: TourismContentDetailInfoProps) {
  return (
    <div className="flex w-full flex-col gap-3 py-2">
      {common.addr1 && (
        <InfoRow>
          <span className="text-body-medium min-w-0 truncate text-zinc-800">
            {common.addr1}
          </span>
          <CopyButton value={common.addr1} />
        </InfoRow>
      )}

      {common.homepage &&
        (() => {
          // 홈페이지 필드가 "천안 문화관광 https://..." 처럼 설명 텍스트와
          // URL이 한 문자열에 섞여 오는 경우가 있어, URL만 추출해 링크로 걸고
          // 나머지는 일반 텍스트로 둡니다. URL을 못 찾으면 링크를 걸지 않습니다.
          const url = common.homepage.match(/https?:\/\/\S+/)?.[0];

          return (
            <InfoRow>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-body-medium min-w-0 truncate text-blue-600"
                >
                  {common.homepage}
                </a>
              ) : (
                <span className="text-body-medium min-w-0 truncate text-zinc-800">
                  {common.homepage}
                </span>
              )}
            </InfoRow>
          );
        })()}

      {common.tel && (
        <InfoRow>
          <span className="text-body-medium min-w-0 truncate text-zinc-800">
            {common.tel}
          </span>
          <CopyButton value={common.tel} />
        </InfoRow>
      )}

      {/* details 배열은 관광타입마다 다른 반복정보를 담는 범용 배열이라, 각 관광타입에 따라 보여줄 정보 확정 필요함 */}
      {/* {details.map((info, index) => (
        <DetailInfoRow key={`${info.infoName ?? "info"}-${index}`} info={info} />
      ))} */}

      {common.overview && (
        <div className="flex flex-col gap-3 py-4">
          <p className="text-body-large-bold text-zinc-800">상세 정보</p>
          <p className="text-body-medium whitespace-pre-line text-zinc-800">
            {common.overview}
          </p>
        </div>
      )}
    </div>
  );
}
