import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SpritePortrait } from './SpritePortrait';
import { useStore } from '@/store/store';
import { OFFICE_CAST, type OfficeCharacterName } from '@/scene/office/castRoster';
import type { AccentColorName } from '@/design/tokens';
import { useRtl } from '@/i18n/useDirection';
import {
  type CustomAvatar,
  MAX_AVATAR_IMAGE_CHARS,
  PRESET_COUNT,
  customAvatarId,
  isPresetAvatarId,
  presetAvatarId,
  sanitizeAvatarName
} from '@shared/avatars';

export interface CharacterPickerProps {
  value: OfficeCharacterName;
  /** `displayName` is the name the picker suggests for the agent: a cast
   *  member's name, a custom avatar's name. Undefined for a preset, so the
   *  agent keeps whatever it was already called. */
  onPick: (character: OfficeCharacterName, displayName?: string) => void;
  accent: AccentColorName;
  /** Pixels per sprite pixel on the tiles. */
  scale?: number;
  /** The preview harness has no store; it passes the list in. */
  avatars?: CustomAvatar[];
}

/** Center-crop an uploaded image file to a crisp 128x128 square data URL. */
async function fileToSquareDataUrl(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
    throw new Error('Please choose a PNG, JPG, or WebP image.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file.'));
      el.src = objectUrl;
    });
    const side = Math.max(1, Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const sx = Math.floor(((img.naturalWidth || img.width) - side) / 2);
    const sy = Math.floor(((img.naturalHeight || img.height) - side) / 2);
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable.');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, side, side, 0, 0, 128, 128);
    let dataUrl = canvas.toDataURL('image/webp', 0.85);
    if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > MAX_AVATAR_IMAGE_CHARS) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    }
    if (dataUrl.length > MAX_AVATAR_IMAGE_CHARS) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.65);
    }
    if (dataUrl.length > MAX_AVATAR_IMAGE_CHARS) {
      throw new Error('Image is still too large after compression.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * The character picker: custom photo upload, modern studio team cast, saved
 * custom avatars, and generated presets.
 */
export function CharacterPicker({ value, onPick, accent, scale = 2, avatars: avatarsProp }: CharacterPickerProps) {
  const { t } = useTranslation();
  const rtl = useRtl();
  const storeAvatars = useStore((s) => s.avatars);
  const setAvatars = useStore((s) => s.setAvatars);
  const avatars = avatarsProp ?? storeAvatars;
  const [presetsOpen, setPresetsOpen] = useState(() => isPresetAvatarId(value));
  const [photoName, setPhotoName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tileProps = { accent, scale };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const imageDataUrl = await fileToSquareDataUrl(file);
      const fallbackStem = file.name.replace(/\.[^.]+$/, '');
      const cleanName = sanitizeAvatarName(photoName) || sanitizeAvatarName(fallbackStem) || 'Custom';
      const cfg = await window.cth.saveAvatar({ name: cleanName, imageDataUrl });
      const saved = cfg.avatars ?? [];
      setAvatars(saved);
      const newest = saved[saved.length - 1];
      if (newest) {
        onPick(customAvatarId(newest.id), newest.name);
      }
      setPhotoName('');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAvatar = async (id: string) => {
    try {
      const cfg = await window.cth.deleteAvatar(id);
      setAvatars(cfg.avatars ?? []);
    } catch { /* ignore */ }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Photo upload bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        padding: '8px 10px',
        background: 'var(--cth-paper-200)',
        boxShadow: 'inset 0 0 0 1px var(--cth-ink-100)',
        borderRadius: 'var(--cth-radius-sm, 6px)'
      }}>
        <input
          type="text"
          value={photoName}
          onChange={(e) => setPhotoName(e.target.value)}
          placeholder={rtl ? 'اسم الشخصية (اختياري)...' : 'Avatar name (optional)...'}
          className="cth-input"
          style={{
            flex: '1 1 130px', minWidth: 110, height: 28, padding: '0 8px',
            background: 'var(--cth-paper-100)', border: 'none',
            borderRadius: 'var(--cth-radius-sm, 6px)',
            fontSize: 12, color: 'var(--cth-ink-900)', outline: 'none'
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          style={{
            height: 28, padding: '0 10px',
            background: 'var(--cth-brand, var(--cth-accent))',
            color: '#FFFFFF',
            border: 'none', borderRadius: 'var(--cth-radius-sm, 6px)',
            fontSize: 12, fontWeight: 500, cursor: uploading ? 'wait' : 'pointer',
            flexShrink: 0
          }}
        >
          {uploading
            ? (rtl ? 'جاري الرفع...' : 'Uploading...')
            : (rtl ? '📷 رفع صورة' : '📷 Upload Photo')}
        </button>
        {uploadError && (
          <span style={{ width: '100%', fontSize: 11, color: 'var(--cth-coral)' }}>
            {uploadError}
          </span>
        )}
      </div>

      <Group title={t('avatars.picker.cast')}>
        {OFFICE_CAST.map((c) => (
          <Tile
            key={c.name}
            {...tileProps}
            active={value === c.name}
            character={c.name}
            label={c.displayName}
            subtitle={rtl ? c.roleAr : c.role}
            title={c.blurb}
            onClick={() => onPick(c.name, c.displayName)}
          />
        ))}
      </Group>

      {avatars.length > 0 && <Group title={t('avatars.picker.yours')}>
        {avatars.map((a) => {
          const id = customAvatarId(a.id);
          return (
            <Tile
              key={a.id}
              {...tileProps}
              active={value === id}
              character={id}
              label={a.name}
              title={a.name}
              onClick={() => onPick(id, a.name)}
              onDelete={!avatarsProp ? () => void handleDeleteAvatar(a.id) : undefined}
            />
          );
        })}
      </Group>}

      <Group
        title={t('avatars.picker.presets')}
        right={
          <button type="button" onClick={() => setPresetsOpen((o) => !o)} style={linkBtn}>
            {presetsOpen ? t('avatars.picker.hidePresets') : t('avatars.picker.showPresets', { count: PRESET_COUNT })}
          </button>
        }
      >
        {presetsOpen && Array.from({ length: PRESET_COUNT }, (_, n) => {
          const id = presetAvatarId(n);
          const label = t('avatars.picker.preset', { n: n + 1 });
          return (
            <Tile
              key={id}
              {...tileProps}
              active={value === id}
              character={id}
              label={label}
              title={label}
              onClick={() => onPick(id)}
            />
          );
        })}
      </Group>

    </div>
  );
}

// ─── pieces ──────────────────────────────────────────────────────────────────

const linkBtn: CSSProperties = {
  background: 'none', border: 'none', padding: 0, cursor: 'pointer',
  fontFamily: 'var(--cth-font-ui)', fontSize: 11, color: 'var(--cth-ink-700)', textDecoration: 'underline'
};

function Group({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontFamily: 'var(--cth-font-ui)', fontSize: 11, fontWeight: 600, color: 'var(--cth-ink-500)' }}>{title}</span>
        {right && <span style={{ marginInlineStart: 'auto' }}>{right}</span>}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}

interface TileProps {
  active: boolean;
  accent: AccentColorName;
  scale: number;
  character: OfficeCharacterName;
  label: string;
  subtitle?: string;
  title: string;
  onClick: () => void;
  onDelete?: () => void;
}

function Tile({ active, accent, scale, character, label, subtitle, title, onClick, onDelete }: TileProps) {
  const portraitSize = Math.max(36, Math.round(28 * scale));
  const tileW = portraitSize + 24;
  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={onClick}
        title={title}
        style={{
          padding: '6px 6px 5px',
          background: active ? `var(--cth-${accent}-light)` : 'var(--cth-cream-100)',
          boxShadow: active
            ? `inset 0 0 0 1.5px var(--cth-${accent}), 0 2px 8px rgba(0,0,0,0.18)`
            : 'inset 0 0 0 1px var(--cth-ink-100)',
          borderRadius: 'var(--cth-radius-sm, 6px)',
          cursor: 'pointer', border: 'none', width: tileW,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
          transition: 'background 120ms ease, box-shadow 120ms ease'
        }}
      >
        <div style={{
          width: portraitSize, height: portraitSize,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', borderRadius: 8
        }}>
          <SpritePortrait character={character} size={portraitSize} rounded={8} />
        </div>
        <span style={{
          fontSize: 11, fontWeight: 600, color: 'var(--cth-ink-900)', maxWidth: tileW - 8,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
        }}>{label}</span>
        {subtitle && (
          <span style={{
            fontSize: 9.5, color: 'var(--cth-ink-500)', maxWidth: tileW - 8,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
          }}>{subtitle}</span>
        )}
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          title="Remove avatar"
          aria-label={`Remove ${label}`}
          style={{
            position: 'absolute', top: 2, right: 2,
            width: 16, height: 16, padding: 0, borderRadius: 999,
            border: 'none', background: 'var(--cth-cream-300)', color: 'var(--cth-ink-900)',
            fontSize: 10, lineHeight: '16px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}
