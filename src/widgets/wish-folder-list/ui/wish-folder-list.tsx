import type { WishFolder } from "@/entities/wish/model/types";

import { WishFolderCard } from "./wish-folder-card";

interface Props {
  folders: WishFolder[];
}

export function WishFolderList({ folders }: Props) {
  return (
    <div className="grid w-full grid-cols-4 gap-x-6 gap-y-8 px-10 pb-16">
      {folders.map((folder) => (
        <WishFolderCard key={folder.folderName} folder={folder} />
      ))}
    </div>
  );
}
