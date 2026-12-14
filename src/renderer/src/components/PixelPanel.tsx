import { CSSProperties, ReactNode } from 'react';
import { AccentColorName } from '@/design/tokens';

type Variant = 'default' | 'inset' | 'active' | 'terminal' | 'dialog';

export interface PixelPanelProps {
  variant?: Variant;
  title?: string;
  accent?: AccentColorName;
  children?: ReactNode;
  style?: CSSProperties;
  className?: string;
  noPadding?: boolean;
}

const borderByVariant: Record<Variant, string> = {
  default:  'var(--cth-panel-border)',
  inset:    'var(--cth-panel-border-inset)',
  active:   'var(--cth-panel-border)',
  terminal: 'var(--cth-panel-border-terminal)',
  dialog:   'var(--cth-panel-border-dialog)'
};

const fillByVariant: Record<Variant, string> = {
  default:  'var(--cth-cream-100)',
  inset:    'var(--cth-cream-200)',
  active:   'var(--cth-cream-100)',
  terminal: 'var(--cth-paper-100)',
  dialog:   'var(--cth-cream-100)'
};

export function PixelPanel({
  variant = 'default',
  title,
  accent,
  children,
  style,
  className,
  noPadding = false
}: PixelPanelProps) {
  const baseStyle: CSSProperties = {
    background: fillByVariant[variant],
    boxShadow: variant === 'dialog'
      ? `${borderByVariant[variant]}, var(--cth-shadow-hard)`
      : borderByVariant[variant],
    borderRadius: 'var(--cth-radius-md, 10px)',
    padding: noPadding ? 0 : 'var(--cth-space-3)',
    position: 'relative',
    ...style
  };

  if (variant === 'active' && accent) {
    baseStyle.boxShadow = `
      inset 0 0 0 1.5px var(--cth-${accent}),
      0 4px 14px rgba(0, 0, 0, 0.16)`;
  }

  return (
    <div className={className} style={baseStyle}>
      {title && (
        <div
          style={{
            margin: noPadding ? 0 : '-12px -12px 12px',
            padding: '10px 14px',
            borderTopLeftRadius: 'var(--cth-radius-md, 10px)',
            borderTopRightRadius: 'var(--cth-radius-md, 10px)',
            background: accent ? `var(--cth-${accent}-light)` : 'var(--cth-cream-200)',
            color: 'var(--cth-ink-900)',
            fontFamily: 'var(--cth-font-display)',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.03em',
            lineHeight: '18px',
            boxShadow: 'inset 0 -1px 0 var(--cth-ink-100)'
          }}
        >
          {title}
        </div>
      )}
      {children}
    </div>
  );
}
