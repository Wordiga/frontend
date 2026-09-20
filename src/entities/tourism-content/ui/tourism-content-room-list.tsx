"use client";

import { useState } from "react";

import InfoIcon from "@/shared/assets/icons/info.svg?react";
import RoomSizeIcon from "@/shared/assets/icons/size_room.svg?react";
import UserIcon from "@/shared/assets/icons/user.svg?react";

import type { RoomCard } from "../lib/room-display";
import type { DetailImage } from "../model/types";

import { TourismContentGalleryLightbox } from "./tourism-content-gallery-lightbox";
import { TourismContentRoomThumbnail } from "./tourism-content-room-thumbnail";

interface Props {
  rooms: RoomCard[];
}

interface OpenLightbox {
  roomId: string;
  index: number;
}

function RoomInfoIcon({ icon }: { icon: typeof UserIcon }) {
  const Icon = icon;
  return (
    <div className="flex h-4.5 w-4.5 shrink-0 items-center justify-center">
      <Icon className="size-4.5 [&_path]:fill-zinc-400" />
    </div>
  );
}

/**
 * 숙박 콘텐츠 객실 정보 (Figma node-id=2509-18593(모달)/2545-9622(상세페이지)).
 *
 * 두 화면이 같은 카드 레이아웃을 쓰므로 entities에 두고 공유합니다. `rooms`는
 * 이미 `buildRoomCards`가 정렬·필터링을 마친 값이라 여기서는 그리기만 합니다.
 */
export function TourismContentRoomList({ rooms }: Props) {
  const [openLightbox, setOpenLightbox] = useState<OpenLightbox | null>(null);

  if (rooms.length === 0) return null;

  const openRoom = rooms.find((room) => room.id === openLightbox?.roomId);
  const lightboxImages: DetailImage[] =
    openRoom?.images.map((image) => ({
      imageUrl: image.imageUrl,
      imageName: image.alt,
    })) ?? [];

  return (
    <div className="flex w-full flex-col gap-4 border-t border-zinc-100 pt-4">
      <p className="text-body-large-bold text-zinc-800">객실 정보</p>

      <div className="flex flex-col">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="flex items-start justify-between gap-4 border-b border-zinc-100 py-4 first:pt-0 last:border-b-0 last:pb-0"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="text-body-medium-bold text-zinc-800">
                {room.title}
              </p>

              {(room.capacityLabel || room.sizeLabel) && (
                <div className="flex flex-wrap items-center gap-2">
                  {room.capacityLabel && (
                    <span className="flex items-center gap-1">
                      <RoomInfoIcon icon={UserIcon} />
                      <span className="text-body-medium text-zinc-800">
                        {room.capacityLabel}
                      </span>
                    </span>
                  )}
                  {room.capacityLabel && room.sizeLabel && (
                    <span aria-hidden className="text-zinc-300">
                      ·
                    </span>
                  )}
                  {room.sizeLabel && (
                    <span className="flex items-center gap-1">
                      <RoomInfoIcon icon={RoomSizeIcon} />
                      <span className="text-body-medium text-zinc-800">
                        {room.sizeLabel}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {room.feeRows.map((row) => (
                <p key={row.label} className="text-body-medium text-zinc-800">
                  {row.label}{" "}
                  <span className="text-body-medium-bold">{row.amount}</span>
                </p>
              ))}
            </div>

            <TourismContentRoomThumbnail
              images={room.images}
              title={room.title}
              onOpen={() => setOpenLightbox({ roomId: room.id, index: 0 })}
            />
          </div>
        ))}
      </div>

      <p className="text-body-small flex items-center gap-1 text-zinc-400">
        <InfoIcon className="size-4 shrink-0 [&_path]:fill-zinc-400" />
        요금 정보는 변동될 수 있으니, 업체에서 상품정보를 확인해 주세요.
      </p>

      <TourismContentGalleryLightbox
        images={lightboxImages}
        title={openRoom?.title ?? ""}
        index={openLightbox ? openLightbox.index : null}
        onIndexChange={(index) =>
          setOpenLightbox((prev) =>
            prev && index !== null ? { ...prev, index } : null,
          )
        }
      />
    </div>
  );
}
