import type { BuiltinCharacterName } from '@/scene/office/castRoster';

interface AvatarVisualSpec {
  bg: string;
  ring: string;
  skin: string;
  skinShadow: string;
  hair: string;
  shirt: string;
  shirtAccent: string;
  hairStyle:
    | 'parted' | 'messy' | 'wavyLong' | 'neatShort' | 'buzz'
    | 'bob' | 'curly' | 'bald' | 'bun' | 'spiky'
    | 'ponytail' | 'sleek' | 'fade' | 'beardWild' | 'layered';
  glasses?: 'round' | 'square' | 'visor';
  facial?: 'beard' | 'stubble' | 'mustache';
  headset?: boolean;
  crown?: boolean;
  collar?: 'tie' | 'hoodie' | 'turtleneck' | 'blazer';
}

const SPECS: Record<BuiltinCharacterName, AvatarVisualSpec> = {
  michael: {
    // Commander — Lead & Orchestrator
    bg: '#1E1B4B', ring: '#6366F1',
    skin: '#F3C6A5', skinShadow: '#DFA57E',
    hair: '#2B2233', shirt: '#312E81', shirtAccent: '#818CF8',
    hairStyle: 'parted', collar: 'tie', crown: true
  },
  jim: {
    // Developer — Full-Stack Engineer
    bg: '#0C2438', ring: '#38BDF8',
    skin: '#F4C9AA', skinShadow: '#DDA480',
    hair: '#4A3123', shirt: '#1E3A5F', shirtAccent: '#38BDF8',
    hairStyle: 'messy', collar: 'hoodie', headset: true
  },
  pam: {
    // Designer — UI/UX Designer
    bg: '#3B122B', ring: '#F472B6',
    skin: '#FAD4BD', skinShadow: '#E4B193',
    hair: '#8A4829', shirt: '#701A4B', shirtAccent: '#F472B6',
    hairStyle: 'wavyLong', collar: 'turtleneck', glasses: 'round'
  },
  dwight: {
    // Architect — Security & Code Review
    bg: '#33220B', ring: '#F59E0B',
    skin: '#F5CCA8', skinShadow: '#DDA87D',
    hair: '#6B4E23', shirt: '#78350F', shirtAccent: '#FBBF24',
    hairStyle: 'neatShort', collar: 'blazer', glasses: 'square'
  },
  kevin: {
    // Analyst — Data & Insights
    bg: '#0B2B22', ring: '#10B981',
    skin: '#E8B692', skinShadow: '#CB936D',
    hair: '#3A2E2B', shirt: '#064E3B', shirtAccent: '#34D399',
    hairStyle: 'buzz', collar: 'turtleneck', facial: 'stubble'
  },
  angela: {
    // QA Tester — Quality & Testing
    bg: '#261C42', ring: '#A78BFA',
    skin: '#FBE0CE', skinShadow: '#E5BEAA',
    hair: '#E6C667', shirt: '#4C1D95', shirtAccent: '#C4B5FD',
    hairStyle: 'bun', collar: 'blazer', glasses: 'round'
  },
  oscar: {
    // Researcher — Deep Research
    bg: '#0E2D2C', ring: '#2DD4BF',
    skin: '#D59970', skinShadow: '#B57952',
    hair: '#1E1B24', shirt: '#134E4A', shirtAccent: '#2DD4BF',
    hairStyle: 'fade', collar: 'turtleneck', glasses: 'square'
  },
  stanley: {
    // DevOps — Infra & Releases
    bg: '#331A0C', ring: '#FB923C',
    skin: '#8D583B', skinShadow: '#6F4028',
    hair: '#221E26', shirt: '#7C2D12', shirtAccent: '#FB923C',
    hairStyle: 'curly', collar: 'hoodie', facial: 'mustache', headset: true
  },
  phyllis: {
    // Writer — Docs & Content
    bg: '#311438', ring: '#E879F9',
    skin: '#F5CEB8', skinShadow: '#DCAB92',
    hair: '#7C4D3A', shirt: '#581C87', shirtAccent: '#E879F9',
    hairStyle: 'bob', collar: 'blazer'
  },
  andy: {
    // Product — Product Manager
    bg: '#0D2B1B', ring: '#4ADE80',
    skin: '#F6CFB0', skinShadow: '#DDA884',
    hair: '#9C5A34', shirt: '#14532D', shirtAccent: '#4ADE80',
    hairStyle: 'spiky', collar: 'tie'
  },
  kelly: {
    // Growth — Marketing & Comms
    bg: '#381220', ring: '#FB7185',
    skin: '#C8885C', skinShadow: '#A76A42',
    hair: '#191620', shirt: '#881337', shirtAccent: '#FB7185',
    hairStyle: 'ponytail', collar: 'turtleneck'
  },
  ryan: {
    // Scout — Rapid Prototyper
    bg: '#1A2232', ring: '#94A3B8',
    skin: '#EAC0A0', skinShadow: '#CE9D79',
    hair: '#242029', shirt: '#334155', shirtAccent: '#CBD5E1',
    hairStyle: 'sleek', collar: 'hoodie', facial: 'stubble'
  },
  toby: {
    // Support — Customer & Ops Support
    bg: '#13243F', ring: '#60A5FA',
    skin: '#F0C5A6', skinShadow: '#D4A17E',
    hair: '#9C7852', shirt: '#1E3A8A', shirtAccent: '#60A5FA',
    hairStyle: 'layered', collar: 'blazer', headset: true
  },
  creed: {
    // Debugger — Bug Hunter
    bg: '#2A183B', ring: '#C084FC',
    skin: '#DFB293', skinShadow: '#C29170',
    hair: '#B8B8C4', shirt: '#3B0764', shirtAccent: '#C084FC',
    hairStyle: 'beardWild', collar: 'hoodie', facial: 'beard', glasses: 'visor'
  },
  meredith: {
    // Automator — Scripts & Integrations
    bg: '#381418', ring: '#F87171',
    skin: '#F5CAB0', skinShadow: '#DCA589',
    hair: '#B94A2C', shirt: '#7F1D1D', shirtAccent: '#F87171',
    hairStyle: 'bald', collar: 'hoodie', glasses: 'square'
  }
};

