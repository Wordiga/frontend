import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "@/shared/ui/button";

import { useAuthStore } from "@/entities/auth/model/auth-store";

import { MainHeader } from "./main-header";

const meta = {
  title: "ui/MainHeader",
  component: MainHeader,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    loginTrigger: <Button variant="outline">로그인/회원가입</Button>,
  },
} satisfies Meta<typeof MainHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const LoggedOut: Story = {
  render: (args) => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: false,
      user: null,
    });

    return <MainHeader {...args} />;
  },
};

export const LoggedIn: Story = {
  render: (args) => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: true,
      user: {
        sub: "1",
        email: "user@example.com",
        nickname: "홍길동",
      },
    });

    return <MainHeader {...args} />;
  },
};

export const LoggedInWithPicture: Story = {
  render: (args) => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: true,
      user: {
        sub: "1",
        email: "user@example.com",
        nickname: "홍길동",
        picture: "https://i.pravatar.cc/64",
      },
    });

    return <MainHeader {...args} />;
  },
};
