import { useEffect, useRef, useSyncExternalStore } from 'react';
import { isBuiltinCharacter, PORTRAIT_W, PORTRAIT_H, type OfficeCharacterName } from '@/scene/office/castRoster';
import { CUSTOM_PREFIX, isCustomAvatarId } from '@shared/avatars';
import { useSeason } from '@/design/season';
import { avatarsVersion, getCustomAvatar, subscribeAvatars } from '@/scene/office/avatarRegistry';
import { ModernAvatar } from './ModernAvatars';

const FRAME_W = PORTRAIT_W;
const FRAME_H = PORTRAIT_H;

function snapPortraitScale(boxPx: number): number {
  return Math.max(1, Math.round(boxPx / FRAME_H));
}

const SUB_NATIVE_SCALE = 2;

export interface SpritePortraitProps {
  character: OfficeCharacterName;
  /** Pixels per source pixel for legacy/preset pixel portraits; also used to
   *  derive a square display size when `size` is omitted. */
  scale?: number;
  /** Target square display size in px. */
  size?: number;
  background?: string;
  rounded?: number;
}

/**
 * Renders an agent's avatar:
 * 1. Custom uploaded photo (`custom:<id>` with `imageDataUrl`) -> crisp <img>.
 * 2. Built-in cast (`michael`..`meredith`) -> lightweight inline SVG `ModernAvatar`.
 * 3. Legacy custom pixel recipe or `preset:<n>` -> lazy-loaded `portraitArt` canvas.
 */
export function SpritePortrait({
  character,
  scale = 2,
  size,
  background = 'transparent',
  rounded = 8
}: SpritePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const season = useSeason();
  const avatarsAt = useSyncExternalStore(subscribeAvatars, avatarsVersion);

  const customPhoto = isCustomAvatarId(character)
    ? getCustomAvatar(character.slice(CUSTOM_PREFIX.length))
    : undefined;

  const boxSize = size ?? Math.round(FRAME_H * scale);
  const isBuiltin = isBuiltinCharacter(character);
  const needsCanvas = !customPhoto?.imageDataUrl && !isBuiltin;

  const subNative = size !== undefined && size < FRAME_H;
  const paintScale = size === undefined ? scale : subNative ? SUB_NATIVE_SCALE : snapPortraitScale(size);

  useEffect(() => {
    if (!needsCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let cancelled = false;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (background !== 'transparent') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    void import('@/scene/office/portraitArt')
      .then(({ paintPortrait }) => { if (!cancelled) paintPortrait(ctx, character, paintScale); })
      .catch(() => { /* chunk load race */ });
    return () => { cancelled = true; };
  }, [needsCanvas, character, paintScale, background, avatarsAt, season]);

  if (customPhoto?.imageDataUrl) {
    return (
      <img
        src={customPhoto.imageDataUrl}
        alt={customPhoto.name}
        style={{
          width: boxSize,
          height: boxSize,
          objectFit: 'cover',
          borderRadius: rounded,
          display: 'block',
          flexShrink: 0,
          imageRendering: 'auto',
          background
        }}
      />
    );
  }

  if (isBuiltin) {
    return <ModernAvatar character={character} size={boxSize} rounded={rounded} />;
  }

  const w = Math.round(FRAME_W * paintScale);
  const h = Math.round(FRAME_H * paintScale);
  const cssW = subNative ? Math.round(size * (FRAME_W / FRAME_H)) : w;
  const cssH = subNative ? size : h;

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      className={subNative ? undefined : 'cth-pixelated'}
      style={{
        width: cssW,
        height: cssH,
        flexShrink: size !== undefined ? 0 : undefined
      }}
    />
  );
}
