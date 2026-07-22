import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
} from "@/shared/ui/carousel"; // 캐러셀은 기능확장이 되므로 레이아웃만 동일하게 재현
import { TourismContentCard } from "@/entities/tourism-content/ui/tourism-content-card";
import type { TourismContent } from "@/entities/tourism-content/model/types";
import { Button } from "@/shared/ui/button";
import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";

const mockSpots: TourismContent[] = Array.from({ length: 10 }, (_, index) => ({
  id: `${index + 1}`,
  imageUrl: `https://picsum.photos/400/300?random=${index + 1}`,
  name: `관광지 ${index + 1}`,
  location: `지역 ${index + 1}`,
  category: `카테고리 ${index + 1}`,
  durationMinutes: Math.floor(Math.random() * 120) + 30,
  isWishlisted: Math.random() > 0.65,
}));

function DummyWishlistButton({ isWishlisted }: { isWishlisted?: boolean }) {
  return (
    <Button
      variant="ghost"
      size="icon-md"
      className="absolute top-3 right-3 z-10 hover:bg-transparent"
    >
      {isWishlisted ? (
        <Heart_True className="color-keep size-6" />
      ) : (
        <Heart_False className="color-keep size-6" />
      )}
    </Button>
  );
}

function TourismContentCarouselPreview({
  contents,
}: {
  contents: TourismContent[];
}) {
  return (
    <Carousel
      opts={{ align: "start", slidesToScroll: 4 }}
      className="max-w-324 w-full px-12"
    >
      <CarouselContent>
        {contents.map((content) => (
          <CarouselItem key={content.id} className="basis-1/4">
            <TourismContentCard
              content={content}
              wishlistSlot={
                <DummyWishlistButton isWishlisted={content.isWishlisted} />
              }
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}

const meta: Meta<typeof TourismContentCarouselPreview> = {
  title: "ui/TourismContentCarousel",
  component: TourismContentCarouselPreview,
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj<typeof TourismContentCarouselPreview>;

export const Default: Story = {
  args: {
    contents: mockSpots,
  },
};

export const No_Image: Story = {
  args: {
    contents: mockSpots.map((spot) => ({
      ...spot,
      imageUrl: null,
    })),
  },
};
