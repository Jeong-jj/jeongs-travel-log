import type { SealStyle } from '../types/trip';

const DEFAULT_SEAL_STYLE: SealStyle = 'passport';

// 여행 JSON에 hero.seal.style이 없을 때 쓰는 나라별 기본 도장 모양.
const SEAL_STYLE_BY_COUNTRY: Record<string, SealStyle> = {
  JP: 'hanko',
  KR: 'postmark',
};

export const defaultSealStyle = (country: string): SealStyle =>
  SEAL_STYLE_BY_COUNTRY[country] ?? DEFAULT_SEAL_STYLE;
