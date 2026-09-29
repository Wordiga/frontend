// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import checkFile from "eslint-plugin-check-file";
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
    plugins: { boundaries, "check-file": checkFile },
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
            // 다른 슬라이스(entities/features/widgets)는 공개 API(index.ts)로만 import한다.
            // 슬라이스 내부 파일 경로에 직접 기대면 내부 구조를 바꿀 때 소비처가 전부 깨진다.
            // shared는 세그먼트 단위(shared/ui/button 등)로 import하는 게 관례라 제외한다.
            // FSD `@x` 교차 참조: entities끼리는 원칙적으로 import 금지지만, 상대 슬라이스가
            // `@x/{내 슬라이스}.ts`로 명시적으로 열어준 것만 허용한다
            // (예: entities/tourism-content/@x/plan-draft.ts → entities/plan-draft만 사용).
            {
              from: { element: { type: "entities" } },
              allow: {
                to: {
                  element: {
                    type: "entities",
                    fileInternalPath: "@x/{{ from.element.captured.slice }}.ts",
                  },
                },
              },
            },
            {
              from: { element: { types: { anyOf: ["features", "widgets"] } } },
              allow: { to: { element: { type: "shared" } } },
            },
            {
              from: { element: { type: "features" } },
              allow: {
                to: {
                  element: { type: "entities", fileInternalPath: "index.ts" },
                },
              },
            },
            {
              from: { element: { type: "widgets" } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ["entities", "features"] },
                    fileInternalPath: "index.ts",
                  },
                },
              },
            },
            {
              from: { element: { type: "app" } },
              allow: {
                to: { element: { types: { anyOf: ["shared", "app"] } } },
              },
            },
            {
              from: { element: { type: "app" } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ["entities", "features", "widgets"] },
                    fileInternalPath: "index.ts",
                  },
                },
              },
            },
          ],
        },
      ],
      // 파일명은 전부 kebab-case. app/의 page.tsx, layout.tsx 등 Next.js 예약 파일명도
      // 전부 소문자-하이픈 조합이라 동일한 규칙으로 통과한다.
      "check-file/filename-naming-convention": [
        "error",
        { "src/**/*.{js,jsx,ts,tsx}": "KEBAB_CASE" },
        { ignoreMiddleExtensions: true },
      ],
      // 폴더명도 kebab-case. app/ 하위는 Next.js 라우트 그룹((routes)) · 동적 세그먼트([id])
      // 문법을 써야 하므로 전용 패턴을 적용한다.
      "check-file/folder-naming-convention": [
        "error",
        {
          "src/app/**/": "NEXT_JS_APP_ROUTER_CASE",
          "src/{entities,features,widgets,shared}/**/": "KEBAB_CASE",
        },
        // FSD 교차 참조 폴더(`@x`)는 표준 이름이라 예외로 둔다.
        { ignoreWords: ["@x"] },
      ],
    },
  },
  {
    // shared/ui에 이미 있는 UI 프리미티브(Button/Input/Label)를 두고 raw <button>/<input>/<label>을
    // 새로 쓰는 걸 막는다. shared/ui 자신은 그 프리미티브를 base-ui 위에 구현해야 하므로 예외.
    // Storybook 스토리는 shadcn 컴포넌트 자체의 원형 데모(button.stories.tsx 등)라 예외.
    files: ["src/**/*.{jsx,tsx}"],
    ignores: ["src/shared/ui/**", "**/*.stories.{jsx,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name='button']",
          message:
            "raw <button> 대신 @/shared/ui/button의 Button을 쓰세요. (variant/className으로 모양을 조정하세요)",
        },
        {
          selector: "JSXOpeningElement[name.name='input']",
          message: "raw <input> 대신 @/shared/ui/input의 Input을 쓰세요.",
        },
        {
          selector: "JSXOpeningElement[name.name='label']",
          message: "raw <label> 대신 @/shared/ui/label의 Label을 쓰세요.",
        },
      ],
    },
  },
  {
    // 함수/변수/타입 이름 규칙: 컴포넌트·타입은 PascalCase, 훅/일반 함수·변수는 camelCase.
    // Storybook 스토리 파일은 "Button_Icon"처럼 언더스코어로 표시 이름을 구성하는 게
    // Storybook 자체 관례라 이 규칙에서 제외한다.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.stories.{ts,tsx}"],
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "typeLike",
          format: ["PascalCase"],
        },
        {
          selector: "variable",
          format: ["camelCase", "PascalCase", "UPPER_CASE"],
          leadingUnderscore: "allow",
        },
        {
          selector: "function",
          format: ["camelCase", "PascalCase"],
        },
        {
          selector: "parameter",
          format: ["camelCase"],
          leadingUnderscore: "allow",
        },
        {
          selector: "enumMember",
          format: ["PascalCase", "UPPER_CASE"],
        },
        {
          // API 응답/외부 스펙 필드명은 백엔드 문서 기준을 그대로 따라야 하므로 강제하지 않는다.
          selector: "objectLiteralProperty",
          format: null,
        },
        {
          // 외부 라이브러리에서 가져온 이름은 우리가 케이스를 통제할 수 없다.
          selector: "import",
          format: null,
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
