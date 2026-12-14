import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Heart, LoaderCircle, ShieldCheck, Sparkles, X } from 'lucide-react';
import type {
  ClothingItem,
  Occasion,
  Outfit,
  StylePreference,
  WeatherSnapshot,
  WorkspaceData,
} from './types';
import {
  initialWorkspace,
  loadWorkspace,
  removeClothing,
  removeSavedOutfit,
  saveWorkspace,
  synchronizeSystemWardrobe,
} from './services/wardrobeStorage';
import { localOutfitGenerator } from './services/outfitGenerator';
import { demoWeather } from './services/weatherService';
import { SiteNavbar } from './components/SiteNavbar';
import type { Navigate, Route } from './components/SiteNavbar';
import { HeroSection } from './components/HeroSection';
import { WardrobePicker } from './components/WardrobePicker';
import { OccasionPicker } from './components/OccasionPicker';
import { WeatherPanel } from './components/WeatherPanel';
import { OutfitResult } from './components/OutfitResult';
import { AddClothingModal } from './components/AddClothingModal';
import { FAQSection } from './components/FAQSection';
import { ModalShell } from './components/ModalShell';
import { ScheduleModal } from './components/ScheduleModal';
import { SavedOutfitsPage } from './pages/SavedOutfitsPage';
import { CalendarPage, todayKey } from './pages/CalendarPage';
import { homeContent } from './config/homeContent';
import { demoWardrobe } from './data/wardrobe';
const routes: Route[] = ['home', 'wardrobe', 'saved', 'calendar', 'privacy', 'terms', 'contact'];
const readRoute = (): Route => {
  const value = location.hash.replace(/^#\/?/, '') as Route;
  return routes.includes(value) ? value : 'home';
};
const contextKey = (
  data: WorkspaceData,
  occasion: Occasion,
  style: StylePreference,
  weather: WeatherSnapshot,
) =>
  JSON.stringify([
    data.selectedIds.slice().sort(),
    data.mustWearIds.slice().sort(),
    data.wardrobe.map((item) => [
      item.id,
      item.name,
      item.category,
      item.color,
      item.tags,
      item.image.length,
      item.image.slice(-40),
    ]),
    occasion,
    style,
    weather,
  ]);
export default function App() {
  const [loaded] = useState(() => {
    try {
      return loadWorkspace();
    } catch {
      return { data: initialWorkspace(), warning: '本機儲存無法使用，目前的示範資料尚未保存。' };
    }
  });
  const [data, setData] = useState(loaded.data);
  const dataRef = useRef(data);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(
    loaded.warning ? { text: loaded.warning, error: true } : null,
  );
  const [route, setRoute] = useState<Route>(readRoute);
  const [occasion, setOccasion] = useState<Occasion>('daily');
  const [style, setStyle] = useState<StylePreference>('');
  const [weather, setWeather] = useState<WeatherSnapshot>(demoWeather);
  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const recent = useRef<string[]>(data.savedOutfits.slice(0, 30).map((outfit) => outfit.signature));
  const generationContext = useRef('');
  const pendingAnchor = useRef<string | null>(null);
  const [editor, setEditor] = useState<ClothingItem | 'new' | null>(null);
  const [deletion, setDeletion] = useState<{
    type: 'clothing' | 'outfit';
    id: string;
    name: string;
  } | null>(null);
  const [schedule, setSchedule] = useState<{ date: string; outfitId?: string } | null>(null);
  const commit = useCallback((update: (current: WorkspaceData) => WorkspaceData): boolean => {
    const next = update(dataRef.current);
    try {
      saveWorkspace(next);
      dataRef.current = next;
      setData(next);
      return true;
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : '本機資料尚未儲存，請稍後再試。',
        error: true,
      });
      return false;
    }
  }, []);
  // Also sync after a catalogue edit is hot-reloaded into an already-open tab.
  useEffect(() => {
    const next = synchronizeSystemWardrobe(dataRef.current, demoWardrobe);
    if (next !== dataRef.current) commit(() => next);
  }, [demoWardrobe, commit]);
  const scroll = (anchor?: string) =>
    requestAnimationFrame(() => {
      if (anchor)
        document.getElementById(anchor)?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        });
      else window.scrollTo({ top: 0 });
    });
  const navigate: Navigate = (next, anchor) => {
    pendingAnchor.current = anchor ?? null;
    if (route === next) scroll(anchor);
    else {
      location.hash = `/${next}`;
      setRoute(next);
    }
  };
  useEffect(() => {
    const changed = () => setRoute(readRoute());
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);
  useEffect(() => {
    if (!notice || notice.error) return;
    const timer = setTimeout(
      () => setNotice((current) => (current === notice ? null : current)),
      5000,
    );
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    document.title = `${{ home: homeContent.pageTitle, wardrobe: '我的衣櫥', saved: '收藏穿搭', calendar: '穿搭日曆', privacy: '隱私權政策', terms: '服務條款', contact: '聯絡我們' }[route]}｜CLOSTIE`;
    scroll(pendingAnchor.current ?? undefined);
    pendingAnchor.current = null;
  }, [route]);
  const toggle = (key: 'selectedIds' | 'mustWearIds', id: string) =>
    commit((current) => ({
      ...current,
      [key]: current[key].includes(id)
        ? current[key].filter((value) => value !== id)
        : [...current[key], id],
    }));
  const generate = async (similar?: Outfit) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const current = dataRef.current;
      const owned = new Set(current.wardrobe.map((item) => item.id));
      const selectedIds = similar
        ? similar.itemIds.filter((id) => owned.has(id))
        : current.selectedIds;
      const mustWearIds = similar
        ? similar.mustWearItemIds.filter((id) => owned.has(id))
        : current.mustWearIds;
      const nextOccasion = similar?.occasion ?? occasion;
      const nextStyle = similar?.style ?? style;
      if (similar) {
        if (!commit((value) => ({ ...value, selectedIds, mustWearIds }))) return;
        setOccasion(nextOccasion);
        setStyle(nextStyle);
        navigate('home', 'workspace');
      }
      const result = await localOutfitGenerator.generate({
        wardrobe: current.wardrobe,
        selectedIds,
        mustWearIds,
        occasion: nextOccasion,
        style: nextStyle,
        weather,
        recentSignatures: recent.current,
      });
      recent.current = [...recent.current, result.signature].slice(-30);
      generationContext.current = contextKey(
        { ...dataRef.current, selectedIds, mustWearIds },
        nextOccasion,
        nextStyle,
        weather,
      );
      setOutfit(result);
      requestAnimationFrame(() =>
        document.getElementById('outfit-preview')?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        }),
      );
      setNotice({
        text:
          similar && similar.itemIds.some((id) => !owned.has(id))
            ? '已依目前衣櫥生成相似搭配；移出衣櫥的單品未參與這次生成。'
            : '你的新 Look 已生成。指定單品已保留，補搭來源都在衣櫥裡。',
      });
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : '這次搭配未完成，請調整衣物後再試。',
        error: true,
      });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const saveLook = () => {
    if (!outfit) return;
    const existing = dataRef.current.savedOutfits.find((item) => item.id === outfit.id);
    if (
      commit((current) =>
        existing
          ? removeSavedOutfit(current, outfit.id)
          : { ...current, savedOutfits: [outfit, ...current.savedOutfits] },
      )
    )
      setNotice({
        text: existing
          ? '已取消收藏，相關日曆安排也已移除。'
          : '已收藏這套穿搭，隨時可以再次找到靈感。',
      });
  };
  const pickerProps = {
    wardrobe: data.wardrobe,
    selectedIds: data.selectedIds,
    mustWearIds: data.mustWearIds,
    onSelect: (id: string) => toggle('selectedIds', id),
    onMustWear: (id: string) => toggle('mustWearIds', id),
    onSelectMany: (ids: string[], selected: boolean) => {
      commit((current) => ({
        ...current,
        selectedIds: selected
          ? [...new Set([...current.selectedIds, ...ids])]
          : current.selectedIds.filter((id) => !ids.includes(id)),
      }));
    },
    onReset: () => {
      commit((current) => ({ ...current, selectedIds: [], mustWearIds: [] }));
    },
    onAdd: () => setEditor('new'),
  };
  const start = () => navigate('home', 'workspace');
  return (
    <>
      <a className="skip-link" href="#main">
        跳至主要內容
      </a>
      <SiteNavbar route={route} navigate={navigate} count={data.savedOutfits.length} />
      {notice && (
        <div
          className={`app-notice ${notice.error ? 'error' : ''}`}
          role={notice.error ? 'alert' : 'status'}
        >
          {notice.error ? <ShieldCheck size={16} /> : <Check size={16} />}
          <span>{notice.text}</span>
          <button type="button" aria-label="關閉訊息" onClick={() => setNotice(null)}>
            <X size={16} />
          </button>
        </div>
      )}
      <main id="main" tabIndex={-1}>
        {route === 'home' && (
          <>
            <HeroSection onStart={start} />
            <section className="workspace-section" id="workspace">
              <div className="container">
                <div className="workspace-heading">
                  <div>
                    <span className="step-label">YOUR CLOSET. YOUR RULES.</span>
                    <h2>
                      從已有的單品，<em>搭出新的靈感。</em>
                    </h2>
                  </div>
                  <span className="privacy-note">
                    <ShieldCheck size={14} /> 只用你的衣物・資料留在本機
                  </span>
                </div>
                <div className="row g-4 workspace-columns">
                  <div className="col-lg-7">
                    <WardrobePicker {...pickerProps} />
                    <OccasionPicker
                      occasion={occasion}
                      style={style}
                      onOccasion={setOccasion}
                      onStyle={setStyle}
                    />
                    <div className="generation-bar">
                      <div>
                        <strong>
                          {data.mustWearIds.length
                            ? `${data.mustWearIds.length} 件必穿，每套都保留。`
                            : '不選單品，也能自由碰撞靈感。'}
                        </strong>
                        <small>候選不足時，會從你的衣櫥補搭。</small>
                      </div>
                      <button
                        className="btn btn-brand generate-button"
                        type="button"
                        disabled={busy || !data.wardrobe.length}
                        onClick={() => void generate()}
                      >
                        {busy ? (
                          <LoaderCircle className="spin" size={17} />
                        ) : (
                          <Sparkles size={17} />
                        )}
                        {busy ? '正在搭配…' : '生成我的專屬穿搭'}
                      </button>
                    </div>
                  </div>
                  <div className="col-lg-5">
                    <div className="preview-column">
                      <WeatherPanel weather={weather} onChange={setWeather} />
                      <OutfitResult
                        outfit={outfit}
                        wardrobe={data.wardrobe}
                        saved={!!outfit && data.savedOutfits.some((item) => item.id === outfit.id)}
                        stale={
                          !!outfit &&
                          generationContext.current !== contextKey(data, occasion, style, weather)
                        }
                        onRegenerate={() => void generate()}
                        onSave={saveLook}
                        onEdit={() =>
                          document
                            .getElementById('wardrobe-title')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <FAQSection />
            <section className="closing-section">
              <div className="container">
                <span>重新愛上，你已經擁有的。</span>
                <button className="btn btn-brand" type="button" onClick={start}>
                  讓衣櫥開始閃耀 <ArrowUpRight size={17} />
                </button>
              </div>
            </section>
          </>
        )}
        {route === 'wardrobe' && (
          <div className="container page-shell">
            <div className="page-heading">
              <div>
                <span className="step-label">A CLOSET THAT FEELS LIKE YOU</span>
                <h1>每一件，都有新的可能。</h1>
                <p>整理、編輯你的單品，讓每一次搭配更像你。</p>
              </div>
              <button className="btn btn-brand" type="button" onClick={start}>
                用這些衣服開始搭配 <ArrowUpRight size={16} />
              </button>
            </div>
            <WardrobePicker
              {...pickerProps}
              manage
              onEdit={setEditor}
              onDelete={(item) => setDeletion({ type: 'clothing', id: item.id, name: item.name })}
            />
          </div>
        )}
        {route === 'saved' && (
          <SavedOutfitsPage
            outfits={data.savedOutfits}
            wardrobe={data.wardrobe}
            onStart={start}
            onSimilar={(value) => void generate(value)}
            onDelete={(value) =>
              setDeletion({ type: 'outfit', id: value.id, name: '這套收藏穿搭' })
            }
            onSchedule={(value) => setSchedule({ date: todayKey(), outfitId: value.id })}
          />
        )}
        {route === 'calendar' && (
          <CalendarPage
            calendar={data.calendar}
            outfits={data.savedOutfits}
            onDay={(date) =>
              setSchedule({
                date,
                outfitId: data.calendar.find((entry) => entry.date === date)?.outfitId,
              })
            }
          />
        )}
        {['privacy', 'terms', 'contact'].includes(route) && (
          <div className="container page-shell info-page">
            <span className="step-label">CLOSTIE · INFORMATION</span>
            <h1>
              {route === 'privacy' ? '隱私權政策' : route === 'terms' ? '服務條款' : '聯絡我們'}
            </h1>
            <div className="panel">
              {route === 'privacy' ? (
                <>
                  <h2>你的衣櫥，留在你手上。</h2>
                  <p>
                    衣物照片、選擇、收藏及日曆保存在此瀏覽器的 localStorage，不會上傳至 CLOSTIE
                    伺服器。清除網站資料會移除這些紀錄，現階段尚無帳號與雲端同步。
                  </p>
                  <p>
                    城市或你授權提供的位置座標會送至 Open-Meteo
                    以取得天氣；本網站不儲存定位座標。定位權限只在你按「使用我的位置」時請求。
                  </p>
                  <a href="https://open-meteo.com/en/terms" target="_blank" rel="noreferrer">
                    查看天氣供應者資訊 ↗
                  </a>
                </>
              ) : route === 'terms' ? (
                <>
                  <h2>智慧搭配預覽</h2>
                  <p>
                    目前提供本機規則式穿搭生成，AI
                    服務尚未連線。穿搭與天氣提示僅供日常參考，請依個人舒適度與實際天氣調整。
                  </p>
                  <p>
                    示範衣櫥可自由編輯。請僅上傳你有權使用的圖片；資料目前只保存在本機，不提供帳號、付費服務或跨裝置同步。
                  </p>
                </>
              ) : (
                <>
                  <h2>讓衣櫥裡的每件衣服，都有被喜歡的機會。</h2>
                  <p>
                    本版為 CLOSTIE 可操作的網站
                    MVP，目前尚未設定品牌電子信箱及客服服務。你可以先體驗完整的衣櫥與穿搭流程。
                  </p>
                  <button className="btn btn-brand" type="button" onClick={start}>
                    開始我的搭配 <Heart size={15} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>
      <footer className="site-footer">
        <div className="container">
          <a
            className="footer-brand"
            href="#/home"
            onClick={(event) => {
              event.preventDefault();
              navigate('home');
            }}
          >
            CLOSTIE <Heart size={18} />
          </a>
          <span className="footer-motto">MORE POSSIBILITIES. LESS NEW CLOTHES.</span>
          <nav aria-label="網站資訊">
            {(
              [
                ['privacy', '隱私權政策'],
                ['terms', '服務條款'],
                ['contact', '聯絡我們'],
              ] as [Route, string][]
            ).map(([value, label]) => (
              <a
                key={value}
                href={`#/${value}`}
                onClick={(event) => {
                  event.preventDefault();
                  navigate(value);
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <small>© 2026 CLOSTIE</small>
        </div>
      </footer>
      {editor && (
        <AddClothingModal
          key={editor === 'new' ? 'new' : editor.id}
          item={editor === 'new' ? undefined : editor}
          onClose={() => setEditor(null)}
          onSave={(item) => {
            const success = commit((current) => ({
              ...current,
              wardrobe: current.wardrobe.some((value) => value.id === item.id)
                ? current.wardrobe.map((value) => (value.id === item.id ? item : value))
                : [...current.wardrobe, item],
            }));
            if (success) setNotice({ text: '衣物已儲存在此瀏覽器的衣櫥裡。' });
            return success;
          }}
        />
      )}
      {deletion && (
        <ModalShell title="確認刪除" onClose={() => setDeletion(null)}>
          {(close) => (
            <>
              <div className="modal-body">
                <p>確定刪除「{deletion.name}」嗎？</p>
                <p className="small-note">
                  {deletion.type === 'clothing'
                    ? '這件衣物會從候選與必穿中移除。已收藏的穿搭會保留當時的照片與紀錄。'
                    : '這套收藏與相關日曆安排將一併移除。'}
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-quiet" type="button" onClick={close}>
                  取消
                </button>
                <button
                  className="btn btn-brand"
                  type="button"
                  onClick={() => {
                    if (
                      commit((current) =>
                        deletion.type === 'clothing'
                          ? removeClothing(current, deletion.id)
                          : removeSavedOutfit(current, deletion.id),
                      )
                    ) {
                      setNotice({ text: '已刪除並同步更新本機資料。' });
                      close();
                    }
                  }}
                >
                  確認刪除
                </button>
              </div>
            </>
          )}
        </ModalShell>
      )}
      {schedule && (
        <ScheduleModal
          key={`${schedule.date}-${schedule.outfitId}`}
          initialDate={schedule.date}
          initialOutfitId={schedule.outfitId}
          existing={data.calendar.some((entry) => entry.date === schedule.date)}
          outfits={data.savedOutfits}
          onClose={() => setSchedule(null)}
          onStart={start}
          onSave={(date, outfitId) => {
            if (!dataRef.current.savedOutfits.some((item) => item.id === outfitId)) return false;
            const success = commit((current) => ({
              ...current,
              calendar: [
                ...current.calendar.filter((entry) => entry.date !== date),
                { date, outfitId },
              ],
            }));
            if (success) setNotice({ text: `已安排 ${date} 的穿搭。` });
            return success;
          }}
          onRemove={(date) => {
            const success = commit((current) => ({
              ...current,
              calendar: current.calendar.filter((entry) => entry.date !== date),
            }));
            if (success) setNotice({ text: '已移除這天的穿搭安排。' });
            return success;
          }}
        />
      )}
    </>
  );
}
