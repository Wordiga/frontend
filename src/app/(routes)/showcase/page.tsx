"use client";

export default function DesignSystemShowcase() {
  // 1. 색상 토큰 배열 (zinc 시리즈)
  const colors = [
    { name: "zinc-50", var: "var(--color-zinc-50)" },
    { name: "zinc-100", var: "var(--color-zinc-100)" },
    { name: "zinc-200", var: "var(--color-zinc-200)" },
    { name: "zinc-300", var: "var(--color-zinc-300)" },
    { name: "zinc-400", var: "var(--color-zinc-400)" },
    { name: "zinc-500", var: "var(--color-zinc-500)" },
    { name: "zinc-600", var: "var(--color-zinc-600)" },
    { name: "zinc-700", var: "var(--color-zinc-700)" },
    { name: "zinc-800", var: "var(--color-zinc-800)" },
    { name: "zinc-900", var: "var(--color-zinc-900)" },
    { name: "zinc-950", var: "var(--color-zinc-950)" },
  ];

  // 2. 타이포그래피 클래스 배열
  const typographies = [
    { label: "Heading Large", className: "text-heading-large" },
    { label: "Heading Medium", className: "text-heading-medium" },
    { label: "Heading Small", className: "text-heading-small" },
    { label: "Body Large", className: "text-body-large" },
    { label: "Body Large Bold", className: "text-body-large-bold" },
    { label: "Body Medium", className: "text-body-medium" },
    { label: "Body Medium Bold", className: "text-body-medium-bold" },
    { label: "Body Small", className: "text-body-small" },
    { label: "Body Small Bold", className: "text-body-small-bold" },
    { label: "Body XSmall", className: "text-body-xsmall" },
    { label: "Body XSmall Bold", className: "text-body-xsmall-bold" },
  ];

  // 3. 간격 & 라운딩 토큰 배열
  const spacings = [
    "--spacing-0",
    "--spacing-1",
    "--spacing-2",
    "--spacing-4",
    "--spacing-8",
    "--spacing-10",
    "--spacing-12",
    // "--spacing-px",
    // "--spacing-0-5",
    // "--spacing-1-5",
    // "--spacing-max",
  ];
  const radii = [
    "--border-radius-none",
    "--border-radius-sm",
    "--border-radius-md",
    "--border-radius-lg",
    "--border-radius-2xl",
    "--border-radius-3xl",
    "--border-radius-4xl",
    "--border-radius-full",
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-8 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-16">
        <header className="border-b border-zinc-200 pb-6">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            Design System Tokens
          </h1>
          <p className="text-zinc-500">
            Figma Tokens Studio에서 추출되어 globals.css에 매핑된 최종 유틸리티
            쇼케이스입니다.
          </p>
        </header>

        {/* 1. Typography Section */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold border-l-4 border-blue-500 pl-3">
              Typography Utilities
            </h2>
          </div>

          <div className="flex flex-col gap-8 bg-zinc-50 p-8 rounded-2xl border border-zinc-100">
            {typographies.map((typo) => (
              <div
                key={typo.className}
                className="border-b border-zinc-200 pb-4 last:border-0"
              >
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-mono rounded mb-3">
                  .{typo.className}
                </span>
                {/* 우리가 globals.css에 만든 커스텀 클래스 적용! */}
                <div className={`${typo.className} text-zinc-900`}>
                  다람쥐 헌 쳇바퀴에 타고파. The quick brown fox jumps over the
                  lazy dog.
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Colors Section */}
        <section>
          <h2 className="text-2xl font-bold border-l-4 border-indigo-500 pl-3 mb-6">
            Color Palette (Zinc)
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {colors.map((color) => (
              <div key={color.name} className="group flex flex-col">
                <div
                  className="h-24 w-full rounded-lg border border-zinc-200 shadow-sm transition-transform group-hover:scale-105"
                  style={{ backgroundColor: color.var }}
                />
                <div className="mt-2 text-sm font-medium text-zinc-700">
                  {color.name}
                </div>
                <div className="text-xs text-zinc-500 font-mono">
                  {color.var.replace("var(", "").replace(")", "")}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Spacing & Border Radius Section */}
        <section className="grid md:grid-cols-2 gap-12">
          {/* Spacing */}
          <div>
            <h2 className="text-2xl font-bold border-l-4 border-emerald-500 pl-3 mb-6">
              Spacing (Gap/Margin)
            </h2>
            <div className="space-y-6">
              {spacings.map((space) => (
                <div key={space} className="flex items-center gap-4">
                  <div className="w-24 text-xs font-mono text-zinc-500 text-right">
                    {space}
                  </div>
                  <div
                    className="flex-1 bg-emerald-50 border border-emerald-200 rounded p-1 flex"
                    style={{ gap: `var(${space})` }}
                  >
                    <div className="bg-emerald-500 w-8 h-8 rounded shadow-sm" />
                    <div className="bg-emerald-500 w-8 h-8 rounded shadow-sm" />
                    <div className="bg-emerald-500 w-8 h-8 rounded shadow-sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Border Radius */}
          <div>
            <h2 className="text-2xl font-bold border-l-4 border-purple-500 pl-3 mb-6">
              Border Radius
            </h2>
            <div className="grid grid-cols-3 gap-x-6 h-full">
              {radii.map((radius) => (
                <div key={radius} className="flex flex-col items-center gap-3">
                  <div
                    className="w-20 h-20 bg-purple-100 border-2 border-purple-500 shadow-sm"
                    style={{ borderRadius: `var(${radius})` }}
                  />
                  <div className="text-xs font-mono text-zinc-500 text-center break-all">
                    {radius.replace("--border-radius-", "")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
