import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { isComparable } from '../dataLoader';
import type { AudienceMode, RoutePage, ThemeMode } from '../types';

export interface ParsedRoute {
  page: RoutePage;
  paperKey: string | null;
  params: URLSearchParams;
}

function parseHash(): ParsedRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/overview';
  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const first = segments[0] || 'overview';
  const params = new URLSearchParams(queryPart);

  if (first === 'library') return { page: 'library', paperKey: null, params };
  if (first === 'paper' && segments[1]) {
    return { page: 'paper', paperKey: segments[1].toUpperCase(), params };
  }
  if (first === 'teams') params.set('mode', 'teams');
  if (first === 'compare') return { page: 'compare', paperKey: null, params };
  return { page: 'overview', paperKey: null, params };
}

export function buildHashUrl(
  page: RoutePage,
  options?: { paperKey?: string; params?: Record<string, string | null | undefined> }
): string {
  const basePath = page === 'paper' && options?.paperKey ? `/paper/${options.paperKey}` : `/${page}`;
  if (!options?.params) return `#${basePath}`;
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(options.params)) {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, v);
    }
  }
  const qs = sp.toString();
  return qs ? `#${basePath}?${qs}` : `#${basePath}`;
}

interface AppContextValue {
  route: ParsedRoute;
  navigate: (
    page: RoutePage,
    options?: { paperKey?: string; params?: Record<string, string | null | undefined>; replace?: boolean }
  ) => void;
  audienceMode: AudienceMode;
  setAudienceMode: (mode: AudienceMode) => void;
  glossaryEnabled: boolean;
  setGlossaryEnabled: (enabled: boolean) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  compareKeys: string[];
  toggleCompareKey: (key: string) => void;
  setCompareKeys: (keys: string[]) => void;
  clearCompareKeys: () => void;
  quickPeekKey: string | null;
  quickPeekKeys: string[];
  setQuickPeekKey: (key: string | null, list?: string[]) => void;
  statusNotice: string | null;
  notify: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_AUDIENCE = 'a4hub_audience_mode';
const STORAGE_GLOSSARY = 'a4hub_glossary_enabled';
const STORAGE_THEME = 'a4hub_theme';
const STORAGE_COMPARE = 'a4hub_compare_keys';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHash());
  const returnPosition = useRef<{ from: string; back: string | null; top: number }>();
  const overviewMode = route.page === 'overview' ? route.params.get('mode') : null;

  const [audienceMode, setAudienceModeState] = useState<AudienceMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUDIENCE);
      return saved === 'research' ? 'research' : 'enterprise';
    } catch {
      return 'enterprise';
    }
  });

  const [glossaryEnabled, setGlossaryEnabledState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_GLOSSARY);
      return saved === 'false' ? false : true;
    } catch {
      return true;
    }
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [compareKeys, setCompareKeysState] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPARE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return Array.from(new Set<string>(parsed.filter(isComparable))).slice(0, 4);
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [peek, setPeek] = useState<{ key: string | null; keys: string[] }>({ key: null, keys: [] });
  const setQuickPeekKey = useCallback((key: string | null, list?: string[]) => {
    setPeek((previous) => ({ key, keys: list ?? (key ? previous.keys : []) }));
  }, []);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setStatusNotice(msg);
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    const canonicalizeTeams = () => {
      if (!/^#\/?teams\/?(?:\?|$)/.test(window.location.hash)) return;
      const { params } = parseHash();
      window.history.replaceState(window.history.state, '', '#/overview?' + params.toString());
    };
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const onHashChange = (event: HashChangeEvent) => {
      const from = new URL(event.oldURL).hash || '#/overview';
      if (/^#\/(library|overview)(\?|$)/.test(from) && window.location.hash.startsWith('#/paper/')) {
        const back = parseHash().params.get('back');
        returnPosition.current = { from, back, top: window.scrollY };
      }
      canonicalizeTeams();
      setRoute(parseHash());
    };
    canonicalizeTeams();
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.history.scrollRestoration = restoration;
    };
  }, []);

  useLayoutEffect(() => {
    setQuickPeekKey(null);
    const position = returnPosition.current;
    const hash = window.location.hash || '#/overview';
    const returning = position && (position.from === hash || position.back === hash);
    window.scrollTo({ top: returning ? position.top : 0, left: 0, behavior: 'instant' });
    if (returning) returnPosition.current = undefined;
  }, [route.page, route.paperKey, overviewMode, setQuickPeekKey]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#080c15' : '#f4f6fa');
    }
  }, [theme]);

  const setAudienceMode = useCallback((mode: AudienceMode) => {
    setAudienceModeState(mode);
    try {
      localStorage.setItem(STORAGE_AUDIENCE, mode);
    } catch {
      // ignore
    }
  }, []);

  const setGlossaryEnabled = useCallback((enabled: boolean) => {
    setGlossaryEnabledState(enabled);
    try {
      localStorage.setItem(STORAGE_GLOSSARY, String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_THEME, next);
    } catch {
      // ignore
    }
  }, []);

  const setCompareKeys = useCallback((keys: string[]) => {
    const unique = Array.from(new Set(keys.filter(isComparable))).slice(0, 4);
    setCompareKeysState(unique);
    try {
      localStorage.setItem(STORAGE_COMPARE, JSON.stringify(unique));
    } catch {
      // ignore
    }
  }, []);

  const toggleCompareKey = useCallback(
    (key: string) => {
      if (compareKeys.includes(key)) {
        setCompareKeys(compareKeys.filter((item) => item !== key));
        notify('已移出对比');
      } else if (compareKeys.length >= 4) {
        notify('最多对比 4 篇文献，请先移出一篇');
      } else {
        setCompareKeys([...compareKeys, key]);
        notify(`已加入对比 · ${compareKeys.length + 1}/4`);
      }
    },
    [compareKeys, notify, setCompareKeys]
  );

  const clearCompareKeys = useCallback(() => {
    setCompareKeys([]);
  }, [setCompareKeys]);

  const navigate = useCallback(
    (
      page: RoutePage,
      options?: { paperKey?: string; params?: Record<string, string | null | undefined>; replace?: boolean }
    ) => {
      const nextHash = buildHashUrl(page, options);
      if (options?.replace) {
        window.history.replaceState(null, '', nextHash);
        setRoute(parseHash());
      } else {
        window.location.hash = nextHash;
      }
    },
    []
  );

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      navigate,
      audienceMode,
      setAudienceMode,
      glossaryEnabled,
      setGlossaryEnabled,
      theme,
      setTheme,
      compareKeys,
      toggleCompareKey,
      setCompareKeys,
      clearCompareKeys,
      quickPeekKey: peek.key,
      quickPeekKeys: peek.keys,
      setQuickPeekKey,
      statusNotice,
      notify,
    }),
    [
      route,
      navigate,
      audienceMode,
      setAudienceMode,
      glossaryEnabled,
      setGlossaryEnabled,
      theme,
      setTheme,
      compareKeys,
      toggleCompareKey,
      setCompareKeys,
      clearCompareKeys,
      peek,
      statusNotice,
      notify,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
