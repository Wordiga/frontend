export type PolicySlug = "terms" | "privacy" | "cookies";

export interface PolicyTable {
  headers: string[];
  rows: string[][];
}

export interface PolicyListItem {
  text: string;
  children?: string[];
}

export type PolicyBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: PolicyListItem[] }
  | { type: "table"; table: PolicyTable };

export interface PolicySection {
  heading: string;
  blocks: PolicyBlock[];
}

export interface PolicyVersion {
  effectiveDate: string;
  intro?: string;
  sections: PolicySection[];
}

export interface PolicyDefinition {
  slug: PolicySlug;
  label: string;
  href: string;
  versions: PolicyVersion[];
}

export const POLICIES: PolicyDefinition[] = [
  {
    slug: "terms",
    label: "이용약관",
    href: "/policy/terms",
    versions: [
      {
        effectiveDate: "2026.08.28.",
        sections: [
          {
            heading: "제1조 (목적)",
            blocks: [
              {
                type: "paragraph",
                text: "이 약관은 “워디가”(이하 “서비스” 또는 “운영자”)가 제공하는 워크샵 일정 기획 서비스의 이용과 관련하여 운영자와 회원 간의 권리, 의무 및 책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.",
              },
            ],
          },
          {
            heading: "제2조 (정의)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "“서비스”란 관광콘텐츠 탐색, 워크샵 일정(이하 “일정”) 설계 및 생성, AI 기반 제안서 문서 생성 기능을 포함하여 운영자가 제공하는 일체의 서비스를 의미합니다.",
                  },
                  {
                    text: "“회원”이란 이 약관에 동의하고 운영자와 이용계약을 체결한 자를 말합니다.",
                  },
                  {
                    text: "“콘텐츠”란 한국관광공사 공공API 등을 통해 제공되는 관광지·행사·숙박 등 정보를 말합니다.",
                  },
                ],
              },
            ],
          },
          {
            heading: "제3조 (약관의 효력 및 변경)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "이 약관은 서비스 화면에 게시하거나 기타의 방법으로 회원에게 공지함으로써 효력이 발생합니다.",
                  },
                  {
                    text: "운영자는 관련 법령을 위배하지 않는 범위에서 이 약관을 개정할 수 있으며, 개정 시 적용일자 및 개정사유를 명시하여 적용일 7일 전부터 공지합니다. 다만 회원에게 불리한 변경의 경우 30일 전에 공지합니다.",
                  },
                ],
              },
            ],
          },
          {
            heading: "제4조 (서비스의 내용)",
            blocks: [
              {
                type: "paragraph",
                text: "운영자가 제공하는 서비스는 다음과 같습니다.",
              },
              {
                type: "list",
                ordered: true,
                items: [
                  { text: "관광 콘텐츠 탐색 및 조회" },
                  { text: "워크샵 일정 설계" },
                  { text: "워크숍 타임테이블 자동 생성" },
                  { text: "AI 기반 제안서(기획안) 문서 생성" },
                  { text: "생성 일정 저장 및 관리" },
                  { text: "기타 운영자가 정하는 부가 서비스" },
                ],
              },
              {
                type: "paragraph",
                text: "본 서비스는 예약 및 결제 기능을 제공하지 않으며, 콘텐츠 정보는 참고용으로 제공됩니다. 실제 예약 및 결제는 각 콘텐츠 제공처(관광지, 숙박시설 등)를 통해 이용자가 직접 진행해야 합니다.",
              },
            ],
          },
          {
            heading: "제5조 (회원가입)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "이용자는 운영자가 정한 절차에 따라 회원가입을 신청하며, 운영자는 이를 승낙함으로써 회원가입이 완료됩니다.",
                  },
                  {
                    text: "운영자는 다음 각 호에 해당하는 경우 승낙을 유보하거나 거부할 수 있습니다.",
                    children: [
                      "실명이 아니거나 타인의 정보를 이용한 경우",
                      "허위 정보를 기재한 경우",
                      "기타 회원으로 등록하는 것이 서비스 운영에 지장이 있다고 판단되는 경우",
                    ],
                  },
                ],
              },
            ],
          },
          {
            heading: "제6조 (회원의 의무)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "회원은 관계 법령과 이 약관의 규정을 준수해야 합니다.",
                  },
                  {
                    text: "회원은 서비스를 통해 얻은 정보를 운영자의 사전 승낙 없이 복제, 유통, 상업적으로 이용할 수 없습니다.",
                  },
                  {
                    text: "회원은 AI 제안서 생성 기능을 통해 생성된 문서의 내용을 사용 목적에 맞게 검토·확인할 책임이 있으며, 운영자는 AI가 생성한 결과물의 정확성을 보증하지 않습니다.",
                  },
                ],
              },
            ],
          },
          {
            heading: "제7조 (콘텐츠 정보의 신뢰성)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "서비스에서 제공하는 콘텐츠 정보(혼잡도, 예상 만족도 등)는 한국관광공사 공공API 및 운영자의 자체 산출 로직(만족도 산출 정책 등)에 기반한 참고 정보이며, 실제 현장 상황과 다를 수 있습니다.",
                  },
                  {
                    text: "예상 만족도는 콘텐츠 인기도, 연령적합도, 체류적합도, 쾌적도 등을 기반으로 산출되는 참고 지표로, 실제 워크샵 결과를 보장하지 않습니다.",
                  },
                ],
              },
            ],
          },
          {
            heading: "제8조 (지식재산권)",
            blocks: [
              {
                type: "paragraph",
                text: "서비스 내에서 운영자가 작성한 콘텐츠에 대한 저작권 및 기타 지식재산권은 운영자에게 귀속하며, 공공API를 통해 제공되는 원본 데이터의 권리는 해당 제공기관에 있습니다.",
              },
            ],
          },
          {
            heading: "제9조 (서비스 이용의 제한 및 중지)",
            blocks: [
              {
                type: "paragraph",
                text: "운영자는 다음의 경우 서비스 제공을 일시적으로 중지할 수 있습니다.",
              },
              {
                type: "list",
                ordered: false,
                items: [
                  {
                    text: "시스템 점검, 교체, 고장, 통신 두절 등 운영상 필요한 경우",
                  },
                  {
                    text: "공공API 제공기관의 서비스 중단 또는 호출 한도 초과",
                  },
                  { text: "기타 불가항력적 사유가 있는 경우" },
                ],
              },
            ],
          },
          {
            heading: "제10조 (면책조항)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "운영자는 천재지변, 공공API 제공기관의 사정 등 불가항력으로 인한 서비스 제공 중단에 대해 책임을 지지 않습니다.",
                  },
                  {
                    text: "운영자는 회원이 서비스를 통해 얻은 정보를 신뢰하여 발생한 손해(워크샵 진행 결과 등)에 대해 고의 또는 중과실이 없는 한 책임을 지지 않습니다.",
                  },
                ],
              },
            ],
          },
          {
            heading: "제11조 (분쟁해결 및 재판관할)",
            blocks: [
              {
                type: "paragraph",
                text: "이 약관과 관련한 분쟁은 대한민국 법령에 따릅니다.",
              },
            ],
          },
          {
            heading: "부칙",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  { text: "이 약관은 2026.08.28.부터 시행합니다." },
                  {
                    text: "시행 이전의 변경사항은 별도 공지사항을 통해 안내합니다.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "privacy",
    label: "개인정보처리방침",
    href: "/policy/privacy",
    versions: [
      {
        effectiveDate: "2026.08.28.",
        intro:
          "“워디가”(이하 “운영자”)는 「개인정보 보호법」 등 관련 법령을 준수하며, 다음과 같이 개인정보 처리방침을 수립·공개합니다.",
        sections: [
          {
            heading: "제1조 (수집하는 개인정보 항목 및 수집방법)",
            blocks: [
              {
                type: "table",
                table: {
                  headers: ["구분", "수집 항목", "수집 방법"],
                  rows: [
                    [
                      "회원가입(카카오 소셜 로그인)",
                      "카카오 계정 식별값(CI 또는 회원번호), 닉네임, 이메일(카카오 동의 시), 프로필 이미지",
                      "카카오 로그인 연동 시 이용자 동의 하에 카카오로부터 제공받음",
                    ],
                    [
                      "서비스 이용",
                      "콘텐츠 조회·열람 이력, 일정 설계 입력값(연령대, 인원, 숙박여부, 희망 월 등), 워크숍 만족도 산출 결과",
                      "서비스 이용 과정에서 자동 생성",
                    ],
                    ["계정 설정", "프로필 정보 등", "계정설정 화면 입력"],
                  ],
                },
              },
            ],
          },
          {
            heading: "제2조 (개인정보의 수집 및 이용 목적)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  { text: "회원 식별 및 서비스 제공(로그인, 계정관리)" },
                  {
                    text: "워크샵 일정 설계 지원 및 콘텐츠별 예상 워크숍 만족도 산출·제공",
                  },
                  {
                    text: "워크숍 만족도 데이터 저장 및 통계적 활용 (로그인 및 일정생성 시점에 한하여 저장)",
                  },
                  { text: "AI 제안서 문서 생성" },
                  { text: "서비스 개선, 통계 분석, 부정이용 방지" },
                ],
              },
            ],
          },
          {
            heading: "제3조 (개인정보의 보유 및 이용기간)",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  {
                    text: "회원 탈퇴 시 지체 없이 파기하는 것을 원칙으로 합니다. 다만 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.",
                    children: ["통신비밀보호법에 따른 접속 로그 기록: 3개월"],
                  },
                  {
                    text: "워크숍 만족도 산출을 위해 저장된 이용 로그는 비식별 처리 후 통계 목적으로 활용될 수 있습니다.",
                  },
                ],
              },
            ],
          },
          {
            heading: "제4조 (개인정보의 제3자 제공)",
            blocks: [
              {
                type: "paragraph",
                text: "운영자는 원칙적으로 회원의 개인정보를 외부에 제공하지 않습니다. 다만 다음의 경우는 예외로 합니다.",
              },
              {
                type: "list",
                ordered: false,
                items: [
                  { text: "회원이 사전에 동의한 경우" },
                  {
                    text: "법령의 규정에 의거하거나 수사기관의 요청이 있는 경우",
                  },
                ],
              },
            ],
          },
          {
            heading: "제5조 (개인정보 처리의 위탁)",
            blocks: [
              {
                type: "paragraph",
                text: "위탁 현황은 추후 확정되는 대로 본 방침에 반영하여 안내드리겠습니다.",
              },
            ],
          },
          {
            heading: "제6조 (이용자의 권리와 행사방법)",
            blocks: [
              {
                type: "paragraph",
                text: "회원은 언제든지 다음의 권리를 행사할 수 있습니다.",
              },
              {
                type: "list",
                ordered: true,
                items: [
                  { text: "개인정보 열람, 정정, 삭제 요구" },
                  { text: "회원 탈퇴(처리정지) 요구" },
                  { text: "저장된 일정 및 만족도 관련 데이터 삭제 요청" },
                ],
              },
              {
                type: "paragraph",
                text: "권리 행사는 wordigakr@gmail.com을 통해 가능합니다.",
              },
            ],
          },
          {
            heading: "제7조 (개인정보의 안전성 확보조치)",
            blocks: [
              {
                type: "paragraph",
                text: "운영자는 개인정보 보호를 위해 다음과 같은 조치를 취합니다.",
              },
              {
                type: "list",
                ordered: false,
                items: [
                  {
                    text: "카카오 소셜 로그인 인증 토큰의 안전한 관리 및 세션 만료 처리",
                  },
                  { text: "개인정보에 대한 접근 권한 최소화" },
                  { text: "접속 로그 보관 및 위변조 방지" },
                ],
              },
            ],
          },
          {
            heading: "제8조 (개인정보 보호책임자)",
            blocks: [
              {
                type: "paragraph",
                text: "성명: 추후 지정 예정\n직책: 팀 대표자\n연락처: wordigakr@gmail.com",
              },
            ],
          },
          {
            heading: "부칙",
            blocks: [
              {
                type: "list",
                ordered: true,
                items: [
                  { text: "이 방침은 2026.08.28.부터 시행합니다." },
                  {
                    text: "시행 이전의 변경사항은 별도 공지사항을 통해 안내합니다.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "cookies",
    label: "쿠키 정책",
    href: "/policy/cookies",
    versions: [
      {
        effectiveDate: "2026.08.28.",
        sections: [
          {
            heading: "1. 쿠키란",
            blocks: [
              {
                type: "paragraph",
                text: "쿠키는 웹사이트를 방문할 때 이용자의 브라우저에 저장되는 소량의 정보 파일로, 이용자의 로그인 상태 유지 및 서비스 이용 환경 개선을 위해 사용됩니다.",
              },
            ],
          },
          {
            heading: "2. 쿠키의 사용 목적",
            blocks: [
              {
                type: "paragraph",
                text: "운영자는 로그인 상태 유지, 이용자 맞춤 서비스 제공, 서비스 이용 패턴 분석을 위한 목적으로 쿠키를 사용합니다.",
              },
            ],
          },
          {
            heading: "3. 쿠키의 종류",
            blocks: [
              {
                type: "paragraph",
                text: "서비스 이용에 필수적인 필수 쿠키와, 서비스 개선을 위한 분석 목적의 선택 쿠키로 구분하여 사용합니다.",
              },
            ],
          },
          {
            heading: "4. 쿠키 거부 방법",
            blocks: [
              {
                type: "paragraph",
                text: "이용자는 브라우저 설정을 통해 쿠키 저장을 거부하거나 삭제할 수 있습니다. 다만 쿠키 저장을 거부할 경우 로그인이 필요한 일부 서비스 이용에 제한이 있을 수 있습니다.",
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getPolicy(slug: PolicySlug): PolicyDefinition {
  const policy = POLICIES.find((item) => item.slug === slug);

  if (!policy) {
    throw new Error(`Unknown policy slug: ${slug}`);
  }

  return policy;
}
