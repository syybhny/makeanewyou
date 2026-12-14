/**
 * 首頁文字與字體設定：修改設定後存檔，重新整理網頁即可。
 * 保留每行最後的逗號；不用修改 HeroSection.tsx 或 index.html。
 */
export const homeContent = {
  pageTitle: '衣櫥靈感好龜龜', // 瀏覽器分頁標題（後面會自動加上「｜CLOSTIE」）
  titleLine1: '省下穿什麼的煩惱', // 主標題第一行
  titleLine2: '發現更多穿搭', // 主標題第二行的一般文字
  titleHighlight: '可能。', // 第二行的粉紅色文字；不需要時可改成 ''
  subtitle: '選擇衣櫥裡的單品與今日場合，剩下交給 CLOSTIE。', // 副標題
  buttonLabel: '開始我的搭配', // 首頁主要按鈕文字
  kicker: 'YOUR CLOSET BESTIE', // 標題上方的小字
};

/** 可選字體：字型需已安裝於瀏覽者電腦；未安裝時會自動使用後面的備用字型。 */
export const fontOptions = {
  sans: '"PingFang TC", "Microsoft JhengHei", Arial, sans-serif', // 黑體
  serif: '"Songti TC", "Noto Serif TC", "PMingLiU", serif', // 明體／宋體
  kai: '"BiauKai", "DFKai-SB", "KaiTi", serif', // 楷體／標楷體
  rounded: '"Yuanti TC", "Hiragino Maru Gothic ProN", "YouYuan", "PingFang TC", sans-serif', // 圓體
  handwriting: '"Snell Roundhand", "Brush Script MT", "BiauKai", cursive', // 英文手寫／中文楷體
  times: '"Times New Roman", "Songti TC", serif', // 英文襯線體
};

/**
 * 自己選字體：例如將 titleFont 改成 fontOptions.kai，主標題就會使用楷體。
 * 也可直接輸入自己的字型，例如 titleFont: '"我的字型名稱", sans-serif'。
 */
export const homeTypography = {
  titleFont: fontOptions.serif, // 主標題字體（含粉紅色文字）
  subtitleFont: fontOptions.sans, // 副標題字體
  buttonFont: fontOptions.sans, // 按鈕字體
  kickerFont: fontOptions.sans, // 標題上方小字的字體
  titleWeight: 700, // 粗細：400 正常、500 中等、700 粗體（100～900）
  titleStyle: 'normal', // normal 正常、italic 斜體
  titleScale: 1, // 字級倍率：1 原大小、1.2 放大 20%、0.9 縮小 10%；手機也會按比例調整
};
