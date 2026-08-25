import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { Wish } from "@/entities/wish/model/types";

import { WishFolderDetailList } from "./wish-folder-detail-list";

const queryClient = new QueryClient();

const CONTENT_TYPE_IDS = ["12", "39", "32", "14", "25", "28"];

const mockWishes: Wish[] = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  contentId: `${index + 1}`,
  contentTypeId: CONTENT_TYPE_IDS[index % CONTENT_TYPE_IDS.length],
  title: `상화원 ${index + 1}`,
  firstImage:
    "https://tong.visitkorea.or.kr/cms/resource/92/2860492_image2_1.jpg",
  addr1: "충청남도 보령시 남포면 보령호반로 726",
  mapx: 126.4991 + index * 0.01,
  mapy: 36.3504 + index * 0.01,
  lDongSignguCd: "180",
  sigunguName: "보령시",
  folderName: "보령시",
  createdAt: "2026-07-28T15:20:00",
}));

const PAGE_SIZE = 9;

function WishFolderDetailListPreview({ wishes }: { wishes: Wish[] }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE));
  const visible = wishes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <QueryClientProvider client={queryClient}>
      <WishFolderDetailList
        wishes={visible}
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
      />
    </QueryClientProvider>
  );
}

const meta: Meta<typeof WishFolderDetailListPreview> = {
  title: "widgets/WishFolderDetailList",
  component: WishFolderDetailListPreview,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof WishFolderDetailListPreview>;

export const Default: Story = {
  args: {
    wishes: mockWishes,
  },
};

export const Single_Page: Story = {
  args: {
    wishes: mockWishes.slice(0, 5),
  },
};