function HairBack({ style, hair }: { style: AvatarVisualSpec['hairStyle']; hair: string }) {
  switch (style) {
    case 'wavyLong':
      return <path d="M16 28 C16 14, 48 14, 48 28 L50 48 C46 50, 42 48, 42 42 L22 42 C22 48, 18 50, 14 48 Z" fill={hair} />;
    case 'bob':
      return <path d="M16 27 C16 14, 48 14, 48 27 L48 41 C45 43, 41 42, 41 38 L23 38 C23 42, 19 43, 16 41 Z" fill={hair} />;
    case 'ponytail':
      return (
        <>
          <path d="M44 21 C53 21, 55 34, 51 44 C48 44, 46 39, 45 31 Z" fill={hair} />
          <path d="M18 27 C18 14, 46 14, 46 27 Z" fill={hair} />
        </>
      );
    case 'bun':
      return (
        <>
          <circle cx="32" cy="12" r="7" fill={hair} />
          <path d="M18 27 C18 14, 46 14, 46 27 Z" fill={hair} />
        </>
      );
    case 'curly':
      return (
        <>
          <circle cx="22" cy="18" r="7" fill={hair} />
          <circle cx="32" cy="15" r="8" fill={hair} />
          <circle cx="42" cy="18" r="7" fill={hair} />
          <circle cx="18" cy="24" r="5" fill={hair} />
          <circle cx="46" cy="24" r="5" fill={hair} />
        </>
      );
    default:
      return null;
  }
}

