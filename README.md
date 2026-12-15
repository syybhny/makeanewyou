# CLOSTIE

React + Vite + TypeScript + Bootstrap 5 的可操作衣櫥網站，依 `CODEX_BRIEF_CLOSTIE.md` 建立。

## 啟動

需要 Node.js 22.12+、24 或 26+（建議使用 LTS）。

```sh
npm install
npm run dev
```

開啟終端機顯示的網址，通常是 http://127.0.0.1:5173/ 。React 入口不可直接雙擊 `index.html` 開啟。

這台 Mac 原本沒有 Node.js，目前已在 `.tools/node` 準備官方 macOS ARM64 執行環境，並核對官方 SHA-256。可直接雙擊 `start-clostie.command`，或在專案中執行：

```sh
export PATH="$PWD/.tools/node/bin:$PATH"
npm run dev
```

`.tools` 與 `node_modules` 不納入版本控制；在其他電腦請自行安裝 Node.js 後執行 `npm ci`。

## 已完成的流程

- 系統預設衣物清單，可多選候選、分別鎖定必穿、分類篩選、搜尋與排序。
- 五種主要場合：上學、約會、派對、日常、休閒；另可選甜酷、辣妹、簡約、Y2K。
- 衣物新增／編輯／刪除；照片本機預覽、壓縮成 WebP 並存入 localStorage。JPG、PNG、WebP 最大輸入 8 MB。
- Open-Meteo 即時城市天氣、主動定位、其他城市搜尋、手動設定，以及載入／失敗／示範資料狀態。
- 本機混合模式生成：完整保留必穿、優先候選、必要時只從已登錄衣櫥補搭；明確標示單品來源。
- 炎熱時避開自動加入厚外套，低溫優先外套，14°C 以下有保暖外套時優先保暖；降雨考慮防水標籤。
- 再生成會避開最近 30 套組合；沒有其他可用組合時說明原因。指定衝突、衣櫥不完整皆有提示。
- 收藏／刪除／生成相似搭配，以及可切月份、選日期安排／修改／移除的穿搭日曆。
- 收藏保留單品 ID、照片快照、場合、風格、生成時間及當時天氣。刪除衣物後舊收藏仍保留紀錄，重新生成不會使用已刪除單品。
- FAQ、手機折疊導覽、資訊頁、鍵盤焦點及 reduced-motion 支援。

## 主要檔案

| 檔案                              | 用途                                           |
| --------------------------------- | ---------------------------------------------- |
| `src/App.tsx`                     | 網站路由、狀態、生成／收藏／排程操作           |
| `src/components/`                 | 選衣、場合、天氣、結果、上傳 Modal、導覽與 FAQ |
| `src/pages/`                      | 收藏與穿搭日曆                                 |
| `src/services/outfitGenerator.ts` | 本機規則式生成器與未來 AI 服務介面             |
| `src/services/wardrobeStorage.ts` | 有版本與基本驗證的 localStorage 存取           |
| `src/services/weatherService.ts`  | 天氣 API、城市搜尋與定位                       |
| `src/styles/theme.css`            | CLOSTIE 品牌與響應式樣式                       |
| `src/config/homeContent.ts`       | 可手動修改的首頁標題、副標題、按鈕及分頁標題   |
| `tests/`                          | 生成／儲存／天氣單元測試及瀏覽器流程測試       |

原本靜態入口保存為 `legacy-landing.html`，原有 `css/`、`js/`、`image/` 與 `page/` 亦予以保留。新 React 網站使用 `src/` 與 `public/assets/`，不載入舊 App 下載流程。

## 自己修改首頁標題

編輯 `src/config/homeContent.ts`，只需要修改引號內的文字：

```ts
titleLine1: '今天想穿什麼？',
titleLine2: '讓衣櫥給你',
titleHighlight: '新的靈感。',
```

`titleHighlight` 是粉紅色文字，不需要可填 `''`。同一個檔案也能修改 `subtitle` 副標題、`buttonLabel` 按鈕文字及 `pageTitle` 瀏覽器分頁標題。存檔後開發伺服器會更新，若使用 `dist/` 部署，修改後需重新執行 `npm run build`。

## 自己選擇首頁字體

同樣編輯 `src/config/homeContent.ts` 底下的 `homeTypography`，例如：

```ts
titleFont: fontOptions.kai,       // 主標題：楷體
subtitleFont: fontOptions.sans,   // 副標題：黑體
buttonFont: fontOptions.rounded,  // 按鈕：圓體
kickerFont: fontOptions.times,    // 上方英文小字：襯線體
titleWeight: 700,                // 粗細：400 正常、700 粗體
titleStyle: 'normal',            // 改成 'italic' 可使用斜體
titleScale: 1.1,                 // 桌面、平板與手機字級一起放大 10%
```

