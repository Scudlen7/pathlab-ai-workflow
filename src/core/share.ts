import { decodeGridState, encodeGridState } from './grid';
import type { GridState } from './types';

export interface ParsedShareHash {
  readonly hadMapParam: boolean;
  readonly grid: GridState | null;
}

export function buildShareHash(grid: GridState): string {
  return `#map=${encodeGridState(grid)}`;
}

export function parseShareHash(hash: string): ParsedShareHash {
  if (!hash || !hash.startsWith('#')) {
    return { hadMapParam: false, grid: null };
  }
  const params = new URLSearchParams(hash.slice(1));
  const raw = params.get('map');
  if (raw === null) {
    return { hadMapParam: false, grid: null };
  }
  return {
    hadMapParam: true,
    grid: decodeGridState(raw),
  };
}
