import React from "react";
import type { Metadata } from "next";
import tokensRaw from "@tokens";

import { NO_INDEX_METADATA } from "@/shared/config/site";

// 디자인 토큰 확인용 개발 화면이라 검색에 노출하지 않습니다.
export const metadata: Metadata = NO_INDEX_METADATA;

// --- 타입 정의 ---
// 1. 토큰 값은 문자열, 숫자, 혹은 타이포그래피 같은 객체일 수 있습니다.
type TokenValue = string | number | Record<string, unknown>;

// 2. 파싱되기 전의 원본 토큰 노드 형태
interface RawTokenNode {
  value: TokenValue;
  type?: string;
  description?: string;
}

// 3. 평탄화된 최종 토큰 형태
interface Token {
  name: string;
  path: string[];
  value: TokenValue;
  type: string;
  description?: string;
}

// --- 헬퍼 함수: 타입 가드 ---
// unknown 타입의 값이 우리가 찾는 토큰 노드(value 속성이 있는 객체)인지 안전하게 검사합니다.
const isTokenNode = (val: unknown): val is RawTokenNode => {
  return typeof val === "object" && val !== null && "value" in val;
};

// --- 헬퍼 함수: JSON 평탄화 및 메타데이터 제거 ---
const flattenTokens = (
  obj: Record<string, unknown>,
  currentPath: string[] = [],
): Token[] => {
  const tokens: Token[] = [];

  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$")) continue; // 시스템 메타데이터 건너뛰기

    const newPath = [...currentPath, key];

    if (isTokenNode(val)) {
      // 최종 토큰 노드인 경우
      tokens.push({
        name: newPath.join("-"),
        path: newPath,
        value: val.value,
        type: val.type || "unknown",
        description: val.description,
      });
    } else if (typeof val === "object" && val !== null) {
      // 그룹 노드인 경우 재귀 탐색
      tokens.push(...flattenTokens(val as Record<string, unknown>, newPath));
    }
  }
  return tokens;
};

