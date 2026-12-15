import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

/**
 * Shared bilingual (ko / en) locale helper for every theme component.
 *
 * isEn  — true on any /en/ page (VitePress locale `lang` starting with "en",
 *         or a page whose relativePath lives under en/ as a fallback).
 * t     — pick the Korean or English string: t('목차', 'Contents').
 * localePath — prefix an in-site route with /en when on the English edition,
 *         then apply the site base: localePath('/reader') -> /delegationPlayBook/en/reader.
 * storageKey — namespace a localStorage key per locale: storageKey('x') -> 'x' | 'en-x'.
 */
export function isEnglishLocale(lang: string | undefined, relativePath: string | undefined): boolean {
  const l = (lang || '').toLowerCase();
  const rp = (relativePath || '').replace(/^\/+/, '');
  return l.startsWith('en') || rp.startsWith('en/');
}

export function useLocale() {
  const { lang, page } = useData();
  const isEn = computed(() => isEnglishLocale(lang.value, page.value?.relativePath));

  const t = (ko: string, en: string): string => (isEn.value ? en : ko);

  const routePath = (p: string): string => {
    const clean = p.startsWith('/') ? p : `/${p}`;
    if (!isEn.value) return clean;
    return clean === '/' ? '/en/' : `/en${clean}`;
  };

  const localePath = (p: string): string => withBase(routePath(p));

  const storageKey = (key: string): string => (isEn.value ? `en-${key}` : key);

  return { isEn, t, routePath, localePath, storageKey };
}
