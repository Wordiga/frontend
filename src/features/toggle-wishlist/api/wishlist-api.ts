// 추후 공용 api 클라이언트 생성 시 해당 api 요청 함수는 제거될 수 있음
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function toggleWishlistRequest(spotId: string, next: boolean) {
  const res = await fetch(`${API_BASE_URL}/api/wishlist/${spotId}`, {
    method: next ? "POST" : "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(`위시리스트 처리 실패: ${res.status}`);
  }

  return res.json() as Promise<{ spotId: string; isWishlisted: boolean }>;
}
