import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/shared/ui/button";

import { LoginModal } from "./login-modal";

const meta = {
  title: "ui/LoginModal",
  component: LoginModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof LoginModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: <Button variant="primary">로그인 모달 열기</Button>,
  },
};

export const Opened: Story = {
  parameters: {
    docs: {
      story: {
        inline: false,
        iframeHeight: 600,
      },
    },
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <LoginModal {...args} open={isOpen} onOpenChange={setIsOpen}>
        {args.children}
      </LoginModal>
    );
  },
  args: {
    children: <Button variant="outline">로그인</Button>,
    open: true,
  },
};
