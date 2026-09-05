"use client";

import { useState } from "react";

import { LoginModal } from "@/widgets/auth-modal";
import { PlanDesignSection } from "@/widgets/plan-design";

/**
 * 일정설계 화면.
 *
 * 메인화면에서 날짜·인원을 고르고 "검색하기"를 누르면 여기로 옵니다.
 * 검색 조건은 `workshop-search-store`(localStorage에 persist)에 남아 있어
 * 새로고침·새 탭으로 들어와도 유지됩니다 → docs/todo/schedule-design-page.md
 */
export default function PlanPage() {
  // 비로그인 사용자가 하트를 눌렀을 때 로그인을 유도합니다 (메인화면과 같은 패턴).
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <>
      <PlanDesignSection onUnauthenticatedWish={() => setIsLoginOpen(true)} />
      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </>
  );
}
