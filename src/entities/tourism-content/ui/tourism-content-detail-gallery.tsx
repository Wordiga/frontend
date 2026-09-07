"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { DetailImage } from "@/entities/tourism-content/model/types";
import { TourismContentGalleryLightbox } from "@/entities/tourism-content/ui/tourism-content-gallery-lightbox";

/** 목업 그리드에 실제로 보이는 칸 수 (큰 사진 1 + 오른쪽 2). */
const VISIBLE_SLOT_COUNT = 3;

interface Props {
  images: DetailImage[];
  title: string;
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
        "relative h-full w-full cursor-pointer overflow-hidden rounded-none border border-black-6 p-0 hover:bg-transparent",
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
 * 상세 모달 상단 갤러리.
 *
 * **있는 만큼만 그립니다** — 1장이면 한 칸을 꽉 채우고, 2장이면 두 칸,
 * 3장 이상이면 큰 사진 1 + 오른쪽 2칸이고 마지막 칸에 남은 장수를 덮어씁니다.
 * (콘텐츠 상세 화면의 5칸 그리드와 달리 빈 칸을 두지 않습니다)
 */
export function TourismContentDetailGallery({ images, title }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  const remainingCount = Math.max(images.length - VISIBLE_SLOT_COUNT, 0);

  return (
    <>
      <div className="flex h-50 w-full gap-0.5 overflow-hidden">
        <div
          className={cn("h-full", images.length === 1 ? "w-full" : "flex-1")}
        >
          <GalleryCell
            image={images[0]}
            alt={title}
            onClick={() => setLightboxIndex(0)}
          />
        </div>

        {images.length === 2 && (
          <div className="h-full flex-1">
            <GalleryCell
              image={images[1]}
              alt={title}
              onClick={() => setLightboxIndex(1)}
            />
          </div>
        )}

        {images.length >= 3 && (
          <div className="flex h-full w-45 shrink-0 flex-col gap-0.5">
            <div className="h-1/2">
              <GalleryCell
                image={images[1]}
                alt={title}
                onClick={() => setLightboxIndex(1)}
              />
            </div>
            <div className="h-1/2">
              <GalleryCell
                image={images[2]}
                alt={title}
                overlayCount={remainingCount}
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
