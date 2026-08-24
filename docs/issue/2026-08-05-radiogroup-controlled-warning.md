# RadioGroup 제어/비제어 전환 경고 — `?? undefined`의 함정

- **해결**: 2026-08-05 (메인화면 구현 중 발견)
- **관련 코드**: [people-select-panel.tsx](../../src/widgets/workshop-search-bar/ui/people-select-panel.tsx)

---

## 증상

성비 라디오를 클릭하면 콘솔에 제어/비제어 전환 경고가 떴습니다.
`faf81d1` 이후 수정된 적 없는 기존 버그로, 히어로 검색바가 실제로 렌더링되면서 드러났습니다.

## 원인

```tsx
value={genderRatio ?? undefined}
```

Base UI의 `useControlled`는 **첫 렌더에서** `controlled !== undefined`로 제어 여부를 판정해 `useRef`에 고정합니다.

1. 초기값 `null`이 `?? undefined`로 `undefined`가 되어 → **비제어**로 시작
2. 사용자가 선택하면 문자열이 들어오며 → **제어**로 뒤집힘

## 수정

```tsx
value = { genderRatio };
```

`null !== undefined`이므로 첫 렌더부터 제어로 고정되고, `null`은 어떤 아이템 값과도 일치하지 않아 "미선택" 표현도 그대로 유지됩니다.

## 남길 것

- `shared/ui/radio-group.tsx`는 shadcn 생성 파일이라(CLAUDE.md: 직접 수정 금지) 건드리지 않았습니다.
- 같은 `?? undefined` 패턴은 프로젝트 전체에서 이 한 곳뿐이었습니다. **제어 컴포넌트에 `?? undefined`를 쓰지 마세요** — "값 없음"을 표현하려면 `null`을 그대로 넘깁니다.
