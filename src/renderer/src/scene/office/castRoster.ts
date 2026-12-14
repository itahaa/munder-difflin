// The Office cast — ROSTER METADATA ONLY. No pixi, no canvas, no sprite art.
//
// WHY THIS FILE EXISTS, SEPARATE FROM cast.ts. The roster (names, display names,
// shirt colours, blurbs, the default character) is part of the AGENT MODEL: the
// store, useHive and the add/edit-agent modals all need it. `cast.ts` cannot
// serve them, because it imports `Texture` from pixi.js and the procedural
// portrait painter at module top level, so a single value import of OFFICE_CAST
// from a modal was enough to pull the entire sprite and WebGL stack into the
// startup graph.
//
// Splitting the data out costs nothing (it is plain objects). cast.ts
// re-exports everything here, so scene code that wants both the roster and the
// frames can keep importing from cast.ts alone.
//
// THREE KINDS OF CHARACTER. A `character` on an agent is one of:
//   - a built-in name ('michael' … 'meredith'): the shipped cast below;
//   - `custom:<id>`: a custom avatar kept in config.json and mirrored into
//     avatarRegistry.ts;
//   - `preset:<n>`: one of the generated presets (src/shared/avatars.ts).
// `castMemberFor` turns any of the three into the same CastMember shape the
// floor and the pickers already consume, so nothing downstream has to know
// which kind it holds.

import {
  type CustomAvatarId,
  type PresetAvatarId,
  CUSTOM_PREFIX,
  isCustomAvatarId,
  presetIndexOf,
  presetRecipe,
  rgbToHex
} from '@shared/avatars';
import { getCustomAvatar } from './avatarRegistry';

/** The cast that ships with the app. Closed on purpose: portraitArt's
 *  CAST_RECIPES is keyed on this, so adding a name here fails the build until
 *  its recipe exists. */
export type BuiltinCharacterName =
  | 'michael' | 'jim' | 'pam' | 'dwight' | 'kevin' | 'angela'
  | 'oscar' | 'stanley' | 'phyllis' | 'andy' | 'kelly' | 'ryan'
  | 'toby' | 'creed' | 'meredith';

/** Anything an agent's `character` field may hold. See the header. */
export type OfficeCharacterName = BuiltinCharacterName | CustomAvatarId | PresetAvatarId;

export interface CastMember {
  name: OfficeCharacterName;
  displayName: string;
  /** Short professional role shown in modern studio cards & picker. */
  role?: string;
  /** Arabic role subtitle when RTL/Arabic UI is active. */
  roleAr?: string;
  /** Signature accent color (hex) — used for glow & studio badge. */
  shirt: string;
  /** Blurb shown when this character is picked / has no description yet. */
  blurb: string;
}

/** Selectable roster, in display order. Built-ins only: custom avatars and
 *  presets are listed by the picker from their own sources. */
