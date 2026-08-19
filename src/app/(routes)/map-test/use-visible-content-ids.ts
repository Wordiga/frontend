"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type ItemRefCallback = (node: HTMLElement | null) => (() => void) | undefined;

/**
 * [임시] 스크롤 컨테이너 안에서 "지금 화면에 보이는" 카드의 id 집합을 추적합니다.
 *
 * IntersectionObserver의 root를 좌측 패널로 잡기 때문에,
 * 페이지 전체 스크롤이 아니라 패널 자체 스크롤 기준으로 판정됩니다.
 *
 * 사용법:
 *   const { visibleIds, registerItem } = useVisibleContentIds(listRef, filterKey);
 *   <li ref={registerItem(content.contentId)}>...</li>
 *
 * `resetKey`(필터 조합)가 바뀌면 보이는 id를 즉시 비웁니다.
 * 필터가 바뀌어도 양쪽 결과에 공통으로 들어있는 카드는 React가 키로 재사용해
 * 언마운트되지 않기 때문에, 비우지 않으면 **새 카드가 아직 보고되기 전의
 * "살아남은 1개"만 있는 과도기 상태**가 그대로 지도에 반영됩니다.
 */
export function useVisibleContentIds(
  rootRef: RefObject<HTMLElement | null>,
  resetKey: string,
) {
  const [visibleIds, setVisibleIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  // 필터가 바뀌는 렌더에서 즉시 비웁니다.
  // (effect로 미루면 과도기 값이 지도까지 한 번 새어나갑니다 — 렌더 중 상태 조정 패턴)
  const [previousResetKey, setPreviousResetKey] = useState(resetKey);
  if (previousResetKey !== resetKey) {
    setPreviousResetKey(resetKey);
    if (visibleIds.size > 0) setVisibleIds(new Set());
  }

  const observerRef = useRef<IntersectionObserver | null>(null);
  /** 관찰 중인 DOM 노드 → 콘텐츠 id */
  const nodeIdsRef = useRef(new Map<Element, string>());
  /** id별 ref 콜백 캐시. 매 렌더마다 새 함수를 만들면 React가 ref를 붙였다 뗐다 합니다. */
  const callbacksRef = useRef(new Map<string, ItemRefCallback>());

  const removeVisibleId = useCallback((id: string) => {
    setVisibleIds((previous) => {
      if (!previous.has(id)) return previous;
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  }, []);

  // 옵저버는 root(좌측 패널)가 DOM에 붙은 뒤에야 만들 수 있습니다.
  // 자식 ref가 부모 ref보다 먼저 실행되므로, 이 시점에 이미 등록된 노드를 한 번에 관찰합니다.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const nodeIds = nodeIdsRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleIds((previous) => {
          const next = new Set(previous);
          let hasChanged = false;

          for (const entry of entries) {
            const id = nodeIds.get(entry.target);
            if (!id) continue;

            if (entry.isIntersecting) {
              if (!next.has(id)) {
                next.add(id);
                hasChanged = true;
              }
            } else if (next.delete(id)) {
              hasChanged = true;
            }
          }

          return hasChanged ? next : previous;
        });
      },
      { root, threshold: 0 },
    );

    observerRef.current = observer;
    for (const node of nodeIds.keys()) {
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [rootRef]);

  // 필터가 바뀌면 이미 관찰 중이던 노드까지 전부 다시 관찰합니다.
  //
  // IntersectionObserver는 observe 직후 한 번은 반드시 보고하지만, 교차 상태가 그대로인
  // 노드는 다시 보고하지 않습니다. 필터 전후 결과에 공통으로 들어있는 카드는 언마운트되지
  // 않아 계속 관찰 중이므로, 새 카드들이 보고되기 전에 그 카드 하나만 되살아나
  // "마커 1개" 과도기가 생기고 지도가 최대 배율로 날아갑니다.
  // 전부 다시 관찰하면 같은 배치로 한 번에 들어와 그 구간이 사라집니다.
  useEffect(() => {
    const observer = observerRef.current;
    if (!observer) return;

    for (const node of nodeIdsRef.current.keys()) {
      observer.unobserve(node);
      observer.observe(node);
    }
  }, [resetKey]);

  const registerItem = useCallback(
    (id: string) => {
      const cached = callbacksRef.current.get(id);
      if (cached) return cached;

      const callback: ItemRefCallback = (node) => {
        if (!node) return;

        nodeIdsRef.current.set(node, id);
        observerRef.current?.observe(node);

        // React 19의 ref cleanup. 카드가 사라지면 관찰과 표시 상태를 같이 정리합니다.
        //
        // 여기서 callbacksRef 캐시를 지우면 안 됩니다.
        // 지우면 다음 렌더에서 캐시 미스 → 새 콜백 → ref 교체 → 옛 콜백의 cleanup이
        // 방금 캐시된 새 콜백을 다시 지우는 무한 루프가 돌아,
        // visibleIds가 계속 요동치면서 디바운스가 영원히 확정되지 않습니다.
        return () => {
          nodeIdsRef.current.delete(node);
          observerRef.current?.unobserve(node);
          removeVisibleId(id);
        };
      };

      callbacksRef.current.set(id, callback);
      return callback;
    },
    [removeVisibleId],
  );

  return { visibleIds, registerItem };
}
