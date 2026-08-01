import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import Blank from "@/shared/assets/icons/blank.svg?react";
import Calendar_1 from "@/shared/assets/icons/calendar_1.svg?react";
import Chevron_Left from "@/shared/assets/icons/chevron_left.svg?react";
import Chevron_Right from "@/shared/assets/icons/chevron_right.svg?react";
import Close from "@/shared/assets/icons/close.svg?react";
import Google from "@/shared/assets/icons/simbol/google.svg?react";
import Kakao from "@/shared/assets/icons/simbol/kakao.svg?react";
import Time from "@/shared/assets/icons/time.svg?react";
import Heart_False from "@/shared/assets/icons/toggle/heart_false.svg?react";
import Heart_True from "@/shared/assets/icons/toggle/heart_true.svg?react";
import User from "@/shared/assets/icons/user.svg?react";
import { Button } from "@/shared/ui/button";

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

const REDLINES =
  "relative after:pointer-events-none after:absolute after:top-1/2 after:left-0 after:h-[16px] after:w-full after:-translate-y-1/2 after:bg-red-500/80 before:pointer-events-none before:absolute before:left-1/2 before:top-0 before:w-[1px] before:h-full before:-translate-x-1/2 before:bg-red-500/80";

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

      {/* 아이콘 단독 버튼 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Icon Button</div>
        <div className="flex justify-center">
          <Button variant="primary" size="lg">
            <Time />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <User />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="sm">
            <Google className="color-keep" />
          </Button>
        </div>
      </div>

      {/* 아이콘 + 텍스트 버튼 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Icon + Text</div>
        <div className="flex justify-center">
          <Button variant="primary" size="lg">
            <Calendar_1 data-icon="inline-start" /> 검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <User data-icon="inline-start" /> 검색
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="sm">
            <Google data-icon="inline-start" className="color-keep" /> 검색
          </Button>
        </div>
      </div>

      {/* 모든 아이콘 */}
      <div className="grid grid-cols-6 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">All Icons</div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Google className="color-keep" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md" className="!bg-[#fee500]">
            <Kakao className="color-keep" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Heart_False />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Heart_True className="color-keep [&_path:nth-child(2)]:fill-current" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Blank />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-6 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Calendar_1 />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Chevron_Left />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Chevron_Right />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Close />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <Time />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="primary" size="md">
            <User />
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
      {/* 아이콘 단독 버튼 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Icon Button</div>
        <div className="flex justify-center">
          <Button variant="secondary" size="lg">
            <Time />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <User />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm">
            <Google className="color-keep" />
          </Button>
        </div>
      </div>
      {/* 아이콘 + 텍스트 버튼 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">
          Icon + Text Button
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="lg">
            <div className="flex items-center gap-1">
              <Calendar_1 />
              검색하기
            </div>
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <User /> 검색
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm">
            <Google className="color-keep" /> 검색
          </Button>
        </div>
      </div>

      {/* 모든 아이콘 */}
      <div className="grid grid-cols-6 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">All Icons</div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Google className="color-keep" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md" className="!bg-[#fee500]">
            <Kakao className="color-keep" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Heart_False />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Heart_True className="color-keep [&_path:nth-child(2)]:fill-current" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Blank />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-6 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Calendar_1 />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Chevron_Left />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Chevron_Right />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Close />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <Time />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md">
            <User />
          </Button>
        </div>
      </div>

      {/* ring 두께 비교 행 */}
      <div className="grid grid-cols-5 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>ring-1</div>
        <div>ring-0.9</div>
        <div>ring-0.8</div>
        <div>ring-0.7</div>
        <div>ring-0.6</div>
      </div>
      <div className="grid grid-cols-5 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button className="ring-[2.5px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-2" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.8px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.7px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.6px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-5 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>ring-0.5 (현재)</div>
        <div>ring-0.4</div>
        <div>ring-0.3</div>
        <div>ring-0.2</div>
        <div>ring-0.1</div>
      </div>
      <div className="grid grid-cols-5 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button className="ring-[1.5px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.4px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.3px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.2px]" variant="secondary" size="md">
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button className="ring-[1.1px]" variant="secondary" size="md">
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
      {/* 아이콘 단독 버튼 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Icon Button</div>
        <div className="flex justify-center">
          <Button variant="ghost" size="lg">
            <Time />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <User />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="sm">
            <Google className="color-keep" />
          </Button>
        </div>
      </div>
      {/* 아이콘 + 텍스트 버튼 행 */}
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">
          Icon + Text Button
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="lg">
            <Calendar_1 /> 검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <User /> 검색
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="sm">
            <Google className="color-keep" /> 검색
          </Button>
        </div>
      </div>
      {/* 모든 아이콘 */}
      <div className="grid grid-cols-6 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">All Icons</div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Google className="color-keep" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md" className="!bg-[#fee500]">
            <Kakao className="color-keep" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Heart_False />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Heart_True className="color-keep [&_path:nth-child(2)]:fill-current" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Blank />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-6 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Calendar_1 />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Chevron_Left />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Chevron_Right />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Close />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <Time />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" size="md">
            <User />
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
        <div>ring-1</div>
        <div>ring-0.9</div>
        <div>ring-0.8</div>
        <div>ring-0.7</div>
        <div>ring-0.6</div>
        <div>ring-0.5</div>
        <div>ring-0.4</div>
        <div>ring-0.3</div>
        <div>ring-0.2</div>
        <div>ring-0.1 (현재)</div>
      </div>
      <div className="grid grid-cols-10 items-center gap-4 text-center">
        <div className="flex justify-center">
          <Button className="ring-1" variant="outline" size="icon">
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

export const Heart_Toggle: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-4 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>State / Size</div>
        <div>Large 40/32</div>
        <div>Medium 32/24</div>
        <div>Small 24/16</div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">False</div>
        <div className="flex justify-center">
          <Button
            variant="ghost" // 💡 배경과 테두리를 투명하게 만드는 variant
            size="icon-lg" // 💡 w-10 h-10 등 1:1 비율로 패딩을 없애주는 size
            className="hover:bg-transparent" // 💡 호버할 때도 배경색이 안 올라오게 막고 싶다면 추가
          >
            <Heart_False />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="icon-md"
            className="hover:bg-transparent"
          >
            <Heart_False />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="icon-sm"
            className="hover:bg-transparent"
          >
            <Heart_False />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">True</div>
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="icon-lg"
            className="hover:bg-transparent"
          >
            <Heart_True className="color-keep [&_path:nth-child(2)]:fill-current" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="icon-md"
            className="hover:bg-transparent"
          >
            <Heart_True className="color-keep [&_path:nth-child(2)]:fill-current" />
          </Button>
        </div>
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="icon-sm"
            className="hover:bg-transparent"
          >
            <Heart_True className="color-keep [&_path:nth-child(2)]:fill-current" />
          </Button>
        </div>
      </div>
    </div>
  ),
};

export const Redlines: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-4 items-end gap-4 text-center text-sm font-medium text-zinc-500">
        <div>State / Size</div>
        <div>Large</div>
        <div>Medium</div>
        <div>Small</div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Default & Hover</div>
        <div className="flex justify-center">
          <Button variant="secondary" size="lg" className={REDLINES}>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md" className={REDLINES}>
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" className={REDLINES}>
            검색하기
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4 text-center">
        <div className="text-sm font-medium text-zinc-500">Icon + Text</div>
        <div className="flex justify-center">
          <Button variant="secondary" size="lg" className={REDLINES}>
            <Time />
            검색하기
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="md" className={REDLINES}>
            <div className="flex items-center gap-1">
              <Time />
              검색
            </div>
          </Button>
        </div>
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" className={REDLINES}>
            <Time />
            검색
          </Button>
        </div>
      </div>
    </div>
  ),
};
