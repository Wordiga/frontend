import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";
import { Button } from "@/shared/ui/button";

import type { TourismContent } from "../model/types";

import { TourismContentCard } from "./tourism-content-card";

const mockSpot: TourismContent = {
  id: "1",
  imageUrl: "https://picsum.photos/400/300",
  name: "경복궁",
  location: "서울 종로구 ",
  category: "역사 유적",
  durationMinutes: 120,
  isWishlisted: false,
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
      className="absolute top-3 right-3 z-10 hover:bg-transparent active:scale-100"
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

function TourismContentCardPreview({ content }: { content: TourismContent }) {
  const [isWishlisted, setIsWishlisted] = useState(!!content.isWishlisted);

  return (
    <TourismContentCard
      content={content}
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
    content: mockSpot,
  },
};

export const NoImage: Story = {
  args: {
    content: {
      ...mockSpot,
      imageUrl: null,
    },
  },
};

export const LongName: Story = {
  args: {
    content: {
      ...mockSpot,
      name: "경복궁은 조선 시대의 궁궐로, 서울 종로구에 위치한 역사적인 건축물입니다. 이곳은 조선 왕조의 중심지로서 많은 역사적 사건과 문화적 유산을 간직하고 있습니다.",
    },
  },
};

export const Wishlisted: Story = {
  args: {
    content: {
      ...mockSpot,
      isWishlisted: true,
    },
  },
};
