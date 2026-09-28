"use client";

import { useState } from "react";
import Image from "next/image";

import FallbackImage from "@/shared/assets/icons/fallback_image.svg?react";
import { cn } from "@/shared/lib/utils";

interface ImageWithFallbackProps {
  src: string | null;
  alt: string;
  /**
   * 이 이미지가 화면에 그려지는 실제 폭(`next/image`의 `sizes`). `fill`이라 없으면
   * Next가 화면 전체 폭(100vw)으로 가정해, 200px 카드에도 1920px 원본을 받습니다.
   * 고정 폭이면 `"72px"`, 그리드면 `"25vw"`처럼 레이아웃에 맞춰 적습니다.
   */
  sizes: string;
  className?: string;
}

export function ImageWithFallback({
  src,
  alt,
  sizes,
  className,
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const showFallback = hasError || !src;

  if (showFallback) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-zinc-100",
          className,
        )}
      >
        <FallbackImage className="h-auto w-[25%] text-zinc-300 **:fill-current" />
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {isLoading && (
        <div className="absolute inset-0 animate-pulse bg-zinc-300" />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
        onError={() => setHasError(true)}
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
}
