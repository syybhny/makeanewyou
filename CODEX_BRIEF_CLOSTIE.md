# CLOSTIE — Codex 開發需求書

## 產品定位
CLOSTIE 是可直接在瀏覽器使用的穿搭網站（Web Platform），不是手機 App。
使用者可建立自己的數位衣櫥，指定想穿的單品與今日場合，再由 CLOSTIE 根據天氣及衣物庫存生成穿搭。

## 技術規格
- React + Vite + TypeScript
- Bootstrap 5（主要版面與響應式 Grid / Navbar / Card / Modal / Accordion）
- Bootstrap Icons 或 lucide-react（二選一，圖示少量使用）
- CSS variables + 自訂 CSS 製作品牌視覺
- 專案必須可用 `npm run dev` 啟動
- 不要使用 App Store / Google Play 下載流程；主要 CTA 是「開始搭配」「生成我的專屬穿搭」

## 品牌與視覺
- 品牌名稱：CLOSTIE
- 風格：Shibuya Gyaru / Y2K / glossy fashion editorial
- 主色：亮粉、淡粉、黑色、少量銀色；豹紋只作為局部裝飾，不可干擾閱讀
- 元素：閃耀星芒、蝴蝶結、愛心、金屬光澤、柔和漸層、玻璃感卡片
- 不要出現人物、人像、模特兒或人物照片
- 以服裝單品平拍圖、去背衣物圖、衣櫥縮圖和網頁 UI mockup 作為視覺素材
- 介面要簡潔、留白足夠、少量 icon、文字精簡；不能讓裝飾搶過選衣流程
- 桌面優先，同時完整支援平板與手機

## 核心使用流程
1. 使用者進入「我的衣櫥」，選擇自己擁有的衣物。
2. 使用者可將部分單品設為「指定必穿」。
3. 使用者選擇今日場合：上學、約會、派對、日常、休閒。
4. 系統取得當地天氣（需取得定位授權）；若拒絕定位，提供城市選擇或手動輸入城市。
5. 使用者按「生成我的專屬穿搭」。
6. CLOSTIE 保留所有指定必穿單品，從其餘衣櫥庫存中挑選適合的其他品項，生成一套搭配。
7. 顯示搭配結果、天氣適配提示、簡短搭配理由；使用者可「再生成一套」「收藏穿搭」「編輯指定單品」。

## 頁面與互動 UI

### A. 全站導覽
- Logo：CLOSTIE
- 導覽：首頁、我的衣櫥、穿搭日曆、收藏穿搭、常見問題
- 右側 CTA：「開始搭配」
- 桌面版使用頂部導覽；手機版使用 Bootstrap navbar collapse。

### B. 首頁 Hero
- 左側：短標題「讓 AI 幫你搭配，發現更多穿搭可能」、副標「選擇衣櫥裡的單品與今日場合，剩下交給 CLOSTIE。」
- CTA：「開始我的搭配」
- 右側：桌面瀏覽器視窗 mockup，展示衣物卡片和搭配結果；不可使用手機 App 外框。
- 背景可用黑粉漸層、局部豹紋、星芒。

### C. 核心穿搭工作區（首頁主要焦點）
桌面版建議採左右雙欄：
- 左欄約 58%：衣物選擇 + 場合選擇
- 右欄約 42%：今日天氣 + 穿搭結果預覽
- 手機版改為上下堆疊，生成按鈕保持容易觸及。

#### C1. Step 1 — 選擇衣物
- 分類 Tab：全部、上衣、下身、外套、裙子、鞋子、包包、配件。
- 顯示衣物卡片 Grid，每張卡片包含衣物圖片、名稱、分類、選取狀態。
- 初始 demo 衣物至少包含：
  - 白色一字領上衣（上衣）
  - 黑色緊身短版上衣（上衣）
  - 白色襯衫（上衣）
  - 豹紋外套（外套）
  - 牛仔寬褲（下身）
  - 黑色包臀裙（下身／裙子）
  - 黑色百褶短裙（下身／裙子）
  - 黑色短靴（鞋子）
  - 黑色肩背包（包包）
- 每張卡片可點擊選取/取消。
- 選取後顯示粉色描邊、勾選標記與「已選 X 件」。
- 提供「指定必穿」切換（例如卡片上的星號/鎖定按鈕）；指定單品不可被生成器移除。
- 提供「新增衣物」按鈕，開啟 Modal：上傳圖片、輸入名稱、選分類、選顏色；圖片可用 URL.createObjectURL 做本機預覽，先存 localStorage。
- 需要區分「已選候選衣物」與「指定必穿衣物」兩種狀態。

#### C2. Step 2 — 選擇場合
使用者一次選擇一個主要場合，按鈕/卡片選項：
- 上學
- 約會
- 派對
- 日常
- 休閒
選中後有明顯粉色狀態。
可選加值偏好：甜酷、辣妹、簡約、Y2K（可先做單選或不選）。

#### C3. 天氣資訊
- 顯示城市、溫度、天氣狀態、體感/降雨提示（資料有提供才顯示）。
- 優先使用瀏覽器 Geolocation 取得座標，再呼叫 Open-Meteo（不需 API Key）。
- 使用者拒絕定位或 API 失敗時，顯示手動城市輸入/選單與「暫時使用預設天氣」提示。
- 天氣資訊必須能影響穿搭：炎熱時避免厚重外套；低溫時優先加入外套；降雨時提示可選防水鞋/外套。
- 不可假裝取得成功的定位或天氣；要顯示載入、成功、失敗/手動模式狀態。

