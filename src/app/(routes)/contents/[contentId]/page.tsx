import type { Metadata } from "next";

import { getTourismContentDetailForMetadata } from "@/entities/tourism-content";

import { ContentDetailPage } from "./content-detail-page";

const DESCRIPTION_MAX_LENGTH = 150;

/**
 * 검색엔진·링크 미리보기용 메타데이터. 화면 자체는 클라이언트 컴포넌트
 * (`content-detail-page.tsx`)가 그리지만, 제목·설명·대표 이미지는 서버에서 먼저
 * 채워 초기 HTML에 들어가게 합니다. 조회에 실패하면 레이아웃 기본값을 그대로 씁니다.
 */
export async function generateMetadata({
  params,
}: PageProps<"/contents/[contentId]">): Promise<Metadata> {
  const { contentId } = await params;

  try {
    const { common } = await getTourismContentDetailForMetadata(contentId);
    const description =
      common.overview
        ?.replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, DESCRIPTION_MAX_LENGTH) || undefined;

    return {
      title: `${common.title} | Wordiga`,
      description,
      openGraph: {
        title: common.title,
        description,
        images: common.firstImage ? [common.firstImage] : undefined,
      },
    };
  } catch {
    return {};
  }
}

export default function Page() {
  return <ContentDetailPage />;
}
