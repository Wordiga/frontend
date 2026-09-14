"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { DetailImage } from "../model/types";

import { TourismContentGalleryLightbox } from "./tourism-content-gallery-lightbox";

/** 실제로 그리는 칸 수 (큰 사진 1 + 오른쪽 2). 4장부터는 마지막 칸에 남은 장수를 오버레이합니다. */
const VISIBLE_SLOT_COUNT = 3;

interface TourismContentGalleryGridProps {
  images: DetailImage[];
  title: string;
  /** `sm`: 일정설계 모달, `lg`: 콘텐츠 상세 페이지. 크기·모서리 둥글기만 다르고 레이아웃 분기 로직은 같습니다. */
  size: "sm" | "lg";
}

function GalleryCell({
  image,
  alt,
  className,
  overlayCount,
  onClick,
}: {
  image: DetailImage;
  alt: string;
  className?: string;
  overlayCount?: number;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        "relative h-full w-full cursor-pointer overflow-hidden rounded-none border border-black-6 p-0 hover:bg-transparent active:scale-100",
        className,
      )}
    >
      <ImageWithFallback
        src={image.imageUrl}
        alt={image.imageName ?? alt}
        className="h-full w-full"
      />
      {typeof overlayCount === "number" && overlayCount > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <p className="text-body-large-bold text-white">+{overlayCount}</p>
        </div>
      )}
    </Button>
  );
}

/**
 * 상세 갤러리 — **있는 만큼만 그립니다.** 1장이면 한 칸을 꽉 채우고, 2장이면
 * 두 칸, 3장 이상이면 큰 사진 1 + 오른쪽 2칸이고 마지막 칸에 남은 장수를
 * 덮어씁니다. 사진이 없으면 아무것도 렌더링하지 않습니다.
 *
 * 콘텐츠 상세 페이지(`size="lg"`)와 일정설계 모달(`size="sm"`) 둘 다 같은
 * 레이아웃 분기 로직을 쓰고, 크기·모서리 둥글기만 다릅니다.
 */
export function TourismContentGalleryGrid({
  images,
  title,
  size,
}: TourismContentGalleryGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  const isLarge = size === "lg";
  const remainingCount = Math.max(images.length - VISIBLE_SLOT_COUNT, 0);

  let firstCellWrapperClass: string;
  if (images.length === 1) {
    firstCellWrapperClass = "w-full";
  } else if (images.length === 2) {
    firstCellWrapperClass = "flex-1";
  } else {
    firstCellWrapperClass = isLarge ? "flex-569 shrink-0" : "flex-1";
  }

  return (
    <>
      <div
        className={cn(
          "flex w-full",
          isLarge ? "h-92 gap-2 overflow-hidden rounded-2xl" : "h-50 gap-0.5",
        )}
      >
        <div className={cn("h-full", firstCellWrapperClass)}>
          <GalleryCell
            image={images[0]}
            alt={title}
            className={cn(
              isLarge &&
                (images.length === 1 ? "rounded-2xl" : "rounded-l-2xl"),
            )}
            onClick={() => setLightboxIndex(0)}
          />
        </div>

        {images.length === 2 && (
          <div className="h-full flex-1">
            <GalleryCell
              image={images[1]}
              alt={title}
              className={cn(isLarge && "rounded-r-2xl")}
              onClick={() => setLightboxIndex(1)}
            />
          </div>
        )}

        {images.length >= 3 && (
          <div
            className={cn(
              "flex h-full flex-col",
              isLarge ? "flex-623 gap-2" : "w-45 shrink-0 gap-0.5",
            )}
          >
            <div className="h-1/2">
              <GalleryCell
                image={images[1]}
                alt={title}
                className={cn(isLarge && "rounded-tr-2xl")}
                onClick={() => setLightboxIndex(1)}
              />
            </div>
            <div className="h-1/2">
              <GalleryCell
                image={images[2]}
                alt={title}
                overlayCount={remainingCount}
                className={cn(isLarge && "rounded-br-2xl")}
                onClick={() => setLightboxIndex(2)}
              />
            </div>
          </div>
        )}
      </div>

      <TourismContentGalleryLightbox
        images={images}
        title={title}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
      />
    </>
  );
}
