import type { Metadata } from "next";

import { SITE_OG_IMAGE, SITE_OPEN_GRAPH } from "@/shared/config/site";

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

    const path = `/contents/${contentId}`;

    return {
      // 루트 레이아웃 템플릿이 " | 워디가"를 붙입니다.
      title: common.title,
      description,
      alternates: { canonical: path },
      // 자식의 openGraph는 부모와 병합되지 않고 통째로 바뀌므로 사이트 공통값을 함께 넣습니다.
      openGraph: {
        ...SITE_OPEN_GRAPH,
        title: common.title,
        description,
        url: path,
        // 장소 사진이 없으면 사이트 대표 이미지로 대체합니다 —
        // openGraph를 통째로 바꾸므로 비워 두면 부모의 이미지도 사라집니다.
        images: [common.firstImage ?? SITE_OG_IMAGE],
      },
    };
  } catch {
    return {};
  }
}

export default function Page() {
  return <ContentDetailPage />;
}
