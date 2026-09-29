"use client";

import ChevronLeftIcon from "@/shared/assets/icons/chevron_left.svg?react";
import ChevronRightIcon from "@/shared/assets/icons/chevron_right.svg?react";
import CloseIcon from "@/shared/assets/icons/close.svg?react";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { DetailImage } from "../model/types";

interface TourismContentGalleryLightboxProps {
  images: DetailImage[];
  title: string;
  /** 열려 있는 사진의 인덱스. `null`이면 닫힌 상태. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/**
 * 갤러리 이미지 클릭 시 여는 전체화면 라이트박스 (Figma node-id=1655-13269).
 *
 * 콘텐츠 상세 화면과 일정설계 모달 둘 다 쓰며, widgets끼리는 import할 수 없어
 * entities에 둡니다 (FSD: widgets → entities는 허용 방향).
 * 첫 장/마지막 장에서는 해당 방향 화살표를 숨깁니다.
 */
export function TourismContentGalleryLightbox({
  images,
  title,
  index,
  onIndexChange,
}: TourismContentGalleryLightboxProps) {
  const current = index !== null ? images[index] : undefined;

  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open) onIndexChange(null);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="fixed inset-0 top-0 left-0 h-full max-h-none w-full max-w-none translate-x-0 translate-y-0 rounded-none bg-transparent p-0 ring-0"
      >
        {/* 배경·내용을 하나의 블록으로 묶어 index가 null이 되는 즉시(닫힘 트랜지션과
            무관하게) 함께 사라지게 한다. DialogContent 자체에 배경색을 두면 닫힘
            애니메이션 동안 빈 shell이 남아 화면이 계속 어둡게 보이는 문제가 있었다. */}
        {current && index !== null && (
          <div className="fixed inset-0 flex items-center justify-center bg-zinc-900">
            <div className="absolute inset-x-0 top-0 flex justify-end px-10 pt-6 pb-8">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="닫기"
                onClick={() => onIndexChange(null)}
                className="text-white hover:bg-white/10"
              >
                <CloseIcon className="size-5 [&_path]:fill-white" />
              </Button>
            </div>

            {index > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="이전 사진"
                onClick={() => onIndexChange(index - 1)}
                className="absolute top-1/2 left-25 -translate-y-1/2 bg-white hover:bg-zinc-100"
              >
                <ChevronLeftIcon className="size-5" />
              </Button>
            )}

            {index < images.length - 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="다음 사진"
                onClick={() => onIndexChange(index + 1)}
                className="absolute top-1/2 right-25 -translate-y-1/2 bg-white hover:bg-zinc-100"
              >
                <ChevronRightIcon className="size-5" />
              </Button>
            )}

            <div className="relative h-[624px] max-h-[70vh] w-[937px] max-w-[80vw]">
              {/* index별로 새 인스턴스를 마운트해 이전 사진의 에러/로딩 상태가
                  남지 않게 한다(hasError가 한 번 true가 되면 화살표를 눌러도
                  다음 사진으로 안 바뀌던 버그). */}
              <ImageWithFallback
                sizes="(max-width: 1171px) 80vw, 937px"
                key={index}
                src={current.imageUrl}
                alt={current.imageName ?? title}
                className="h-full w-full"
              />
            </div>

            <p className="text-body-medium-bold absolute inset-x-0 bottom-10 flex justify-center gap-1">
              <span className="text-white">{index + 1}</span>
              <span className="text-zinc-500">/ {images.length}</span>
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
