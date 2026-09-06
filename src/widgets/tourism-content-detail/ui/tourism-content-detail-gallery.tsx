"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { DetailImage } from "@/entities/tourism-content/model/types";
import { TourismContentGalleryLightbox } from "@/entities/tourism-content/ui/tourism-content-gallery-lightbox";

const GRID_SLOT_COUNT = 5;

interface GalleryCellProps {
  image?: DetailImage;
  alt: string;
  className?: string;
  overlayCount?: number;
  onClick?: () => void;
}

function GalleryCell({
  image,
  alt,
  className,
  overlayCount,
  onClick,
}: GalleryCellProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      disabled={!image}
      onClick={onClick}
      className={cn(
        "relative h-full w-full overflow-hidden rounded-none border border-black-6 p-0 hover:bg-transparent disabled:cursor-default",
        image && "cursor-pointer",
        className,
      )}
    >
      <ImageWithFallback
        src={image?.imageUrl ?? null}
        alt={image?.imageName ?? alt}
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

interface TourismContentDetailGalleryProps {
  images: DetailImage[];
  title: string;
}

/**
 * 좌측 큰 썸네일 + 2x2 그리드. 이미지가 5장 미만이면 `ImageWithFallback`이
 * `src={null}`을 자연스러운 플레이스홀더로 처리해주므로 별도 분기가 필요 없습니다.
 * 6장 이상이면 마지막 칸에 남은 장수를 오버레이로 보여줍니다. 이미지가 있는
 * 칸을 클릭하면 라이트박스로 전체 목록을 볼 수 있습니다.
 */
export function TourismContentDetailGallery({
  images,
  title,
}: TourismContentDetailGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const gridImages = images.slice(1, GRID_SLOT_COUNT);
  const remainingCount = Math.max(images.length - GRID_SLOT_COUNT, 0);

  return (
    <>
      <div className="flex h-92 w-full gap-2 overflow-hidden rounded-2xl">
        <div className="h-full flex-569 shrink-0">
          <GalleryCell
            image={images[0]}
            alt={title}
            className="rounded-l-2xl"
            onClick={() => setLightboxIndex(0)}
          />
        </div>

        <div className="flex h-full flex-623 flex-col gap-2">
          <div className="flex h-1/2 gap-2">
            <div className="h-full flex-1">
              <GalleryCell
                image={gridImages[0]}
                alt={title}
                onClick={() => setLightboxIndex(1)}
              />
            </div>
            <div className="h-full flex-1">
              <GalleryCell
                image={gridImages[1]}
                alt={title}
                className="rounded-tr-2xl"
                onClick={() => setLightboxIndex(2)}
              />
            </div>
          </div>
          <div className="flex h-1/2 gap-2">
            <div className="h-full flex-1">
              <GalleryCell
                image={gridImages[2]}
                alt={title}
                onClick={() => setLightboxIndex(3)}
              />
            </div>
            <div className="h-full flex-1">
              <GalleryCell
                image={gridImages[3]}
                alt={title}
                className="rounded-br-2xl"
                overlayCount={remainingCount}
                onClick={() => setLightboxIndex(4)}
              />
            </div>
          </div>
        </div>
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
