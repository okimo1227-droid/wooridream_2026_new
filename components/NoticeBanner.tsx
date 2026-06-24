type NoticeBannerProps = {
  imageUrl: string;
};

export function NoticeBanner({ imageUrl }: NoticeBannerProps) {
  const src = normalizeImageUrl(imageUrl);

  if (!src) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-app border border-slate-200 bg-white shadow-soft">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="우리드림사역원 안내 이미지" className="h-auto w-full object-cover" />
    </div>
  );
}

function normalizeImageUrl(imageUrl: string) {
  const src = imageUrl.trim();
  const driveMatch = src.match(/drive\.google\.com\/file\/d\/([^/]+)/);

  if (driveMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1600`;
  }

  return src;
}
