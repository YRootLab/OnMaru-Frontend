'use client';






import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useLayoutEffect,
  type ReactNode,
} from 'react'
import { ThemeProvider as EmotionThemeProvider, Global, css } from '@emotion/react'
import {
  lightTheme,
  darkTheme,
  typographyRole,
  type ColorMode,
  type ThemePreference,
  type OnmaruTheme,
 fontSize, } from './tokens';
import { resolveTimeAwareSystemMode } from './timeTheme';

const STORAGE_KEY = 'onmaru-color-mode'






interface OnmaruThemeContextValue {
  theme:      OnmaruTheme

  mode:       ColorMode

  preference: ThemePreference
  toggleMode: () => void
  setMode:    (preference: ThemePreference) => void
}

const OnmaruThemeContext = createContext<OnmaruThemeContextValue | null>(null)






const createGlobalStyles = (theme: OnmaruTheme, mode: ColorMode) => css`
  ${theme.typography.fontFaces.dohyun}

  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-size: ${fontSize.base};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  body {
    font-family:      ${theme.typography.fontFamily.sans};
    font-size:        ${theme.typography.fontSize.base};
    font-weight:      ${theme.typography.fontWeight.regular};
    line-height:      ${theme.typography.lineHeight.normal};
    color:            ${theme.colors.text.primary};
    background-color: ${theme.colors.bg.app};
    transition:
      background-color 0.30s ease,
      color            0.30s ease;
  }

  button, input, textarea, select, optgroup {
    font-family: inherit;
  }


  /* The server-rendered light :root rule stays in the page after hydration, so the active mode must outrank it. */
  :root, :root[data-theme='${mode}'] {
    --font-sans:   ${theme.typography.fontFamily.sans};
    --font-mono:   ${theme.typography.fontFamily.mono};
    --font-dohyun: ${theme.typography.fontFamily.dohyun};

    --radius-xs:   ${theme.borderRadius.xs};
    --radius-sm:   ${theme.borderRadius.sm};
    --radius-md:   ${theme.borderRadius.md};
    --radius-lg:   ${theme.borderRadius.lg};
    --radius-xl:   ${theme.borderRadius.xl};
    --radius-2xl:  ${theme.borderRadius['2xl']};
    --radius-full: ${theme.borderRadius.full};

    --type-card-title: ${typographyRole.cardTitle.fontSize};
    --type-body:       ${typographyRole.body.fontSize};
    --type-body-sm:    ${typographyRole.bodySm.fontSize};
    --type-caption:    ${typographyRole.caption.fontSize};
    --type-label:      ${typographyRole.label.fontSize};

    --color-bg-app:      ${theme.colors.bg.app};
    --color-bg-surface:  ${theme.colors.bg.surface};
    --color-bg-card:     ${theme.colors.bg.card};
    --color-bg-elevated: ${theme.colors.bg.elevated};

    --shadow-sm:         ${theme.shadow.sm};
    --shadow-md:         ${theme.shadow.md};
    --shadow-lg:         ${theme.shadow.lg};
    --shadow-xl:         ${theme.shadow.xl};
    --shadow-modal:      ${theme.shadow.modal};
    --shadow-card-inset: ${theme.shadow.inset};


    --color-border-subtle:  ${theme.colors.border.subtle};
    --color-border-default: ${theme.colors.border.default};


    --color-text-primary:   ${theme.colors.text.primary};
    --color-text-secondary: ${theme.colors.text.secondary};
    --color-text-muted:     ${theme.colors.text.muted};


    --color-action-primary:         ${theme.colors.action.primary};
    --color-action-primary-hover:   ${theme.colors.action.primaryHover};
    --color-action-primary-pressed: ${theme.colors.action.primaryPressed};
    /* Orange that stays readable as small text on cards and tints. */
    --color-action-primary-text:    ${mode === 'dark' ? theme.colors.action.primaryHover : theme.colors.action.primaryPressed};
    --color-action-primary-bg:      ${theme.colors.action.primaryBg};
    --color-action-primary-subtle:  ${theme.colors.action.primarySubtle};

    --color-action-secondary:         ${theme.colors.action.secondary};
    --color-action-secondary-hover:   ${theme.colors.action.secondaryHover};
    --color-action-secondary-pressed: ${theme.colors.action.secondaryPressed};
    --color-action-secondary-bg:      ${theme.colors.action.secondaryBg};
    --color-action-secondary-subtle:  ${theme.colors.action.secondarySubtle};


    --color-nav-primary:         ${theme.colors.nav.primary};
    --color-nav-primary-hover:   ${theme.colors.nav.primaryHover};
    --color-nav-primary-pressed: ${theme.colors.nav.primaryPressed};
    --color-nav-primary-bg:      ${theme.colors.nav.primaryBg};

    --color-pin-location:        ${theme.colors.pin.location};
    --color-pin-active:          ${theme.colors.pin.active};

    --color-progress-bar:        ${theme.colors.progress.bar};
    --color-gauge-fill:          ${theme.colors.progress.gauge};


    --color-badge-star:       ${theme.colors.badge.star};
    --color-badge-star-text:  ${theme.colors.badge.starText};
    --color-badge-star-bg:    ${theme.colors.badge.starBg};


    --color-docent-primary:        ${theme.colors.docent.primary};
    --color-docent-primary-hover:  ${theme.colors.docent.primaryHover};
    --color-docent-primary-bg:     ${theme.colors.docent.primaryBg};


    --color-info-primary:        ${theme.colors.info.primary};
    --color-info-primary-hover:  ${theme.colors.info.primaryHover};
    --color-info-primary-bg:     ${theme.colors.info.primaryBg};


    --color-metaball-core:    ${theme.colors.metaball.core};
    --color-metaball-spread1: ${theme.colors.metaball.spread1};
    --color-metaball-spread2: ${theme.colors.metaball.spread2};
    --color-metaball-accent1: ${theme.colors.metaball.accent1};
    --color-metaball-accent2: ${theme.colors.metaball.accent2};


    --layout-max-width: ${theme.layout.maxWidth};
    --layout-margin: ${theme.layout.margin.sm};
    --layout-padding: ${theme.layout.padding.sm};
    --layout-gutter: ${theme.layout.gutter.sm};
    --layout-columns: ${theme.layout.columns.sm};

    @media (min-width: ${theme.breakpoints.sm}) {
      --layout-margin: ${theme.layout.margin.md};
      --layout-padding: ${theme.layout.padding.md};
      --layout-gutter: ${theme.layout.gutter.md};
      --layout-columns: ${theme.layout.columns.md};
    }

    @media (min-width: ${theme.breakpoints.lg}) {
      --layout-margin: ${theme.layout.margin.lg};
      --layout-padding: ${theme.layout.padding.lg};
      --layout-gutter: ${theme.layout.gutter.lg};
      --layout-columns: ${theme.layout.columns.lg};
    }
  }




  h1, h2, h3, h4, h5, h6 {
    font-family:  ${theme.typography.fontFamily.sans};
    line-height:  ${theme.typography.lineHeight.tight};
    color:        var(--color-text-primary);
  }

  h1, h2 {
    font-weight:    ${theme.typography.fontWeight.light};
    letter-spacing: -0.02em;
  }

  h3, h4 {
    font-weight:    ${theme.typography.fontWeight.regular};
    letter-spacing: -0.015em;
  }

  h5, h6 {
    font-weight: ${theme.typography.fontWeight.medium};
  }

  a {
    color:           ${theme.colors.action.primary};
    text-decoration: none;
    transition:      ${theme.transition.fast};

    &:hover {
      color: ${theme.colors.action.primaryHover};
    }
  }

  code, pre, kbd {
    font-family: ${theme.typography.fontFamily.sans};
    font-size:   0.875em;
  }


  ::-webkit-scrollbar        { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track  { background: transparent; }
  ::-webkit-scrollbar-thumb  {
    background:    ${theme.colors.border.default};
    border-radius: ${theme.borderRadius.full};
  }
  ::-webkit-scrollbar-thumb:hover {
    background: ${theme.colors.neutral.subtle};
  }


  :focus-visible {
    outline:        2px solid ${theme.colors.action.primary};
    outline-offset: 2px;
    border-radius:  ${theme.borderRadius.sm};
  }


  ::selection {
    background-color: ${theme.colors.action.primaryBg};
    color:            ${theme.colors.action.primaryPressed};
  }
`






