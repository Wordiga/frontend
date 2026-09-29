import Link from "next/link";

import { cn } from "@/shared/lib/utils";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import type { WishFolder } from "@/entities/wish";

interface Props {
  folder: WishFolder;
  className?: string;
}

export function WishFolderCard({ folder, className }: Props) {
  return (
    <Link
      href={`/wishlist/${encodeURIComponent(folder.folderName)}`}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="relative aspect-square w-full shrink-0">
        <ImageWithFallback
          sizes="25vw"
          src={folder.thumbnailUrl}
          alt={folder.folderName}
          className="box-border rounded-2xl border-[1.5px] border-black-6"
        />
      </div>
      <div className="flex min-w-0 flex-col">
        <p className="text-body-medium-bold truncate text-zinc-800">
          {folder.folderName}
        </p>
        <p className="text-body-small text-zinc-500">{folder.count}개의 장소</p>
      </div>
    </Link>
  );
}
