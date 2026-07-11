import React from "react";
import tokensRaw from "@tokens";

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
        <div className="flex flex-col group border border-zinc-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white">
          <div
            className="w-full h-24 border-b border-zinc-100"
            style={{ backgroundColor: String(value) }}
          />
          <div className="p-4 flex flex-col gap-1">
            <span className="font-semibold text-sm text-zinc-900 truncate">
              {name}
            </span>
            <span className="text-xs text-zinc-500 font-mono uppercase">
              {String(value)}
            </span>
            {token.description && (
              <span className="text-[10px] text-zinc-400 mt-1 leading-tight line-clamp-2">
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
        <div className="flex flex-col md:flex-row md:items-center gap-6 p-6 border-b border-zinc-100 last:border-0 hover:bg-zinc-50/50 transition-colors">
          <div className="w-48 shrink-0 flex flex-col gap-1">
            <span className="font-semibold text-sm text-zinc-900">
              {path.join(" ")}
            </span>
            <span className="font-mono text-xs text-blue-500">
              .{className}
            </span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className={`${className} text-zinc-800 truncate`}>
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
        <div className="flex flex-col items-center justify-center p-8 bg-zinc-50 rounded-xl border border-zinc-200 hover:bg-zinc-100 transition-colors">
          <div
            className={`w-20 h-20 bg-white rounded-2xl mb-6 flex items-center justify-center ${className}`}
          >
            <span className="text-2xl">☁️</span>
          </div>
          <span className="font-semibold text-sm text-zinc-900">{name}</span>
          <span className="text-xs text-blue-500 font-mono mt-1">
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
        <div className="flex flex-col border border-zinc-200 rounded-xl p-4 bg-white hover:border-zinc-300 transition-colors">
          <div className="h-20 w-full flex items-center justify-center mb-4 bg-zinc-50 rounded-lg overflow-hidden relative p-4">
            {category === "radius" && (
              <div
                className="w-full h-full bg-indigo-500"
                style={{ borderRadius: String(value) }}
              />
            )}
            {category === "spacing" && (
              <div
                className="bg-emerald-500 rounded-sm"
                style={{ width: pxValue, height: "16px" }}
              />
            )}
            {category === "border-width" && (
              <div
                className="w-full h-full rounded-md"
                style={{ border: `${value} solid #f43f5e` }}
              />
            )}
            {!["radius", "spacing", "border-width"].includes(category) && (
              <div
                className="bg-zinc-800 rounded-sm"
                style={{
                  width: pxValue,
                  height: pxValue,
                  minWidth: "4px",
                  minHeight: "4px",
                }}
              />
            )}
          </div>
          <span className="font-semibold text-sm text-zinc-900 truncate">
            {name}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-mono text-zinc-500">
              {String(value)}
            </span>
            {isRem && (
              <span className="text-[10px] bg-zinc-100 text-zinc-400 px-1.5 py-0.5 rounded">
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
        <div className="flex flex-col border border-zinc-200 rounded-xl p-4 bg-white">
          <div
            className="h-20 w-full bg-[#pattern] flex items-center justify-center mb-4 rounded-lg overflow-hidden relative"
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
          <span className="font-semibold text-sm text-zinc-900">{name}</span>
          <span className="text-xs text-zinc-500 font-mono mt-1">
            {String(value)}
          </span>
        </div>
      );
    }

    // 6. 기타 공통 토큰
    const displayValue =
      typeof value === "object" ? JSON.stringify(value) : String(value);
    return (
      <div className="flex flex-col justify-center p-4 border border-zinc-200 rounded-xl bg-white">
        <span className="text-sm font-semibold text-zinc-900 mb-1">{name}</span>
        <span className="text-xs text-zinc-600 font-mono break-all">
          {displayValue}
        </span>
        {token.description && (
          <span className="text-[10px] text-zinc-400 mt-2">
            {token.description}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-24 font-sans selection:bg-blue-100">
      <header className="bg-white border-b border-zinc-200 px-8 py-16 sm:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            Tokens Synced Automatically
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 mb-4">
            Design Tokens Showcase
          </h1>
          <p className="text-lg text-zinc-500 max-w-2xl leading-relaxed">
            Figma Token Studio에서 추출된{" "}
            <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm text-zinc-600">
              tokens.json
            </code>{" "}
            파일을 기반으로 시스템 내의 모든 디자인 변수를 시각적으로
            검증합니다.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 sm:px-16 mt-16 space-y-24">
        {Object.entries(groupedTokens).map(([category, tokens]) => {
          const isTypographyGroup = tokens.some((t) => t.type === "typography");
          const isBoxShadowGroup = tokens.some((t) => t.type === "boxShadow");

          return (
            <section key={category} id={category} className="scroll-mt-12">
              <div className="flex items-baseline gap-4 mb-8 pb-4 border-b border-zinc-200">
                <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 capitalize tracking-tight">
                  {category}
                </h2>
                <span className="text-sm font-medium text-zinc-400 bg-zinc-200/50 px-2.5 py-0.5 rounded-full">
                  {tokens.length} tokens
                </span>
              </div>

              {isTypographyGroup ? (
                <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
                  {tokens.map((token) => (
                    <React.Fragment key={token.name}>
                      {renderTokenVisualizer(token)}
                    </React.Fragment>
                  ))}
                </div>
              ) : isBoxShadowGroup ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {tokens.map((token) => (
                    <React.Fragment key={token.name}>
                      {renderTokenVisualizer(token)}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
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