interface OnmaruThemeProviderProps {
  children:     ReactNode
  defaultMode?: ThemePreference
}

function readStoredPreference(fallback: ThemePreference): ThemePreference {
  if (typeof window === 'undefined') return fallback
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  return fallback
}

function systemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function localHour(): number {
  if (typeof window === 'undefined') return 12
  return new Date().getHours()
}

export function OnmaruThemeProvider({
  children,
  defaultMode = 'system',
}: OnmaruThemeProviderProps) {




  const [preference, setPreferenceState] = useState<ThemePreference>(defaultMode)
  const [isSystemDark, setIsSystemDark] = useState(false)
  const [hour, setHour] = useState(12)
  const [resolved, setResolved] = useState(false)

  useLayoutEffect(() => {
    setPreferenceState(readStoredPreference(defaultMode))
    setIsSystemDark(systemPrefersDark())
    setHour(localHour())
    setResolved(true)
  }, [defaultMode])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => setIsSystemDark(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setHour(localHour()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const mode: ColorMode =
    preference === 'system'
      ? resolveTimeAwareSystemMode({ hour, prefersDark: isSystemDark })
      : preference
  const theme = mode === 'dark' ? darkTheme : lightTheme

  const setMode = useCallback((next: ThemePreference) => {
    setPreferenceState(next)
    localStorage.setItem(STORAGE_KEY, next)
  }, [])


  const toggleMode = useCallback(() => {
    const order: ThemePreference[] = ['light', 'dark', 'system']
    const next = order[(order.indexOf(preference) + 1) % order.length]
    setMode(next)
  }, [preference, setMode])


  useLayoutEffect(() => {
    if (resolved && document.documentElement.dataset.theme !== mode) {
      document.documentElement.dataset.theme = mode
    }
  }, [mode, resolved])

  return (
    <OnmaruThemeContext.Provider value={{ theme, mode, preference, toggleMode, setMode }}>
      <EmotionThemeProvider theme={theme}>
        <Global styles={createGlobalStyles(theme, mode)} />
        {children}
      </EmotionThemeProvider>
    </OnmaruThemeContext.Provider>
  )
}






export function useOnmaruTheme() {
  const ctx = useContext(OnmaruThemeContext)
  if (!ctx) {
    throw new Error('useOnmaruTheme must be used inside <OnmaruThemeProvider>')
  }
  return ctx
}


export { useTheme } from '@emotion/react'
