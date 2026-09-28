// 프로젝트 구조·변경 비용 지표를 뽑는 측정 스크립트 (docs/evaluation 참고).
// 외부 의존성 없이 소스 트리와 git 이력만 읽는다. 개선 전후·N년 후에도 같은 기준으로 다시 돌린다.
//
// 사용: node scripts/metrics/structure-metrics.mjs [--json out.json]
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const srcDir = path.join(root, "src");
const LAYERS = ["app", "widgets", "features", "entities", "shared"];
const SLICED = ["widgets", "features", "entities"];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const rel = (p) => path.relative(srcDir, p).split(path.sep).join("/");
const sourceFiles = walk(srcDir).filter((p) => /\.(ts|tsx)$/.test(p) && !p.endsWith(".d.ts"));
const codeFiles = sourceFiles.filter((p) => !/\.stories\.tsx$/.test(p));

// src 기준 경로 → "레이어/슬라이스" 키. shared는 세그먼트, app은 최상위 라우트 단위로 묶는다.
function sliceOf(srcRelPath) {
  const parts = srcRelPath.split("/");
  const layer = parts[0];
  if (!LAYERS.includes(layer)) return null;
  if (layer === "app") {
    const seg = parts.slice(1).find((s) => !/^\(.*\)$/.test(s)) ?? "";
    return `app/${seg.includes(".") ? "(root)" : seg}`;
  }
  return parts.length > 2 ? `${layer}/${parts[1]}` : `${layer}/(root)`;
}

// ── 1. 구조 우회 흔적 ─────────────────────────────────────────────
const workaroundPattern = /FSD|형제|import할 수 없|서로 import/;
const workaroundComments = [];
let boundaryDisables = 0;
const deepImports = [];
const importRe = /from\s+"@\/(entities|features|widgets)\/([a-z0-9-]+)(\/[^"]*)?"/g;

for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf8");
  const r = rel(file);
  text.split("\n").forEach((line, i) => {
    if (/\/\/|\*|\{\/\*/.test(line) && workaroundPattern.test(line)) {
      workaroundComments.push(`${r}:${i + 1}`);
    }
    if (/eslint-disable.*boundaries/.test(line)) boundaryDisables++;
  });
  for (const m of text.matchAll(importRe)) {
    const [, layer, slice, sub] = m;
    const ownSlice = r.startsWith(`${layer}/${slice}/`);
    if (sub && sub !== "/index" && !ownSlice) deepImports.push(`${r} → @/${layer}/${slice}${sub}`);
  }
}

// ── 2. 파일 크기 분포 ────────────────────────────────────────────
const sizes = codeFiles
  .map((f) => ({ file: rel(f), lines: fs.readFileSync(f, "utf8").split("\n").length }))
  .sort((a, b) => b.lines - a.lines);
const byLayer = Object.fromEntries(
  LAYERS.map((l) => {
    const fs_ = sizes.filter((s) => s.file.startsWith(`${l}/`));
    return [l, { files: fs_.length, lines: fs_.reduce((a, s) => a + s.lines, 0) }];
  }),
);
const slicesPerLayer = Object.fromEntries(
  SLICED.map((l) => [l, fs.readdirSync(path.join(srcDir, l)).filter((d) => fs.statSync(path.join(srcDir, l, d)).isDirectory()).length]),
);

// 슬라이스별 외부 소비 파일 수 (소비처가 1곳뿐인 슬라이스 = 재사용되지 않는 슬라이스)
const consumers = {};
for (const file of sourceFiles) {
  const r = rel(file);
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(importRe)) {
    const key = `${m[1]}/${m[2]}`;
    if (r.startsWith(`${key}/`)) continue;
    (consumers[key] ??= new Set()).add(r);
  }
}
// 슬라이스 단위 불안정도 I = Ce / (Ca + Ce). Ca=나를 쓰는 슬라이스 수, Ce=내가 쓰는 슬라이스 수.
// 아래 레이어(shared/entities)일수록 0, 위 레이어일수록 1에 가까워야 건강하다.
const graph = {};
const anyImportRe = /from\s+"@\/((?:entities|features|widgets)\/[a-z0-9-]+|shared\/[a-z0-9-]+|app)[^"]*"/g;
for (const file of sourceFiles) {
  const from = sliceOf(rel(file));
  if (!from) continue;
  for (const m of fs.readFileSync(file, "utf8").matchAll(anyImportRe)) {
    const to = m[1] === "app" ? null : m[1];
    if (!to || to === from) continue;
    (graph[from] ??= new Set()).add(to);
  }
}
const instability = {};
const allSlices = new Set([...Object.keys(graph), ...Object.values(graph).flatMap((s) => [...s])]);
for (const s of allSlices) {
  if (s.startsWith("app/")) continue;
  const ce = graph[s]?.size ?? 0;
  const ca = Object.values(graph).filter((t) => t.has(s)).length;
  instability[s] = { ca, ce, i: ca + ce === 0 ? 0 : +(ce / (ca + ce)).toFixed(2) };
}
const layerInstability = Object.fromEntries(
  ["shared", "entities", "features", "widgets"].map((l) => {
    const vals = Object.entries(instability).filter(([k]) => k.startsWith(`${l}/`)).map(([, v]) => v.i);
    return [l, +(vals.reduce((a, b) => a + b, 0) / (vals.length || 1)).toFixed(2)];
  }),
);

const sliceConsumers = Object.fromEntries(
  Object.entries(consumers).map(([k, v]) => [k, v.size]).sort((a, b) => a[1] - b[1]),
);

