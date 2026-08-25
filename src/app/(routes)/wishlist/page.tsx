import { AuthGuard } from "@/entities/auth/ui/auth-guard";

import { WishFolderListSection } from "@/widgets/wish-folder-list";

export default function WishlistPage() {
  return (
    <AuthGuard>
      <div className="flex w-full flex-1 flex-col bg-white">
        <nav className="text-heading-small flex items-center gap-6 px-10 py-6">
          <span className="text-zinc-400">내 일정</span>
          <span className="text-zinc-800">위시리스트</span>
        </nav>

        <WishFolderListSection />
      </div>
    </AuthGuard>
  );
}
