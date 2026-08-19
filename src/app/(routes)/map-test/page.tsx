import Link from "next/link";

/**
 * [임시] 지도-목록 동기화 방식 비교용 인덱스.
 *
 * 같은 필터·같은 지도 시야 로직 위에서 목록 페이징 방식만 다른 두 구현을
 * 번갈아 열어볼 수 있게 링크만 두는 페이지입니다.
 * 검증이 끝나면 이 폴더(`src/app/(routes)/map-test`)를 통째로 삭제하면 됩니다.
 * 단, `shared/config/env.ts`의 `kakaoMapAppKey`와 `.env` 항목은 남겨두세요.
 */

const VARIANTS = [
  {
    href: "/map-test/infinite-scroll",
    title: "무한스크롤",
    description:
      "목록을 계속 이어붙이고, 좌측 패널에 실제로 보이는 카드만 지도에 마커로 띄웁니다. 스크롤에 따라 마커가 계속 바뀝니다.",
  },
  {
    href: "/map-test/offset",
    title: "오프셋 페이지네이션",
    description:
      "한 페이지 16개씩 끊어서 보여주고, 그 페이지의 콘텐츠가 그대로 마커가 됩니다. 카드/마커 호버 강조와 '이 지역에서 검색' 버튼이 있습니다.",
  },
];

export default function MapTestIndexPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-body-large-bold text-zinc-900">
          지도 테스트 페이지
        </h1>
        <p className="text-body-small text-zinc-500">
          목록 페이징 방식만 다른 두 구현입니다. 필터와 지도 시야 조정 로직은
          동일합니다.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {VARIANTS.map((variant) => (
          <li key={variant.href}>
            <Link
              href={variant.href}
              className="flex flex-col gap-1 rounded-2xl border border-border p-4 transition-colors hover:bg-zinc-100"
            >
              <span className="text-body-medium-bold text-zinc-900">
                {variant.title}
              </span>
              <span className="text-body-small text-zinc-500">
                {variant.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
