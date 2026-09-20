import { Loader2, Sparkles } from "lucide-react";

import Download from "@/shared/assets/icons/download.svg?react";
import Plus from "@/shared/assets/icons/plus.svg?react";
import { env } from "@/shared/config/env";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

import type { Proposal } from "@/entities/plan/model/types";

interface Props {
  proposal: Proposal | null;
  /** AI 서버가 응답할 때까지 버튼을 로딩 상태로 바꿉니다. */
  isCreatingProposal?: boolean;
  onCreateProposal?: () => void;
  className?: string;
}

/**
 * 헤더의 "AI 제안서 생성" 버튼 — `plan-detail-header.tsx`의 접힌/펼친 헤더
 * 양쪽에서 재사용합니다.
 *
 * 제안서가 없으면 생성 버튼(생성 중엔 로딩 아이콘 + "생성 중" 문구)을,
 * 있으면 다운로드 버튼으로 바뀝니다 — 다운로드 옵션(PDF/DOCX)은 원래
 * `plan-detail-proposal-viewer.tsx` 하단에 있던 것을 그대로 옮겨왔습니다:
 * `pdfUrl`은 PDF 변환 실패 시 `null`이라 그 경우만 "PDF 형식으로 저장하기"를
 * 비활성화하고, 목 모드(`env.useMockApi`)는 둘 다 실제 파일이 아니라서
 * 전부 비활성화합니다.
 */
export function PlanDetailProposalButton({
  proposal,
  isCreatingProposal = false,
  onCreateProposal,
  className,
}: Props) {
  if (proposal) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button type="button" size="md" className={className} />}
        >
          <Download className="size-4" />
          AI 제안서 다운로드
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <DropdownMenuItem
            disabled={env.useMockApi || !proposal.pdfUrl}
            render={
              !env.useMockApi && proposal.pdfUrl ? (
                <a
                  href={proposal.pdfUrl}
                  download={proposal.fileName.replace(/\.docx$/, ".pdf")}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ) : undefined
            }
          >
            PDF 형식으로 저장하기
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={env.useMockApi}
            render={
              !env.useMockApi ? (
                <a
                  href={proposal.docxUrl}
                  download={proposal.fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ) : undefined
            }
          >
            DOCX 형식으로 저장하기
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      type="button"
      size="md"
      className={className}
      disabled={isCreatingProposal}
      onClick={onCreateProposal}
    >
      {isCreatingProposal ? (
        <Loader2 className="color-keep size-4 animate-spin fill-none" />
      ) : (
        <Plus className="size-4" />
      )}
      {isCreatingProposal ? "AI 제안서 생성 중" : "AI 제안서 생성"}
    </Button>
  );
}
