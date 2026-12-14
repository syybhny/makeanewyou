import { useMemo, useState } from 'react';
import { ChevronsDown, ChevronsUp, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { categoryLabels } from '../types';
import type { ClothingCategory, ClothingItem } from '../types';
import { ClothingCard } from './ClothingCard';
type Props = {
  wardrobe: ClothingItem[];
  selectedIds: string[];
  mustWearIds: string[];
  onSelect: (id: string) => void;
  onMustWear: (id: string) => void;
  onSelectMany: (ids: string[], selected: boolean) => void;
  onReset: () => void;
  onAdd: () => void;
  onEdit?: (item: ClothingItem) => void;
  onDelete?: (item: ClothingItem) => void;
  manage?: boolean;
};
export function WardrobePicker(props: Props) {
  const [category, setCategory] = useState<ClothingCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [expanded, setExpanded] = useState(false);
  const filtered = useMemo(() => {
    const items = props.wardrobe.filter(
      (item) =>
        (category === 'all' || item.category === category) &&
        `${item.name} ${item.color} ${categoryLabels[item.category]}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    );
    if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant'));
    if (sort === 'newest') items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === 'must')
      items.sort(
        (a, b) =>
          Number(props.mustWearIds.includes(b.id)) - Number(props.mustWearIds.includes(a.id)),
      );
    return items;
  }, [props.wardrobe, props.mustWearIds, category, search, sort]);
  const allSelected =
    filtered.length > 0 && filtered.every((item) => props.selectedIds.includes(item.id));
  return (
    <section
      className={`panel wardrobe-panel ${props.manage ? 'manage-panel' : ''}`}
      aria-labelledby="wardrobe-title"
    >
      <div className="panel-heading">
        <div>
          <span className="step-label">
            {props.manage ? 'YOUR DIGITAL CLOSET' : 'STEP 01 · YOUR CLOSET'}
          </span>
          <h2 id="wardrobe-title">
            {props.manage ? '我的衣櫥' : '今天，想穿哪幾件？'}{' '}
            <small>{props.wardrobe.length} 件單品</small>
          </h2>
        </div>
        <button className="btn btn-soft btn-sm" type="button" onClick={props.onAdd}>
          <Plus size={15} /> 新增衣物
        </button>
      </div>
      <p className="helper-text">
        候選＝優先搭配；必穿＝每套保留。不選候選也可以，讓整個衣櫥給你靈感。
      </p>
      <div className="category-tabs" role="group" aria-label="衣物分類">
        {(['all', ...Object.keys(categoryLabels)] as (ClothingCategory | 'all')[]).map((value) => (
          <button
            key={value}
            className={category === value ? 'active' : ''}
            type="button"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            {value === 'all' ? '全部' : categoryLabels[value]}
          </button>
        ))}
      </div>
      <div className="wardrobe-tools">
        <label className="search-box">
          <Search size={15} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="搜尋單品、顏色…"
            aria-label="搜尋衣物"
          />
        </label>
        <label className="sort-box">
          <SlidersHorizontal size={14} />
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="衣物排序"
          >
            <option value="default">預設排序</option>
            <option value="newest">最新新增</option>
            <option value="name">名稱排序</option>
            <option value="must">必穿優先</option>
          </select>
        </label>
      </div>
      <div className="selection-summary">
        <span>
          已選候選 <strong data-testid="selected-count">{props.selectedIds.length}</strong> 件{' '}
          <span className="summary-divider">/</span> 指定必穿{' '}
          <strong data-testid="must-count">{props.mustWearIds.length}</strong> 件
        </span>
        <div>
          <button
            type="button"
            disabled={!filtered.length}
            onClick={() =>
              props.onSelectMany(
                filtered.map((item) => item.id),
                !allSelected,
              )
            }
          >
            {allSelected ? '取消本頁候選' : '選取本頁候選'}
          </button>
          <button
            type="button"
            disabled={!props.selectedIds.length && !props.mustWearIds.length}
            onClick={props.onReset}
          >
            清除選取與必穿
          </button>
        </div>
      </div>
      {filtered.length ? (
        <div className={`wardrobe-grid ${expanded ? 'is-expanded' : ''}`} id="wardrobe-items">
          {filtered.map((item) => (
            <ClothingCard
              key={item.id}
              item={item}
              selected={props.selectedIds.includes(item.id)}
              mustWear={props.mustWearIds.includes(item.id)}
              onSelect={() => props.onSelect(item.id)}
              onMustWear={() => props.onMustWear(item.id)}
              onEdit={props.manage ? () => props.onEdit?.(item) : undefined}
              onDelete={props.manage ? () => props.onDelete?.(item) : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={30} />
          <h3>{props.wardrobe.length ? '還沒找到這件心頭好' : '你的第一件單品，從這裡開始'}</h3>
          <p>
            {props.wardrobe.length
              ? '試試其他分類或關鍵字。'
              : '新增自己的衣服，就能開始生成穿搭。'}
          </p>
          <button
            type="button"
            className="btn btn-soft"
            onClick={
              props.wardrobe.length
                ? () => {
                    setCategory('all');
                    setSearch('');
                  }
                : props.onAdd
            }
          >
            {props.wardrobe.length ? '顯示全部衣物' : '新增衣物'}
          </button>
        </div>
      )}
      {!props.manage && filtered.length > 4 && (
        <div className="wardrobe-expand">
          <span>共 {filtered.length} 件衣物；可在清單內上下捲動，或一次展開。</span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            aria-controls="wardrobe-items"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ChevronsUp size={15} /> : <ChevronsDown size={15} />}
            {expanded ? '收合衣物清單' : `展開全部 ${filtered.length} 件衣物`}
          </button>
        </div>
      )}
      {!props.manage && (
        <p className="small-note">初始單品為可編輯的示範衣櫥。到「我的衣櫥」換成你自己的收藏。</p>
      )}
    </section>
  );
}
