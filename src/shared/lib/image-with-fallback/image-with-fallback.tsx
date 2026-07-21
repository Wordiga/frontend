"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/shared/lib/utils";

interface ImageWithFallbackProps extends Omit<ImageProps, "src" | "onError" | "alt"> {
  src: string | null;
  alt: string;
  fallbackSrc: string;
}

export function ImageWithFallback({
  src,
  alt,
  fallbackSrc,
  className,
  ...props
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const resolvedSrc = !src || hasError ? fallbackSrc : src;

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {isLoading && (
        <div className="bg-muted absolute inset-0 animate-pulse" />
      )}
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        className="object-cover"
        onError={() => setHasError(true)}
        onLoadingComplete={() => setIsLoading(false)}
        {...props}
      />
    </div>
  );
}