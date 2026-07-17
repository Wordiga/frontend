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
      <div className="grid grid-cols-5 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>ring-1 (현재)</div>
        <div>ring-0.9</div>
        <div>ring-0.8</div>
        <div>ring-0.7</div>
        <div>ring-0.6</div>
      </div>
      <div className="grid grid-cols-5 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.9px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.8px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.7px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.6px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-5 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>ring-0.5</div>
        <div>ring-0.4</div>
        <div>ring-0.3</div>
        <div>ring-0.2</div>
        <div>ring-0.1</div>
      </div>
      <div className="grid grid-cols-5 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button className="ring-[0.5px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.4px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.3px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.2px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.1px]" variant="secondary" size="md">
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
      <div className="grid grid-cols-10 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>ring-1 (현재)</div>
        <div>ring-0.9</div>
        <div>ring-0.8</div>
        <div>ring-0.7</div>
        <div>ring-0.6</div>
        <div>ring-0.5</div>
        <div>ring-0.4</div>
        <div>ring-0.3</div>
        <div>ring-0.2</div>
        <div>ring-0.1</div>
      </div>
      <div className="grid grid-cols-10 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.9px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.8px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.7px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.6px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.5px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.4px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.3px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.2px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[0.1px]" variant="outline" size="icon">
            <Close className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  ),
};
