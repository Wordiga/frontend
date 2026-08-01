import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { WorkshopSearchBar } from "./workshop-search-bar";

const meta = {
  title: "ui/WorkshopSearchBar",
  component: WorkshopSearchBar,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof WorkshopSearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
