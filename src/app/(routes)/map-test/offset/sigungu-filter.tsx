"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

import { type Sigungu } from "./map-offset-api";

/** 지역 필터를 걸지 않은 상태의 표시 이름. */
const ALL_LABEL = "충남 전체";

interface Props {
  sigunguList: Sigungu[];
  /** 선택된 시군구 코드. null이면 충남 전체. */
  selectedCode: string | null;
  onSelect: (code: string | null) => void;
  isLoading?: boolean;
}

/**
 * [임시] 시군구 단일 선택 필터 (팝오버).
 *
 * 목록 API의 `lDongSignguCd`가 단일 값이라 다중 선택은 두지 않았습니다.
 */
export function SigunguFilter({
  sigunguList,
  selectedCode,
  onSelect,
  isLoading,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedName =
    sigunguList.find((sigungu) => sigungu.code === selectedCode)?.name ??
    ALL_LABEL;

  const handleSelect = (code: string | null) => {
    onSelect(code);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button variant="outline" size="sm" disabled={isLoading}>
            {isLoading ? "지역 불러오는 중…" : selectedName}
            <ChevronDown />
          </Button>
        }
      />
      <PopoverContent align="start" className="w-80">
        <div className="grid grid-cols-3 gap-1">
          <Button
            variant={selectedCode === null ? "primary" : "ghost"}
            size="sm"
            onClick={() => handleSelect(null)}
          >
            {ALL_LABEL}
          </Button>
          {sigunguList.map((sigungu) => (
            <Button
              key={sigungu.code}
              variant={selectedCode === sigungu.code ? "primary" : "ghost"}
              size="sm"
              onClick={() => handleSelect(sigungu.code)}
            >
              {sigungu.name}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
