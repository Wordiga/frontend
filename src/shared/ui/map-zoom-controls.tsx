"use client";

import { LocateFixed, Minus, Plus } from "lucide-react";

import { cn } from "@/shared/lib/utils";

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
        <button
          type="button"
          aria-label="지도 확대"
          onClick={onZoomIn}
          className="flex items-center justify-center p-2.5 hover:bg-zinc-50"
        >
          <Plus className="size-5 text-zinc-800" />
        </button>
        <button
          type="button"
          aria-label="지도 축소"
          onClick={onZoomOut}
          className="flex items-center justify-center border-t border-zinc-200 p-2.5 hover:bg-zinc-50"
        >
          <Minus className="size-5 text-zinc-800" />
        </button>
      </div>

      {onReset && (
        <button
          type="button"
          aria-label="원래 위치로 돌아가기"
          onClick={onReset}
          className="flex size-10 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-lg hover:bg-zinc-50"
        >
          <LocateFixed className="size-5 text-zinc-800" />
        </button>
      )}
    </div>
  );
}
