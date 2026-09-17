import { cn } from "@/shared/lib/utils";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import { CONTENT_TYPE_LABEL } from "@/entities/tourism-content/model/types";
import type { Wish } from "@/entities/wish/model/types";

import { WishlistButton } from "@/features/toggle-wishlist/ui/wishlist-button";

interface MarkerProps {
  wish: Wish;
  isHovered: boolean;
  isSelected: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onClick: () => void;
}

/** 지도 위 썸네일 마커. hover/select 시 120% 확대, select 시 검은 테두리 추가. */
export function WishFolderDetailMapMarker({
  wish,
  isHovered,
  isSelected,
  onEnter,
  onLeave,
  onClick,
}: MarkerProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={wish.title}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "size-8 origin-bottom cursor-pointer overflow-hidden rounded-sm border border-black-6 bg-white p-[3px] shadow-md transition-transform",
        (isHovered || isSelected) && "scale-[1.2]",
        isSelected && "ring-2 ring-zinc-900",
      )}
    >
      <ImageWithFallback
        src={wish.firstImage}
        alt=""
        className="rounded-[2px]"
      />
    </div>
  );
}

interface PreviewCardProps {
  wish: Wish;
  /** unwish 시 이 폴더 캐시에서도 제거되도록 전달합니다. */
  folderName: string;
  /**
   * 마커에서 카드로 마우스가 옮겨가는 동안(hover gap) 카드가 사라지지 않도록,
   * 지도 컴포넌트가 관리하는 hide-지연 타이머를 취소/재예약하는 용도입니다.
   */
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  /** 마커 클릭과 동일하게 상세 페이지로 이동시킵니다. */
  onClick: () => void;
}

/** hover 시 뜨는 미리보기 카드 (Figma node 1587:10650). */
export function WishFolderDetailMapPreviewCard({
  wish,
  folderName,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: PreviewCardProps) {
  const category = wish.contentTypeId
    ? (CONTENT_TYPE_LABEL[wish.contentTypeId] ?? wish.contentTypeId)
    : null;
  const subtitle = [wish.sigunguName ?? wish.folderName, category]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      className="flex w-[274px] cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg"
    >
      <div className="relative aspect-[100/67] w-full shrink-0">
        <ImageWithFallback
          src={wish.firstImage}
          alt={wish.title}
          className="box-border border border-black-6"
        />
        <div className="absolute top-3 right-3 z-10">
          <WishlistButton
            contentId={wish.contentId}
            isWished
            folderName={folderName}
          />
        </div>
      </div>
      <div className="flex flex-col gap-0 px-4 pb-3">
        <p className="text-body-small truncate text-zinc-500">{subtitle}</p>
        <p className="text-body-large-bold truncate text-zinc-900">
          {wish.title}
        </p>
      </div>
    </div>
  );
}
