import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import type { WishFolder } from "@/entities/wish/model/types";

import { WishFolderList } from "./wish-folder-list";

// next.config.ts의 images.remotePatterns가 tong.visitkorea.or.kr만 허용하므로
// 스토리 목데이터도 실제 이미지 호스트를 그대로 사용합니다.
const mockFolders: WishFolder[] = [
  {
    folderName: "보령시",
    lDongSignguCd: "44180",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/92/2860492_image2_1.jpg",
  },
  {
    folderName: "당진시",
    lDongSignguCd: "44270",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/89/3067489_image2_1.jpg",
  },
  {
    folderName: "아산시",
    lDongSignguCd: "44200",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/25/3067525_image2_1.jpg",
  },
  {
    folderName: "천안시",
    lDongSignguCd: "44130",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/08/4091708_image2_1.jpg",
  },
  {
    folderName: "태안군",
    lDongSignguCd: "44825",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/54/3577254_image2_1.jpg",
  },
  {
    folderName: "부여군",
    lDongSignguCd: "44760",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/53/4072053_image2_1.jpg",
  },
  {
    folderName: "공주시",
    lDongSignguCd: "44150",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/92/3036792_image2_1.jpg",
  },
  {
    folderName: "예산군",
    lDongSignguCd: "44810",
    count: 9,
    thumbnailUrl:
      "https://tong.visitkorea.or.kr/cms/resource/58/3046258_image2_1.jpg",
  },
];

const meta: Meta<typeof WishFolderList> = {
  title: "widgets/WishFolderList",
  component: WishFolderList,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof WishFolderList>;

export const Default: Story = {
  args: {
    folders: mockFolders,
  },
};

export const No_Thumbnail: Story = {
  args: {
    folders: mockFolders.map((folder) => ({ ...folder, thumbnailUrl: null })),
  },
};
