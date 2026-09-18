import type { DetailInfo, RoomDetail, RoomImage } from "../model/types";

/** 요금 줄 하나 (예: "비수기 250,000원 / 290,000원"). */
export interface RoomFeeRow {
  label: "비수기" | "성수기";
  amount: string;
}

/** 객실 카드 하나 — 이미 화면에 그릴 형태로 가공된 값. */
export interface RoomCard {
  id: string;
  title: string;
  /** "기준 N명 (최대 N명)". 인원 정보가 전혀 없으면 `null`. */
  capacityLabel: string | null;
  /** "181㎡". 면적 정보가 없으면 `null`. */
  sizeLabel: string | null;
  feeRows: RoomFeeRow[];
  images: RoomImage[];
}

const LODGING_CONTENT_TYPE_ID = "32";

function toAmount(raw: string | null): string | null {
  if (!raw) return null;
  const value = Number(raw);
  if (Number.isNaN(value)) return null;
  return `${value.toLocaleString("ko-KR")}원`;
}

function buildFeeRow(
  label: "비수기" | "성수기",
  weekday: string | null,
  weekend: string | null,
): RoomFeeRow | null {
  const parts = [toAmount(weekday), toAmount(weekend)].filter(
    (part): part is string => part !== null,
  );
  if (parts.length === 0) return null;
  return { label, amount: parts.join(" / ") };
}

function toSortWeight(raw: string | null): number {
  const value = raw ? Number(raw) : 0;
  return Number.isNaN(value) ? 0 : value;
}

/**
 * 숙박 콘텐츠(contentTypeId `"32"`)의 객실 카드 목록을 만듭니다. 다른 타입은
 * 항상 빈 배열입니다.
 *
 * - 요금(비수기·성수기 4개 필드)이 전혀 없는 객실은 제외합니다(노출 정책 4).
 * - 최대인원 내림차순, 동률이면 면적 내림차순으로 정렬합니다(노출 정책 3). 값이
 *   없으면 0으로 취급해 정렬 우선순위 최하위로 둡니다.
 */
export function buildRoomCards(
  contentTypeId: string,
  details: DetailInfo[] | RoomDetail[],
): RoomCard[] {
  if (contentTypeId !== LODGING_CONTENT_TYPE_ID) return [];

  const rooms = details as RoomDetail[];

  return rooms
    .map((room, index) => {
      const feeRows = [
        buildFeeRow(
          "비수기",
          room.roomOffSeasonWeekdayMinFee,
          room.roomOffSeasonWeekendMinFee,
        ),
        buildFeeRow(
          "성수기",
          room.roomPeakSeasonWeekdayMinFee,
          room.roomPeakSeasonWeekendMinFee,
        ),
      ].filter((row): row is RoomFeeRow => row !== null);

      if (feeRows.length === 0) return null;

      const capacityLabel =
        room.roomBaseCount || room.roomMaxCount
          ? `기준 ${room.roomBaseCount ?? "-"}명 (최대 ${room.roomMaxCount ?? "-"}명)`
          : null;

      const card: RoomCard = {
        id: `${room.roomTitle ?? "room"}-${index}`,
        title: room.roomTitle ?? "",
        capacityLabel,
        sizeLabel: room.roomSizeSquareMeters
          ? `${room.roomSizeSquareMeters}㎡`
          : null,
        feeRows,
        images: room.roomImages ?? [],
      };

      return {
        card,
        maxCount: toSortWeight(room.roomMaxCount),
        size: toSortWeight(room.roomSizeSquareMeters),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort((a, b) => b.maxCount - a.maxCount || b.size - a.size)
    .map((entry) => entry.card);
}
