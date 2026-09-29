import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { SITE_DESCRIPTION, SITE_NAME_WITH_BRAND } from "@/shared/config/site";

/**
 * 링크 공유 미리보기(카카오톡·페이스북 등)용 사이트 대표 이미지 — **임시 자동 생성본**.
 * 디자이너가 만든 1200×630 이미지를 받으면 이 파일을 지우고 같은 위치에
 * `opengraph-image.png`를 두면 됩니다. 빌드할 때 한 번 생성되고, 요청마다 만들지 않습니다.
 *
 * 하위 페이지도 이 이미지를 물려받습니다. 관광지 상세는 장소 대표 사진이 있으면 그걸 씁니다.
 */
export const alt = SITE_NAME_WITH_BRAND;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse는 woff2를 못 읽어 Pretendard woff 서브셋(KS X 1001)을 따로 둡니다(OFL, 같은 폴더 LICENSE.txt).
const fontsDir = join(process.cwd(), "src/shared/assets/fonts/og");
const assetsDir = join(process.cwd(), "src/shared/assets/logo");

// 이미지 안의 색은 CSS 변수를 쓸 수 없어 tokens.css 값을 그대로 옮겼습니다
// (--color-zinc-950 / --color-zinc-500 / --color-brand-lv3·lv2·lv1).
const COLOR = {
  text: "#09090b",
  subText: "#71717a",
  brandGradient:
    "linear-gradient(90deg, #5f42ff 0%, #00aeff 50%, #00e340 100%)",
};

export default async function Image() {
  const [fontBold, logoSvg] = await Promise.all([
    readFile(join(fontsDir, "Pretendard-Bold.subset.woff")),
    readFile(join(assetsDir, "logo_color.svg")),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logoSvg.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "80px 88px",
        background: "#ffffff",
        fontFamily: "Pretendard",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse 안에서는 img만 쓸 수 있습니다 */}
      <img src={logoSrc} alt="" width={324} height={72} />

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 88, color: COLOR.text, letterSpacing: -2 }}>
          {SITE_NAME_WITH_BRAND}
        </div>
        <div style={{ fontSize: 40, color: COLOR.subText }}>
          {SITE_DESCRIPTION}
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: 12,
          borderRadius: 6,
          backgroundImage: COLOR.brandGradient,
        }}
      />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Pretendard", data: fontBold, style: "normal", weight: 700 },
      ],
    },
  );
}
