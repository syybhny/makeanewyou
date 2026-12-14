import { ArrowUpRight, LockKeyhole, Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';
import { demoWardrobe } from '../data/wardrobe';
import { ClothingImage } from './ClothingImage';
import { homeContent, homeTypography } from '../config/homeContent';
export function HeroSection({ onStart }: { onStart: () => void }) {
  const previewItems = ['outerwear', 'top', 'dress', 'shoes']
    .map((category) => demoWardrobe.find((item) => item.category === category))
    .filter((item) => item !== undefined);
  return (
    <section
      className="home-hero"
      style={
        {
          '--home-title-font': homeTypography.titleFont,
          '--home-subtitle-font': homeTypography.subtitleFont,
          '--home-button-font': homeTypography.buttonFont,
          '--home-kicker-font': homeTypography.kickerFont,
          '--home-title-weight': homeTypography.titleWeight,
          '--home-title-style': homeTypography.titleStyle,
          '--home-title-scale': homeTypography.titleScale,
        } as CSSProperties
      }
    >
      <div className="hero-leopard" aria-hidden="true" />
      <div className="container row align-items-center mx-auto hero-row">
        <div className="col-lg-6 hero-copy">
          <span className="hero-kicker">
            <Sparkles size={13} /> {homeContent.kicker}
          </span>
          <div className="hero-wordmark" aria-hidden="true">
            Clostie
          </div>
          <h1>
            {homeContent.titleLine1}
            <br />
            {homeContent.titleLine2}
            <em>{homeContent.titleHighlight}</em>
          </h1>
          <p>{homeContent.subtitle}</p>
          <button type="button" className="btn hero-button" onClick={onStart}>
            {homeContent.buttonLabel} <ArrowUpRight size={18} />
          </button>
          <span className="hero-honesty">目前提供本機智慧搭配預覽，AI 服務尚未連線。</span>
        </div>
        <div className="col-lg-6 hero-preview" aria-label="瀏覽器版衣櫥工作區示意">
          <div className="browser-mockup">
            <div className="browser-bar">
              <span />
              <span />
              <span />
              <small>clostie / your daily inspiration</small>
              <LockKeyhole size={10} />
            </div>
            <div className="mockup-body">
              <div className="mockup-heading">
                <strong>CLOSTIE</strong>
                <span>YOUR CLOSET, REIMAGINED.</span>
              </div>
              <div className="mockup-content">
                <div>
                  <span className="mockup-label">我的靈感衣櫥</span>
                  <div className="mockup-items">
                    {previewItems.map((item) => (
                      <ClothingImage key={item.id} image={item.image} name={item.name} />
                    ))}
                  </div>
                </div>
                <div className="mockup-result">
                  <span>晴朗 · 24°C</span>
                  <strong>
                    Today’s
                    <br />
                    <em>little magic.</em>
                  </strong>
                  <div className="mockup-circle">
                    <Sparkles size={24} />
                  </div>
                  <small>
                    用你已有的，
                    <br />
                    穿出新的自己。
                  </small>
                </div>
              </div>
              <span className="mockup-foot">
                智慧搭配預覽 <span>✦</span> MADE FROM YOUR CLOSET
              </span>
            </div>
          </div>
          <span className="hero-sticker" aria-hidden="true">
            your closet
            <br />
            <em>has possibilities ♡</em>
          </span>
        </div>
      </div>
    </section>
  );
}
