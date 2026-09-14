import type { CommonDetail, DetailImage } from "../model/types";

/**
 * `images[]`가 비어 있는 콘텐츠가 있어(docs/tourism-content-display-fields.md),
 * `common.firstImage`를 갤러리 맨 앞에 먼저 채우고 그 뒤에 `images[]`를
 * 이어붙입니다. 같은 URL이 겹쳐 와도 중복 노출되지 않도록 걸러냅니다.
 */
export function getDetailGalleryImages(
  common: Pick<CommonDetail, "firstImage">,
  images: DetailImage[],
  title: string,
): DetailImage[] {
  const representativeImages: DetailImage[] = common.firstImage
    ? [{ imageUrl: common.firstImage, imageName: title }]
    : [];

  const seenUrls = new Set<string>();
  const galleryImages: DetailImage[] = [];

  for (const image of [...representativeImages, ...images]) {
    if (seenUrls.has(image.imageUrl)) continue;
    seenUrls.add(image.imageUrl);
    galleryImages.push(image);
  }

  return galleryImages;
}
