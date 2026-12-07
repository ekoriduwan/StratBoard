export type QuadrantId =
  | 'manage_closely'
  | 'keep_satisfied'
  | 'keep_informed'
  | 'monitor';

export type StakeholderCategory =
  | 'Internal'
  | 'Eksternal'
  | 'Regulator'
  | 'Klien'
  | 'Mitra'
  | 'Media';

export type SupportLevel =
  | 'champion'
  | 'supporter'
  | 'neutral'
  | 'skeptic'
  | 'blocker';

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  organization: string;
  category: StakeholderCategory;
  support: SupportLevel;
  email: string;
  phone: string;
  notes: string;
  placed: boolean;
  /** 0 (low) to 100 (high) -> X-axis */
  interest: number;
  /** 0 (low) to 100 (high) -> Y-axis */
  power: number;
  updatedAt: string;
}

export interface ProjectMeta {
  title: string;
  organization: string;
  strategist: string;
  period: string;
  objective: string;
}

export interface QuadrantMeta {
  id: QuadrantId;
  code: string;
  title: string;
  subtitle: string;
  shortAction: string;
  description: string;
  bgHex: string;
  activeBgHex: string;
  borderHex: string;
  accentHex: string;
  badgeBgHex: string;
  badgeTextHex: string;
  darkBgHex: string;
  darkActiveBgHex: string;
  darkBorderHex: string;
  darkAccentHex: string;
  darkBadgeBgHex: string;
  darkBadgeTextHex: string;
  defaultPower: number;
  defaultInterest: number;
}

export const QUADRANT_META: Record<QuadrantId, QuadrantMeta> = {
  keep_satisfied: {
    id: 'keep_satisfied',
    code: 'Q2',
    title: 'Jaga Kepuasan',
    subtitle: 'Keep Satisfied',
    shortAction: 'Pengaruh Tinggi · Kepentingan Rendah',
    description:
      'Libatkan pada keputusan kunci dan pastikan kebutuhan utamanya terpenuhi tanpa membebani detail teknis.',
    bgHex: '#FFFDF5',
    activeBgHex: '#FEF3C7',
    borderHex: '#FDE68A',
    accentHex: '#B45309',
    badgeBgHex: '#FEF3C7',
    badgeTextHex: '#92400E',
    darkBgHex: '#19160E',
    darkActiveBgHex: '#2C2310',
    darkBorderHex: '#78350F',
    darkAccentHex: '#FBBF24',
    darkBadgeBgHex: '#451A03',
    darkBadgeTextHex: '#FCD34D',
    defaultPower: 76,
    defaultInterest: 24,
  },
  manage_closely: {
    id: 'manage_closely',
    code: 'Q1',
    title: 'Kelola Intensif',
    subtitle: 'Manage Closely',
    shortAction: 'Pengaruh Tinggi · Kepentingan Tinggi',
    description:
      'Prioritas utama. Bangun kolaborasi erat, komunikasi proaktif, dan pelibatan penuh dalam setiap fase.',
    bgHex: '#F5F7FF',
    activeBgHex: '#E0E7FF',
    borderHex: '#C7D2FE',
    accentHex: '#1E3A8A',
    badgeBgHex: '#E0E7FF',
    badgeTextHex: '#1E3A8A',
    darkBgHex: '#0E1629',
    darkActiveBgHex: '#172554',
    darkBorderHex: '#1E40AF',
    darkAccentHex: '#60A5FA',
    darkBadgeBgHex: '#172554',
    darkBadgeTextHex: '#93C5FD',
    defaultPower: 78,
    defaultInterest: 78,
  },
  monitor: {
    id: 'monitor',
    code: 'Q4',
    title: 'Pantau Berkala',
    subtitle: 'Monitor (Minimal Effort)',
    shortAction: 'Pengaruh Rendah · Kepentingan Rendah',
    description:
      'Pantau pergerakan atau perubahan posisi secara berkala melalui komunikasi umum yang efisien.',
    bgHex: '#F8FAFC',
    activeBgHex: '#E2E8F0',
    borderHex: '#CBD5E1',
    accentHex: '#475569',
    badgeBgHex: '#E2E8F0',
    badgeTextHex: '#334155',
    darkBgHex: '#0F1523',
    darkActiveBgHex: '#1E293B',
    darkBorderHex: '#334155',
    darkAccentHex: '#94A3B8',
    darkBadgeBgHex: '#1E293B',
    darkBadgeTextHex: '#CBD5E1',
    defaultPower: 22,
    defaultInterest: 24,
  },
  keep_informed: {
    id: 'keep_informed',
    code: 'Q3',
    title: 'Beri Informasi',
    subtitle: 'Keep Informed',
    shortAction: 'Pengaruh Rendah · Kepentingan Tinggi',
    description:
      'Berikan pembaruan rutin dan transparan; mereka dapat menjadi pendukung kuat atau penyambung opini.',
    bgHex: '#F2FBF8',
    activeBgHex: '#D1FAE5',
    borderHex: '#A7F3D0',
    accentHex: '#0F766E',
    badgeBgHex: '#D1FAE5',
    badgeTextHex: '#065F46',
    darkBgHex: '#0C1A19',
    darkActiveBgHex: '#132E2B',
    darkBorderHex: '#115E59',
    darkAccentHex: '#2DD4BF',
    darkBadgeBgHex: '#134E4A',
    darkBadgeTextHex: '#5EEAD4',
    defaultPower: 24,
    defaultInterest: 76,
  },
};

