import { useEffect, useRef } from 'react';
import { Collapse } from 'bootstrap';
const questions = [
  [
    '候選衣物與指定必穿有什麼不同？',
    '候選衣物會優先用於搭配；按下鎖頭設為必穿後，每套結果都會保留這件單品。候選不足時，系統只會從已登錄的衣櫥補搭，並標示「衣櫥補搭」。',
  ],
  [
    '這裡連接了真正的 AI 嗎？',
    '目前是可實際操作的本機規則式智慧搭配預覽，AI 服務尚未連線。系統會考慮場合、風格、天氣與指定單品；未來可透過後端串接 AI，瀏覽器不會保存秘密 API Key。',
  ],
  [
    '定位失敗或不想提供位置怎麼辦？',
    '你可以選擇城市、搜尋其他城市，或手動設定溫度與天氣。無法取得即時資料時會明確標示示範天氣，生成結果也會保留當時的資料來源。',
  ],
  [
    '我的照片與收藏會保存在哪裡？',
    '衣物照片、選擇、收藏與日曆保存在這個瀏覽器的本機儲存空間，不會上傳到 CLOSTIE 伺服器。清除網站資料或改用其他瀏覽器，資料不會跟著移轉。',
  ],
];
export function FAQSection() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const instances = [...root.current!.querySelectorAll('.accordion-collapse')].map(
      (element) => new Collapse(element, { toggle: false }),
    );
    return () => instances.forEach((instance) => instance.dispose());
  }, []);
  return (
    <section id="faq" className="faq-section" ref={root}>
      <div className="container row mx-auto align-items-center g-4">
        <div className="col-md-5">
          <span className="step-label">LESS NEW. MORE YOU.</span>
          <h2>
            最永續的衣服，
            <br />
            就是你衣櫥裡
            <br />
            <em>現有的那一件。</em>
          </h2>
          <span className="sustain-script">Fashion for a better tomorrow ♡</span>
        </div>
        <div className="col-md-7">
          <h3>常見問題</h3>
          <div className="accordion" id="faq-accordion">
            {questions.map(([question, answer], index) => (
              <div className="accordion-item" key={question}>
                <h4 className="accordion-header">
                  <button
                    type="button"
                    className="accordion-button collapsed"
                    data-bs-toggle="collapse"
                    data-bs-target={`#faq-${index}`}
                    aria-expanded="false"
                    aria-controls={`faq-${index}`}
                  >
                    {question}
                  </button>
                </h4>
                <div
                  className="accordion-collapse collapse"
                  id={`faq-${index}`}
                  data-bs-parent="#faq-accordion"
                >
                  <div className="accordion-body">{answer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