export const OFFICE_CAST: CastMember[] = [
  { name: 'michael',  displayName: 'Commander',  role: 'Lead & Orchestrator',    roleAr: 'القائد والمنسّق',     shirt: '#6366F1', blurb: 'Lead & Orchestrator · القائد والمنسّق العام' },
  { name: 'jim',      displayName: 'Developer',  role: 'Full-Stack Engineer',    roleAr: 'مهندس برمجيات',       shirt: '#38BDF8', blurb: 'Full-Stack Engineer · المبرمج' },
  { name: 'pam',      displayName: 'Designer',   role: 'UI/UX Designer',         roleAr: 'مصمم واجهات',         shirt: '#F472B6', blurb: 'UI/UX Designer · المصمم' },
  { name: 'dwight',   displayName: 'Architect',  role: 'Security & Code Review', roleAr: 'المراجع والمعماري',   shirt: '#F59E0B', blurb: 'Security & Code Review · المراجع' },
  { name: 'kevin',    displayName: 'Analyst',    role: 'Data & Insights',        roleAr: 'محلل بيانات',         shirt: '#10B981', blurb: 'Data & Insights · المحلل' },
  { name: 'angela',   displayName: 'QA Tester',  role: 'Quality & Testing',      roleAr: 'مهندس جودة واختبار', shirt: '#A78BFA', blurb: 'Quality & Testing · المختبر' },
  { name: 'oscar',    displayName: 'Researcher', role: 'Deep Research',          roleAr: 'باحث تقني',           shirt: '#2DD4BF', blurb: 'Deep Research · الباحث' },
  { name: 'stanley',  displayName: 'DevOps',     role: 'Infra & Releases',       roleAr: 'مهندس بنية ونشر',     shirt: '#FB923C', blurb: 'Infra & Releases · البنية التحتية' },
  { name: 'phyllis',  displayName: 'Writer',     role: 'Docs & Content',         roleAr: 'كاتب محتوى وتوثيق',   shirt: '#E879F9', blurb: 'Docs & Content · الكاتب' },
  { name: 'andy',     displayName: 'Product',    role: 'Product Manager',        roleAr: 'مدير منتج',           shirt: '#4ADE80', blurb: 'Product Manager · مدير المنتج' },
  { name: 'kelly',    displayName: 'Growth',     role: 'Marketing & Comms',      roleAr: 'نمو وتسويق',          shirt: '#FB7185', blurb: 'Marketing & Comms · التسويق' },
  { name: 'ryan',     displayName: 'Scout',      role: 'Rapid Prototyper',       roleAr: 'مطور تجارب سريعة',    shirt: '#94A3B8', blurb: 'Rapid Prototyper · مساعد سريع' },
  { name: 'toby',     displayName: 'Support',    role: 'Customer & Ops Support', roleAr: 'دعم ومساعدة',         shirt: '#60A5FA', blurb: 'Customer & Ops Support · الدعم' },
  { name: 'creed',    displayName: 'Debugger',   role: 'Bug Hunter',             roleAr: 'صائد الأخطاء',        shirt: '#C084FC', blurb: 'Bug Hunter · صائد الأخطاء' },
  { name: 'meredith', displayName: 'Automator',  role: 'Scripts & Integrations', roleAr: 'مهندس أتمتة',         shirt: '#F87171', blurb: 'Scripts & Integrations · الأتمتة' },
];

export const CAST_BY_NAME: Record<BuiltinCharacterName, CastMember> =
  Object.fromEntries(OFFICE_CAST.map((c) => [c.name, c])) as Record<BuiltinCharacterName, CastMember>;

/** Always a built-in: it is what an unknown or deleted character falls back to. */
export const DEFAULT_CHARACTER: BuiltinCharacterName = 'jim';

export function isBuiltinCharacter(name: string): name is BuiltinCharacterName {
  return Object.prototype.hasOwnProperty.call(CAST_BY_NAME, name);
}

/** The roster entry for any character the app can draw: a built-in, a custom
 *  avatar that is currently registered, or a preset. Undefined for a name
 *  nothing can draw (a deleted avatar, a typo), which callers treat exactly as
 *  they treated an unknown built-in: fall back to DEFAULT_CHARACTER. */
export function castMemberFor(name: string): CastMember | undefined {
  if (isBuiltinCharacter(name)) return CAST_BY_NAME[name];
  if (isCustomAvatarId(name)) {
    const a = getCustomAvatar(name.slice(CUSTOM_PREFIX.length));
    return a ? { name, displayName: a.name, shirt: rgbToHex(a.recipe.c1), blurb: a.name } : undefined;
  }
  const p = presetIndexOf(name);
  if (p !== null) {
    return { name: name as PresetAvatarId, displayName: `Preset ${p + 1}`, shirt: rgbToHex(presetRecipe(p).c1), blurb: `Preset ${p + 1}` };
  }
  return undefined;
}

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

/** Portrait frame size, in source pixels. Lives HERE rather than in portraitArt
 *  so a component can size its canvas without importing the painter: SpritePortrait
 *  needs these two numbers synchronously at render, and loads the painting code
 *  dynamically. portraitArt re-exports
 *  them, so its own callers are unaffected. */
export const PORTRAIT_W = 18;
export const PORTRAIT_H = 28;
