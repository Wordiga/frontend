import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("❌ GEMINI_API_KEY가 설정되지 않았습니다. GitHub Secrets를 확인해 주세요.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: apiKey });

async function generateSummary() {
  try {
    console.log("🔍 diff.txt 파일을 읽는 중...");
    const diff = fs.readFileSync('diff.txt', 'utf8');
    
    if (!diff.trim()) {
      console.log("ℹ️ 변경 사항이 없어 PR을 요약할 필요가 없습니다.");
      return;
    }

    const prompt = `
    너는 시니어 프론트엔드 개발자이자 DesignOps 전문가야. 
    다음 디자인 토큰(tokens.json)의 Git Diff 내용을 분석해서 PR 본문에 들어갈 내용을 마크다운으로 작성해 줘.
    
    [엄격한 출력 규칙]
    - 🚨 이번 Diff에 실제로 변경(추가, 수정, 삭제)된 카테고리만 섹션으로 생성해.
    - 변경 사항이 없는 카테고리(예: 컬러만 바뀌고 타이포는 그대로인 경우)는 절대로 언급하거나 테이블을 만들지 마.

    [요구사항]
    1. 🎯 요약: 이번 디자인 토큰 변경의 핵심 목적을 1~2줄로 요약해 줘.
    2. ✨ 카테고리별 상세 변경점 (실제 변경된 카테고리만 마크다운 표로 작성):
       - 포맷: (항목 | 토큰명/클래스명 | 변경 내용 | 분류 | 비고)
       - 분류 규칙: 
         * 단독으로 쓰이는 변수면 '단독 토큰', 복합 속성이 묶여 유틸리티 클래스로 가야 하면 '복합 그룹'으로 표기해 줘.
       - 클래스명 매핑 가이드 (해당 카테고리가 변경되었을 때만 적용):
         * Typography 변경 시 globals.css의 클래스명(예: '.text-heading-large') 매핑.
         * Box Shadow 변경 시 globals.css의 클래스명(예: '.shadow-md') 매핑.
    3. ⚠️ 영향도 파악 및 가이드:
       - 새로 추가된 토큰이 '복합 그룹'일 경우, 개발자가 globals.css의 @layer utilities에 클래스를 새로 추가해야 함을 명시해 줘.
       - 변경으로 인해 UI가 깨질 수 있는 파급력(Side-effect)을 시니어 관점에서 코멘트해 줘.
    4. 👀 리뷰 포인트: 맨 마지막에 "👀 리뷰 포인트: Chromatic 시각적 리뷰 링크를 꼼꼼히 확인해 주세요." 문구를 고정으로 넣어줘.

    [Git Diff]
    ${diff}
    `;

    console.log("🤖 Gemini 3.5 Flash 모델에게 요약을 요청합니다...");

    // Interactions API 2026.06
    const interaction = await ai.interactions.create({
      model: "gemini-3.5-flash",
      input: prompt
    });
    
    const text = interaction.output_text;
    
    fs.writeFileSync('pr-body.md', text);
    console.log("✅ PR 요약 마크다운(pr-body.md) 생성 완료!");

  } catch (error) {
    console.error("❌ 요약 생성 중 에러 발생:", error);
    process.exit(1);
  }
}

await generateSummary();