function HairFront({ style, hair }: { style: AvatarVisualSpec['hairStyle']; hair: string }) {
  switch (style) {
    case 'parted':
      return <path d="M18 26 C18 14, 46 13, 46 25 C41 21, 35 20, 29 22 C24 23, 21 25, 18 26 Z" fill={hair} />;
    case 'messy':
      return <path d="M17 26 C17 14, 47 13, 47 26 L44 22 L40 25 L34 20 L28 25 L23 21 Z" fill={hair} />;
    case 'wavyLong':
      return <path d="M17 26 C18 15, 46 15, 47 26 C42 20, 35 20, 31 23 C26 20, 21 21, 17 26 Z" fill={hair} />;
    case 'neatShort':
      return <path d="M18 25 C18 15, 46 15, 46 25 C42 21, 36 19, 32 19 C28 19, 22 21, 18 25 Z" fill={hair} />;
    case 'buzz':
      return <path d="M19 23 C20 15, 44 15, 45 23 C40 20, 24 20, 19 23 Z" fill={hair} />;
    case 'bob':
      return <path d="M17 26 C18 15, 46 15, 47 26 C41 21, 35 22, 32 24 C29 22, 23 21, 17 26 Z" fill={hair} />;
    case 'curly':
      return (
        <>
          <circle cx="24" cy="19" r="5" fill={hair} />
          <circle cx="32" cy="18" r="5.5" fill={hair} />
          <circle cx="40" cy="19" r="5" fill={hair} />
        </>
      );
    case 'bald':
      return <path d="M23 19 Q32 16 40 19" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeLinecap="round" fill="none" />;
    case 'bun':
      return <path d="M18 25 C19 16, 45 16, 46 25 C40 21, 24 21, 18 25 Z" fill={hair} />;
    case 'spiky':
      return <path d="M18 26 L20 16 L26 20 L32 12 L38 20 L44 16 L46 26 C41 22, 23 22, 18 26 Z" fill={hair} />;
    case 'ponytail':
      return <path d="M18 25 C20 15, 44 15, 46 25 C39 20, 25 20, 18 25 Z" fill={hair} />;
    case 'sleek':
      return <path d="M18 25 C18 14, 46 14, 46 25 C39 22, 28 21, 18 25 Z" fill={hair} />;
    case 'fade':
      return <path d="M19 24 C19 14, 45 14, 45 24 L43 21 L21 21 Z" fill={hair} />;
    case 'beardWild':
      return <path d="M18 25 C18 16, 46 16, 46 25 C40 22, 24 22, 18 25 Z" fill={hair} opacity="0.85" />;
    case 'layered':
      return <path d="M18 26 C18 15, 46 15, 46 26 C41 22, 34 21, 26 23 Z" fill={hair} />;
  }
}

export interface ModernAvatarProps {
  character: BuiltinCharacterName;
  size: number;
  rounded?: number;
}

