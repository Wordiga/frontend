"use client";

import { useState } from "react";

import ChevronDownIcon from "@/shared/assets/icons/chevron_down.svg?react";
import ChevronUpIcon from "@/shared/assets/icons/chevron_up.svg?react";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { cn } from "@/shared/lib/utils";

import type { IntroDisplayRow } from "@/entities/tourism-content/lib/intro-display";

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className="text-body-small shrink-0 text-zinc-500 underline"
      onClick={() => {
        void navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? "복사됨" : "복사"}
    </button>
  );
}

function InfoRow({ row }: { row: IntroDisplayRow }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex w-full items-start gap-2">
      {/* 아이콘은 전부 같은 모양입니다 — 디자이너가 항목별 SVG를 주면 여기서 분기하세요. */}
      <div className="flex h-6 w-4.5 shrink-0 items-center justify-center">
        <TimeIcon className="size-4.5 [&_path]:fill-zinc-400" />
      </div>

      <div className="flex min-w-0 flex-1 items-start gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-1">
          {row.label && (
            <span className="text-body-medium-bold shrink-0 text-zinc-800">
              {row.label}
            </span>
          )}

          {row.href ? (
            <a
              href={row.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-body-medium min-w-0 truncate text-blue-600"
            >
              {row.value}
            </a>
          ) : (
            <span
              className={cn(
                "text-body-medium min-w-0 text-zinc-800",
                row.collapsible && !expanded && "truncate",
              )}
            >
              {row.value}
            </span>
          )}
        </div>

        {row.copyable && <CopyButton value={row.value} />}

        {row.collapsible && (
          <button
            type="button"
            aria-label={expanded ? "접기" : "펼치기"}
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="shrink-0 pt-0.5"
          >
            {expanded ? (
              <ChevronUpIcon className="size-4.5" />
            ) : (
              <ChevronDownIcon className="size-4.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

interface Props {
  rows: IntroDisplayRow[];
}

/**
 * 모달의 상세정보 목록.
 *
 * 어떤 줄이 나올지는 관광타입별 규칙이 정합니다
 * → `entities/tourism-content/lib/intro-display.ts`
 *
 * 접힘/펼침은 지금 규칙 표의 `collapsible` 표시를 따릅니다. 어떤 줄을 접을지의
 * 세부 기준은 기획에서 받기로 해서, 판단을 컴포넌트가 아니라 그 표에 몰아뒀습니다.
 */
export function PlanDesignDetailInfo({ rows }: Props) {
  if (rows.length === 0) return null;

  return (
    <div className="flex w-full flex-col gap-3">
      {rows.map((row) => (
        <InfoRow key={row.id} row={row} />
      ))}

      <p className="text-body-small flex items-center gap-1 text-zinc-400">
        운영 정보는 변경될 수 있으니 방문 전 확인해 주세요.
      </p>
    </div>
  );
}
