import { Orbit, BookOpen, GitCompareArrows, Moon, Sun } from 'lucide-react';
import { buildHashUrl, useApp } from '../state/AppContext';

const NAV_ITEMS = [
  { id: 'overview', label: '概览' },
  { id: 'library', label: '文献库' },
] as const;

export function Header() {
  const { route, audienceMode, setAudienceMode, glossaryEnabled, setGlossaryEnabled, theme, setTheme } = useApp();
  const activeNav = route.page === 'paper' ? 'library' : route.page;

  return (
    <header className="site-header">
      <div className="header-inner">
        <a href={buildHashUrl('overview')} className="brand-mark">
          <span className="brand-glyph"><Orbit size={24} strokeWidth={1.5} aria-hidden="true" /></span>
          <span className="brand-title">A4 <span>光学透视 AR</span></span>
        </a>
        <nav className="primary-nav" aria-label="站点导航">
          {NAV_ITEMS.map(({ id, label }) => (
            <a key={id} href={buildHashUrl(id)} className="nav-link" aria-current={activeNav === id ? 'page' : undefined}>{label}</a>
          ))}
          <a href={buildHashUrl('compare')} className="nav-link nav-secondary" aria-current={activeNav === 'compare' ? 'page' : undefined}>
            <GitCompareArrows size={15} aria-hidden="true" /> 实验对比
          </a>
        </nav>
        <div className="header-controls">
          <div className="segmented" role="group" aria-label="阅读视角">
            <button type="button" className="segmented-btn" aria-pressed={audienceMode === 'enterprise'} onClick={() => setAudienceMode('enterprise')}>设计视角</button>
            <button type="button" className="segmented-btn" aria-pressed={audienceMode === 'research'} onClick={() => setAudienceMode('research')}>研究视角</button>
          </div>
          <button type="button" className="btn btn-icon" aria-pressed={glossaryEnabled} onClick={() => setGlossaryEnabled(!glossaryEnabled)} aria-label="术语提示" title="术语提示">
            <BookOpen size={16} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-icon" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'} title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}>
            {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