可選 `fontOptions.sans` 黑體、`serif` 明體、`kai` 楷體、`rounded` 圓體、`handwriting` 手寫體及 `times` 英文襯線體。也能直接填完整字型名稱，例如 `titleFont: '"我的字型名稱", sans-serif'`。字型需已安裝在瀏覽者電腦，未安裝時會使用備用字型；設定不會自動下載字型。粉紅色文字會跟隨主標題字體。

## 自己增加預設衣物

編輯 `src/data/wardrobe.ts`，圖片放在 `public/assets/`，但資料中的網址應寫 `/assets/檔名.jpg`，不要包含 `public`。支援 JPG、PNG、WebP、SVG，以及含空格、中文或重音字母的檔名；請保留原始檔名拼字。每件衣物的 `id` 需唯一。

在 `src/data/wardrobe.ts` 加入新的唯一 `id` 後，開發伺服器會將新系統單品同步到目前衣櫥；重新整理也會同步，不需要清除瀏覽器資料或改用無痕。既有衣物編輯、上傳、候選、必穿、收藏及日曆都會保留；已同步過並刪除的單品不會反覆出現。已部署的網站仍需重新建置、部署後才會收到新清單。

要更新公開網站，需將清單和圖片一起提交、推送到 GitHub；只在電腦上存檔會更新本機開發網站。新增預設衣物後，在專案資料夾執行：

```sh
git add src/data/wardrobe.ts public/assets/
git commit -m "Update wardrobe catalogue"
git push origin main
```

等 GitHub Actions 的部署成功後，重新整理公開網站即可收到新系統品項；不需要清除自己的衣櫥、收藏或瀏覽器資料。

首頁清單可上下捲動，也可按「展開全部 N 件衣物」顯示完整內容；「我的衣櫥」預設顯示全部。只把圖片放進資料夾不會自動建立衣物，仍需在清單新增資料，或使用「新增衣物」上傳。未選照片時，分類示意圖由介面直接繪製，不依賴額外圖片檔。測試資料已與預設清單分開，增減預設衣物不會讓既有流程測試因固定單品 ID 而失效。

## 服務與資料範圍

目前是**本機規則式智慧搭配預覽**，沒有宣稱已串接真實 AI。日後可實作 `OutfitGenerator` 介面，經後端代理呼叫 AI；前端沒有秘密 API Key。後端回傳仍應驗證單品 ID、必穿保留與衣櫥所有權。

尚未串接帳號、資料庫、雲端同步、付費或客服系統。衣物與收藏只保存在目前瀏覽器。清除網站資料、改用無痕模式或更換瀏覽器，紀錄不會自動移轉。本機空間不足時會明確報錯，並保留原資料，不會假裝儲存成功。

預設天氣為明確標示的 24°C 示範資料；城市 API 成功後才標示即時天氣。定位只在使用者按下按鈕時請求。天氣接入依 [Open-Meteo Weather API](https://open-meteo.com/en/docs) 與 [Geocoding API](https://open-meteo.com/en/docs/geocoding-api)；日期／日曆顯示採 Asia/Taipei。

衣物素材來自提供設計圖的單品區域及專案 SVG 示意素材，無人物照片。新增衣物時可換成自己的實拍照片。

## GitHub Pages 部署

專案儲存庫：<https://github.com/syybhny/makeanewyou>。公開網站：<https://syybhny.github.io/makeanewyou/>。

GitHub Pages 使用 GitHub Actions 作為發布來源。推送到 `main` 後，`.github/workflows/deploy.yml` 會自動安裝依賴、執行單元測試、建置並部署 `dist/`；可在儲存庫的 Actions 頁確認發布結果。日後修改標題、字體或預設衣物，提交並推送後即可更新網站。

建置與發布分為兩個工作，先完成上傳，再確認本次建置檔已能查詢到，才開始發布；若 GitHub 暫時查不到剛上傳的檔案，會每 5 秒重試確認，最多 6 次。

工作流程會從 Pages 設定取得子目錄，透過 `VITE_BASE_PATH` 設定建置網址；衣物、品牌圖片與背景均支援 `/makeanewyou/` 路徑。本機開發維持根目錄，儲存的衣物圖片路徑不需改動。

若要在本機預覽 Pages 建置：

```sh
VITE_BASE_PATH=/makeanewyou/ npm run build
VITE_BASE_PATH=/makeanewyou/ npm run preview
```

開啟 `http://localhost:4173/makeanewyou/`。公開網站的衣櫥與收藏仍儲存在各訪客自己的瀏覽器，本機開發網址的資料不會自動移轉到公開網址。

## 建置與驗證

```sh
npm run build
npm run preview
npm test
npm run test:e2e
```

瀏覽器測試使用已安裝的 Google Chrome，不另下載 Chromium；若環境沒有 Chrome，請先安裝，或調整 `playwright.config.ts` 的 channel。

測試中的天氣回應有刻意模擬成功、503 錯誤及拒絕定位，並另實際驗證 Open-Meteo 的真實回傳格式。正式建置輸出在 `dist/`。
