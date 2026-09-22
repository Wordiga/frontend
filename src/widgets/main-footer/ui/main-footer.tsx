"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import LogoIcon from "@/shared/assets/logo/logo_mono.svg?react";

const CONTACT_EMAIL = "wordigakr@gmail.com";

const POLICY_LINKS = [
  { label: "이용약관", href: "/policy/terms" },
  { label: "개인정보처리방침", href: "/policy/privacy" },
  { label: "쿠키 정책", href: "/policy/cookies" },
];

/** 카카오지도가 있는 화면은 지도가 뷰포트를 채워야 해서 푸터를 숨깁니다.
 * `/plans`·`/wishlist` 목록 화면은 지도가 없어 포함되면 안 되므로 하위
 * 세그먼트를 정확히 하나만 허용합니다. */
const HIDDEN_PATHS = [/^\/plan$/, /^\/plans\/[^/]+$/, /^\/wishlist\/[^/]+$/];

export function MainFooter() {
  const pathname = usePathname();

  if (HIDDEN_PATHS.some((pattern) => pattern.test(pathname))) return null;

  return (
    <footer className="mt-20 flex w-full flex-col gap-4 bg-zinc-50 px-10 py-12">
      <Link href="/" aria-label="Wordiga">
        <LogoIcon className="h-[26px] w-[117px]" />
      </Link>

      <div className="text-body-small flex w-full items-start gap-2">
        <div className="flex flex-1 flex-col gap-1 text-zinc-400">
          <p>서비스 문의: {CONTACT_EMAIL}</p>
          <p>© wordiga. All rights reserved.</p>
        </div>

        <div className="text-body-small-bold flex items-center gap-6 text-zinc-500">
          {POLICY_LINKS.map((policy) => (
            <Link key={policy.href} href={policy.href}>
              {policy.label}
            </Link>
          ))}
          <span>서비스소개</span>
        </div>
      </div>
    </footer>
  );
}
