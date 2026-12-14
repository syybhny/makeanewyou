import { Check, LockKeyhole, Pencil, Trash2 } from 'lucide-react';
import { categoryLabels } from '../types';
import type { ClothingItem } from '../types';
import { ClothingImage } from './ClothingImage';
type Props = {
  item: ClothingItem;
  selected: boolean;
  mustWear: boolean;
  onSelect: () => void;
  onMustWear: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};
export function ClothingCard({
  item,
  selected,
  mustWear,
  onSelect,
  onMustWear,
  onEdit,
  onDelete,
}: Props) {
  return (
    <article
      className={`clothing-card ${selected ? 'is-selected' : ''} ${mustWear ? 'is-must' : ''}`}
      data-testid={`clothing-${item.id}`}
    >
      <button
        type="button"
        className="clothing-select"
        aria-label={`候選衣物：${item.name}`}
        aria-pressed={selected}
        onClick={onSelect}
      >
        <div className="clothing-picture">
          <ClothingImage key={item.image} image={item.image} name={item.name} />
          <span className="selection-dot" aria-hidden="true">
            {selected && <Check size={13} />}
          </span>
        </div>
        <div className="clothing-details">
          <span className="clothing-category">
            {categoryLabels[item.category]} · {item.color}
          </span>
          <h3>{item.name}</h3>
          <span className="clothing-status">
            {selected ? '已選候選' : '選為候選'}
            {mustWear && ' · 每套必穿'}
          </span>
        </div>
      </button>
      <button
        type="button"
        className={`pin-button ${mustWear ? 'active' : ''}`}
        aria-label={`${mustWear ? '取消' : '設為'}必穿：${item.name}`}
        aria-pressed={mustWear}
        onClick={onMustWear}
      >
        <LockKeyhole size={13} />
        <span>{mustWear ? '必穿中' : '必穿'}</span>
      </button>
      {onEdit && (
        <div className="clothing-actions">
          <button type="button" onClick={onEdit} aria-label={`編輯：${item.name}`}>
            <Pencil size={13} /> 編輯
          </button>
          <button type="button" onClick={onDelete} aria-label={`刪除：${item.name}`}>
            <Trash2 size={13} /> 刪除
          </button>
        </div>
      )}
    </article>
  );
}
