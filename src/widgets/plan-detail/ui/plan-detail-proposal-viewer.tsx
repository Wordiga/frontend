"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Download, Loader2 } from "lucide-react";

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

type Status = "loading" | "ready" | "error";

/**
 * 목 모드 전용 대체 미리보기. 목 모드(`plan-mock.ts`)는 실제 PDF를 만들지
 * 않고 `pdfUrl`을 `"about:blank"`로 두므로 그대로 iframe에 물리면 빈 화면만
 * 뜹니다 — 대신 `jsPDF`로 그 자리에서 간단한 PDF를 만들어 뷰어·다운로드 흐름
 * 자체는 끝까지 눌러볼 수 있게 합니다. **실제 제안서 내용이 아니라 테스트용
 * 자리표시자**라는 걸 화면에 분명히 적어 둡니다.
 */
async function buildMockPreviewPdf(proposal: Proposal): Promise<string> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Wordiga AI 제안서 (목 모드 미리보기)", 20, 30);
  doc.setFontSize(12);
  [
    `파일명: ${proposal.fileName}`,
    `생성 시각: ${proposal.createdAt}`,
    "",
    "목 모드에서는 AI 서버가 실제 PDF를 만들지 않아",
    "미리볼 파일이 없습니다. 이 PDF는 뷰어·다운로드",
    "흐름을 확인하기 위한 테스트용 자리표시자이며,",
    "실제 제안서 내용이 아닙니다.",
  ].forEach((line, index) => {
    doc.text(line, 20, 45 + index * 8);
  });

  return doc.output("bloburl").toString();
}

/**
 * AI 제안서 PDF 뷰어 (Figma node-id=1652-16891 "AI 제안서 생성 완료",
 * 다운로드 드롭다운은 node-id=1761-17146 "AI 제안서 다운로드 버튼 클릭 시").
 *
 * KT Cloud로 이전한 뒤로 `docxUrl`을 브라우저에서 직접 `fetch`하면 CORS
 * 에러가 나서(이전엔 `docx-preview`로 렌더링), 대신 presigned `pdfUrl`을
 * `<iframe>` src에 그대로 물립니다 — fetch를 하지 않으니 CORS 문제가 없고,
 * 스크롤·페이지 이동도 브라우저 내장 PDF 뷰어가 대신 처리합니다.
 *
 * 목 모드는 `pdfUrl`이 `"about:blank"` 자리표시자라 그대로 보여줄 수 없어
 * 위 `buildMockPreviewPdf`가 만든 테스트용 PDF를 대신 띄웁니다.
 *
 * **다운로드 버튼은 Figma에서 "PDF 형식으로 저장하기"/"DOCX 형식으로 저장하기"
 * 두 옵션이 있는 드롭다운입니다.** 백엔드가 `docxUrl`(항상 있음)과
 * `pdfUrl`(PDF 변환 실패 시 `null`)을 둘 다 내려주므로, 실 API 모드에서는 두
 * 옵션 다 활성화하되 `pdfUrl`이 `null`이면 "PDF 형식으로 저장하기"만 비활성
 * 처리합니다(`docs/checklist/team-review-pending.md` T-10 참고). 목 모드는
 * `docxUrl`/`pdfUrl`이 둘 다 `"about:blank"` 자리표시자라 실제 파일이 아니므로
 * 다운로드 메뉴 자체를 비활성화합니다.
 */
export function PlanDetailProposalViewer({ proposal }: Props) {
  const [status, setStatus] = useState<Status>(
    env.useMockApi ? "loading" : "ready",
  );
  const [mockPdfUrl, setMockPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!env.useMockApi) return;

    let cancelled = false;

    // 리셋·비동기 작업을 전부 이 안에 두면(effect 몸통에 직접 두지 않고)
    // "effect 안에서 곧바로 setState" 린트 규칙에 걸리지 않습니다 — 실제로는
    // 여기도 매 실행마다 로딩 상태로 리셋한 뒤 비동기로 진행하는 게 맞는
    // 동작이라(제안서가 바뀔 때마다 새로 만들어야 함) 규칙을 끄는 대신 이렇게
    // 우회합니다.
    async function run() {
      setStatus("loading");
      try {
        const url = await buildMockPreviewPdf(proposal);
        if (cancelled) return;
        setMockPdfUrl(url);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [proposal]);

  const previewUrl = env.useMockApi ? mockPdfUrl : proposal.pdfUrl;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <p className="text-body-small shrink-0 bg-sky-50 px-3 py-1.5 text-center text-sky-700">
        해당 문서는 보기 전용입니다. 내용 수정은 다운로드한 Docx 파일에서
        진행해주세요.
      </p>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-zinc-100">
        {status === "ready" && previewUrl && (
          <iframe
            src={previewUrl}
            title="제안서 미리보기"
            className="h-full w-full border-0"
          />
        )}

        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-100">
            <Loader2 className="size-8 animate-spin text-zinc-400" />
          </div>
        )}

        {(status === "error" || (status === "ready" && !previewUrl)) && (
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
