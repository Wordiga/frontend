import {
  expandTypesMap,
  getTransforms,
  register,
} from "@tokens-studio/sd-transforms";
import StyleDictionary from "style-dictionary";

register(StyleDictionary);

StyleDictionary.registerFormat({
  name: "tailwind/v4-theme",
  format: function ({ dictionary }) {
    const tokens = dictionary.allTokens
      .map((token) => `  --${token.name}: ${token.value};`)
      .join("\n");
    return `@theme inline {\n${tokens}\n}\n`;
  },
});

const sd = new StyleDictionary({
  source: ["./tokens/sd-*.json"],
  preprocessors: ["expand-composites"], // 복합 객체(Typography)를 낱개 속성으로 분리하는 전처리기

  // font weight 토큰의 rem 단위복구
  hooks: {
    transforms: {
      "fix/font-weight-rem": {
        type: "value",

        filter: (token) =>
          token.path.join("-").toLowerCase().includes("weight"),

        transform: (token) => {
          const val = token.value;
          if (typeof val === "string" && val.endsWith("rem")) {
            const num = parseFloat(val);
            return String(num * 16);
          }
          return val;
        },
      },
      "fix/font-size-unit": {
        type: "value",

        filter: (token) => token.path.join("-").includes("fontSize"),

        transform: (token) => {
          const val = token.value;
          if (!isNaN(val) && val !== "") {
            const num = parseFloat(val);
            return `${num / 16}rem`;
          }
          return val;
        },
      },
    },
  },

  platforms: {
    tailwindCss: {
      transforms: [
        "name/kebab",
        ...getTransforms(), // Tokens Studio 기본 변환기 배열
        "fix/font-weight-rem", // 사용자 정의 변환기 추가
        "fix/font-size-unit",
      ],
      buildPath: "src/shared/styles/",
      expand: true,
      files: [
        {
          destination: "tokens.css",
          format: "tailwind/v4-theme",
          options: {
            outputReferences: true,
          },
        },
      ],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();