#### C4. Step 3 — 生成穿搭（混合模式）
這是 CLOSTIE 最重要的規則：
- 使用者可選擇 0 件或多件候選衣物。
- 指定必穿單品（mustWear）必須完整保留在結果中。
- AI/生成器可從使用者整個衣櫥中挑選未指定的其他衣物，補足 outfit slots。
- 若使用者有選候選衣物，優先從候選衣物池中搭配；若候選池不足以組成完整穿搭，可從整個衣櫥補足，並清楚標示「AI 幫你補搭」。
- 絕不可把使用者沒有登錄的衣物說成來自其衣櫥；若要提出衣櫥外建議，必須標示「靈感單品（尚未加入衣櫥）」且不得混入「使用你的衣物」統計。
- 每套結果至少盡量包含：上衣 + 下身/裙子；視天氣/場合再加外套、鞋子、包包。若指定單品本身造成類別衝突，保留指定單品並提示使用者。
- 產生多套時避免短時間重複同一組合；「再生成一套」要有變化。
- 生成理由簡短具體，例如「約會場合適合的甜酷比例」「今日偏涼，建議加上外套」。
- 先實作可用的本機規則式生成器（rule-based generator），把服務封裝在 `src/services/outfitGenerator.ts`；保留未來串接 AI API 的介面。
- 不可在前端放置任何秘密 API Key；真正 AI API 必須經由後端代理。
- 若尚未串接 AI，介面應誠實標示「智慧搭配預覽」或「AI 服務尚未連線」，不要宣稱已連線真實 AI。

#### C5. 結果卡片
- 以平拍衣物拼貼展示完整搭配，不顯示人物。
- 顯示場合、風格、天氣適配標籤。
- 顯示單品名稱與「指定必穿 / 衣櫥補搭」標籤。
- 按鈕：「再生成一套」「收藏這套」「調整指定單品」。
- 收藏資料存 localStorage；收藏頁可檢視/刪除。
- 收藏結果保留生成日期、場合、天氣摘要與單品 ID。

### D. 我的衣櫥頁
- 顯示衣物總數、分類篩選、搜尋、排序。
- 新增、編輯、刪除衣物。
- 衣物資料包含 id、name、category、color、image、season/tags、isFavorite（可選）。
- 初版使用 localStorage，並將資料存取封裝在 `src/services/wardrobeStorage.ts`，方便日後改接資料庫。

### E. 穿搭日曆與收藏
- 穿搭日曆初版可用月曆/清單方式顯示收藏或已安排穿搭。
- 收藏頁可再次生成相似搭配或刪除收藏。
- 若完整日曆超出第一階段，先做可點擊的 UI 與 localStorage 資料模型。

### F. FAQ / 永續理念 / Footer
- FAQ 使用 Bootstrap Accordion。
- 品牌理念：「最永續的衣服，就是你衣櫥裡現有的那一件。」
- Footer 放品牌名稱、隱私權政策、服務條款、聯絡我們（可先用 placeholder route）。

## 資料模型建議
```ts
type ClothingCategory = "top" | "bottom" | "outerwear" | "dress" | "shoes" | "bag" | "accessory";

type ClothingItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  color: string;
  image: string;
  tags: string[];
};

type Occasion = "school" | "date" | "party" | "daily" | "casual";

type WeatherSnapshot = {
  city: string;
  temperatureC: number;
  condition: string;
  precipitationProbability?: number;
  source: "open-meteo" | "manual" | "demo";
};

type Outfit = {
  id: string;
  occasion: Occasion;
  itemIds: string[];
  mustWearItemIds: string[];
  weather: WeatherSnapshot;
  reason: string[];
  createdAt: string;
};
```

## 建議元件結構
- `src/components/SiteNavbar.tsx`
- `src/components/HeroSection.tsx`
- `src/components/WardrobePicker.tsx`
- `src/components/ClothingCard.tsx`
- `src/components/OccasionPicker.tsx`
- `src/components/WeatherPanel.tsx`
- `src/components/OutfitResult.tsx`
- `src/components/AddClothingModal.tsx`
- `src/components/FAQSection.tsx`
- `src/pages/HomePage.tsx`
- `src/pages/WardrobePage.tsx`
- `src/pages/SavedOutfitsPage.tsx`
- `src/services/outfitGenerator.ts`
- `src/services/weatherService.ts`
- `src/services/wardrobeStorage.ts`
- `src/styles/theme.css`

## 驗收條件
1. 使用者可以點選多件衣物，並能取消選取。
2. 使用者可以把指定單品設為必穿，生成後必須保留。
3. 使用者可以選擇五種場合之一。
4. 天氣資訊有載入/錯誤/手動備援狀態，且會影響推薦。
5. 按下生成後，畫面真的更新成一套搭配，不只是靜態示意圖。
6. 再生成會產生不同組合（在可用衣物足夠時）。
7. 可新增衣物並在重新整理後保留（localStorage）。
8. 可收藏穿搭並在收藏頁看到、刪除。
9. 全站無人物照片，沒有 App Store / Google Play 下載 CTA。
10. `npm run build` 成功，`npm run dev` 可正常啟動。

## 開發方式
請先檢查目前資料夾與既有程式碼，不要覆蓋使用者已有檔案。若資料夾是空的，依上述規格建立完整可執行 MVP。先完成核心穿搭流程，再補齊其他頁面。完成後列出修改檔案、啟動指令、目前尚未串接的服務與測試結果。
