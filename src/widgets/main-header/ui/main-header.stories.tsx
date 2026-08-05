import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Button } from "@/shared/ui/button";

import { authKeys } from "@/entities/auth/api/auth-queries";
import { useAuthStore } from "@/entities/auth/model/auth-store";
import type { MemberProfile } from "@/entities/auth/model/types";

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

/** 프로필 쿼리 캐시를 미리 채운 QueryClient로 감싸 API 호출 없이 로그인 상태를 재현합니다. */
function withProfile(profile: MemberProfile | null) {
  const queryClient = new QueryClient();
  if (profile) {
    queryClient.setQueryData(authKeys.me(), profile);
  }
  return queryClient;
}

export const LoggedOut: Story = {
  render: (args) => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: false,
    });

    return (
      <QueryClientProvider client={withProfile(null)}>
        <MainHeader {...args} />
      </QueryClientProvider>
    );
  },
};

export const LoggedIn: Story = {
  render: (args) => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: true,
    });

    return (
      <QueryClientProvider
        client={withProfile({
          memberId: 1,
          email: "user@example.com",
          nickname: "홍길동",
          profileImage: null,
          provider: "GOOGLE",
        })}
      >
        <MainHeader {...args} />
      </QueryClientProvider>
    );
  },
};

export const LoggedInWithPicture: Story = {
  render: (args) => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: true,
    });

    return (
      <QueryClientProvider
        client={withProfile({
          memberId: 1,
          email: "user@example.com",
          nickname: "홍길동",
          profileImage: "https://i.pravatar.cc/64",
          provider: "GOOGLE",
        })}
      >
        <MainHeader {...args} />
      </QueryClientProvider>
    );
  },
};
