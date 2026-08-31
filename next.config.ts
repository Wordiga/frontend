module.exports = {
  output: "standalone",
  images: {
    // 관광공사(한국관광공사 TourAPI) 콘텐츠 대표 이미지 호스트.
    // 원천 데이터가 http URL로 내려오는 경우가 있어 두 프로토콜을 모두 허용합니다.
    remotePatterns: [
      { protocol: "http", hostname: "tong.visitkorea.or.kr" },
      { protocol: "https", hostname: "tong.visitkorea.or.kr" },
    ],
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              icon: true,
            },
          },
        ],
        as: "*.js",
      },
    },
  },
};
