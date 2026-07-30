import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/shared/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/ui/tooltip";

// 1. 모든 컴포넌트의 Props를 하나로 병합한 거대한 타입 생성
type TooltipStoryProps = React.ComponentProps<typeof TooltipProvider> &
  React.ComponentProps<typeof Tooltip> &
  React.ComponentProps<typeof TooltipContent> & {
    triggerText: string;
    content: React.ReactNode;
  };

const meta: Meta<TooltipStoryProps> = {
  title: "ui/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  // 2. 패널에서 보기 좋게 속성들을 카테고리별로 묶어서(Category) 정의합니다.
  argTypes: {
    // --- Custom (내용물) ---
    triggerText: {
      control: "text",
      description: "버튼(트리거)에 표시될 텍스트",
      table: { category: "1. Content" },
    },
    content: {
      control: "text",
      description: "툴팁 내부에 표시될 텍스트",
      table: { category: "1. Content" },
    },

    // --- Provider 계층 ---
    delay: {
      control: { type: "number", step: 100 },
      description: "마우스를 올린 후 툴팁이 뜨기까지의 대기 시간(ms)",
      table: { category: "2. Provider" },
    },

    // --- Tooltip (Root) 계층 ---
    defaultOpen: {
      control: "boolean",
      description: "초기 렌더링 시 열려있을지 여부",
      table: { category: "3. Root" },
    },
    open: {
      control: "boolean",
      description: "강제로 열림/닫힘 상태를 제어할 때 사용 (Controlled)",
      table: { category: "3. Root" },
    },

    // --- TooltipContent 계층 ---
    side: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
      description: "툴팁이 나타나는 방향",
      table: { category: "4. Content Box" },
    },
    align: {
      control: "select",
      options: ["start", "center", "end"],
      description: "트리거를 기준으로 한 정렬 방식",
      table: { category: "4. Content Box" },
    },
    sideOffset: {
      control: { type: "number", step: 1 },
      description: "트리거와 툴팁 사이의 거리(px)",
      table: { category: "4. Content Box" },
    },
  },
  // 패널을 열었을 때 기본적으로 채워져 있을 초기값
  args: {
    triggerText: "마우스를 올려보세요",
    content: "이곳에 툴팁 상세 설명이 노출됩니다.",
    delay: 300,
    defaultOpen: false,
    side: "top",
    align: "center",
    sideOffset: 4,
  },
};

export default meta;
type Story = StoryObj<TooltipStoryProps>;

// 3. 패널에서 조작한 거대한 args를 각각 알맞은 위치에 뿌려줍니다.
export const Playground: Story = {
  render: ({
    delay,
    defaultOpen,
    open,
    side,
    align,
    sideOffset,
    triggerText,
    content,
    ...args
  }) => (
    <TooltipProvider delay={delay}>
      <div className="flex min-h-75 items-center justify-center">
        {/* Root: 열림/닫힘 상태 관리 */}
        <Tooltip defaultOpen={defaultOpen} open={open} {...args}>
          <TooltipTrigger
            render={
              <Button variant="outline" size="md">
                {triggerText}
              </Button>
            }
          />

          {/* Content: 위치 및 디자인 관리 */}
          <TooltipContent side={side} align={align} sideOffset={sideOffset}>
            <p>{content}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
};
