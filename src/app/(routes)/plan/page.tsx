"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

import { loginReturnPath } from "@/shared/lib/login-return-path";

import type { WorkshopSearchCondition } from "@/features/generate-plan/model/types";

import { LoginModal } from "@/widgets/auth-modal";
import { PlanDesignSection } from "@/widgets/plan-design";
import { useWorkshopSearchStore } from "@/widgets/workshop-search-bar";

/**
 * 일정설계 화면.
 *
 * 메인화면에서 날짜·인원을 고르고 "검색하기"를 누르면 여기로 옵니다.
 * 검색 조건은 `workshop-search-store`(localStorage에 persist)에 남아 있어
 * 새로고침·새 탭으로 들어와도 유지됩니다 → docs/todo/schedule-design-page.md
 *
 * `workshop-search-store`(widgets/workshop-search-bar)와 `plan-design`은
 * 둘 다 widgets라 서로 import할 수 없습니다(FSD 단방향). 검색 조건을 읽어
 * `PlanDesignSection`에 값으로 내려주는 조립은 그래서 app 레이어인 여기서 합니다.
 */
export default function PlanPage() {
  const pathname = usePathname();
  // 비로그인 사용자가 하트를 누르거나 일정 생성을 눌렀을 때 로그인을 유도합니다
  // (메인화면과 같은 패턴 — 같은 로그인 모달을 재사용합니다).
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // 로그인 완료 후 이 화면으로 돌아오도록 현재 경로를 저장해둡니다.
  const openLoginModal = () => {
    loginReturnPath.save(pathname);
    setIsLoginOpen(true);
  };

  // genderRatio는 최종적으로 보내지 않기로 결정했습니다(2026-09-13 확정,
  // checklist/team-review-pending.md T-4) — 검색 UI는 그대로 두고, 백엔드
  // 요청 본문에 성별 필드가 생기면 여기서 searchCondition에 되살리세요.
  const { month, stayType, peopleCount, ageGroups } = useWorkshopSearchStore();
  const searchCondition: WorkshopSearchCondition = {
    month,
    stayType,
    peopleCount,
    ageGroups,
  };

  return (
    <>
      <PlanDesignSection
        searchCondition={searchCondition}
        onUnauthenticatedWish={openLoginModal}
        onUnauthenticatedGenerate={openLoginModal}
      />
      <LoginModal open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </>
  );
}
