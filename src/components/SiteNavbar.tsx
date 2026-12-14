import { useEffect, useRef } from 'react';
import { Collapse } from 'bootstrap';
import { Menu, Sparkles } from 'lucide-react';
import { resolveImageSource } from '../utils/imageSource';
export type Route = 'home' | 'wardrobe' | 'saved' | 'calendar' | 'privacy' | 'terms' | 'contact';
export type Navigate = (route: Route, anchor?: string) => void;
export function SiteNavbar({
  route,
  navigate,
  count,
}: {
  route: Route;
  navigate: Navigate;
  count: number;
}) {
  const element = useRef<HTMLDivElement>(null);
  const collapse = useRef<Collapse | null>(null);
  useEffect(() => {
    collapse.current = new Collapse(element.current!, { toggle: false });
    return () => collapse.current?.dispose();
  }, []);
  const go: Navigate = (next, anchor) => {
    const node = element.current!;
    if (node.classList.contains('show') && matchMedia('(max-width: 767.98px)').matches) {
      node.addEventListener('hidden.bs.collapse', () => navigate(next, anchor), { once: true });
      collapse.current?.hide();
    } else navigate(next, anchor);
  };
  return (
    <header className="site-header">
      <nav className="navbar navbar-expand-md container" aria-label="主要導覽">
        <a
          className="navbar-brand"
          href="#/home"
          onClick={(event) => {
            event.preventDefault();
            go('home');
          }}
        >
          <img
            className="brand-bow"
            src={resolveImageSource('/assets/bow.svg')}
            alt=""
            aria-hidden="true"
          />
          <span>CLOSTIE</span>
        </a>
        <button
          type="button"
          className="navbar-toggler"
          data-bs-toggle="collapse"
          data-bs-target="#main-nav"
          aria-controls="main-nav"
          aria-expanded="false"
          aria-label="開啟導覽選單"
        >
          <Menu size={22} />
        </button>
        <div className="collapse navbar-collapse" id="main-nav" ref={element}>
          <ul className="navbar-nav ms-auto align-items-md-center">
            {(
              [
                ['home', '首頁'],
                ['wardrobe', '我的衣櫥'],
                ['calendar', '穿搭日曆'],
                ['saved', `收藏穿搭${count ? ` ${count}` : ''}`],
              ] as [Route, string][]
            ).map(([value, label]) => (
              <li className="nav-item" key={value}>
                <a
                  className={`nav-link ${route === value ? 'active' : ''}`}
                  href={`#/${value}`}
                  aria-current={route === value ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    go(value);
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
            <li className="nav-item">
              <a
                className="nav-link"
                href="#/home"
                onClick={(event) => {
                  event.preventDefault();
                  go('home', 'faq');
                }}
              >
                常見問題
              </a>
            </li>
            <li className="nav-item">
              <button
                className="btn btn-brand nav-cta"
                type="button"
                onClick={() => go('home', 'workspace')}
              >
                開始搭配 <Sparkles size={13} />
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
