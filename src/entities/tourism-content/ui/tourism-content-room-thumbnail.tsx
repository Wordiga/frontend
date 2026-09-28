"use client";

import { useState } from "react";
import Image from "next/image";

import { Button } from "@/shared/ui/button";

import type { RoomImage } from "../model/types";

interface Props {
  images: RoomImage[];
  title: string;
  onOpen: () => void;
}

/**
 * 객실 카드 우측 대표 썸네일 (노출 정책 1·2).
 *
 * 이미지가 없거나 로드에 실패하면 `null`을 반환해 공간 자체가 사라집니다 —
 * `ImageWithFallback`은 항상 대체 아이콘 박스를 그려서 이 정책과 맞지 않아
 * 쓰지 않습니다. 이미지가 2장 이상일 때만 클릭해 라이트박스를 엽니다.
 */
export function TourismContentRoomThumbnail({ images, title, onOpen }: Props) {
  const [hasError, setHasError] = useState(false);
  const first = images[0];

  if (!first || hasError) return null;

  const image = (
    <div className="relative h-full w-full">
      <Image
        src={first.imageUrl}
        alt={first.alt ?? title}
        fill
        sizes="108px"
        className="object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  );

  if (images.length < 2) {
    return (
      <div className="h-20 w-27 shrink-0 overflow-hidden rounded-lg">
        {image}
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onOpen}
      className="h-20 w-27 shrink-0 overflow-hidden rounded-lg p-0 hover:bg-transparent active:scale-100"
    >
      {image}
    </Button>
  );
}
