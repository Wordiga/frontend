"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { DetailImage } from "../model/types";

import { TourismContentGalleryLightbox } from "./tourism-content-gallery-lightbox";

/** 오른쪽에 2칸(세로 스택)까지만 그리는 기준. `sm`(모달)은 항상 이 기준이고,
 * `lg`(상세 페이지)도 3~4장일 때는 이 기준을 그대로 따릅니다. */
const STACK_SLOT_COUNT = 3;
/** `lg`(상세 페이지)에서 5장부터 오른쪽이 2x2 그리드로 바뀌는 기준. */
const GRID_SLOT_COUNT = 5;

interface TourismContentGalleryGridProps {
  images: DetailImage[];
  title: string;
  /** `sm`: 일정설계 모달, `lg`: 콘텐츠 상세 페이지. */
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
        sizes="(max-width: 1296px) 50vw, 648px"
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
 * 상세 갤러리 — **있는 만큼만 그립니다.** 사진이 없으면 아무것도 렌더링하지
 * 않고, 1장이면 한 칸을 꽉 채우고, 2장이면 두 칸입니다.
 *
 * 3장부터는 큰 사진(왼쪽) + 오른쪽 칸들입니다. `sm`(모달)·`lg`(상세 페이지)
 * 3~4장 모두 오른쪽 2칸(세로 스택)까지만 그려서 3장째부터 마지막 칸에
 * 남은 장수를 오버레이합니다. `lg`만 5장부터 오른쪽이 2x2 그리드(4칸)로
 * 바뀌고, 그때부터는 그 4칸을 넘는 만큼만 마지막 칸에 오버레이합니다.
 */
export function TourismContentGalleryGrid({
  images,
  title,
  size,
}: TourismContentGalleryGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  const isLarge = size === "lg";
  // lg는 5장부터만 그리드로 전환하고, 그 전(3~4장)까지는 모달과 같은 스택 규칙을 씁니다.
  const isRightGrid = isLarge && images.length >= GRID_SLOT_COUNT;
  const visibleSlotCount = isRightGrid ? GRID_SLOT_COUNT : STACK_SLOT_COUNT;
  const remainingCount = Math.max(images.length - visibleSlotCount, 0);
  const rightCells =
    images.length >= 3 ? images.slice(1, visibleSlotCount) : [];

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

        {rightCells.length > 0 && (
          <div
            className={cn(
              "flex h-full flex-col",
              isLarge ? "flex-623 gap-2" : "w-45 shrink-0 gap-0.5",
            )}
          >
            {isRightGrid ? (
              <>
                <div className="flex h-1/2 gap-2">
                  <div className="h-full flex-1">
                    <GalleryCell
                      image={rightCells[0]}
                      alt={title}
                      onClick={() => setLightboxIndex(1)}
                    />
                  </div>
                  <div className="h-full flex-1">
                    <GalleryCell
                      image={rightCells[1]}
                      alt={title}
                      className="rounded-tr-2xl"
                      onClick={() => setLightboxIndex(2)}
                    />
                  </div>
                </div>
                <div className="flex h-1/2 gap-2">
                  <div className="h-full flex-1">
                    <GalleryCell
                      image={rightCells[2]}
                      alt={title}
                      onClick={() => setLightboxIndex(3)}
                    />
                  </div>
                  <div className="h-full flex-1">
                    <GalleryCell
                      image={rightCells[3]}
                      alt={title}
                      overlayCount={remainingCount}
                      className="rounded-br-2xl"
                      onClick={() => setLightboxIndex(4)}
                    />
                  </div>
                </div>
              </>
            ) : (
              rightCells.map((image, i) => {
                const displayIndex = i + 1;
                const isFirst = i === 0;
                const isLast = i === rightCells.length - 1;
                return (
                  <div key={displayIndex} className="min-h-0 flex-1">
                    <GalleryCell
                      image={image}
                      alt={title}
                      overlayCount={isLast ? remainingCount : undefined}
                      className={cn(
                        isLarge && isFirst && "rounded-tr-2xl",
                        isLarge && isLast && "rounded-br-2xl",
                      )}
                      onClick={() => setLightboxIndex(displayIndex)}
                    />
                  </div>
                );
              })
            )}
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
