"use client";

import { useState } from "react";
import Image from "next/image";

import FallbackImage from "@/shared/assets/icons/fallback_image.svg?react";
import { cn } from "@/shared/lib/utils";

interface ImageWithFallbackProps {
  src: string | null;
  alt: string;
  className?: string;
}

export function ImageWithFallback({
  src,
  alt,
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
        className="object-cover"
        onError={() => setHasError(true)}
        onLoadingComplete={() => setIsLoading(false)}
      />
    </div>
  );
}
