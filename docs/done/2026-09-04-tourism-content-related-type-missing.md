# ✅ 관광 콘텐츠 목록 조회 `type=RELATED`가 백엔드에 없던 문제 — 해결됨

> **해결(2026-09-04, 백엔드 `764b435` "AI 일정 및 관광 추천 계약 결함 수정")**: `ListType`에
> `RELATED("연관 관광지")`가 추가되고 `TourismContentService`가 `referenceContentId`로 연관 콘텐츠를
> 조회합니다. 프론트는 원래 스펙대로 호출하고 있어 코드 변경이 없었습니다
> ([issue/2026-09-07-api-integration-audit.md](../issue/2026-09-07-api-integration-audit.md)에서도 확인).
> 아래는 발견 당시 기록입니다.

- **발견**: 2026-08-24 (콘텐츠 상세 화면의 "이런 관광지는 어때요?" 섹션 구현·실행 확인 중)
- **영향**: 콘텐츠 상세 화면 하단 연관 콘텐츠 섹션이 항상 에러 상태("요청값을 확인해 주세요.")로 보입니다.

---

## 내용

`api-spec.md`(1. 관광 콘텐츠 목록 조회)에는 `type` 파라미터로 `RELATED`가 있고, `RELATED`일 때 `referenceContentId`(기준 콘텐츠 ID)를 받는다고 적혀 있습니다.

실제 백엔드 [ListType.java](../../../backend/src/main/java/com/wordiga/tourism/dto/ListType.java)의 enum:

```java
public enum ListType {
    POPULAR("인기순"),
    SEASONAL("시즌 추천"),
    PERSONALIZED("위시 기반 개인화 추천");
}
```

`RELATED`가 없습니다. `referenceContentId`도 컨트롤러·서비스 어디에도 없습니다(전체 grep 결과 0건). `GET /api/v1/tourism/contents?type=RELATED&referenceContentId={id}`를 호출하면 `400 INVALID_REQUEST`가 돌아옵니다.

## 현재 프론트 동작

[tourism-content-detail-section.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-section.tsx)가 `TourismContentCarouselSection`을 `type="RELATED"` `referenceContentId={contentId}`로 그대로 재사용하도록 만들어 두었습니다. 스펙(`api-spec.md`) 기준으로는 맞는 호출이라 코드는 건드리지 않았고, 기존 캐러셀 섹션의 에러 상태 UI가 그대로 떠 사용자에게 크래시 없이 "콘텐츠를 불러오지 못했습니다"류 메시지만 보입니다.

## 할 일

- 백엔드에 `RELATED`/`referenceContentId` 구현 배포 확인 → 배포되면 프론트 변경 없이 바로 동작합니다 (이미 스펙대로 호출하고 있음)
- 또는 `api-spec.md`가 앞서나간 문서라면(`docs/problem/stale-backend-api-doc.md`와 같은 패턴), 이 섹션을 무엇으로 대체할지 기획 필요 — 임시로 `POPULAR`/`SEASONAL`을 쓰면 "연관"이 아니라 "인기"가 되어 화면 문구와 어긋납니다
