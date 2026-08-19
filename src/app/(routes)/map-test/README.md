# 지도 테스트 페이지 실행 방법

`/map-test/offset` — 카카오지도 + 오프셋 페이지네이션 목록 (한 페이지 16개, 그 페이지의 콘텐츠가 그대로 지도 마커).

---

## 1. 브랜치 받기

```bash
git fetch origin && git switch test/kakao-map-compare
```

## 2. 의존성 설치

```bash
pnpm install
```

## 3. `.env` 만들기

`.env`는 gitignore라 브랜치에 안 들어옵니다. `my-app/.env`를 직접 만들어 주세요.

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
NEXT_PUBLIC_KAKAO_MAP_APP_KEY=여기에_본인_JavaScript_키
```

`NEXT_PUBLIC_KAKAO_MAP_APP_KEY`는 이번에 새로 생긴 항목이라, 기존 `.env`를 쓰고 계셔도 **추가**하셔야 합니다. 없으면 지도 자리에 "키를 채워주세요" 안내만 뜹니다.

**카카오 키 발급** (2분, 개인 계정으로 각자 발급 권장):

1. [Kakao Developers](https://developers.kakao.com) 로그인 → 내 애플리케이션 → 애플리케이션 추가
2. **앱 키 → JavaScript 키**를 복사해서 위 `.env`에 붙여넣기
3. **플랫폼 → Web → 사이트 도메인**에 `http://localhost:3000` 등록 ← **이걸 빼먹으면 지도가 안 뜹니다**

> 도메인 미등록이 가장 흔한 실패입니다. 이때 카카오는 JS 대신 401 JSON을 내려주고 브라우저가 `ERR_BLOCKED_BY_ORB`로 막아서, 화면에는 "지도 SDK를 불러오지 못했습니다"만 보입니다.

## 4. 실행

```bash
pnpm dev
```

http://localhost:3000/map-test/offset 로 접속.

---

## 데이터는 어디서 오나

기본은 **목 데이터**입니다. 백엔드도 도커도 띄울 필요 없이 바로 됩니다.

시드 기반이라 새로고침해도 항상 같은 데이터가 나오고, 좌표는 시군구 중심 근처에 흩뿌려서 지도 이동·확대가 실제처럼 동작합니다. 이미지는 전부 폴백이라 외부 요청도 안 나갑니다.

### 실제 백엔드로 바꾸려면

`offset/map-offset-api.ts` 상단의 `[실제 API]` 주석 블록을 따라 전환하면 됩니다. 전환 후에는 백엔드가 떠 있어야 합니다.

```bash
cd backend && docker compose -f docker-compose.dev.yml up -d --build
```

> ⚠️ **TourAPI 일일 한도가 1000건입니다.** 프론트 목록 요청 1건이 업스트림 12건을 부르기 때문에, 여러 명이 실제 API로 페이지를 넘겨보면 하루치가 금방 소진됩니다.

---

## 잘 안 될 때

| 증상                             | 원인                                                                    |
| -------------------------------- | ----------------------------------------------------------------------- |
| 지도 자리에 "키를 채워주세요"    | `.env`에 `NEXT_PUBLIC_KAKAO_MAP_APP_KEY`가 없음                         |
| "지도 SDK를 불러오지 못했습니다" | 카카오 플랫폼 > Web에 `http://localhost:3000` 미등록 (또는 키 오타)     |
| 카드는 뜨는데 마커가 없음        | 해당 콘텐츠에 좌표(`mapx`/`mapy`)가 없음 — 좌표 있는 것만 마커로 뜹니다 |
| "콘텐츠를 불러오지 못했습니다"   | 실제 API 모드인데 백엔드가 안 떠 있음 (또는 TourAPI 한도 소진)          |
| `.env` 고쳤는데 그대로           | `NEXT_PUBLIC_*`는 빌드 타임에 박히므로 `pnpm dev` 재시작 필요           |
