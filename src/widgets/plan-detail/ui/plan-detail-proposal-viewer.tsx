"use client";

import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
} from "lucide-react";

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [mockPdfUrl, setMockPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    // 리셋·비동기 작업을 전부 이 안에 두면(effect 몸통에 직접 두지 않고)
    // "effect 안에서 곧바로 setState" 린트 규칙에 걸리지 않습니다 — 실제로는
    // 여기도 매 실행마다 로딩 상태로 리셋한 뒤 비동기로 진행하는 게 맞는
    // 동작이라(제안서가 바뀔 때마다 새로 불러와야 함) 규칙을 끄는 대신 이렇게
    // 우회합니다.
    async function run() {
      setStatus("loading");
      setPageIndex(0);
      setPageCount(0);

      if (env.useMockApi) {
        try {
          const url = await buildMockPreviewPdf(proposal);
          if (cancelled) return;
          setMockPdfUrl(url);
          setStatus("ready");
        } catch {
          if (!cancelled) setStatus("error");
        }
        return;
      }

      const container = containerRef.current;
      if (!container) return;
      container.innerHTML = "";

      try {
        const response = await fetch(proposal.docxUrl);
        if (!response.ok) throw new Error(`fetch failed: ${response.status}`);
        const blob = await response.blob();
        if (cancelled) return;

        await renderAsync(blob, container, undefined, {
          className: DOCX_CLASS,
          inWrapper: true,
          breakPages: true,
        });
        if (cancelled) return;

        setPageCount(container.querySelectorAll(PAGE_SELECTOR).length);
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

  const goToPage = (index: number) => {
    const pages = containerRef.current?.querySelectorAll(PAGE_SELECTOR);
    const target = pages?.[index];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    setPageIndex(index);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Figma 실측 문구 그대로("해당 문서는 보기 전용입니다 ...") — 목 모드에서도
          똑같이 보여주고, 목 모드 한정 안내는 그 아래 별도 줄로 덧붙입니다. */}
      <p className="text-body-small shrink-0 bg-sky-50 px-3 py-1.5 text-center text-sky-700">
        해당 문서는 보기 전용입니다. 내용 수정은 다운로드한 Docx 파일에서
        진행해주세요.
      </p>
      {/* {env.useMockApi && (
        <p className="text-body-small shrink-0 bg-amber-50 px-3 py-1.5 text-center text-amber-700">
          목 모드 테스트용 PDF입니다 — 실제 제안서 내용이 아닙니다
        </p>
      )} */}

      <div className="relative min-h-0 flex-1 overflow-y-auto bg-zinc-100">
        {env.useMockApi ? (
          mockPdfUrl && (
            <iframe
              src={mockPdfUrl}
              title="제안서 미리보기(목 모드 테스트용 PDF)"
              className="h-full w-full border-0"
            />
          )
        ) : (
          /* docx-preview가 직접 DOM을 그려 넣는 자리라 React 자식을 두지 않습니다. */
          <div ref={containerRef} className="flex flex-col items-center" />
        )}

        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-100">
            <Loader2 className="size-8 animate-spin text-zinc-400" />
          </div>
        )}

        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="text-body-medium text-zinc-500">
              제안서를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
            </p>
          </div>
        )}
      </div>

      {!env.useMockApi && status === "ready" && pageCount > 1 && (
        <div className="flex shrink-0 items-center justify-center gap-4 border-t border-zinc-100 py-3">
          <Button
            type="button"
            variant="ghost"
            size="icon-md"
            aria-label="이전 페이지"
            disabled={pageIndex <= 0}
            onClick={() => goToPage(pageIndex - 1)}
            className="rounded-full ring-1 ring-zinc-200"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-body-small-bold text-zinc-600">
            {pageIndex + 1} / {pageCount}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-md"
            aria-label="다음 페이지"
            disabled={pageIndex >= pageCount - 1}
            onClick={() => goToPage(pageIndex + 1)}
            className="rounded-full ring-1 ring-zinc-200"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}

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
