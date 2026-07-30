import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import DesignSystemShowcase from "./page";

const meta: Meta<typeof DesignSystemShowcase> = {
  title: "Design System/Tokens Showcase",
  component: DesignSystemShowcase,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof DesignSystemShowcase>;

// 디폴트 스토리 생성
export const Default: Story = {};
