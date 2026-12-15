import { ref } from 'vue';
import { withBase } from 'vitepress';

export type ArtStyle = 'ink' | 'comic' | 'blueprint';

export const ART_STYLE_STORAGE_KEY = 'delegation-playbook-art-style';

export const STYLE_ASSET_LIST = [
  'fig_preface_stopwatch',
  'ch01_conductor',
  'ch01_literal_agent',
  'ch02_three_notebooks',
  'ch03_glass_lock',
  'ch04_atelier',
  'ch05_scenarios_compass',
  'ch07_human_last_line',
  'fig01_workslop_relay',
  'fig01_five_min_illusion',
  'fig02_jagged_frontier',
  'fig02_interview_flip',
  'fig03_postit_vs_lock',
  'fig03_draft_staging',
  'fig04_silent_skip',
  'fig04_407_grid',
  'fig05_green_light_loop',
  'fig05_async_shift',
  'fig06_apology_loop',
  'fig06_context_rot',
  'fig07_cost_of_error_spectrum',
  'fig07_monday_30min',
  'diag01_editor_seat',
  'diag02_reverse_interview',
  'diag03_safe_first_step',
  'diag04_red_flag_one_second',
  'diag05_async_brakes',
  'diag06_compounding_drawers',
  'diag07_human_sanctuary',
  'ch07_multi_agent',
  'fig07m_critic_split',
  'diag07m_when_to_split',
  'ch08_team_charter',
  'fig08_stigma_vs_charter',
  'diag08_junior_skill_ladder',
  'ch09_five_desks',
  'fig09_five_roles_matrix',
  'diag09_weekly_rhythm',
] as const;

export const STYLE_ASSET_BASES = new Set<string>(STYLE_ASSET_LIST);

export const ART_STYLE_OPTIONS: ReadonlyArray<{
  value: ArtStyle;
  icon: string;
  label: string;
  shortLabel: string;
  labelEn: string;
  shortLabelEn: string;
}> = [
  { value: 'ink', icon: '✒️', label: '만년필', shortLabel: '만년필', labelEn: 'Ink', shortLabelEn: 'Ink' },
  { value: 'comic', icon: '💬', label: '만화', shortLabel: '만화', labelEn: 'Comic', shortLabelEn: 'Comic' },
  {
    value: 'blueprint',
    icon: '📐',
    label: '블루프린트',
    shortLabel: '블루프린트',
    labelEn: 'Blueprint',
    shortLabelEn: 'Blueprint',
  },
];

/**
 * English edition: text-bearing figures (fig*, diag*) exist only as English ink renders under
 * /assets/en/styles/ink/. Textless chapter openers (ch*) are shared by both locales in all 3 styles.
 */
export function isTextBearingAsset(baseName: string): boolean {
  return !/^ch\d/.test(baseName);
}

export function isEnglishAssetSrc(src: string | null | undefined): boolean {
  return Boolean(src && src.includes('/assets/en/'));
}

function documentIsEnglish(): boolean {
  if (typeof document === 'undefined') return false;
  return (document.documentElement.lang || '').toLowerCase().startsWith('en');
}

export const currentArtStyle = ref<ArtStyle>('ink');

let initialized = false;

export function isValidArtStyle(val: unknown): val is ArtStyle {
  return val === 'ink' || val === 'comic' || val === 'blueprint';
}

export function extractStyleAssetBase(img: HTMLImageElement): string | null {
  if (img.dataset.assetBase) {
    return STYLE_ASSET_BASES.has(img.dataset.assetBase) ? img.dataset.assetBase : null;
  }

  const rawSrc = img.getAttribute('src') || img.src || '';
  if (!rawSrc) return null;

  const cleanPath = rawSrc.split('?')[0].split('#')[0];
  const fileName = cleanPath.split('/').pop() || '';
  if (!fileName) return null;

  for (const base of STYLE_ASSET_BASES) {
    if (fileName === base || fileName.startsWith(`${base}.`)) {
      img.dataset.assetBase = base;
      return base;
    }
  }

  return null;
}

export function resolveStyleAssetUrl(
  baseName: string,
  style: ArtStyle,
  options?: { highRes?: boolean; english?: boolean }
): string {
  if (options?.english && isTextBearingAsset(baseName)) {
    // English text figures: always the English ink render, never fall back to Korean-lettered art
    return withBase(`/assets/en/styles/ink/${baseName}.webp`);
  }
  if (style === 'comic') {
    return withBase(`/assets/styles/comic/${baseName}.webp`);
  }
  if (style === 'blueprint') {
    return withBase(`/assets/styles/blueprint/${baseName}.webp`);
  }
  if (options?.highRes) {
    return withBase(`/assets/${baseName}.png`);
  }
  return withBase(`/assets/styles/ink/${baseName}.webp`);
}

export function applyArtStyleToDocument(style: ArtStyle = currentArtStyle.value): number {
  if (typeof document === 'undefined') return 0;

  document.documentElement.dataset.artStyle = style;

  const docImgs = document.querySelectorAll<HTMLImageElement>('.vp-doc img');
  const pageIsEnglish = documentIsEnglish();
  let matchedCount = 0;

  for (const img of docImgs) {
    if (!img.getAttribute('decoding')) {
      img.setAttribute('decoding', 'async');
    }
    if (!img.getAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }

    const base = extractStyleAssetBase(img);
    if (!base) continue;
    matchedCount++;

    if (!img.dataset.assetLocale) {
      img.dataset.assetLocale =
        isEnglishAssetSrc(img.getAttribute('src')) || pageIsEnglish ? 'en' : 'ko';
    }
    const english = img.dataset.assetLocale === 'en';

    const targetSrc = resolveStyleAssetUrl(base, style, { english });
    if (img.getAttribute('src') !== targetSrc) {
      img.setAttribute('src', targetSrc);
    }
  }

  return matchedCount;
}

export function initArtStyleFromStorage() {
  if (typeof window === 'undefined') return;
  if (!initialized) {
    initialized = true;
    try {
      const saved = window.localStorage.getItem(ART_STYLE_STORAGE_KEY);
      if (isValidArtStyle(saved)) {
        currentArtStyle.value = saved;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }
  applyArtStyleToDocument(currentArtStyle.value);
}

export function setArtStyle(style: ArtStyle) {
  currentArtStyle.value = style;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ART_STYLE_STORAGE_KEY, style);
    } catch {
      // Ignore storage write errors
    }
  }
  applyArtStyleToDocument(style);
}
