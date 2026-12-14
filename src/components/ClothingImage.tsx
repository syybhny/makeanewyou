import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { resolveImageSource } from '../utils/imageSource';
import { categoryLabels } from '../types';
import type { ClothingCategory } from '../types';
const crops: Record<string, [number, number, number, number]> = {
  'black-top': [704, 166, 68, 63],
  leopard: [607, 148, 87, 113],
  pleated: [606, 269, 95, 96],
  boots: [719, 296, 83, 98],
  bag: [98, 1056, 66, 53],
};
export function ClothingImage({
  image,
  name,
  className = '',
}: {
  image: string;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedImage =
    image === 'art:white-top'
      ? resolveImageSource('/assets/offshoulder.svg')
      : image === 'art:white-shirt'
        ? 'placeholder:top'
        : resolveImageSource(image);
  const crop = resolvedImage.startsWith('art:') ? crops[resolvedImage.slice(4)] : undefined;
  const placeholder = resolvedImage.startsWith('placeholder:')
    ? (resolvedImage.slice('placeholder:'.length) as ClothingCategory)
    : undefined;
  if (placeholder && categoryLabels[placeholder])
    return (
      <div
        className={`clothing-image image-placeholder ${className}`}
        role="img"
        aria-label={`${name}（${categoryLabels[placeholder]}示意圖）`}
      >
        <Shirt size={36} />
        <span>{categoryLabels[placeholder]}示意圖</span>
      </div>
    );
  if (crop) {
    const [x, y, w, h] = crop;
    return (
      <div
        className={`clothing-image sprite-image ${className}`}
        role="img"
        aria-label={name}
        style={{
          backgroundImage: `url("${resolveImageSource('/assets/clostie-art.png')}")`,
          backgroundSize: `${(1024 / w) * 100}% ${(1536 / h) * 100}%`,
          backgroundPosition: `${(x / (1024 - w)) * 100}% ${(y / (1536 - h)) * 100}%`,
        }}
      />
    );
  }
  if (failed)
    return (
      <div
        className={`clothing-image image-fallback ${className}`}
        role="img"
        aria-label={`${name}，圖片無法載入`}
      >
        <Shirt size={42} />
        <span>圖片暫無法顯示</span>
      </div>
    );
  return (
    <img
      className={`clothing-image ${className}`}
      src={resolvedImage}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
