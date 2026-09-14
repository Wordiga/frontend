"use client";

import { ChevronDown, Download } from "lucide-react";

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
  proposal: Proposal;
}

/** `docx-preview`가 매기는 클래스. 페이지 하나 = `.${DOCX_CLASS}-wrapper` 아래의 `section.${DOCX_CLASS}`. */
const DOCX_CLASS = "wordiga-docx";
const PAGE_SELECTOR = `.${DOCX_CLASS}-wrapper > section.${DOCX_CLASS}`;

type Status = "loading" | "ready" | "error";

/**
 * 목 모드 전용 대체 미리보기. 목 모드(`plan-mock.ts`)는 실제 DOCX를 만들지
 * 않고 `docxUrl`을 `"about:blank"`로 두므로 `docx-preview`로 검증할 도리가
 * 없습니다 — 대신 `jsPDF`로 그 자리에서 간단한 PDF를 만들어(여러 페이지 포함)
 * 뷰어·다운로드 흐름 자체는 끝까지 눌러볼 수 있게 합니다. **실제 제안서
 * 내용이 아니라 테스트용 자리표시자**라는 걸 화면에 분명히 적어 둡니다.
 */
async function buildMockPreviewPdf(proposal: Proposal): Promise<string> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();

  const pages = [
    {
      heading: "Wordiga AI 제안서 (목 모드 미리보기)",
      lines: [
        `파일명: ${proposal.fileName}`,
        `생성 시각: ${proposal.createdAt}`,
        "",
        "목 모드에서는 AI 서버가 실제 DOCX를 만들지 않아",
        "docx-preview로 렌더링할 파일이 없습니다.",
        "이 PDF는 뷰어·페이지 이동·다운로드 흐름을 확인하기",
        "위한 테스트용 자리표시자이며, 실제 제안서 내용이",
        "아닙니다.",
      ],
    },
    {
      heading: "2페이지",
      lines: ["페이지 이동 버튼이 잘 동작하는지 확인하는 용도의 페이지입니다."],
    },
    {
      heading: "3페이지",
      lines: [
        "실 백엔드 연결 후에는 이 자리 대신 실제 DOCX 미리보기가 보입니다.",
      ],
    },
  ];

  pages.forEach((page, index) => {
    if (index > 0) doc.addPage();
    doc.setFontSize(18);
    doc.text(page.heading, 20, 30);
    doc.setFontSize(12);
    page.lines.forEach((line, lineIndex) => {
      doc.text(line, 20, 45 + lineIndex * 8);
    });
  });

  return doc.output("bloburl").toString();
}

/**
 * AI 제안서 DOCX 뷰어 (Figma node-id=1652-16891 "AI 제안서 생성 완료",
 * 다운로드 드롭다운은 node-id=1761-17146 "AI 제안서 다운로드 버튼 클릭 시").
 *
 * `docxUrl`은 presigned S3 URL이라 우리 백엔드(`shared/api/instance.ts`)를 거치지
 * 않고 브라우저에서 바로 `fetch`합니다. `docx-preview`가 DOCX를 페이지 단위
 * `<section>`으로 렌더링해 주므로("스크롤 가능·페이지네이션 가능" 요구사항), 그
 * section들 사이를 "이전/다음" 버튼으로 스크롤 이동시키는 방식으로 페이지네이션을
 * 구현합니다.
 *
 * 목 모드는 위 `buildMockPreviewPdf`가 만든 PDF를 `<iframe>`으로 대신 보여줍니다
 * (브라우저 내장 PDF 뷰어가 스크롤·페이지 이동을 자체 제공하므로 이전/다음 버튼은
 * 목 모드에서 숨깁니다).
 *
 * **다운로드 버튼은 Figma에서 "PDF 형식으로 저장하기"/"DOCX 형식으로 저장하기"
 * 두 옵션이 있는 드롭다운입니다.** 2026-09-10부터 백엔드가 `docxUrl`(항상 있음)과
 * `pdfUrl`(PDF 변환 실패 시 `null`)을 둘 다 내려주므로, 실 API 모드에서는 두
 * 옵션 다 활성화하되 `pdfUrl`이 `null`이면 "PDF 형식으로 저장하기"만 비활성
 * 처리합니다(`docs/checklist/team-review-pending.md` T-10 참고). 목 모드는
 * `docxUrl`/`pdfUrl`이 둘 다 `"about:blank"` 자리표시자라 실제 파일이 아니므로
 * 다운로드 메뉴 자체를 비활성화하고, 대신 위 `buildMockPreviewPdf`로 미리보기
 * 흐름만 확인합니다.
 */
export function PlanDetailProposalViewer({ proposal }: Props) {
  const previewUrl = proposal.pdfUrl;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <p className="text-body-small shrink-0 bg-sky-50 px-3 py-1.5 text-center text-sky-700">
        해당 문서는 보기 전용입니다. 내용 수정은 다운로드한 Docx 파일에서
        진행해주세요.
      </p>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-zinc-100">
        {previewUrl ? (
          <iframe
            src={previewUrl}
            title="제안서 미리보기"
            className="h-full w-full border-0"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="text-body-medium text-zinc-500">
              미리보기를 불러올 수 없습니다. DOCX 파일로 직접 다운로드해 주세요.
            </p>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-zinc-100 p-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button size="md" variant="secondary" className="w-full" />}
          >
            <Download className="size-4" />
            AI 제안서 다운로드
            <ChevronDown className="size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="center" side="top" className="w-full">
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
      </div>
    </div>
  );
}
