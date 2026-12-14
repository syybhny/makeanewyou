import { useState } from 'react';
import { Heart } from 'lucide-react';
import type { ClothingItem, Occasion, Outfit } from '../types';
import { occasionLabels } from '../types';
import { OutfitResult } from '../components/OutfitResult';
export function SavedOutfitsPage({
  outfits,
  wardrobe,
  onStart,
  onSimilar,
  onDelete,
  onSchedule,
}: {
  outfits: Outfit[];
  wardrobe: ClothingItem[];
  onStart: () => void;
  onSimilar: (outfit: Outfit) => void;
  onDelete: (outfit: Outfit) => void;
  onSchedule: (outfit: Outfit) => void;
}) {
  const [filter, setFilter] = useState('all');
  const shown = outfits.filter((outfit) => filter === 'all' || outfit.occasion === filter);
  return (
    <div className="container page-shell">
      <div className="page-heading">
        <div>
          <span className="step-label">LOOKS WORTH KEEPING</span>
          <h1>
            收藏穿搭 <Heart size={27} />
          </h1>
          <p>把喜歡的自己收藏，留給下一次出門的靈感。</p>
        </div>
        <button type="button" className="btn btn-brand" onClick={onStart}>
          搭配新的 Look
        </button>
      </div>
      <div className="collection-toolbar">
        <span>共 {outfits.length} 套收藏</span>
        <label>
          場合篩選
          <select
            className="form-select form-select-sm"
            aria-label="收藏場合篩選"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">所有場合</option>
            {(Object.keys(occasionLabels) as Occasion[]).map((value) => (
              <option key={value} value={value}>
                {occasionLabels[value]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {shown.length ? (
        <div className="saved-grid">
          {shown.map((outfit) => (
            <OutfitResult
              key={outfit.id}
              outfit={outfit}
              wardrobe={wardrobe}
              saved
              compact
              onRegenerate={() => onSimilar(outfit)}
              onDelete={() => onDelete(outfit)}
              onSchedule={() => onSchedule(outfit)}
            />
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <Heart size={38} />
          <h2>{outfits.length ? '這個場合還沒有收藏' : '把你的第一套靈感留在這裡'}</h2>
          <p>生成一套穿搭後，按下「收藏這套」就會出現。</p>
          <button
            className="btn btn-brand"
            type="button"
            onClick={outfits.length ? () => setFilter('all') : onStart}
          >
            {outfits.length ? '顯示所有收藏' : '開始搭配'}
          </button>
        </div>
      )}
    </div>
  );
}
