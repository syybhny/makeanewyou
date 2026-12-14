import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { CalendarEntry, Outfit } from '../types';
import { occasionLabels } from '../types';
import { ClothingImage } from '../components/ClothingImage';
export const todayKey = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
export function CalendarPage({
  calendar,
  outfits,
  onDay,
}: {
  calendar: CalendarEntry[];
  outfits: Outfit[];
  onDay: (date: string) => void;
}) {
  const today = todayKey();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [year, monthNumber] = month.split('-').map(Number);
  const firstWeekDay = new Date(year, monthNumber - 1, 1).getDay();
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const changeMonth = (delta: number) => {
    const date = new Date(year, monthNumber - 1 + delta, 1);
    setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };
  return (
    <div className="container page-shell">
      <div className="page-heading">
        <div>
          <span className="step-label">YOUR STYLE, DAY BY DAY</span>
          <h1>穿搭日曆</h1>
          <p>從收藏安排每日穿搭，讓明天多一點期待。</p>
        </div>
        <button className="btn btn-brand" type="button" onClick={() => onDay(today)}>
          <Plus size={16} />
          安排今日穿搭
        </button>
      </div>
      <section className="panel calendar-panel">
        <div className="calendar-toolbar">
          <h2>
            {year} 年 {monthNumber} 月
          </h2>
          <div>
            <button
              type="button"
              className="icon-button"
              aria-label="上一個月"
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="btn btn-soft btn-sm"
              type="button"
              onClick={() => setMonth(today.slice(0, 7))}
            >
              本月
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="下一個月"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="calendar-weekdays">
          {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="calendar-grid">
          {Array.from({ length: firstWeekDay }, (_, index) => (
            <div className="calendar-blank" key={`blank-${index}`} />
          ))}
          {Array.from({ length: dayCount }, (_, index) => {
            const date = `${month}-${String(index + 1).padStart(2, '0')}`;
            const entry = calendar.find((entry) => entry.date === date);
            const outfit = outfits.find((outfit) => outfit.id === entry?.outfitId);
            return (
              <button
                key={date}
                type="button"
                aria-label={`${date}${outfit ? ` ${occasionLabels[outfit.occasion]}穿搭，編輯安排` : ' 安排穿搭'}`}
                className={`calendar-day ${date === today ? 'is-today' : ''} ${outfit ? 'has-outfit' : ''}`}
                onClick={() => onDay(date)}
              >
                <span className="day-number">{index + 1}</span>
                {outfit ? (
                  <>
                    <div className="calendar-thumbnails">
                      {outfit.itemSnapshots.slice(0, 2).map((item) => (
                        <ClothingImage key={item.id} image={item.image} name={item.name} />
                      ))}
                    </div>
                    <small>
                      {occasionLabels[outfit.occasion]} · {outfit.itemIds.length} 件
                    </small>
                  </>
                ) : (
                  <span className="day-add">
                    <Plus size={16} />
                    <small>安排穿搭</small>
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="small-note">
          每個日期可安排一套收藏。搭配使用生成時的天氣，出門前記得確認當日預報。
        </p>
      </section>
    </div>
  );
}
