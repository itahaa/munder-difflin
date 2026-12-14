/**
 * Theme values for the surfaces that CANNOT read CSS.
 *
 * xterm, Monaco and CodeMirror all take literal colours: they paint to a canvas
 * or build their own stylesheet, so `var(--cth-*)` is not available to them.
 * Every one of them therefore RE-STATED the palette as hex literals, and
 * PtyTerminalView's own comment records what that costs — its dark set was left
 * on the pre-readability ramp after tokens.css moved, so every terminal sat a
 * visible step apart from the panel holding it until someone noticed.
 *
 * This module removes that whole class of bug: instead of re-stating the values,
 * it READS THE RESOLVED TOKENS back off <html> with getComputedStyle. The theme
 * attribute is stamped there by design/theme.ts, so one read gives the correct
 * answer for whichever theme is live, and the values can never drift from
 * tokens.css again.
 *
 * WHAT IS STILL LITERAL, AND WHY. The sixteen ANSI slots are not ours: they are
 * what a PROGRAM asks for when it prints in colour, so they are tuned for
 * legibility against the ground rather than chosen from our palette. They stay
 * as a table, keyed by theme.
 */
import type { AppTheme } from './theme';

/** Read resolved `--cth-*` values off <html>. Falls back when the DOM is absent
 *  (tests, SSR) or a token is undefined, so a caller always gets a usable colour. */
export function readTokens<K extends string>(map: Record<K, string>, fallback: Record<K, string>): Record<K, string> {
  let cs: CSSStyleDeclaration | null = null;
  try { cs = getComputedStyle(document.documentElement); } catch { /* no DOM */ }
  const out = {} as Record<K, string>;
  for (const key of Object.keys(map) as K[]) {
    const v = cs?.getPropertyValue(map[key]).trim();
    out[key] = v || fallback[key];
  }
  return out;
}

/** The surface half of a terminal/editor theme — always token-derived. */
const SURFACE_TOKENS = {
  background:          '--cth-paper-100',
  foreground:          '--cth-ink-900',
  selectionBackground: '--cth-cream-200',
  border:              '--cth-ink-300',
  dim:                 '--cth-ink-500',
  gutter:              '--cth-cream-100',
  lineHighlight:       '--cth-cream-200',
  cursor:              '--cth-coral'
} as const;

const SURFACE_FALLBACK = {
  background: '#0E131D', foreground: '#EEF2F8', selectionBackground: '#20293D',
  border: '#374561', dim: '#7E8DA6', gutter: '#111622', lineHighlight: '#171E2E',
  cursor: '#818CF8'
};

export type Surface = Record<keyof typeof SURFACE_TOKENS, string>;

export function readSurface(): Surface {
  return readTokens(SURFACE_TOKENS, SURFACE_FALLBACK);
}

/** The sixteen ANSI slots. */
export interface AnsiSet {
  black: string; red: string; green: string; yellow: string;
  blue: string; magenta: string; cyan: string; white: string;
  brightBlack: string; brightRed: string; brightGreen: string; brightYellow: string;
  brightBlue: string; brightMagenta: string; brightCyan: string; brightWhite: string;
}

/* Office light — readable dark inks on Clean Light Studio */
const OFFICE_LIGHT: AnsiSet = {
  black: '#0F172A', red: '#DC2626', green: '#059669', yellow: '#B45309',
  blue: '#2563EB', magenta: '#7C3AED', cyan: '#0891B2', white: '#334155',
  brightBlack: '#64748B', brightRed: '#EF4444', brightGreen: '#10B981',
  brightYellow: '#D97706', brightBlue: '#3B82F6', brightMagenta: '#8B5CF6',
  brightCyan: '#06B6D4', brightWhite: '#0F172A'
};

/* Modern Dark Studio ANSI palette */
const OFFICE_DARK: AnsiSet = {
  black: '#151C2B', red: '#F87171', green: '#34D399', yellow: '#F5B749',
  blue: '#38BDF8', magenta: '#A78BFA', cyan: '#2DD4BF', white: '#E2E8F0',
  brightBlack: '#7E8DA6', brightRed: '#FCA5A5', brightGreen: '#6EE7B7',
  brightYellow: '#FCD34D', brightBlue: '#7DD3FC', brightMagenta: '#C4B5FD',
  brightCyan: '#5EEAD4', brightWhite: '#F8FAFC'
};

const ANSI: Record<AppTheme, AnsiSet> = { light: OFFICE_LIGHT, dark: OFFICE_DARK };

export function ansiFor(theme: AppTheme): AnsiSet {
  return ANSI[theme];
}

/**
 * The ANSI table for one engine's terminal. Grok's themes paint their whole
 * background with a palette slot, not a colour of their own: its light theme
 * (grokday) fills with slot 15, bright white, and writes its text in slots 0,
 * 7 and 8 (Grok 1.0.41, measured 24 Sep 2026). The light table above maps
 * slot 15 to a dark ink so white text stays readable on cream, which turned
 * Grok's light background near black: the founder's "Grok is still black in
 * light mode" after GROK_THEME=grokday was already set. For a Grok pane in the
 * light theme, slot 15 is the terminal's own background instead, so grokday
 * fills with the same colour as the pane and its dark text reads as it should.
 * Every other engine keeps the table unchanged.
 */
export function ansiForProvider(theme: AppTheme, provider: string | undefined, background: string): AnsiSet {
  const base = ansiFor(theme);
  if (provider === 'grok' && theme === 'light') return { ...base, brightWhite: background };
  return base;
}

/** A complete xterm theme: token-derived surface + the ANSI table. */
export function xtermTheme(theme: AppTheme, provider?: string) {
  const s = readSurface();
  return {
    background: s.background,
    foreground: s.foreground,
    cursor: s.cursor,
    cursorAccent: s.background,
    selectionBackground: s.selectionBackground,
    selectionForeground: s.foreground,
    ...ansiForProvider(theme, provider, s.background)
  };
}
