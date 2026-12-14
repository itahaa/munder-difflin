import { CSSProperties, ReactNode, useState } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

export interface PixelButtonProps {
  variant?: Variant;
  size?: Size;
  children?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: CSSProperties;
  title?: string;
  /** `data-*` attributes on the button. */
  dataAttrs?: Record<`data-${string}`, string | undefined>;
}

const heightBySize: Record<Size, number> = { sm: 24, md: 32, lg: 40 };
const padBySize: Record<Size, string> = { sm: '0 8px', md: '0 12px', lg: '0 16px' };

export function PixelButton({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled = false,
  fullWidth = false,
  style,
  title,
  dataAttrs
}: PixelButtonProps) {
  const [pressed, setPressed] = useState(false);
  const [hover, setHover] = useState(false);

  // DISABLED TEXT IS ITS OWN COLOR, not the variant's.
  //
  // Every variant swaps its FILL to `--cth-cream-300` when disabled, but the
  // variants used to keep their enabled text token — and `primary`'s is
  // `--cth-cream-50`, the INVERSE foreground picked to sit on an ink-900 button.
  // On the cream-300 disabled fill that pairing collapses: in dark mode it is
  // #1A191E text on #37363E (~1.4:1, effectively invisible), and in light mode a
  // near-white #FFFDF5 on tan, which is barely better. That is why a disabled
  // Send or Dispatch reads as an empty box.
  //
  // `--cth-ink-500` is the one foreground that works against cream-300 in BOTH
  // themes, because both tokens flip together — and a muted label is what a
  // disabled control should look like anyway.
  const disabledText = 'var(--cth-ink-500)';

  const office = (() => {
    switch (variant) {
      case 'primary':
        return {
          fill:    disabled ? 'var(--cth-cream-300)' : (hover ? 'var(--cth-brand-hover, var(--cth-accent-hover))' : 'var(--cth-brand, var(--cth-accent))'),
          text:    disabled ? disabledText : '#FFFFFF',
          border:  disabled ? 'var(--cth-ink-100)' : 'transparent',
          shadow:  'transparent'
        };
      case 'secondary':
        return {
          fill:    disabled ? 'var(--cth-cream-300)' : (hover ? 'var(--cth-cream-300)' : 'var(--cth-cream-200)'),
          text:    disabled ? disabledText : 'var(--cth-ink-900)',
          border:  'var(--cth-ink-300)',
          shadow:  'transparent'
        };
      case 'ghost':
        return {
          fill:    hover ? 'var(--cth-cream-200)' : 'transparent',
          text:    disabled ? disabledText : 'var(--cth-ink-700)',
          border:  'var(--cth-ink-100)',
          shadow:  'transparent'
        };
      case 'destructive':
        return {
          fill:    disabled ? 'var(--cth-cream-300)' : (hover ? 'var(--cth-coral-light)' : 'var(--cth-coral)'),
          text:    disabled ? disabledText : '#FFFFFF',
          border:  'transparent',
          shadow:  'transparent'
        };
    }
  });

  const palette = office()!;

  return (
    <button
      title={title}
      {...dataAttrs}
      onClick={disabled ? undefined : onClick}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => { setPressed(false); setHover(false); }}
      onMouseEnter={() => setHover(true)}
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        lineHeight: 1,
        flexShrink: 0,
        height: heightBySize[size],
        padding: padBySize[size],
        background: palette.fill,
        color: palette.text,
        border: 'none',
        borderRadius: 'var(--cth-radius-sm, 6px)',
        boxShadow: palette.border === 'transparent' ? 'none' : `inset 0 0 0 1px ${palette.border}`,
        transform: pressed && !disabled ? 'scale(0.98)' : 'none',
        transition: 'background 120ms ease, box-shadow 120ms ease, transform 80ms ease',
        fontFamily: 'var(--cth-font-ui)',
        fontWeight: variant === 'primary' ? 600 : 500,
        fontSize: size === 'lg' ? 'var(--cth-text-body-md)' : 'var(--cth-text-body-sm)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        width: fullWidth ? '100%' : 'auto',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        ...style
      }}
    >
      {children}
    </button>
  );
}
