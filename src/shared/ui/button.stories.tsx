import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/shared/ui/button";
import Close from "@/shared/assets/icons/close.svg?react";

const meta: Meta<typeof Button> = {
  title: "ui/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost"],
    },
    size: {
      control: "select",
      options: ["lg", "md", "sm"],
    },
    disabled: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {
  args: {
    variant: "primary",
    size: "md",
    children: "검색하기",
    disabled: false,
  },
};

// 2. 테마별 매트릭스 스토리 (Primary 예시)
export const Primary: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {/* 테이블 헤더 (사이즈) */}
      <div className="grid grid-cols-4 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>State / Size</div>
        <div>Large</div>
        <div>Medium</div>
        <div>Small</div>
      </div>

      {/* Default 상태 행 (마우스를 올려서 Hover 확인 가능) */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Default & Hover</div>
        <div className="flex justify-center">
          <Button variant="primary" size="lg">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="sm">
            검색하기
          </Button>
        </div>
      </div>

      {/* Disabled 상태 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Disabled</div>
        <div className="flex justify-center">
          <Button variant="primary" size="lg" disabled>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md" disabled>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="sm" disabled>
            검색하기
          </Button>
        </div>
      </div>
    </div>
  ),
};

// 3. Secondary 테마
export const Secondary: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {/* 테이블 헤더 (사이즈) */}
      <div className="grid grid-cols-4 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>State / Size</div>
        <div>Large</div>
        <div>Medium</div>
        <div>Small</div>
      </div>
      {/* Default 상태 행 (마우스를 올려서 Hover 확인 가능) */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Default & Hover</div>
        <div className="flex justify-center">
          <Button variant="secondary" size="lg">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm">
            검색하기
          </Button>
        </div>
      </div>
      {/* Disabled 상태 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Disabled</div>
        <div className="flex justify-center">
          <Button variant="secondary" size="lg" disabled>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md" disabled>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" disabled>
            검색하기
          </Button>
        </div>
      </div>
    </div>
  ),
};

// 4. Ghost 테마
export const Ghost: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {/* 테이블 헤더 (사이즈) */}
      <div className="grid grid-cols-4 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>State / Size</div>
        <div>Large</div>
        <div>Medium</div>
        <div>Small</div>
      </div>
      {/* Default 상태 행 (마우스를 올려서 Hover 확인 가능) */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Default & Hover</div>
        <div className="flex justify-center">
          <Button variant="ghost" size="lg">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="sm">
            검색하기
          </Button>
        </div>
      </div>
      {/* Disabled 상태 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Disabled</div>
        <div className="flex justify-center">
          <Button variant="ghost" size="lg" disabled>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md" disabled>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" disabled>
            검색하기
          </Button>
        </div>
      </div>
    </div>
  ),
};

export const Button_Icon: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-4 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>State / Type</div>
        <div>Outline</div>
        <div>Ghost</div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Default & Hover</div>
        <div className="flex justify-center">
          <Button variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Disabled</div>
        <div className="flex justify-center">
          <Button variant="outline" size="icon" disabled>
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="icon" disabled>
            <Close className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  ),
};
