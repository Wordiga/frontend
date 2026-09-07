export { HeaderSearchBarPin } from "./ui/header-search-bar-pin";
export { HeaderWorkshopSearchBar } from "./ui/header-workshop-search-bar";
export { HeroWorkshopSearchBar } from "./ui/hero-workshop-search-bar";
export { WorkshopSearchBar } from "./ui/workshop-search-bar";
export { WorkshopSearchCard } from "./ui/workshop-search-card";
export { WorkshopSearchHydrator } from "./ui/workshop-search-hydrator";

// app 레이어가 다른 위젯(예: tourism-content-detail)의 데이터와 결합해 조립할 때만
// 사용하세요 — widgets끼리 서로 이 스토어를 직접 import하면 FSD 형제 임포트 규칙 위반입니다.
export { useWorkshopSearchStore } from "./model/workshop-search-store";
// 위 스토어 값(month·stayType·peopleCount)을 화면 문구로 바꿀 때 씁니다
// (예: 메인화면의 장바구니 바로가기 배너). 위와 같은 이유로 app 레이어 조립용입니다.
export { getDateLabel, getPeopleLabel } from "./model/labels";
