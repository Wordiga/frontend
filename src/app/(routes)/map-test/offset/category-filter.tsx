"use client";

import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

import {
  MAP_OFFSET_CATEGORIES,
  type MapOffsetCategoryId,
} from "./map-offset-category";

interface Props {
  /** 선택된 카테고리. null이면 전체. */
  selectedId: MapOffsetCategoryId | null;
  onSelect: (id: MapOffsetCategoryId | null) => void;
}

/**
 * [임시] 카테고리 토글. 단일 선택이고, 눌린 항목을 다시 누르면 전체로 돌아갑니다.
 *
 * "추천"만 관광타입이 아니라 추천 점수 기준이라 성격이 다릅니다.
 * (map-test-category.ts 참고)
 */
export function CategoryFilter({ selectedId, onSelect }: Props) {
  return (
    <ToggleGroup
      variant="outline"
      size="sm"
      value={selectedId ? [selectedId] : []}
      onValueChange={(groupValue) => {
        onSelect((groupValue[0] as MapOffsetCategoryId | undefined) ?? null);
      }}
    >
      {MAP_OFFSET_CATEGORIES.map((category) => (
        <ToggleGroupItem key={category.id} value={category.id}>
          {category.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
