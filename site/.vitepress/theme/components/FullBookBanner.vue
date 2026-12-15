<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from 'vue';
import { useLocale } from '../i18n';

const { t, localePath } = useLocale();

const includeArchDrawers = ref(false);
const isPreparingPrint = ref(false);

let savedOpenIdsBeforePrint: string[] | null = null;
let idleUpgradeTimer: ReturnType<typeof setTimeout> | null = null;

function getOpenDrawerIds(): string[] {
  if (typeof document === 'undefined') return [];
  return Array.from(document.querySelectorAll<HTMLElement>('.arch-drawer.is-open'))
    .map((el) => el.dataset.archId || '')
    .filter(Boolean);
}

function setAllDrawers(open: boolean) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('arch-drawers:set-all', { detail: { open } }));
}

function restoreDrawersIfNeeded() {
  if (typeof window === 'undefined') return;
  if (savedOpenIdsBeforePrint !== null) {
    const toRestore = savedOpenIdsBeforePrint;
    savedOpenIdsBeforePrint = null;
    window.dispatchEvent(
      new CustomEvent('arch-drawers:restore', { detail: { openIds: toRestore } })
    );
  }
}

function promoteVisibleImagesToEager(): HTMLImageElement[] {
  if (typeof document === 'undefined') return [];
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('.vp-doc img')).filter(
    (img) => !img.closest('.no-print') && !img.closest('.arch-drawer:not(.is-open)')
  );

  for (const img of imgs) {
    img.loading = 'eager';
    img.setAttribute('loading', 'eager');
    const srcAttr = img.getAttribute('src');
    if (srcAttr && !img.currentSrc && !img.complete) {
      img.setAttribute('src', srcAttr);
    }
  }
  return imgs;
}

async function waitForAllVisibleImages(): Promise<void> {
  const imgs = promoteVisibleImagesToEager();

  await Promise.all(
    imgs.map(async (img) => {
      if (!img.complete || img.naturalWidth === 0) {
        await new Promise<void>((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            img.removeEventListener('load', finish);
            img.removeEventListener('error', finish);
            resolve();
          };
          img.addEventListener('load', finish, { once: true });
          img.addEventListener('error', finish, { once: true });
          setTimeout(finish, 8000);
        });
      }

      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // Safe fallback if browser skips decode() for cached/offscreen raster
        }
      }
    })
  );
}

function handleBeforePrint() {
  if (savedOpenIdsBeforePrint === null) {
    savedOpenIdsBeforePrint = getOpenDrawerIds();
    if (includeArchDrawers.value) {
      setAllDrawers(true);
    } else if (savedOpenIdsBeforePrint.length > 0) {
      setAllDrawers(false);
    }
  }
  promoteVisibleImagesToEager();
}

function handleAfterPrint() {
  restoreDrawersIfNeeded();
}

async function triggerPrint() {
  if (typeof window === 'undefined' || isPreparingPrint.value) return;

  isPreparingPrint.value = true;
  try {
    savedOpenIdsBeforePrint = getOpenDrawerIds();

    if (includeArchDrawers.value) {
      setAllDrawers(true);
    } else if (savedOpenIdsBeforePrint.length > 0) {
      setAllDrawers(false);
    }

    await nextTick();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await waitForAllVisibleImages();
    await new Promise<void>((resolve) => setTimeout(resolve, 60));

    window.print();
  } finally {
    isPreparingPrint.value = false;
    restoreDrawersIfNeeded();
  }
}

onMounted(() => {
  window.addEventListener('beforeprint', handleBeforePrint);
  window.addEventListener('afterprint', handleAfterPrint);

  // Pre-warm main monograph illustrations on /full_book after initial paint so
  // direct Ctrl/Cmd+P or automated PDF export never encounters unloaded lazy images.
  idleUpgradeTimer = setTimeout(() => {
    const proseImgs = Array.from(
      document.querySelectorAll<HTMLImageElement>('.vp-doc p.book-figure-frame img')
    );
    for (const img of proseImgs) {
      img.loading = 'eager';
      img.setAttribute('loading', 'eager');
    }
  }, 180);
});

onUnmounted(() => {
  window.removeEventListener('beforeprint', handleBeforePrint);
  window.removeEventListener('afterprint', handleAfterPrint);
  if (idleUpgradeTimer !== null) {
    clearTimeout(idleUpgradeTimer);
  }
});
</script>

<template>
  <div class="kit-banner no-print">
    <div class="kit-banner-info">
      <div class="kit-banner-eyebrow">{{ t('COMPLETE EDITION · 3 PARTS · 10 CHAPTERS + 2 APPENDICES', 'Complete Edition · 3 Parts · 10 Chapters + 2 Appendices') }}</div>
      <div class="kit-banner-title">{{ t('전 권 단일 합본 (서문 · 1장~10장 · 부록 1·2 전문 · 17.3만 자)', 'The Complete Book in One Volume (Preface · Chapters 1–10 · Appendices 1 and 2)') }}</div>
      <p class="kit-banner-desc">
        {{ t('서문부터 10장, 출처·지시 문장 21선, 책상 옆 실전 도구함(체크리스트·문서 템플릿·응급 처방표)까지 한 호흡으로 통독하거나 A4 종이책 조판으로 인쇄·PDF 소장할 수 있습니다.', 'Everything from the preface through Chapter 10, the source notes and 21 delegation prompts, and the desk-side toolkit of checklists, templates, and emergency fixes. Read it in a single sitting, or print it as a typeset A4 book and keep it as a PDF.') }}
      </p>
    </div>

    <div class="kit-banner-actions">
      <div class="kit-banner-btn-row">
        <button
          type="button"
          class="btn-book btn-primary kit-banner-btn"
          :disabled="isPreparingPrint"
          @click="triggerPrint"
        >
          {{ isPreparingPrint ? t('인쇄용 도판 준비 중...', 'Preparing illustrations for print...') : t('인쇄하여 소장하기', 'Print / Save as PDF') }}
        </button>
        <a
          class="btn-book btn-reader-cta kit-banner-btn"
          :href="localePath('/reader')"
        >
          📖 {{ t('종이책으로 넘겨보기', 'Flip Like a Paper Book') }}
        </a>
        <a
          class="btn-book btn-outline kit-banner-btn"
          :href="localePath('/full_book.md')"
          :download="t('delegation-playbook.md', 'delegation-playbook-en.md')"
        >
          {{ t('원문 텍스트 내려받기', 'Download Plain Text') }}
        </a>
      </div>

      <label class="print-arch-option">
        <input
          v-model="includeArchDrawers"
          type="checkbox"
          class="print-arch-checkbox"
        />
        <span>{{ t('구현 아키텍처 서랍(20종) 포함해 인쇄', 'Include 20 Architecture Drawers in Print') }}</span>
      </label>
    </div>
  </div>
</template>
