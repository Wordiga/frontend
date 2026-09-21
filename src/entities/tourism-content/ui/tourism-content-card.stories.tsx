import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";
import { Button } from "@/shared/ui/button";

import type { TourismContentSummary } from "../model/types";

import { TourismContentCard } from "./tourism-content-card";

const mockContent: TourismContentSummary = {
  contentId: "126508",
  contentTypeId: "12",
  title: "현충사",
  addr1: "충청남도 아산시 염치읍",
  firstImage: "https://picsum.photos/400/300",
  lDongSignguCd: "200",
  mapx: 126.9891281,
  mapy: 36.8051452,
  categoryName: "관광지",
  theme: { code: "ATTRACTION_EXPERIENCE", name: "관광지/체험" },
  category: { code: "HS", name: "역사관광" },
  recommendationScore: 88.3,
  satisfaction: null,
  satisfactionScore: null,
  isWished: false,
  estimatedCost: 0,
  cost: null,
};

function DummyWishlistButton({
  isWishlisted,
  onToggle,
}: {
  isWishlisted?: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-md"
      className="hover:bg-transparent active:scale-100"
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      {isWishlisted ? (
        <Heart_True className="color-keep size-6" />
      ) : (
        <Heart_False className="color-keep size-6" />
      )}
    </Button>
  );
}

function TourismContentCardPreview({
  content,
  durationMinutes,
  initialWishlisted = false,
}: {
  content: TourismContentSummary;
  durationMinutes?: number | null;
  initialWishlisted?: boolean;
}) {
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);

  return (
    <TourismContentCard
      content={content}
      durationMinutes={durationMinutes}
      wishlistSlot={
        <DummyWishlistButton
          isWishlisted={isWishlisted}
          onToggle={() => setIsWishlisted((prev) => !prev)}
        />
      }
    />
  );
}

const meta: Meta<typeof TourismContentCardPreview> = {
  title: "ui/TourismContentCard",
  component: TourismContentCardPreview,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-72.75">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof TourismContentCardPreview>;

export const Default: Story = {
  args: {
    content: mockContent,
  },
};

/** 목록 API가 소요시간을 제공하게 되면 이 형태로 렌더링됩니다. */
export const With_Duration: Story = {
  args: {
    content: mockContent,
    durationMinutes: 120,
  },
};

export const No_Image: Story = {
  args: {
    content: {
      ...mockContent,
      firstImage: null,
    },
  },
};

export const Long_Title: Story = {
  args: {
    content: {
      ...mockContent,
      title:
        "경복궁은 조선 시대의 궁궐로, 서울 종로구에 위치한 역사적인 건축물입니다. 이곳은 조선 왕조의 중심지로서 많은 역사적 사건과 문화적 유산을 간직하고 있습니다.",
    },
  },
};

/** categoryName이 없을 때 contentTypeId 라벨로 대체되는지 확인합니다. */
export const No_Category_Name: Story = {
  args: {
    content: {
      ...mockContent,
      categoryName: null,
    },
  },
};

export const Wishlisted: Story = {
  args: {
    content: mockContent,
    initialWishlisted: true,
  },
};