// ── 3. 토큰 준수 ────────────────────────────────────────────────
const tokenCss = fs.readFileSync(path.join(srcDir, "shared/styles/tokens.css"), "utf8");
const tokenFamilies = new Set([...tokenCss.matchAll(/--color-([a-z]+)/g)].map((m) => m[1]));
const paletteRe = /\b(?:text|bg|border|ring|fill|stroke|from|to|via|outline|decoration|divide)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;
const offTokenColors = [];
const arbitraryValues = [];
for (const file of codeFiles.filter((f) => f.endsWith(".tsx") && !rel(f).startsWith("shared/ui/"))) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(paletteRe)) if (!tokenFamilies.has(m[1])) offTokenColors.push(`${rel(file)}: ${m[0]}`);
  for (const m of text.matchAll(/\b[a-z-]+-\[(#[0-9a-fA-F]{3,8}|\d+(?:\.\d+)?px)\]/g)) arbitraryValues.push(`${rel(file)}: ${m[0]}`);
}

// ── 4. git 이력: 변경 반경 · 변경 결합도 · 레이어 이동 ─────────────
function git(args) {
  return execSync(`git ${args}`, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}
const logRaw = git(`log --no-merges --format=@@%h%x09%s --name-only -- src`);
const commits = logRaw
  .split("@@")
  .filter(Boolean)
  .map((block) => {
    const [head, ...files] = block.trim().split("\n");
    const [hash, subject] = head.split("\t");
    return { hash, subject, files: files.filter((f) => f.startsWith("src/")).map((f) => f.slice(4)) };
  })
  .filter((c) => c.files.length > 0);

const featFix = commits.filter((c) => /^(feat|fix)(\(|:)/.test(c.subject));
const radius = featFix.map((c) => {
  const code = c.files.filter((f) => /\.(ts|tsx)$/.test(f) && !/\.stories\.tsx$/.test(f));
  const slices = new Set(code.map(sliceOf).filter(Boolean));
  const layers = new Set([...slices].map((s) => s.split("/")[0]));
  return { hash: c.hash, files: code.length, slices: slices.size, layers: layers.size, sliceSet: [...slices] };
}).filter((r) => r.files > 0);

const stat = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const avg = s.reduce((a, b) => a + b, 0) / (s.length || 1);
  return { avg: +avg.toFixed(2), p50: s[Math.floor(s.length * 0.5)] ?? 0, p90: s[Math.floor(s.length * 0.9)] ?? 0, max: s.at(-1) ?? 0 };
};

// shared(공용)는 결합도 집계에서 제외한다 — 어디서나 같이 바뀌는 게 정상이라 신호가 아니다.
const pairCount = {};
for (const r of radius) {
  const s = r.sliceSet.filter((x) => !x.startsWith("shared/")).sort();
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j < s.length; j++) {
      const key = `${s[i]} ↔ ${s[j]}`;
      pairCount[key] = (pairCount[key] ?? 0) + 1;
    }
}
const topCoupling = Object.entries(pairCount).sort((a, b) => b[1] - a[1]).slice(0, 15);

const renameRaw = git(`log --no-merges --diff-filter=R -M --format=@@%h --name-status -- src`);
const crossLayerMoves = [];
for (const block of renameRaw.split("@@").filter(Boolean)) {
  const [hash, ...lines] = block.trim().split("\n");
  for (const line of lines) {
    const [status, from, to] = line.split("\t");
    if (!status?.startsWith("R") || !from?.startsWith("src/") || !to?.startsWith("src/")) continue;
    const a = sliceOf(from.slice(4));
    const b = sliceOf(to.slice(4));
    if (a && b && a !== b && /\.(ts|tsx)$/.test(to)) crossLayerMoves.push({ hash, from: a, to: b, file: path.basename(to) });
  }
}

// ── 출력 ────────────────────────────────────────────────────────
const result = {
  generatedAt: new Date().toISOString(),
  headCommit: git("rev-parse --short HEAD").trim(),
  structure: {
    byLayer,
    slicesPerLayer,
    sliceConsumers,
    layerInstability,
    instability,
    singleConsumerSlices: Object.entries(sliceConsumers).filter(([, n]) => n <= 1).map(([k]) => k),
    workaroundComments: workaroundComments.length,
    workaroundCommentFiles: new Set(workaroundComments.map((w) => w.split(":")[0])).size,
    boundaryDisables,
    deepImports: deepImports.length,
  },
  comprehension: {
    codeFiles: sizes.length,
    over200Lines: sizes.filter((s) => s.lines > 200).length,
    over300Lines: sizes.filter((s) => s.lines > 300).map((s) => `${s.file} (${s.lines})`),
    lineStats: stat(sizes.map((s) => s.lines)),
  },
  changeCost: {
    commitsAnalyzed: radius.length,
    filesPerCommit: stat(radius.map((r) => r.files)),
    slicesPerCommit: stat(radius.map((r) => r.slices)),
    layersPerCommit: stat(radius.map((r) => r.layers)),
    multiLayerCommitRatio: +(radius.filter((r) => r.layers >= 3).length / (radius.length || 1)).toFixed(3),
    topCoupling,
    crossLayerMoves: crossLayerMoves.length,
    crossLayerMoveList: crossLayerMoves,
  },
  tokens: {
    tokenColorFamilies: [...tokenFamilies],
    offTokenColors: offTokenColors.length,
    offTokenColorList: offTokenColors,
    arbitraryValues: arbitraryValues.length,
    arbitraryValueList: arbitraryValues,
  },
};

const jsonIdx = process.argv.indexOf("--json");
if (jsonIdx !== -1) {
  fs.writeFileSync(path.resolve(process.argv[jsonIdx + 1]), JSON.stringify(result, null, 2));
}
console.log(JSON.stringify(result, null, 2));
