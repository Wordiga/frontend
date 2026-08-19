"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/shared/ui/button";

/** 한 번에 보여줄 페이지 번호 개수. */
const PAGE_WINDOW = 5;

interface Props {
  /** 현재 페이지 (0-based — 백엔드 `page` 파라미터와 같은 기준). */
  page: number;
  /**
   * 지금까지 존재가 확인된 마지막 페이지 (0-based).
   *
   * 목록 API가 전체 개수를 주지 않고 `hasNext`만 주기 때문에
   * **총 페이지 수를 알 수 없습니다.** 그래서 "여기까지는 있다"고 확인된 지점까지만
   * 번호를 그립니다. 다음으로 넘어갈수록 번호가 하나씩 늘어납니다.
   * (백엔드가 `totalPages`/`totalElements`를 주면 이 prop을 그 값으로 바꾸면 됩니다)
   */
  lastKnownPage: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}

/**
 * [임시] 오프셋 페이지네이션 컨트롤.
 *
 * 화살표로 앞뒤 이동, 번호로 이미 확인된 페이지에 바로 점프합니다.
 */
export function Pagination({ page, lastKnownPage, onChange, disabled }: Props) {
  // 현재 페이지가 창의 가운데 오도록 하되, 양 끝에서는 창이 밖으로 새지 않게 당깁니다.
  const windowStart = Math.max(
    0,
    Math.min(
      page - Math.floor(PAGE_WINDOW / 2),
      lastKnownPage - PAGE_WINDOW + 1,
    ),
  );
  const windowEnd = Math.min(lastKnownPage, windowStart + PAGE_WINDOW - 1);
  const pageNumbers = Array.from(
    { length: windowEnd - windowStart + 1 },
    (_, index) => windowStart + index,
  );

  return (
    <nav
      aria-label="페이지 이동"
      className="flex items-center justify-center gap-1"
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="이전 페이지"
        disabled={disabled || page === 0}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
      </Button>

      {pageNumbers.map((pageNumber) => (
        <Button
          key={pageNumber}
          variant={pageNumber === page ? "primary" : "ghost"}
          size="icon-sm"
          aria-current={pageNumber === page ? "page" : undefined}
          disabled={disabled}
          onClick={() => onChange(pageNumber)}
        >
          {/* 표시만 1-based로 올립니다. 실제 요청 파라미터는 0-based 그대로입니다. */}
          {pageNumber + 1}
        </Button>
      ))}

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="다음 페이지"
        disabled={disabled || page >= lastKnownPage}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight />
      </Button>
    </nav>
  );
}
