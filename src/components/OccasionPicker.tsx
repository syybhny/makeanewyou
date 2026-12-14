import { Coffee, GraduationCap, Heart, PartyPopper, Sun } from 'lucide-react';
import { occasionLabels, styleLabels } from '../types';
import type { Occasion, StylePreference } from '../types';
const icons = {
  school: GraduationCap,
  date: Heart,
  party: PartyPopper,
  daily: Sun,
  casual: Coffee,
};
export function OccasionPicker({
  occasion,
  style,
  onOccasion,
  onStyle,
}: {
  occasion: Occasion;
  style: StylePreference;
  onOccasion: (value: Occasion) => void;
  onStyle: (value: StylePreference) => void;
}) {
  return (
    <section className="panel occasion-panel" aria-labelledby="occasion-title">
      <span className="step-label">STEP 02 · SET THE MOOD</span>
      <h2 id="occasion-title">今天要去哪裡？</h2>
      <div className="occasion-options" role="group" aria-label="今日場合">
        {(Object.keys(occasionLabels) as Occasion[]).map((value) => {
          const Icon = icons[value];
          return (
            <button
              type="button"
              key={value}
              aria-pressed={occasion === value}
              className={occasion === value ? 'active' : ''}
              onClick={() => onOccasion(value)}
            >
              <Icon size={20} />
              <span>{occasionLabels[value]}</span>
            </button>
          );
        })}
      </div>
      <div className="style-options">
        <span>
          加一點風格 <small>選填</small>
        </span>
        <div role="group" aria-label="風格偏好">
          {(Object.keys(styleLabels) as Exclude<StylePreference, ''>[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={style === value}
              className={style === value ? 'active' : ''}
              onClick={() => onStyle(style === value ? '' : value)}
            >
              {styleLabels[value]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
