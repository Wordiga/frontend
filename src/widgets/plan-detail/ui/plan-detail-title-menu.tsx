"use client";

import { ImageIcon } from "lucide-react";

import Download from "@/shared/assets/icons/download.svg?react";
import MoreHorizontal from "@/shared/assets/icons/more.svg?react";
import Pencil from "@/shared/assets/icons/pencil.svg?react";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

interface Props {
  onRename: () => void;
}

/**
 * 타이틀 옆 미트볼 버튼 패널 (Figma node-id=1761-16179).
 *
 * "이름 수정하기"만 구현합니다 — `PATCH /api/v1/plans/{planId}`(api-spec.md 10)로
 * 명확히 매핑됩니다. "이미지로 저장하기"/"파일로 저장하기"는 대응하는 백엔드 API가
 * 없고 무엇을(전체 일정 캡처? 어떤 파일 형식?) 저장하는지 지시서에 없어 비활성
 * placeholder로 남겨둡니다 → `docs/checklist/planning-design-pending.md`에 기록.
 */
export function PlanDetailTitleMenu({ onRename }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-md"
            aria-label="일정 메뉴"
            className="rounded-full"
          />
        }
      >
        <MoreHorizontal className="size-5 text-zinc-800" />
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuItem onClick={onRename}>
          <Pencil />
          이름 수정하기
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <ImageIcon />
          이미지로 저장하기
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Download />
          파일로 저장하기
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
