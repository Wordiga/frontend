import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { QueryProvider } from "@/shared/api/query-provider";

import type { Wish } from "@/entities/wish/model/types";

import { WishFolderDetailMap } from "./wish-folder-detail-map";

const mockWishes: Wish[] = [
  {
    id: 1,
    contentId: "126508",
    contentTypeId: "12",
    title: "상화원",
    firstImage:
      "https://tong.visitkorea.or.kr/cms/resource/92/2860492_image2_1.jpg",
    addr1: "충청남도 보령시 남포면 보령호반로 726",
    mapx: 126.4991,
    mapy: 36.3504,
    lDongSignguCd: "180",
    sigunguName: "보령시",
    folderName: "보령시",
    createdAt: "2026-07-28T15:20:00",
  },
  {
    id: 2,
    contentId: "126509",
    contentTypeId: "39",
    title: "대천해수욕장 맛집",
    firstImage:
      "https://tong.visitkorea.or.kr/cms/resource/89/3067489_image2_1.jpg",
    addr1: "충청남도 보령시 신흑동",
    mapx: 126.5121,
    mapy: 36.3312,
    lDongSignguCd: "180",
    sigunguName: "보령시",
    folderName: "보령시",
    createdAt: "2026-07-28T15:20:00",
  },
  {
    id: 3,
    contentId: "126510",
    contentTypeId: "32",
    title: "보령 리조트",
    firstImage: null,
    addr1: "충청남도 보령시 남포면",
    mapx: 126.4801,
    mapy: 36.372,
    lDongSignguCd: "180",
    sigunguName: "보령시",
    folderName: "보령시",
    createdAt: "2026-07-28T15:20:00",
  },
];

const meta: Meta<typeof WishFolderDetailMap> = {
  title: "widgets/WishFolderDetailMap",
  component: WishFolderDetailMap,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof WishFolderDetailMap>;

export const Default: Story = {
  args: {
    wishes: mockWishes,
  },
  decorators: [
    (Story) => (
      <QueryProvider>
        <div style={{ height: "600px", width: "100%" }}>
          <Story />
        </div>
      </QueryProvider>
    ),
  ],
};
