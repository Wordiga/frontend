// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import storybook from "eslint-plugin-storybook";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  ...storybook.configs["flat/recommended"],
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    plugins: { boundaries },
    settings: {
      // FSD 레이어 매핑. app → widgets → features → entities → shared 방향만 허용하고,
      // 같은 레이어 내 다른 슬라이스 간 import는 정책에서 허용하지 않는다.
      // (같은 슬라이스 내부 참조는 이 플러그인이 "internal"로 분류해 기본적으로 검사하지 않는다)
      "boundaries/elements": [
        { type: "shared", pattern: "shared/*" },
        { type: "entities", pattern: "entities/*", capture: ["slice"] },
        { type: "features", pattern: "features/*", capture: ["slice"] },
        { type: "widgets", pattern: "widgets/*", capture: ["slice"] },
        { type: "app", pattern: "app/**" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "shared" } },
              allow: { to: { element: { type: "shared" } } },
            },
            {
              from: { element: { type: "entities" } },
              allow: { to: { element: { type: "shared" } } },
            },
            {
              from: { element: { type: "features" } },
              allow: {
                to: { element: { types: { anyOf: ["shared", "entities"] } } },
              },
            },
            {
              from: { element: { type: "widgets" } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ["shared", "entities", "features"] },
                  },
                },
              },
            },
            {
              from: { element: { type: "app" } },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        "shared",
                        "entities",
                        "features",
                        "widgets",
                        "app",
                      ],
                    },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  },
  {
    plugins: { "simple-import-sort": simpleImportSort },
    rules: {
      "simple-import-sort/imports": [
        "error",
        {
          groups: [
            ["^react", "^next", "^@?\\w"],
            ["^@/shared"],
            ["^@/entities"],
            ["^@/features"],
            ["^@/widgets"],
            ["^\\.\\.(?!/?$)", "^\\.\\./?$"],
            ["^\\./(?=.*/)(?!/?$)", "^\\.(?!/?$)", "^\\./?$"],
          ],
        },
      ],
      "simple-import-sort/exports": "error",
    },
  },
  // Prettier와 충돌하는 포매팅 규칙 비활성화. 배열 마지막에 위치해야 한다.
  prettierConfig,
]);

export default eslintConfig;
