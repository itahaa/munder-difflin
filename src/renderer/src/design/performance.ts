/**
 * Performance & Floor Engine preferences (Lite Studio).
 *
 * Keeps CPU and memory footprint minimal on modest / CPU-only machines:
 * - `liteMode` (default true): caps terminal scrollback to 5,000 lines, disables
 *   blinking cursor & per-terminal WebGL contexts (uses lightweight DOM renderer),
 *   slows background polling timers, skips seasonal overlays, and caps Pixi FPS
 *   at 12 when Classic Pixi is opened.
 * - `floorMode` ('lite' | 'pixi', default 'lite' when liteMode is on): swaps the
 *   PixiJS/WebGL 2D canvas for a zero-rAF CSS/DOM Lite Studio floor, while letting
 *   the user toggle back to Classic Pixi in one click.
 */
import { useSyncExternalStore } from 'react';

export type FloorMode = 'lite' | 'pixi';

const LITE_KEY = 'cth.liteMode';
const FLOOR_KEY = 'cth.floorMode';

function loadLiteMode(): boolean {
  try {
    const v = window.localStorage.getItem(LITE_KEY);
    if (v === '0' || v === 'false') return false;
  } catch { /* SSR/tests */ }
  return true;
}

function loadFloorMode(lite: boolean): FloorMode {
  try {
    const v = window.localStorage.getItem(FLOOR_KEY);
    if (v === 'lite' || v === 'pixi') return v;
  } catch { /* SSR/tests */ }
  return lite ? 'lite' : 'pixi';
}

let lite: boolean = loadLiteMode();
let floor: FloorMode = loadFloorMode(lite);
const subscribers = new Set<() => void>();

function emit(): void {
  subscribers.forEach((fn) => fn());
}

export function isLiteMode(): boolean {
  return lite;
}

export function setLiteMode(next: boolean): void {
  if (next === lite) return;
  lite = next;
  try { window.localStorage.setItem(LITE_KEY, next ? '1' : '0'); } catch { /* noop */ }
  emit();
}

export function useLiteMode(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      subscribers.add(onChange);
      return () => subscribers.delete(onChange);
    },
    () => lite
  );
}

export function floorMode(): FloorMode {
  return floor;
}

export function setFloorMode(next: FloorMode): void {
  if (next === floor) return;
  floor = next;
  try { window.localStorage.setItem(FLOOR_KEY, next); } catch { /* noop */ }
  emit();
}

export function toggleFloorMode(): FloorMode {
  const next: FloorMode = floor === 'lite' ? 'pixi' : 'lite';
  setFloorMode(next);
  return next;
}

export function useFloorMode(): FloorMode {
  return useSyncExternalStore(
    (onChange) => {
      subscribers.add(onChange);
      return () => subscribers.delete(onChange);
    },
    () => floor
  );
}