// --- 메인 쇼케이스 컴포넌트 ---
export default function DesignSystemShowcase() {
  // 1. 최상위(tokensRaw)는 단순히 '문자열 키를 가진 어떤 객체'로만 단언합니다.
  const rootTokens = tokensRaw as Record<string, unknown>;

  // 2. tokens.json에서 최상위 테마/모드 키를 동적으로 찾습니다.
  const modeKey =
    Object.keys(rootTokens).find((k) => k !== "" && !k.startsWith("$")) ||
    "Primitive-Mode 1";

  // 3. 우리가 실제로 평탄화할(flatten) 특정 모드의 데이터만 Record<string, unknown>으로 안전하게 단언합니다.
  const mainTokens = (rootTokens[modeKey] as Record<string, unknown>) || {};

  // 모든 토큰을 평탄화하고 최상위 카테고리(path[0]) 기준으로 그룹화합니다.
  const allTokens = flattenTokens(mainTokens);

  // 화면에 단독으로 보여줄 필요가 없는 참조용 토큰 카테고리 목록
  const IGNORED_CATEGORIES = [
    "font",
    "lineheights",
    "fontsize",
    "letterspacing",
    "paragraphspacing",
    "textcase",
    "textdecoration",
    "paragraphindent",
    "fontweights",
  ];

  const groupedTokens = allTokens.reduce(
    (acc, token) => {
      const category = token.path[0];
      const categoryLower = category.toLowerCase();

      if (IGNORED_CATEGORIES.includes(categoryLower)) {
        return acc;
      }

      if (!acc[category]) acc[category] = [];
      acc[category].push(token);
      return acc;
    },
    {} as Record<string, Token[]>,
  );

  // --- 렌더러: 각 토큰의 'Type'과 'Category'에 맞춰 최적의 UI를 반환합니다. ---
  const renderTokenVisualizer = (token: Token) => {
    const { type, value, path, name } = token;
    const category = path[0].toLowerCase();

    // 1. 색상 (Color)
    if (type === "color") {
      return (
        <div className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md">
          <div
            className="h-24 w-full border-b border-zinc-100"
            style={{ backgroundColor: String(value) }}
          />
          <div className="flex flex-col gap-1 p-4">
            <span className="truncate text-sm font-semibold text-zinc-900">
              {name}
            </span>
            <span className="font-mono text-xs text-zinc-500 uppercase">
              {String(value)}
            </span>
            {token.description && (
              <span className="mt-1 line-clamp-2 text-[10px] leading-tight text-zinc-400">
                {token.description}
              </span>
            )}
          </div>
        </div>
      );
    }

    // 2. 타이포그래피 (Typography)
    if (type === "typography") {
      const className = `text-${path.join("-").toLowerCase()}`;
      return (
        <div className="flex flex-col gap-6 border-b border-zinc-100 p-6 transition-colors last:border-0 hover:bg-zinc-50/50 md:flex-row md:items-center">
          <div className="flex w-48 shrink-0 flex-col gap-1">
            <span className="text-sm font-semibold text-zinc-900">
              {path.join(" ")}
            </span>
            <span className="font-mono text-xs text-blue-500">
              .{className}
            </span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className={`${className} truncate text-zinc-800`}>
              다람쥐 헌 쳇바퀴에 타고파. Design System 123.
            </p>
          </div>
        </div>
      );
    }

    // 3. 그림자 (Box Shadow)
    if (type === "boxShadow") {
      const className = `shadow-${path[path.length - 1].toLowerCase()}`;
      return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-8 transition-colors hover:bg-zinc-100">
          <div
            className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white ${className}`}
          >
            <span className="text-2xl">☁️</span>
          </div>
          <span className="text-sm font-semibold text-zinc-900">{name}</span>
          <span className="mt-1 font-mono text-xs text-blue-500">
            .{className}
          </span>
        </div>
      );
    }

    // 4. 수치 및 치수 (Dimension)
    if (type === "dimension") {
      const isRem = String(value).includes("rem");
      const pxValue = isRem
        ? `${parseFloat(String(value)) * 16}px`
        : String(value);

      return (
        <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300">
          <div className="relative mb-4 flex h-20 w-full items-center justify-center overflow-hidden rounded-lg bg-zinc-50 p-4">
            {category === "radius" && (
              <div
                className="h-full w-full bg-indigo-500"
                style={{ borderRadius: String(value) }}
              />
            )}
            {category === "spacing" && (
              <div
                className="rounded-sm bg-emerald-500"
                style={{ width: pxValue, height: "16px" }}
              />
            )}
            {category === "border-width" && (
              <div
                className="h-full w-full rounded-md"
                style={{ border: `${value} solid #f43f5e` }}
              />
            )}
            {!["radius", "spacing", "border-width"].includes(category) && (
              <div
                className="rounded-sm bg-zinc-800"
                style={{
                  width: pxValue,
                  height: pxValue,
                  minWidth: "4px",
                  minHeight: "4px",
                }}
              />
            )}
          </div>
          <span className="truncate text-sm font-semibold text-zinc-900">
            {name}
          </span>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-xs text-zinc-500">
              {String(value)}
            </span>
            {isRem && (
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-400">
                ={pxValue}
              </span>
            )}
          </div>
        </div>
      );
    }

    // 5. 투명도 (Opacity)
    if (type === "opacity") {
      return (
        <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4">
          <div
            className="relative mb-4 flex h-20 w-full items-center justify-center overflow-hidden rounded-lg bg-[#pattern]"
            style={{
              backgroundImage:
                "repeating-conic-gradient(#e4e4e7 0% 25%, transparent 0% 50%)",
              backgroundSize: "16px 16px",
            }}
          >
            <div
              className="absolute inset-0 bg-black"
              style={{ opacity: parseFloat(String(value)) / 100 }}
            />
          </div>
          <span className="text-sm font-semibold text-zinc-900">{name}</span>
          <span className="mt-1 font-mono text-xs text-zinc-500">
            {String(value)}
          </span>
        </div>
      );
    }

    // 6. 기타 공통 토큰
    const displayValue =
      typeof value === "object" ? JSON.stringify(value) : String(value);
    return (
      <div className="flex flex-col justify-center rounded-xl border border-zinc-200 bg-white p-4">
        <span className="mb-1 text-sm font-semibold text-zinc-900">{name}</span>
        <span className="font-mono text-xs break-all text-zinc-600">
          {displayValue}
        </span>
        {token.description && (
          <span className="mt-2 text-[10px] text-zinc-400">
            {token.description}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 pb-24 font-sans text-zinc-900 selection:bg-blue-100">
      <header className="border-b border-zinc-200 bg-white px-8 py-16 sm:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
            Tokens Synced Automatically
          </div>
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
            Design Tokens Showcase
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-zinc-500">
            Figma Token Studio에서 추출된{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm text-zinc-600">
              tokens.json
            </code>{" "}
            파일을 기반으로 시스템 내의 모든 디자인 변수를 시각적으로
            검증합니다.
          </p>
        </div>
      </header>

      <main className="mx-auto mt-16 max-w-7xl space-y-24 px-8 sm:px-16">
        {Object.entries(groupedTokens).map(([category, tokens]) => {
          const isTypographyGroup = tokens.some((t) => t.type === "typography");
          const isBoxShadowGroup = tokens.some((t) => t.type === "boxShadow");

          return (
            <section key={category} id={category} className="scroll-mt-12">
              <div className="mb-8 flex items-baseline gap-4 border-b border-zinc-200 pb-4">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 capitalize sm:text-3xl">
                  {category}
                </h2>
                <span className="rounded-full bg-zinc-200/50 px-2.5 py-0.5 text-sm font-medium text-zinc-400">
                  {tokens.length} tokens
                </span>
              </div>

              {isTypographyGroup ? (
                <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                  {tokens.map((token) => (
                    <React.Fragment key={token.name}>
                      {renderTokenVisualizer(token)}
                    </React.Fragment>
                  ))}
                </div>
              ) : isBoxShadowGroup ? (
                <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                  {tokens.map((token) => (
                    <React.Fragment key={token.name}>
                      {renderTokenVisualizer(token)}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {tokens.map((token) => (
                    <React.Fragment key={token.name}>
                      {renderTokenVisualizer(token)}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}