export const SUPPORT_META: Record<
  SupportLevel,
  {
    label: string;
    dotHex: string;
    bgHex: string;
    textHex: string;
    borderHex: string;
    darkBgHex: string;
    darkTextHex: string;
    darkBorderHex: string;
  }
> = {
  champion: {
    label: 'Advokat / Pendukung Kuat',
    dotHex: '#059669',
    bgHex: '#ECFDF5',
    textHex: '#065F46',
    borderHex: '#A7F3D0',
    darkBgHex: '#052E16',
    darkTextHex: '#6EE7B7',
    darkBorderHex: '#065F46',
  },
  supporter: {
    label: 'Mendukung',
    dotHex: '#2563EB',
    bgHex: '#EFF6FF',
    textHex: '#1E40AF',
    borderHex: '#BFDBFE',
    darkBgHex: '#172554',
    darkTextHex: '#93C5FD',
    darkBorderHex: '#1E40AF',
  },
  neutral: {
    label: 'Netral',
    dotHex: '#64748B',
    bgHex: '#F1F5F9',
    textHex: '#334155',
    borderHex: '#CBD5E1',
    darkBgHex: '#1E293B',
    darkTextHex: '#CBD5E1',
    darkBorderHex: '#334155',
  },
  skeptic: {
    label: 'Skeptis / Perlu Pendekatan',
    dotHex: '#D97706',
    bgHex: '#FFFBEB',
    textHex: '#92400E',
    borderHex: '#FDE68A',
    darkBgHex: '#451A03',
    darkTextHex: '#FCD34D',
    darkBorderHex: '#92400E',
  },
  blocker: {
    label: 'Penolak / Risiko Tinggi',
    dotHex: '#E11D48',
    bgHex: '#FFF1F2',
    textHex: '#9F1239',
    borderHex: '#FECDD3',
    darkBgHex: '#4C0519',
    darkTextHex: '#FDA4AF',
    darkBorderHex: '#9F1239',
  },
};

export function getQuadrantTheme(qId: QuadrantId, isDark: boolean) {
  const q = QUADRANT_META[qId];
  return {
    ...q,
    bg: isDark ? q.darkBgHex : q.bgHex,
    activeBg: isDark ? q.darkActiveBgHex : q.activeBgHex,
    border: isDark ? q.darkBorderHex : q.borderHex,
    accent: isDark ? q.darkAccentHex : q.accentHex,
    badgeBg: isDark ? q.darkBadgeBgHex : q.badgeBgHex,
    badgeText: isDark ? q.darkBadgeTextHex : q.badgeTextHex,
  };
}

export function getSupportTheme(level: SupportLevel, isDark: boolean) {
  const s = SUPPORT_META[level];
  return {
    ...s,
    bg: isDark ? s.darkBgHex : s.bgHex,
    text: isDark ? s.darkTextHex : s.textHex,
    border: isDark ? s.darkBorderHex : s.borderHex,
  };
}

export const CATEGORIES: StakeholderCategory[] = [
  'Internal',
  'Eksternal',
  'Regulator',
  'Klien',
  'Mitra',
  'Media',
];

export function getQuadrant(power: number, interest: number): QuadrantId {
  if (power >= 50 && interest >= 50) return 'manage_closely';
  if (power >= 50 && interest < 50) return 'keep_satisfied';
  if (power < 50 && interest >= 50) return 'keep_informed';
  return 'monitor';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
