"use client";

import { useParams } from "next/navigation";

import { AuthGuard } from "@/entities/auth/ui/auth-guard";

import { WishFolderDetailSection } from "@/widgets/wish-folder-detail";

export default function WishFolderDetailPage() {
  // `useParams()`가 세그먼트를 디코딩하지 않고 그대로 돌려줍니다
  // (`WishFolderCard`가 `encodeURIComponent`로 만든 값). 여기서 한 번만
  // 디코딩해서 이후 화면 전체(헤더 표시, wish-api.ts의 재인코딩)가
  // 평문 폴더명을 받도록 통일합니다 — 안 하면 이중 인코딩되어 백엔드가 404/400을 냅니다.
  const { folderName: encodedFolderName } = useParams<{
    folderName: string;
  }>();
  const folderName = decodeURIComponent(encodedFolderName);

  return (
    <AuthGuard>
      <WishFolderDetailSection folderName={folderName} />
    </AuthGuard>
  );
}