export function ModernAvatar({ character, size, rounded = 10 }: ModernAvatarProps) {
  const s = SPECS[character] ?? SPECS.jim;
  const rx = Math.round((rounded / Math.max(16, size)) * 64);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', flexShrink: 0, borderRadius: rounded }}
      aria-hidden="true"
    >
      {/* Studio Backdrop */}
      <rect width="64" height="64" rx={Math.max(8, Math.min(20, rx))} fill={s.bg} />
      <circle cx="32" cy="24" r="24" fill={s.ring} opacity="0.16" />

      {/* Back Hair Layer */}
      <HairBack style={s.hairStyle} hair={s.hair} />

      {/* Torso & Outfit */}
      <path d="M11 64 C12 49, 21 44, 32 44 C43 44, 52 49, 53 64 Z" fill={s.shirt} />
      {s.collar === 'tie' && (
        <>
          <path d="M26 44 L32 52 L38 44 Z" fill="#F1F5F9" />
          <path d="M30 48 L34 48 L33 64 L31 64 Z" fill={s.shirtAccent} />
        </>
      )}
      {s.collar === 'hoodie' && (
        <>
          <path d="M22 45 Q32 53 42 45" stroke={s.shirtAccent} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <line x1="27" y1="50" x2="27" y2="59" stroke={s.shirtAccent} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          <line x1="37" y1="50" x2="37" y2="59" stroke={s.shirtAccent} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        </>
      )}
      {s.collar === 'turtleneck' && (
        <rect x="26" y="42" width="12" height="7" rx="3" fill={s.shirtAccent} opacity="0.88" />
      )}
      {s.collar === 'blazer' && (
        <>
          <path d="M24 44 L30 58 L22 52 Z" fill={s.shirtAccent} opacity="0.85" />
          <path d="M40 44 L34 58 L42 52 Z" fill={s.shirtAccent} opacity="0.85" />
        </>
      )}

      {/* Neck */}
      <rect x="27" y="38" width="10" height="8" rx="4" fill={s.skinShadow} />

      {/* Ears */}
      <circle cx="18.5" cy="29.5" r="3" fill={s.skinShadow} />
      <circle cx="45.5" cy="29.5" r="3" fill={s.skinShadow} />

      {/* Head */}
      <rect x="19" y="16" width="26" height="26" rx="12" fill={s.skin} />
      {/* Subtle chin shading */}
      <path d="M23 38 Q32 42 41 38" stroke={s.skinShadow} strokeWidth="2" strokeLinecap="round" opacity="0.55" />

      {/* Front Hair */}
      <HairFront style={s.hairStyle} hair={s.hair} />

      {/* Eyes & Brows */}
      <path d="M23.5 25 Q26 23.5 28.5 25" stroke={s.hair} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M35.5 25 Q38 23.5 40.5 25" stroke={s.hair} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="26" cy="28.5" r="2" fill="#181826" />
      <circle cx="38" cy="28.5" r="2" fill="#181826" />
      <circle cx="26.6" cy="27.8" r="0.7" fill="#FFFFFF" />
      <circle cx="38.6" cy="27.8" r="0.7" fill="#FFFFFF" />

      {/* Facial Hair */}
      {s.facial === 'mustache' && (
        <path d="M26.5 34.5 Q32 32.5 37.5 34.5" stroke={s.hair} strokeWidth="2.4" strokeLinecap="round" />
      )}
      {s.facial === 'stubble' && (
        <path d="M21.5 33 C22 40, 42 40, 42.5 33" stroke={s.hair} strokeWidth="2.2" strokeLinecap="round" opacity="0.25" />
      )}
      {s.facial === 'beard' && (
        <path d="M20 32 C20 44, 44 44, 44 32 C40 36, 24 36, 20 32 Z" fill={s.hair} opacity="0.9" />
      )}

      {/* Friendly Mouth */}
      <path d="M28.5 35.5 Q32 38 35.5 35.5" stroke="#8C4A43" strokeWidth="1.7" strokeLinecap="round" fill="none" />

      {/* Glasses / Visor */}
      {s.glasses === 'round' && (
        <g stroke="#E2E8F0" strokeWidth="1.5" fill="rgba(255,255,255,0.08)">
          <circle cx="26" cy="28.5" r="4.3" />
          <circle cx="38" cy="28.5" r="4.3" />
          <line x1="30.3" y1="28.5" x2="33.7" y2="28.5" />
        </g>
      )}
      {s.glasses === 'square' && (
        <g stroke="#CBD5E1" strokeWidth="1.5" fill="rgba(255,255,255,0.08)">
          <rect x="21.5" y="24.8" width="8.8" height="7" rx="2" />
          <rect x="33.7" y="24.8" width="8.8" height="7" rx="2" />
          <line x1="30.3" y1="28.2" x2="33.7" y2="28.2" />
        </g>
      )}
      {s.glasses === 'visor' && (
        <g>
          <rect x="21" y="25" width="22" height="6.5" rx="3" fill={s.ring} opacity="0.85" />
          <line x1="23.5" y1="27.2" x2="39" y2="27.2" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {/* Headset */}
      {s.headset && (
        <g>
          <path d="M17 28 C17 14, 47 14, 47 28" stroke={s.ring} strokeWidth="2.2" fill="none" />
          <rect x="14.5" y="25.5" width="4" height="8" rx="2" fill={s.ring} />
          <rect x="45.5" y="25.5" width="4" height="8" rx="2" fill={s.ring} />
          <path d="M17 32 Q21 37 26 36.5" stroke={s.ring} strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* Commander Star Crest */}
      {s.crown && (
        <path d="M25 13 L27.5 8.5 L32 11.5 L36.5 8.5 L39 13 Z" fill="#FBBF24" />
      )}

      {/* Crisp Studio Border */}
      <rect
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx={Math.max(7.5, Math.min(19.5, rx))}
        stroke={s.ring}
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
    </svg>
  );
}
