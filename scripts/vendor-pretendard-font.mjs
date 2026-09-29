// Pretendard 가변 폰트 동적 서브셋을 프로젝트로 복사하고 @font-face CSS를 생성한다.
//
// 사용: npm pack pretendard@<버전> 으로 받은 tgz를 풀고, 그 package 폴더를 넘긴다.
//   node scripts/vendor-pretendard-font.mjs <압축 푼 package 폴더> [LICENSE.txt 경로]
//
// 패키지를 의존성으로 설치하지 않는 이유: 압축 해제 크기가 약 97MB인데, 실제로 쓰는 건
// dist/web/variable/woff2-dynamic-subset(약 3MB)뿐이다.
import fs from "node:fs";
import path from "node:path";

const [pkgDir, licensePath] = process.argv.slice(2);
if (!pkgDir) {
  console.error("사용법: node scripts/vendor-pretendard-font.mjs <package 폴더> [LICENSE.txt]");
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, "..");
const srcVariableDir = path.join(pkgDir, "dist/web/variable");
const srcCss = path.join(srcVariableDir, "pretendardvariable-dynamic-subset.css");
const srcFontDir = path.join(srcVariableDir, "woff2-dynamic-subset");
const outFontDir = path.join(root, "src/shared/assets/fonts/pretendard-dynamic-subset");
const outCss = path.join(root, "src/shared/styles/pretendard.css");

// 디자인 검수 때 맞춘 텍스트 세로 정렬 보정값. 조각마다 @font-face가 따로라서
// 전부에 같은 값을 넣어야 어떤 글자가 섞여도 줄 높이가 흔들리지 않는다.
const METRIC_OVERRIDES = ["ascent-override: 90%;", "descent-override: 15%;"];

const version = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8")).version;

fs.rmSync(outFontDir, { recursive: true, force: true });
fs.mkdirSync(outFontDir, { recursive: true });
const files = fs.readdirSync(srcFontDir).filter((f) => f.endsWith(".woff2"));
for (const f of files) fs.copyFileSync(path.join(srcFontDir, f), path.join(outFontDir, f));
if (licensePath) fs.copyFileSync(licensePath, path.join(outFontDir, "LICENSE.txt"));

let css = fs.readFileSync(srcCss, "utf8");
const faceCount = (css.match(/@font-face/g) ?? []).length;
css = css
  .replaceAll("url(./woff2-dynamic-subset/", "url(../assets/fonts/pretendard-dynamic-subset/")
  .replace(/(\tfont-display: swap;)/g, `$1\n\t${METRIC_OVERRIDES.join("\n\t")}`);
if ((css.match(/ascent-override/g) ?? []).length !== faceCount) {
  throw new Error("보정값을 모든 @font-face에 넣지 못했습니다 — 원본 CSS 형식이 바뀌었는지 확인하세요.");
}

const banner = `/* 자동 생성 파일 — 직접 고치지 말고 scripts/vendor-pretendard-font.mjs를 다시 실행하세요.
 * 원본: npm pretendard@${version} dist/web/variable/pretendardvariable-dynamic-subset.css
 * 변경: 폰트 경로를 src/shared/assets/fonts/pretendard-dynamic-subset/로, 각 @font-face에 세로 정렬 보정값 추가.
 */
`;
fs.writeFileSync(outCss, banner + css);
console.log(`pretendard@${version}: woff2 ${files.length}개, @font-face ${faceCount}개 → ${path.relative(root, outCss)}`);
