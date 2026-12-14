import { useState } from 'react';
import type { Outfit } from '../types';
import { occasionLabels } from '../types';
import { ModalShell } from './ModalShell';
export function ScheduleModal({
  initialDate,
  initialOutfitId,
  outfits,
  existing,
  onSave,
  onRemove,
  onClose,
  onStart,
}: {
  initialDate: string;
  initialOutfitId?: string;
  outfits: Outfit[];
  existing: boolean;
  onSave: (date: string, id: string) => boolean;
  onRemove: (date: string) => boolean;
  onClose: () => void;
  onStart: () => void;
}) {
  const [date, setDate] = useState(initialDate);
  const [outfitId, setOutfitId] = useState(initialOutfitId ?? outfits[0]?.id ?? '');
  const [error, setError] = useState('');
  return (
    <ModalShell title="安排你的穿搭日" onClose={onClose}>
      {(close) =>
        outfits.length ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (onSave(date, outfitId)) close();
              else setError('安排未能儲存，請檢查本機儲存空間。');
            }}
          >
            <div className="modal-body">
              <label className="form-label w-100">
                穿搭日期
                <input
                  className="form-control"
                  type="date"
                  required
                  min="1900-01-01"
                  max="2100-12-31"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  aria-label="安排日期"
                />
              </label>
              <label className="form-label w-100">
                選擇收藏
                <select
                  className="form-select"
                  required
                  value={outfitId}
                  onChange={(event) => setOutfitId(event.target.value)}
                  aria-label="安排的收藏穿搭"
                >
                  {outfits.map((outfit) => (
                    <option key={outfit.id} value={outfit.id}>
                      {occasionLabels[outfit.occasion]} · {outfit.itemIds.length} 件 ·{' '}
                      {new Date(outfit.createdAt).toLocaleDateString('zh-TW', {
                        timeZone: 'Asia/Taipei',
                      })}
                    </option>
                  ))}
                </select>
              </label>
              <p className="small-note">同一天的安排會替換為新選擇的收藏。</p>
              {error && (
                <p className="inline-error" role="alert">
                  {error}
                </p>
              )}
            </div>
            <div className="modal-footer">
              {existing && (
                <button
                  type="button"
                  className="btn btn-quiet me-auto"
                  onClick={() => {
                    if (onRemove(initialDate)) close();
                  }}
                >
                  移除原日期安排
                </button>
              )}
              <button type="button" className="btn btn-quiet" onClick={close}>
                取消
              </button>
              <button type="submit" className="btn btn-brand">
                儲存安排
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="modal-body">
              <h3 className="fs-5">先收藏一套喜歡的自己 ♡</h3>
              <p>生成並收藏穿搭後，就能安排到任一天。</p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-brand"
                onClick={() => {
                  close();
                  onStart();
                }}
              >
                開始搭配
              </button>
            </div>
          </>
        )
      }
    </ModalShell>
  );
}
