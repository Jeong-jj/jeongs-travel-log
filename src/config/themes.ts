export type ThemeId = 'dusk' | 'ocean' | 'forest' | 'blossom' | 'paper';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  /** 브라우저 상단 바 색. index.html 초기 스크립트의 값과 같아야 한다. */
  background: string;
  accent: string;
}

export const THEMES: ThemeOption[] = [
  { id: 'dusk', label: '노을', background: '#0d0f0e', accent: '#ff7a3d' },
  { id: 'ocean', label: '바다', background: '#0a1117', accent: '#3cc4dc' },
  { id: 'forest', label: '숲', background: '#0c110d', accent: '#8fd06f' },
  { id: 'blossom', label: '벚꽃', background: '#140e12', accent: '#ff8db0' },
  { id: 'paper', label: '종이', background: '#f4efe5', accent: '#b9471c' },
];

export const DEFAULT_THEME: ThemeId = 'dusk';
export const THEME_STORAGE_KEY = 'jeongs-travel-log:theme:v1';

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}
