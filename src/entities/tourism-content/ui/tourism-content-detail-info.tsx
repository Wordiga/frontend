"use client";

import { useState } from "react";

import CalendarIcon from "@/shared/assets/icons/calendar_2.svg?react";
import ChevronDownIcon from "@/shared/assets/icons/chevron_down.svg?react";
import ChevronUpIcon from "@/shared/assets/icons/chevron_up.svg?react";
import GlobeIcon from "@/shared/assets/icons/globe.svg?react";
import InfoFilledIcon from "@/shared/assets/icons/info_filled.svg?react";
import LocationIcon from "@/shared/assets/icons/location.svg?react";
import RestaurantIcon from "@/shared/assets/icons/map/restaurant.svg?react";
import MoneyIcon from "@/shared/assets/icons/money.svg?react";
import MoreInfoIcon from "@/shared/assets/icons/moreinfo.svg?react";
import ParkingIcon from "@/shared/assets/icons/parking.svg?react";
import PhoneIcon from "@/shared/assets/icons/phone.svg?react";
import RoomIcon from "@/shared/assets/icons/room.svg?react";
import ServiceIcon from "@/shared/assets/icons/service.svg?react";
import SofaIcon from "@/shared/assets/icons/sofa.svg?react";
import StairIcon from "@/shared/assets/icons/stair.svg?react";
import TimeIcon from "@/shared/assets/icons/time.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import type { DetailRow } from "@/entities/tourism-content/lib/intro-display";

/**
 * 줄 id → 아이콘. `intro-display.ts`의 `RowSpec.id`와 맞춰야 합니다
 * (요금="fee", 주차="parking", 주소="addr", 웹사이트="homepage",
 * 연락처="contact", 기타 정보="etc", 대표메뉴="menu", 좌석 수="seat",
 * 객실 수="room", 취사/픽업 서비스 여부="service", 편의시설 정보="facility",
 * 휴무일="restDate", 운영/영업 시간="hours"). 표에 없는 id는 기본값(InfoFilledIcon)을 씁니다.
 */
const ROW_ICONS: Partial<Record<string, typeof InfoFilledIcon>> = {
  fee: MoneyIcon,
  parking: ParkingIcon,
  addr: LocationIcon,
  homepage: GlobeIcon,
  contact: PhoneIcon,
  etc: MoreInfoIcon,
  menu: RestaurantIcon,
  seat: SofaIcon,
  room: RoomIcon,
  service: ServiceIcon,
  facility: StairIcon,
  restDate: CalendarIcon,
  hours: TimeIcon,
};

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

/**
 * 상세정보 한 줄.
 *
 * 요약(굵은 강조 포함) + 펼쳤을 때 나오는 하위 줄 구조입니다. 어떤 값이 어디에
 * 들어갈지는 전부 `entities/tourism-content/lib/intro-display.ts`가 정합니다 —
 * 여기서는 정해진 대로 그리기만 합니다.
 */
function InfoRow({ row }: { row: DetailRow }) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = Boolean(row.details?.length);
  const RowIcon = ROW_ICONS[row.id] ?? InfoFilledIcon;

  return (
    <div className="flex w-full items-start gap-2">
      <div className="flex h-6 w-4.5 shrink-0 items-center justify-center">
        <RowIcon className="size-4.5 [&_path]:fill-zinc-300" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-start gap-2">
          {row.links ? (
            // URL은 접힘 없이 전부 나열합니다. 공식 주소는 URL 그대로,
            // 그 외는 한글 타이틀로 옵니다 (intro-display.ts의 링크 정책).
            <p className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
              {row.links.map((link, index) => (
                <span key={link.href} className="flex items-center gap-2">
                  {index > 0 && (
                    <span
                      aria-hidden
                      className="text-body-medium text-zinc-300"
                    >
                      ·
                    </span>
                  )}
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-medium break-all text-blue-600"
                  >
                    {link.label}
                  </a>
                </span>
              ))}
            </p>
          ) : (
            <p className="text-body-medium min-w-0 flex-1 text-zinc-800">
              {row.prefix}
              {row.emphasis && (
                <>
                  {row.prefix ? " " : ""}
                  <span
                    className={cn(
                      "text-body-medium-bold",
                      row.danger && "text-red-600",
                    )}
                  >
                    {row.emphasis}
                  </span>
                </>
              )}
              {row.suffix}
            </p>
          )}

          {row.copyable && row.prefix && <CopyButton value={row.prefix} />}

          {hasDetails && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={expanded ? "접기" : "펼치기"}
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="shrink-0 self-start"
            >
              {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
            </Button>
          )}
        </div>

        {expanded &&
          row.details?.map((line) => (
            <p
              key={line.text}
              className={cn(
                "text-body-medium min-w-0",
                line.muted ? "text-zinc-500" : "text-zinc-800",
              )}
            >
              {line.text}
            </p>
          ))}
      </div>
    </div>
  );
}

interface Props {
  rows: DetailRow[];
}

/**
 * 상세 모달의 상세정보 목록.
 *
 * 어떤 줄이 어떤 순서로 나올지, 무엇을 접을지는 전부
 * `entities/tourism-content/lib/intro-display.ts`가 정합니다.
 */
export function TourismContentDetailInfo({ rows }: Props) {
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
