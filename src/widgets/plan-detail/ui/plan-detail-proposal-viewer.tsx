"use client";

import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";
import { ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";

import { env } from "@/shared/config/env";
import { Button } from "@/shared/ui/button";

import type { Proposal } from "@/entities/plan/model/types";

interface Props {
  proposal: Proposal;
}

/** `docx-preview`가 매기는 클래스. 페이지 하나 = `.${DOCX_CLASS}-wrapper` 아래의 `section.${DOCX_CLASS}`. */
const DOCX_CLASS = "wordiga-docx";
const PAGE_SELECTOR = `.${DOCX_CLASS}-wrapper > section.${DOCX_CLASS}`;

type Status = "loading" | "ready" | "error" | "mock-unsupported";

/**
 * AI 제안서 DOCX 뷰어 (Figma node-id=1652-16891 "AI 제안서 생성 완료").
 *
 * `previewUrl`은 presigned S3 URL이라 우리 백엔드(`shared/api/instance.ts`)를 거치지
 * 않고 브라우저에서 바로 `fetch`합니다. `docx-preview`가 DOCX를 페이지 단위
 * `<section>`으로 렌더링해 주므로("스크롤 가능·페이지네이션 가능" 요구사항), 그
 * section들 사이를 "이전/다음" 버튼으로 스크롤 이동시키는 방식으로 페이지네이션을
 * 구현합니다.
 *
 * 목 모드(`plan-mock.ts`)는 실제 DOCX를 만들지 않고 `previewUrl`을 `"about:blank"`로
 * 둡니다 — 그 경우 fetch를 시도하지 않고 바로 안내 문구를 보여줍니다.
 */
export function PlanDetailProposalViewer({ proposal }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // 목 모드는 애초에 fetch를 시도하지 않으므로 초기값 자체를 안내 문구로 둡니다
  // (effect 안에서 곧바로 setState하면 불필요한 리렌더가 한 번 더 생김).
  const [status, setStatus] = useState<Status>(() =>
    env.useMockApi ? "mock-unsupported" : "loading",
  );
  const [pageIndex, setPageIndex] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    if (env.useMockApi) return;

    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setStatus("loading");
    setPageIndex(0);
    setPageCount(0);
    container.innerHTML = "";

    async function load() {
      try {
        const response = await fetch(proposal.previewUrl);
        if (!response.ok) throw new Error(`fetch failed: ${response.status}`);
        const blob = await response.blob();
        if (cancelled || !container) return;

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

    void load();

    return () => {
      cancelled = true;
    };
  }, [proposal.previewUrl]);

  const goToPage = (index: number) => {
    const pages = containerRef.current?.querySelectorAll(PAGE_SELECTOR);
    const target = pages?.[index];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    setPageIndex(index);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative min-h-0 flex-1 overflow-y-auto bg-zinc-100">
        {/* docx-preview가 직접 DOM을 그려 넣는 자리라 React 자식을 두지 않습니다. */}
        <div ref={containerRef} className="flex flex-col items-center" />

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

        {status === "mock-unsupported" && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="text-body-medium text-zinc-500">
              목 모드에서는 제안서 미리보기를 지원하지 않습니다.
            </p>
          </div>
        )}
      </div>

      {status === "ready" && pageCount > 1 && (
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
        <Button
          size="md"
          variant="secondary"
          className="w-full"
          nativeButton={false}
          disabled={env.useMockApi}
          render={
            <a
              href={proposal.downloadUrl}
              download={proposal.fileName}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <Download className="size-4" />
          다운로드
        </Button>
      </div>
    </div>
  );
}
