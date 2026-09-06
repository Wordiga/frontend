import type { SigunguArea } from "../model/types";

/**
 * 콘텐츠의 지역명(시군구)을 구합니다.
 *
 * 목록 API 응답의 `lDongSignguCd`로 시군구 목록을 찾는 게 원칙이지만,
 * **실제 서버는 이 필드를 `null`로 내려주는 경우가 많습니다**(명세에는 있음
 * → docs/checklist/backend-pending.md A-7). 그래서 코드가 없으면 주소
 * 문자열(`addr1`)에 들어 있는 시군구명을 찾아 대신 씁니다.
 *
 * 주소에서 찾을 때는 **가장 긴 이름이 이깁니다** — "충청남도 천안시 서북구 ..."는
 * `천안시`와 `천안시 서북구`에 모두 걸리는데, 더 구체적인 쪽이 맞습니다.
 */
export function resolveRegionName(
  content: { lDongSignguCd: string | null; addr1: string | null },
  sigunguList: SigunguArea[],
): string | null {
  if (content.lDongSignguCd) {
    const matched = sigunguList.find(
      (area) => area.code === content.lDongSignguCd,
    );
    if (matched) return matched.name;
  }

  const addr = content.addr1;
  if (!addr) return null;

  return (
    sigunguList
      .filter((area) => addr.includes(area.name))
      .sort((a, b) => b.name.length - a.name.length)[0]?.name ?? null
  );
}
