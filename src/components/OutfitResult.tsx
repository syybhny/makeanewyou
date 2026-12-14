import {
  CalendarDays,
  Heart,
  LockKeyhole,
  Pencil,
  RefreshCw,
  Shirt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ClothingItem, Outfit } from '../types';
import { occasionLabels, styleLabels } from '../types';
import { ClothingImage } from './ClothingImage';
export function OutfitResult({
  outfit,
  wardrobe,
  saved,
  stale,
  compact = false,
  onRegenerate,
  onSave,
  onEdit,
  onDelete,
  onSchedule,
}: {
  outfit: Outfit | null;
  wardrobe: ClothingItem[];
  saved?: boolean;
  stale?: boolean;
  compact?: boolean;
  onRegenerate?: () => void;
  onSave?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onSchedule?: () => void;
}) {
  if (!outfit)
    return (
      <section className="panel result-panel" aria-labelledby="result-title">
        <span className="step-label">STEP 03 · YOUR NEXT LOOK</span>
        <h2 id="result-title">
          你的今日 Look，
          <br />
          還有無限可能。
        </h2>
        <div className="empty-collage" aria-label="衣物搭配示意，尚未生成">
          {wardrobe.slice(0, 2).map((item) => (
            <ClothingImage key={item.id} image={item.image} name={item.name} />
          ))}
          <Sparkles size={24} />
        </div>
        <p className="result-placeholder">
          選好場合，按下生成。
          <br />
          從你已經擁有的衣服，發現新的自己。
        </p>
        <span className="engine-label">
          <span /> 智慧搭配預覽 · 本機規則式生成
        </span>
        <p className="small-note">AI 服務尚未連線。所有搭配都只使用這個衣櫥的單品。</p>
      </section>
    );
  const owned = new Set(wardrobe.map((item) => item.id));
  const items = outfit.itemIds
    .map(
      (id) =>
        outfit.itemSnapshots.find((item) => item.id === id) ??
        wardrobe.find((item) => item.id === id),
    )
    .filter((item): item is ClothingItem => !!item);
  return (
    <section
      id={compact ? undefined : 'outfit-preview'}
      className={`panel result-panel ${compact ? 'compact-result' : ''}`}
      aria-label={`${occasionLabels[outfit.occasion]}穿搭結果`}
      data-testid="outfit-result"
    >
      <div className="panel-heading">
        <div>
          <span className="step-label">{compact ? 'SAVED LOOK' : 'MADE FROM YOUR CLOSET'}</span>
          <h2>
            {occasionLabels[outfit.occasion]}的{outfit.style ? styleLabels[outfit.style] : '專屬'}
            靈感
          </h2>
        </div>
        <Heart size={22} fill={saved ? 'currentColor' : 'none'} className="result-heart" />
      </div>
      <div className="outfit-tags">
        <span>{occasionLabels[outfit.occasion]}</span>
        {outfit.style && <span>{styleLabels[outfit.style]}</span>}
        <span>
          {Math.round(outfit.weather.temperatureC)}°C · {outfit.weather.condition}
        </span>
        <span>
          {outfit.weather.source === 'demo'
            ? '示範天氣'
            : outfit.weather.source === 'manual'
              ? '手動天氣'
              : outfit.weather.city}
        </span>
      </div>
      {stale && (
        <p className="result-warning" role="status">
          選衣、場合或天氣已調整；這套尚未更新，重新生成即可套用。
        </p>
      )}
      <div className="outfit-collage">
        {items.map((item) => (
          <div key={item.id} className="outfit-piece" data-item-id={item.id}>
            <ClothingImage key={item.image} image={item.image} name={item.name} />
            {outfit.mustWearItemIds.includes(item.id) && (
              <LockKeyhole size={13} className="collage-pin" />
            )}
          </div>
        ))}
      </div>
      <div className="outfit-owned">
        <Shirt size={14} /> 使用你的衣物 {outfit.itemIds.filter((id) => owned.has(id)).length} 件{' '}
        <span>・零衣櫥外單品</span>
      </div>
      <ul className="outfit-items">
        {items.map((item) => (
          <li key={item.id}>
            <span>{item.name}</span>
            <small className={outfit.mustWearItemIds.includes(item.id) ? 'must-badge' : ''}>
              {!owned.has(item.id)
                ? '已移出衣櫥'
                : outfit.mustWearItemIds.includes(item.id)
                  ? '指定必穿'
                  : outfit.supplementedItemIds.includes(item.id)
                    ? '衣櫥補搭'
                    : '候選衣物'}
            </small>
          </li>
        ))}
      </ul>
      {!compact && (
        <div className="outfit-reasons">
          <strong>
            <Sparkles size={13} /> 這樣搭的理由
          </strong>
          <ul>
            {outfit.reason.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
      {outfit.warnings.length > 0 && (
        <div className="result-warning">
          {outfit.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      )}
      <span className="engine-label">
        <span /> 智慧搭配預覽 · AI 服務尚未連線
      </span>
      <p className="result-date">
        {new Date(outfit.createdAt).toLocaleString('zh-TW', {
          timeZone: 'Asia/Taipei',
          dateStyle: 'medium',
          timeStyle: 'short',
        })}{' '}
        · {outfit.weather.city}
      </p>
      <div className="result-actions">
        {onRegenerate && (
          <button className="btn btn-soft" type="button" onClick={onRegenerate}>
            <RefreshCw size={14} />
            {compact ? '生成相似搭配' : '再生成一套'}
          </button>
        )}
        {onSave && (
          <button
            type="button"
            className={`btn ${saved ? 'btn-soft' : 'btn-brand'}`}
            onClick={onSave}
          >
            <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
            {saved ? '取消收藏' : '收藏這套'}
          </button>
        )}
        {onSchedule && (
          <button className="btn btn-soft" type="button" onClick={onSchedule}>
            <CalendarDays size={14} />
            安排穿搭
          </button>
        )}
        {onDelete && (
          <button className="btn btn-quiet" type="button" onClick={onDelete}>
            <Trash2 size={14} />
            刪除收藏
          </button>
        )}
      </div>
      {onEdit && (
        <button className="text-button edit-must" type="button" onClick={onEdit}>
          <Pencil size={12} /> 調整指定單品
        </button>
      )}
    </section>
  );
}
