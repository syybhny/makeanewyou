import { useState } from 'react';
import { Upload } from 'lucide-react';
import type { ClothingCategory, ClothingItem } from '../types';
import { categoryLabels } from '../types';
import { ClothingImage } from './ClothingImage';
import { ModalShell } from './ModalShell';
async function readPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw new Error('請使用 JPG、PNG 或 WebP 圖片。');
  if (file.size > 8 * 1024 * 1024) throw new Error('照片請小於 8 MB。');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const ratio = Math.min(1, 900 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('此瀏覽器無法讀取照片。');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL('image/webp', 0.82);
    if (result.length > 1000000) throw new Error('照片壓縮後仍過大，請先縮小圖片再上傳。');
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}
const placeholders: Record<ClothingCategory, string> = {
  top: 'placeholder:top',
  bottom: 'placeholder:bottom',
  dress: 'placeholder:dress',
  outerwear: 'placeholder:outerwear',
  shoes: 'placeholder:shoes',
  bag: 'placeholder:bag',
  accessory: 'placeholder:accessory',
};
export function AddClothingModal({
  item,
  onSave,
  onClose,
}: {
  item?: ClothingItem;
  onSave: (item: ClothingItem) => boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<ClothingCategory>(item?.category ?? 'top');
  const [color, setColor] = useState(item?.color ?? '黑色');
  const [image, setImage] = useState(item?.image ?? '');
  const [tags, setTags] = useState(item?.tags ?? []);
  const [extraTags, setExtraTags] = useState('');
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  return (
    <ModalShell title={item ? '編輯衣物' : '新增一件心頭好'} onClose={onClose}>
      {(close) => (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setError('');
            if (!name.trim()) {
              setError('請為這件衣物取個名字。');
              return;
            }
            const nextTags = [
              ...new Set([
                ...tags,
                ...extraTags
                  .split(/[,，、]/)
                  .map((tag) => tag.trim())
                  .filter(Boolean),
              ]),
            ].filter((tag) => category === 'dress' || tag !== 'one-piece');
            const saved = onSave({
              id: item?.id ?? crypto.randomUUID(),
              name: name.trim(),
              category,
              color,
              image: image || placeholders[category],
              tags: nextTags,
              createdAt: item?.createdAt ?? new Date().toISOString(),
            });
            if (saved) close();
            else setError('這件衣物尚未儲存。本機空間可能不足或儲存被禁止，請縮小圖片後再試。');
          }}
        >
          <div className="modal-body editor-body">
            <label className="photo-upload">
              {image ? (
                <ClothingImage key={image} image={image} name={name || '衣物預覽'} />
              ) : (
                <div>
                  <Upload size={27} />
                  <strong>上傳衣物照片</strong>
                  <small>JPG / PNG / WebP，最大 8 MB</small>
                </div>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label="上傳衣物圖片"
                disabled={reading}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setReading(true);
                  setError('');
                  try {
                    setImage(await readPhoto(file));
                  } catch (caught) {
                    setError(caught instanceof Error ? caught.message : '照片讀取失敗。');
                  } finally {
                    setReading(false);
                  }
                }}
              />
            </label>
            <p className="small-note">
              {reading ? '正在處理照片…' : '照片只保存在此瀏覽器。不選照片時會使用分類示意圖。'}
            </p>
            <label className="form-label">
              衣物名稱
              <input
                className="form-control"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={60}
                placeholder="例如：我最愛的豹紋外套"
                aria-label="衣物名稱"
              />
            </label>
            <div className="row g-3">
              <label className="col-6 form-label">
                分類
                <select
                  className="form-select"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as ClothingCategory)}
                  aria-label="衣物分類"
                >
                  {(Object.keys(categoryLabels) as ClothingCategory[]).map((value) => (
                    <option key={value} value={value}>
                      {categoryLabels[value]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="col-6 form-label">
                顏色
                <select
                  className="form-select"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  aria-label="衣物顏色"
                >
                  {[
                    ...new Set([
                      '黑色',
                      '白色',
                      '粉色',
                      '藍色',
                      '米色',
                      '棕色',
                      '銀色',
                      '豹紋',
                      '其他',
                      ...(item ? [item.color] : []),
                    ]),
                  ].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset className="garment-tags">
              <legend>穿搭特性</legend>
              {[
                ['light', '輕薄'],
                ['warm', '保暖'],
                ['waterproof', '防水'],
                ...(category === 'dress' ? [['one-piece', '連身洋裝']] : []),
              ].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="checkbox"
                    checked={tags.includes(value)}
                    onChange={() =>
                      setTags(
                        tags.includes(value)
                          ? tags.filter((tag) => tag !== value)
                          : [...tags, value],
                      )
                    }
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            <label className="form-label">
              其他標籤 <small>選填，以逗號分隔</small>
              <input
                className="form-control"
                value={extraTags}
                maxLength={150}
                onChange={(event) => setExtraTags(event.target.value)}
                placeholder="例如：春夏、復古、亮片"
                aria-label="衣物標籤"
              />
            </label>
            {error && (
              <p role="alert" className="inline-error">
                {error}
              </p>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-quiet" onClick={close}>
              取消
            </button>
            <button type="submit" className="btn btn-brand" disabled={reading}>
              {item ? '儲存修改' : '加入我的衣櫥'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
