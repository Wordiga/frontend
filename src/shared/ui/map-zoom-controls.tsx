"use client";

import { LocateFixed } from "lucide-react";

import Minus from "@/shared/assets/icons/minus.svg?react";
import Plus from "@/shared/assets/icons/plus.svg?react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

interface Props {
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** 주면 "원래 위치로" 버튼이 함께 나옵니다. */
  onReset?: () => void;
  className?: string;
}

/** 지도 확대·축소(+ 선택적으로 원위치) 컨트롤. 위치는 호출부가 `className`으로 정합니다. */
export function MapZoomControls({
  onZoomIn,
  onZoomOut,
  onReset,
  className,
}: Props) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex w-10 flex-col overflow-hidden rounded-full border border-zinc-200 bg-white shadow-lg">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="지도 확대"
          onClick={onZoomIn}
          className="rounded-none hover:bg-zinc-50"
        >
          <Plus className="size-5 text-zinc-800" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="지도 축소"
          onClick={onZoomOut}
          className="rounded-none border-t border-zinc-200 hover:bg-zinc-50"
        >
          <Minus className="size-5 text-zinc-800" />
        </Button>
      </div>

      {onReset && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="원래 위치로 돌아가기"
          onClick={onReset}
          className="border border-zinc-200 bg-white shadow-lg hover:bg-zinc-50"
        >
          <LocateFixed className="color-keep size-5 fill-none text-zinc-700" />
        </Button>
      )}
    </div>
  );
}
