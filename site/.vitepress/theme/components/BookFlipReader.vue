<script setup lang="ts">
import { ref, shallowRef, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { withBase } from 'vitepress';
import { useLocale } from '../i18n';
import {
  ART_STYLE_OPTIONS,
  STYLE_ASSET_BASES,
  currentArtStyle,
  initArtStyleFromStorage,
  resolveStyleAssetUrl,
  setArtStyle,
  type ArtStyle,
} from '../artStyleStore';

export interface ReaderBlock {
  kind: 'heading' | 'figure' | 'paragraph' | 'quote' | 'list' | 'table' | 'hr';
  html: string;
}

export interface ReaderSection {
  id: string;
  partLabel: string;
  title: string;
  blocks: ReaderBlock[];
}

export interface ReaderBookData {
  title: string;
  subtitle: string;
  coverImage: string;
  sections: ReaderSection[];
}

type FontSizeKey = 'sm' | 'md' | 'lg';
type DeskTheme = 'day' | 'night';

interface NormalizedBlock {
  uid: string;
  sectionIndex: number;
  sectionId: string;
  partLabel: string;
  sectionTitle: string;
  blockIndexInSection: number;
  isSectionStart: boolean;
  kind: ReaderBlock['kind'];
  rawHtml: string;
  styledHtml: string;
}

interface PageItem {
  uid: string;
  kind: ReaderBlock['kind'];
  html: string;
  scrollable: boolean;
}

interface BookPage {
  pageNumber: number; // 1-based content page number (0 reserved for cover)
  isCover?: boolean;
  isBlank?: boolean;
  sectionIndex: number;
  sectionId: string;
  partLabel: string;
  sectionTitle: string;
  firstBlockIndex: number;
  isChapterStart: boolean;
  items: PageItem[];
}

interface ZoomImageState {
  src: string;
  baseName: string | null;
  alt: string;
  caption: string;
}

const STORAGE_ANCHOR_KEY = 'delegation-reader-anchor-v1';
const STORAGE_FONT_KEY = 'delegation-reader-fontsize-v1';
const STORAGE_DESK_KEY = 'delegation-reader-desk-v1';
const STORAGE_SOUND_KEY = 'delegation-reader-sound-v1';

// Bilingual: English edition uses /en/reader_data.json, en- prefixed storage keys and English UI strings
const { isEn, t, localePath, storageKey } = useLocale();

const FONT_SIZE_OPTIONS: ReadonlyArray<{ key: FontSizeKey; label: string; aria: string }> = [
  { key: 'sm', label: '가−', aria: '글자 작게', labelEn: 'A−', ariaEn: 'Smaller text' },
  { key: 'md', label: '가', aria: '글자 보통', labelEn: 'A', ariaEn: 'Normal text' },
  { key: 'lg', label: '가+', aria: '글자 크게', labelEn: 'A+', ariaEn: 'Larger text' },
];

const bookData = shallowRef<ReaderBookData | null>(null);
const loadError = ref<string | null>(null);
const isLoading = ref(true);
const isPaginating = ref(false);

const fontSize = ref<FontSizeKey>('md');
const deskTheme = ref<DeskTheme>('day');
const soundEnabled = ref(false);
const prefersReducedMotion = ref(false);

const viewportWidth = ref(1280);
const viewportHeight = ref(860);
const isSpreadMode = computed(() => viewportWidth.value >= 1024 && viewportHeight.value >= 540);

// Pages & Navigation State
// In spread mode:
//   viewIndex === 0 => Cover spread (left empty desk, right front cover)
//   viewIndex === k (k >= 1) => Left = pages[(k-1)*2], Right = pages[(k-1)*2 + 1] (or blank endleaf)
// In single mode:
//   viewIndex === 0 => Cover sheet
//   viewIndex === p (p >= 1) => pages[p - 1]
const contentPages = shallowRef<BookPage[]>([]);
const viewIndex = ref(0);

// TOC Drawer & Scrubber Preview
const isTocOpen = ref(false);
const isScrubbing = ref(false);
const scrubPreviewViewIndex = ref(0);

// Built-in Figure Zoom Modal
const zoomedImage = ref<ZoomImageState | null>(null);
const zoomTwoX = ref(false);

// 3D Page Flip Animation State
const isFlipping = ref(false);
const flipDirection = ref<'next' | 'prev'>('next');
const flipFromView = ref(0);
const flipToView = ref(0);
let flipTimer: ReturnType<typeof setTimeout> | null = null;
let resizeDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let audioCtx: AudioContext | null = null;
let layoutGeneration = 0;

// DOM Refs for Measurement
const stageRef = ref<HTMLElement | null>(null);
const measurerRef = ref<HTMLElement | null>(null);
const boardOuterW = ref(1120);
const boardOuterH = ref(720);
const sheetPadX = ref(42);
const pageBodyWidth = ref(460);
const pageBodyHeight = ref(560);

// Touch Swipe State
let touchStartX = 0;
let touchStartY = 0;
let touchStartTime = 0;
let touchIgnore = false;

const maxViewIndex = computed(() => {
  const total = contentPages.value.length;
  if (total === 0) return 0;
  if (isSpreadMode.value) {
    return Math.ceil(total / 2);
  }
  return total;
});

const totalContentPages = computed(() => contentPages.value.length);

// Compute page pair for any given viewIdx
function getSpreadPair(targetViewIdx: number): {
  isCoverSpread: boolean;
  left: BookPage | null;
  right: BookPage | null;
} {
  if (targetViewIdx <= 0) {
    return {
      isCoverSpread: true,
      left: null,
      right: makeCoverPage(),
    };
  }
  const pages = contentPages.value;
  const leftIdx = (targetViewIdx - 1) * 2;
  const rightIdx = leftIdx + 1;
  const leftPage = pages[leftIdx] || makeBlankEndleaf(leftIdx + 1);
  const rightPage = pages[rightIdx] || makeBlankEndleaf(rightIdx + 1);
  return {
    isCoverSpread: false,
    left: leftPage,
    right: rightPage,
  };
}

function getSinglePage(targetViewIdx: number): BookPage {
  if (targetViewIdx <= 0) {
    return makeCoverPage();
  }
  return contentPages.value[targetViewIdx - 1] || makeBlankEndleaf(targetViewIdx);
}

function makeCoverPage(): BookPage {
  return {
    pageNumber: 0,
    isCover: true,
    sectionIndex: -1,
    sectionId: 'cover',
    partLabel: t('표지', 'Cover'),
    sectionTitle: bookData.value?.title || t('AI 에이전트 위임 플레이북', 'The AI Agent Delegation Playbook'),
    firstBlockIndex: 0,
    isChapterStart: false,
    items: [],
  };
}

function makeBlankEndleaf(pageNumber: number): BookPage {
  const last = contentPages.value[contentPages.value.length - 1];
  return {
    pageNumber,
    isBlank: true,
    sectionIndex: last ? last.sectionIndex : 0,
    sectionId: last ? last.sectionId : 'end',
    partLabel: last ? last.partLabel : '',
    sectionTitle: last ? last.sectionTitle : '',
    firstBlockIndex: 0,
    isChapterStart: false,
    items: [],
  };
}

// Active display pages (during 3D flip, background shows the newly revealed static halves)
const currentSpread = computed(() => getSpreadPair(viewIndex.value));
const currentSingle = computed(() => getSinglePage(viewIndex.value));

const flipOriginSpread = computed(() => getSpreadPair(flipFromView.value));
const flipTargetSpread = computed(() => getSpreadPair(flipToView.value));
const flipOriginSingle = computed(() => getSinglePage(flipFromView.value));
const flipTargetSingle = computed(() => getSinglePage(flipToView.value));

const renderedLeftPage = computed<BookPage | null>(() => {
  if (!isFlipping.value) {
    return currentSpread.value.left;
  }
  if (flipDirection.value === 'next') {
    return flipOriginSpread.value.left;
  }
  return flipTargetSpread.value.left;
});

const renderedRightPage = computed<BookPage | null>(() => {
  if (!isFlipping.value) {
    return currentSpread.value.right;
  }
  if (flipDirection.value === 'next') {
    return flipTargetSpread.value.right;
  }
  return flipOriginSpread.value.right;
});

const flipFrontPage = computed<BookPage | null>(() => {
  if (!isFlipping.value) return null;
  if (isSpreadMode.value) {
    return flipDirection.value === 'next'
      ? flipOriginSpread.value.right
      : flipOriginSpread.value.left;
  }
  return flipDirection.value === 'next' ? flipOriginSingle.value : flipTargetSingle.value;
});

const flipBackPage = computed<BookPage | null>(() => {
  if (!isFlipping.value || !isSpreadMode.value) return null;
  return flipDirection.value === 'next'
    ? flipTargetSpread.value.left
    : flipTargetSpread.value.right;
});

const renderedSingleBackgroundPage = computed<BookPage>(() => {
  if (!isFlipping.value) return currentSingle.value;
  return flipDirection.value === 'next' ? flipTargetSingle.value : flipOriginSingle.value;
});

const activeHeaderSection = computed(() => {
  if (viewIndex.value <= 0) {
    return {
      id: 'cover',
      partLabel: t('표지', 'Cover'),
      title: bookData.value?.title || t('AI 에이전트 위임 플레이북', 'The AI Agent Delegation Playbook'),
    };
  }
  if (isSpreadMode.value) {
    const sp = currentSpread.value;
    const refPage =
      sp.right && sp.right.isChapterStart && !sp.right.isBlank
        ? sp.right
        : sp.left && !sp.left.isBlank
          ? sp.left
          : sp.right;
    if (refPage) {
      return {
        id: refPage.sectionId,
        partLabel: refPage.partLabel,
        title: refPage.sectionTitle,
      };
    }
  } else {
    const pg = currentSingle.value;
    return {
      id: pg.sectionId,
      partLabel: pg.partLabel,
      title: pg.sectionTitle,
    };
  }
  return { id: 'cover', partLabel: '', title: '' };
});

const pageReadoutText = computed(() => {
  const total = totalContentPages.value;
  if (total === 0) return t('표지', 'Cover');
  if (viewIndex.value <= 0) {
    return t(`표지 · 총 ${total}쪽`, `Cover · ${total} pages`);
  }
  if (isSpreadMode.value) {
    const leftNum = (viewIndex.value - 1) * 2 + 1;
    const rightNum = Math.min(total, leftNum + 1);
    if (leftNum >= total) return t(`${leftNum} / ${total}쪽`, `${leftNum} / ${total}`);
    return t(`${leftNum}–${rightNum} / ${total}쪽`, `${leftNum}–${rightNum} / ${total}`);
  }
  return t(`${viewIndex.value} / ${total}쪽`, `${viewIndex.value} / ${total}`);
});

const scrubTooltipText = computed(() => {
  const idx = scrubPreviewViewIndex.value;
  const total = totalContentPages.value;
  if (idx <= 0 || total === 0) return t('표지 (책 맨 앞)', 'Cover (front of book)');
  if (isSpreadMode.value) {
    const sp = getSpreadPair(idx);
    const pg = sp.left || sp.right;
    const leftNum = (idx - 1) * 2 + 1;
    const rightNum = Math.min(total, leftNum + 1);
    const range = leftNum === rightNum
      ? t(`${leftNum}쪽`, `p. ${leftNum}`)
      : t(`${leftNum}–${rightNum}쪽`, `pp. ${leftNum}–${rightNum}`);
    return pg ? `${pg.partLabel} · ${range}` : range;
  }
  const pg = getSinglePage(idx);
  return t(`${pg.partLabel} · ${pg.pageNumber} / ${total}쪽`, `${pg.partLabel} · ${pg.pageNumber} / ${total}`);
});

const scrubPercent = computed(() => {
  const max = maxViewIndex.value;
  if (max <= 0) return 0;
  const val = isScrubbing.value ? scrubPreviewViewIndex.value : viewIndex.value;
  return Math.min(100, Math.max(0, (val / max) * 100));
});

// Dynamic stacked paper thickness ratio (0.0 at front -> 1.0 at back)
const readingProgressRatio = computed(() => {
  const max = maxViewIndex.value;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, viewIndex.value / max));
});

const chapterStartPageMap = computed<Record<string, number>>(() => {
  const map: Record<string, number> = {};
  for (const pg of contentPages.value) {
    if (map[pg.sectionId] === undefined) {
      map[pg.sectionId] = pg.pageNumber;
    }
  }
  return map;
});

// Rewrite figure image URLs according to currentArtStyle
function applyArtStyleToBlockHtml(rawHtml: string, style: ArtStyle): string {
  if (!rawHtml.includes('<img')) return rawHtml;

  return rawHtml.replace(/<img\b[^>]*>/gi, (imgTag) => {
    let base: string | null = null;
    const attrMatch = imgTag.match(/data-(?:style|asset)-base=["']([^"']+)["']/i);
    if (attrMatch && STYLE_ASSET_BASES.has(attrMatch[1])) {
      base = attrMatch[1];
    } else {
      const srcMatch = imgTag.match(/\bsrc=["']([^"']+)["']/i);
      if (srcMatch) {
        const fileName = srcMatch[1].split('?')[0].split('#')[0].split('/').pop() || '';
        for (const candidate of STYLE_ASSET_BASES) {
          if (fileName === candidate || fileName.startsWith(`${candidate}.`)) {
            base = candidate;
            break;
          }
        }
      }
    }

    let updated = imgTag.replace(/\bloading=["']lazy["']/gi, 'loading="eager"');
    if (!base) return updated;

    const english = isEn.value || imgTag.includes('/assets/en/');
    const targetUrl = resolveStyleAssetUrl(base, style, { english });
    if (/\bsrc=["'][^"']*["']/i.test(updated)) {
      updated = updated.replace(/\bsrc=["'][^"']*["']/i, `src="${targetUrl}"`);
    }
    if (!/data-style-base=/i.test(updated)) {
      updated = updated.replace('<img', `<img data-style-base="${base}"`);
    }
    return updated;
  });
}

// Fine-grained book-grade atomic block splitter:
// 1. Splits every <ol>/<ul> into per-<li> slices with exact start="N" numbering so lists fill remaining page space cleanly.
// 2. Splits multi-part <blockquote> templates (e.g. Appendix D) into cohesive sub-section slices.
// 3. Splits multi-row <table> blocks (e.g. Appendix E) into 2-row slices with repeated <thead>.
function expandSectionBlocks(data: ReaderBookData, style: ArtStyle): NormalizedBlock[] {
  const result: NormalizedBlock[] = [];
  if (typeof document === 'undefined') return result;

  const scratch = document.createElement('div');

  data.sections.forEach((sec, secIdx) => {
    let isFirstOfSection = true;

    const pushBlock = (
      uid: string,
      blkIdx: number,
      kind: ReaderBlock['kind'],
      htmlStr: string
    ) => {
      result.push({
        uid,
        sectionIndex: secIdx,
        sectionId: sec.id,
        partLabel: sec.partLabel,
        sectionTitle: sec.title,
        blockIndexInSection: blkIdx,
        isSectionStart: isFirstOfSection,
        kind,
        rawHtml: htmlStr,
        styledHtml: applyArtStyleToBlockHtml(htmlStr, style),
      });
      isFirstOfSection = false;
    };

    // Prepend an authentic chapter title header block at the start of every section
    const headerHtml = `<header class="reader-chapter-opener">
      <div class="reader-opener-part">${escapeHtml(sec.partLabel)}</div>
      <h1 class="reader-opener-title">${escapeHtml(sec.title)}</h1>
      <div class="reader-opener-rule" aria-hidden="true"></div>
    </header>`;
    // Opener uses blockIndex -1 so saved anchors / TOC jumps always resolve to the true chapter start page
    pushBlock(`${sec.id}-opener`, -1, 'heading', headerHtml);

    sec.blocks.forEach((blk, blkIdx) => {
      // Skip duplicate H1 if prepare_site included chapter's H1 inside blocks
      if (blkIdx === 0 && blk.kind === 'heading' && /^<h1\b/i.test(blk.html.trim())) {
        return;
      }

      // 1. Atomic per-<li> splitting for <ol> and <ul> with preserved start="N"
      if (blk.kind === 'list') {
        scratch.innerHTML = blk.html;
        const listEl = scratch.firstElementChild as HTMLElement | null;
        if (listEl && (listEl.tagName === 'UL' || listEl.tagName === 'OL')) {
          const children = Array.from(listEl.children).filter((c) => c.tagName === 'LI');
          if (children.length >= 1) {
            const isOrdered = listEl.tagName === 'OL';
            const baseStart = isOrdered ? Number(listEl.getAttribute('start') || '1') : 1;
            const isChecklist =
              !isOrdered &&
              children.some((li) => /^[□☐✓☑]\s/.test((li.textContent || '').trim()));

            children.forEach((li, itemOffset) => {
              const tag = isOrdered ? 'ol' : 'ul';
              const itemNumber = baseStart + itemOffset;
              const startAttr = isOrdered ? ` start="${itemNumber}"` : '';
              const cls = isOrdered
                ? 'reader-ol-slice'
                : isChecklist
                  ? 'reader-checklist-ul'
                  : 'reader-ul-slice';

              // If an ordered list item contains a nested <ul> with >= 2 citations (e.g. Appendix A),
              // keep the item title + first citation attached to <ol start="N"> and emit remaining citations
              // as aligned continuation sub-items so even 360px mobile pages never orphan headings or clip tall items.
              const directNestedUl = isOrdered
                ? (Array.from(li.children).find((c) => c.tagName === 'UL') as HTMLElement | undefined)
                : undefined;
              const nestedBullets = directNestedUl
                ? (Array.from(directNestedUl.children).filter(
                    (c) => c.tagName === 'LI'
                  ) as HTMLElement[])
                : [];

              const hasBlockquoteAndUl =
                isOrdered &&
                directNestedUl &&
                Array.from(li.children).some((c) => c.tagName === 'BLOCKQUOTE');

              if (isOrdered && directNestedUl && (nestedBullets.length >= 2 || hasBlockquoteAndUl)) {
                const liClone = li.cloneNode(true) as HTMLElement;
                const cloneUl = Array.from(liClone.children).find((c) => c.tagName === 'UL');
                const startBulletIdx = hasBlockquoteAndUl ? 0 : 1;
                if (cloneUl) {
                  if (hasBlockquoteAndUl) {
                    cloneUl.remove();
                  } else {
                    cloneUl.innerHTML = nestedBullets[0].outerHTML;
                  }
                }
                const headChunkHtml = `<ol class="${cls}"${startAttr}>${liClone.outerHTML}</ol>`;
                pushBlock(`${sec.id}-b${blkIdx}-li${itemOffset}-n0`, blkIdx, 'list', headChunkHtml);

                for (let nb = startBulletIdx; nb < nestedBullets.length; nb += 1) {
                  const subHtml = `<div class="reader-nested-sublist"><ul>${nestedBullets[nb].outerHTML}</ul></div>`;
                  pushBlock(
                    `${sec.id}-b${blkIdx}-li${itemOffset}-n${nb + 1}`,
                    blkIdx,
                    'list',
                    subHtml
                  );
                }
                return;
              }

              const chunkHtml = `<${tag} class="${cls}"${startAttr}>${li.outerHTML}</${tag}>`;
              pushBlock(`${sec.id}-b${blkIdx}-li${itemOffset}`, blkIdx, 'list', chunkHtml);
            });
            return;
          }
        }
      }

      // 2. Multi-section <blockquote> splitting (e.g. Appendix D templates, max 2 list items per slice for 360px mobile safety)
      if (blk.kind === 'quote') {
        scratch.innerHTML = blk.html;
        const quoteEl = scratch.firstElementChild as HTMLElement | null;
        if (quoteEl && quoteEl.tagName === 'BLOCKQUOTE' && quoteEl.children.length >= 2) {
          const qChildren = Array.from(quoteEl.children) as HTMLElement[];
          const groups: string[] = [];
          let idx = 0;
          while (idx < qChildren.length) {
            const cur = qChildren[idx];
            const next = idx + 1 < qChildren.length ? qChildren[idx + 1] : null;
            if (cur.tagName === 'P' && next && (next.tagName === 'UL' || next.tagName === 'OL')) {
              const lTag = next.tagName.toLowerCase();
              const lItems = Array.from(next.children).filter((c) => c.tagName === 'LI');
              const baseStart = lTag === 'ol' ? Number(next.getAttribute('start') || '1') : 1;
              if (lItems.length > 2) {
                const firstTwo = lItems.slice(0, 2).map((li) => li.outerHTML).join('');
                const start0 = lTag === 'ol' ? ` start="${baseStart}"` : '';
                groups.push(`${cur.outerHTML}<${lTag}${start0}>${firstTwo}</${lTag}>`);
                for (let k = 2; k < lItems.length; k += 2) {
                  const chunk = lItems.slice(k, k + 2).map((li) => li.outerHTML).join('');
                  const startK = lTag === 'ol' ? ` start="${baseStart + k}"` : '';
                  groups.push(`<${lTag}${startK}>${chunk}</${lTag}>`);
                }
              } else {
                groups.push(cur.outerHTML + next.outerHTML);
              }
              idx += 2;
            } else if (cur.tagName === 'UL' || cur.tagName === 'OL') {
              const lTag = cur.tagName.toLowerCase();
              const lItems = Array.from(cur.children).filter((c) => c.tagName === 'LI');
              const baseStart = lTag === 'ol' ? Number(cur.getAttribute('start') || '1') : 1;
              for (let k = 0; k < lItems.length; k += 2) {
                const chunk = lItems.slice(k, k + 2).map((li) => li.outerHTML).join('');
                const startK = lTag === 'ol' ? ` start="${baseStart + k}"` : '';
                groups.push(`<${lTag}${startK}>${chunk}</${lTag}>`);
              }
              idx += 1;
            } else {
              groups.push(cur.outerHTML);
              idx += 1;
            }
          }

          if (groups.length >= 2) {
            groups.forEach((innerHtml, gIdx) => {
              const posCls =
                gIdx === 0
                  ? 'is-quote-first'
                  : gIdx === groups.length - 1
                    ? 'is-quote-last'
                    : 'is-quote-mid';
              const sliceHtml = `<blockquote class="reader-quote-slice ${posCls}">${innerHtml}</blockquote>`;
              pushBlock(`${sec.id}-b${blkIdx}-q${gIdx}`, blkIdx, 'quote', sliceHtml);
            });
            return;
          }
        }
      }

      // 3. Multi-row <table> splitting (1 row per slice; adjacent slices on same page fuse seamlessly into 1 table!)
      if (blk.kind === 'table') {
        scratch.innerHTML = blk.html;
        const tableEl = scratch.querySelector('table');
        if (tableEl) {
          const theadEl = tableEl.querySelector('thead');
          const tbodyEl = tableEl.querySelector('tbody');
          const rows = tbodyEl
            ? (Array.from(tbodyEl.children).filter((r) => r.tagName === 'TR') as HTMLElement[])
            : [];
          if (rows.length >= 1) {
            const thEls = theadEl ? (Array.from(theadEl.querySelectorAll('th')) as HTMLElement[]) : [];
            const colCount =
              thEls.length || rows[0]?.querySelectorAll('td, th').length || 0;
            const isNumericFirstCol =
              colCount >= 2 &&
              rows.every((tr) => /^\d+$/.test((tr.children[0]?.textContent || '').trim()));

            let colgroupHtml = '';
            if (colCount >= 2) {
              const weights: number[] = [];
              for (let c = 0; c < colCount; c += 1) {
                if (c === 0 && isNumericFirstCol) {
                  weights.push(0);
                  continue;
                }
                const hLen = (thEls[c]?.textContent || '').trim().length;
                let sumBody = 0;
                for (const tr of rows) {
                  sumBody += ((tr.children[c]?.textContent || '').trim()).length;
                }
                const avgBody = sumBody / Math.max(1, rows.length);
                weights.push(Math.sqrt(Math.max(hLen * 1.3, avgBody)) + 2.3);
              }

              const pcts = new Array<number>(colCount).fill(0);
              if (isNumericFirstCol) {
                const fixedFirst = 8;
                pcts[0] = fixedFirst;
                const remBudget = 100 - fixedFirst;
                const minCol = colCount >= 5 ? 17 : 18;
                const weightSum = weights.slice(1).reduce((a, b) => a + b, 0) || 1;
                const raw = weights.slice(1).map((w) => Math.max(minCol, (w / weightSum) * remBudget));
                const rawSum = raw.reduce((a, b) => a + b, 0) || 1;
                for (let c = 1; c < colCount; c += 1) {
                  pcts[c] = Number(((raw[c - 1] / rawSum) * remBudget).toFixed(2));
                }
              } else {
                const minCol = colCount === 3 ? 19 : colCount === 4 ? 17 : 14;
                const weightSum = weights.reduce((a, b) => a + b, 0) || 1;
                const raw = weights.map((w) => Math.max(minCol, (w / weightSum) * 100));
                const rawSum = raw.reduce((a, b) => a + b, 0) || 1;
                for (let c = 0; c < colCount; c += 1) {
                  pcts[c] = Number(((raw[c] / rawSum) * 100).toFixed(2));
                }
              }

              colgroupHtml = `<colgroup>${pcts.map((p) => `<col style="width:${p}%" />`).join('')}</colgroup>`;
            }

            const theadHtml = theadEl ? theadEl.outerHTML : '';
            const numCls = isNumericFirstCol ? ' has-num-col' : '';
            rows.forEach((tr, rIdx) => {
              const sliceHtml = `<div class="reader-table-wrap"><table class="reader-table-slice${numCls}" data-cols="${colCount}">${colgroupHtml}${theadHtml}<tbody>${tr.outerHTML}</tbody></table></div>`;
              pushBlock(`${sec.id}-b${blkIdx}-tr${rIdx}`, blkIdx, 'table', sliceHtml);
            });
            return;
          }
        }
      }

      pushBlock(`${sec.id}-b${blkIdx}`, blkIdx, blk.kind, blk.html);
    });
  });

  return result;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function computePageDimensions() {
  if (typeof window === 'undefined') return;
  viewportWidth.value = window.innerWidth;
  viewportHeight.value = window.innerHeight;

  const topBottomChrome = viewportWidth.value < 640 ? 98 : 106;
  const stageAvailH = Math.max(320, viewportHeight.value - topBottomChrome);

  if (viewportWidth.value >= 1024 && viewportHeight.value >= 540) {
    // 2-page hardcover spread (14px left/right board rim, 10px top/bottom board rim)
    const outerW = Math.min(1180, viewportWidth.value - 88);
    const outerH = Math.min(790, stageAvailH - 20);
    const innerSheetW = Math.floor((outerW - 28) / 2);
    const innerSheetH = outerH - 20;
    const padX = viewportWidth.value >= 1280 ? 44 : 34;

    boardOuterW.value = outerW;
    boardOuterH.value = outerH;
    sheetPadX.value = padX;
    // Top pad (20) + Running head (28) + Head-to-body gap (24) + Body-to-folio gap (16) + Folio (24) + Bottom pad (18) = 130px
    // Subtract 1px from width for .paper-verso border-right so measurer never underestimates line wraps
    pageBodyWidth.value = Math.max(240, innerSheetW - padX * 2 - 1);
    pageBodyHeight.value = Math.max(200, innerSheetH - 130);
  } else {
    // Single-sheet mobile/tablet mode
    const outerW = Math.min(600, viewportWidth.value - 20);
    const outerH = Math.min(820, stageAvailH - 14);
    const padX = viewportWidth.value < 420 ? 18 : 28;

    boardOuterW.value = outerW;
    boardOuterH.value = outerH;
    sheetPadX.value = padX;
    // Border (2) + Top pad (15) + Running head (26) + Head-to-body gap (17) + Body-to-folio gap (12) + Folio (22) + Bottom pad (13) = 107px
    pageBodyWidth.value = Math.max(220, outerW - padX * 2 - 2);
    pageBodyHeight.value = Math.max(180, outerH - 107);
  }
}

function readSavedAnchor(): { sectionId: string; blockIndex: number; onCover?: boolean } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey(STORAGE_ANCHOR_KEY));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.sectionId === 'string') {
      return {
        sectionId: parsed.sectionId,
        blockIndex: typeof parsed.blockIndex === 'number' ? parsed.blockIndex : 0,
        onCover: Boolean(parsed.onCover),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveCurrentAnchor() {
  if (typeof window === 'undefined' || totalContentPages.value === 0) return;
  try {
    if (viewIndex.value <= 0) {
      window.localStorage.setItem(storageKey(STORAGE_ANCHOR_KEY),
        JSON.stringify({ sectionId: 'cover', blockIndex: 0, onCover: true })
      );
      return;
    }
    const refPage = isSpreadMode.value
      ? currentSpread.value.right?.isChapterStart && !currentSpread.value.right.isBlank
        ? currentSpread.value.right
        : currentSpread.value.left || currentSpread.value.right
      : currentSingle.value;
    if (refPage && !refPage.isCover) {
      window.localStorage.setItem(storageKey(STORAGE_ANCHOR_KEY),
        JSON.stringify({
          sectionId: refPage.sectionId,
          blockIndex: refPage.firstBlockIndex,
          onCover: false,
        })
      );
    }
  } catch {
    // Ignore storage errors
  }
}

function findViewIndexForAnchor(
  pages: BookPage[],
  anchor: { sectionId: string; blockIndex: number; onCover?: boolean } | null
): number {
  if (!anchor || anchor.onCover || anchor.sectionId === 'cover' || pages.length === 0) {
    return 0;
  }
  let bestPageIdx = -1;
  for (let i = 0; i < pages.length; i += 1) {
    const pg = pages[i];
    if (pg.sectionId === anchor.sectionId) {
      if (bestPageIdx === -1) bestPageIdx = i;
      if (pg.firstBlockIndex === anchor.blockIndex) {
        // First page that starts with the anchored block (e.g. opener page, or head of a split paragraph)
        bestPageIdx = i;
        break;
      }
      if (pg.firstBlockIndex < anchor.blockIndex) {
        bestPageIdx = i;
      } else {
        break;
      }
    }
  }
  if (bestPageIdx < 0) return 0;
  if (isSpreadMode.value) {
    return Math.floor(bestPageIdx / 2) + 1;
  }
  return bestPageIdx + 1;
}

async function runPagination(preserveCurrentPosition = true, allowOverflowRetry = true) {
  if (!bookData.value || typeof document === 'undefined') return;
  const gen = ++layoutGeneration;
  isPaginating.value = true;

  const anchorToRestore = preserveCurrentPosition ? readSavedAnchor() : null;

  computePageDimensions();
  await nextTick();

  const measurer = measurerRef.value;
  if (!measurer || gen !== layoutGeneration) return;

  const blocks = expandSectionBlocks(bookData.value, currentArtStyle.value);
  const maxBodyH = Math.max(180, pageBodyHeight.value - 18); // 18px safety buffer guarantees zero bottom clipping across all desktop/mobile pages

  // Render all normalized blocks inside hidden measurer in one batch for fast, exact measurement
  measurer.style.width = `${pageBodyWidth.value}px`;
  measurer.style.setProperty('--reader-body-h', `${pageBodyHeight.value}px`);
  measurer.innerHTML = blocks
    .map(
      (b, idx) =>
        `<div class="reader-measure-slot" data-idx="${idx}" data-kind="${b.kind}">${b.styledHtml}</div>`
    )
    .join('');

  // Wait until every web-font subset needed by the rendered book text is loaded, so the
  // measurement never uses fallback-glyph metrics (Noto Serif KR ships ~100+ unicode-range subsets).
  await ensureMeasurerFontsLoaded(measurer);
  if (gen !== layoutGeneration) return;
  lastPaginationFontSig = loadedFontSignature();

  const slotEls = Array.from(measurer.children) as HTMLElement[];
  const heights: number[] = new Array(blocks.length).fill(0);
  for (let i = 0; i < slotEls.length; i += 1) {
    const rect = slotEls[i].getBoundingClientRect();
    heights[i] = Math.ceil(rect.height);
  }
  // Free measurement DOM immediately
  measurer.innerHTML = '';

  // Split a plain <p> at the last sentence boundary whose head still fits availH.
  // DOM Range cloning keeps inline markup (links, strong) well-formed in both halves.
  function splitParagraphToFit(
    html: string,
    availH: number
  ): { headHtml: string; tailHtml: string; headH: number; tailH: number } | null {
    if (!measurer) return null;
    measurer.innerHTML = `<div class="reader-measure-slot">${html}</div>`;
    const srcSlot = measurer.firstElementChild as HTMLElement | null;
    const p = srcSlot?.firstElementChild as HTMLElement | null;
    if (!srcSlot || !p || p.tagName !== 'P' || srcSlot.children.length !== 1) {
      measurer.innerHTML = '';
      return null;
    }

    const boundaries: Array<{ node: Text; offset: number }> = [];
    const textNodes: Text[] = [];
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let tn = walker.nextNode(); tn; tn = walker.nextNode()) {
      textNodes.push(tn as Text);
    }
    textNodes.forEach((tn, tIdx) => {
      const re = /[.?!…]["'”’)\]]*\s+/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(tn.data))) {
        const off = m.index + m[0].length;
        if (off < tn.data.length || tIdx < textNodes.length - 1) {
          boundaries.push({ node: tn, offset: off });
        }
      }
    });
    if (boundaries.length === 0) {
      measurer.innerHTML = '';
      return null;
    }

    const testSlot = document.createElement('div');
    testSlot.className = 'reader-measure-slot';
    measurer.appendChild(testSlot);

    const buildPart = (fromStart: boolean, b: { node: Text; offset: number }): string => {
      const range = document.createRange();
      if (fromStart) {
        range.setStart(p, 0);
        range.setEnd(b.node, b.offset);
      } else {
        range.setStart(b.node, b.offset);
        range.setEnd(p, p.childNodes.length);
      }
      const wrapper = p.cloneNode(false) as HTMLElement;
      wrapper.appendChild(range.cloneContents());
      return wrapper.outerHTML;
    };
    const measure = (partHtml: string): number => {
      testSlot.innerHTML = partHtml;
      return Math.ceil(testSlot.getBoundingClientRect().height);
    };

    let result: { headHtml: string; tailHtml: string; headH: number; tailH: number } | null = null;
    for (let k = boundaries.length - 1; k >= 0; k -= 1) {
      const headHtml = buildPart(true, boundaries[k]);
      const headH = measure(headHtml);
      if (headH <= availH) {
        const tailHtml = buildPart(false, boundaries[k]);
        const tailText = tailHtml.replace(/<[^>]+>/g, '').trim();
        if (tailText.length > 0) {
          result = { headHtml, tailHtml, headH, tailH: measure(tailHtml) };
        }
        break;
      }
    }
    measurer.innerHTML = '';
    return result;
  }

  if (gen !== layoutGeneration) return;

  const INTER_BLOCK_GAP = 10;
  const LIST_SLICE_GAP = 6;
  const pages: BookPage[] = [];
  let curItems: PageItem[] = [];
  let curUsedH = 0;
  let curSecIdx = 0;
  let curSecId = '';
  let curPartLabel = '';
  let curSecTitle = '';
  let curFirstBlockIdx = 0;
  let curIsChapterStart = false;

  function gapBetween(prevKind: ReaderBlock['kind'] | null, nextKind: ReaderBlock['kind']): number {
    if (!prevKind) return 0;
    if (prevKind === 'table' && nextKind === 'table') return 0;
    if (prevKind === 'list' && nextKind === 'list') return LIST_SLICE_GAP;
    if (prevKind === 'quote' && nextKind === 'quote') return LIST_SLICE_GAP;
    return INTER_BLOCK_GAP;
  }

  // Compute exact vertical height required to keep a heading chain together with its first content item
  function computeHeadingKeepChainHeight(startIdx: number): number {
    const secId = blocks[startIdx].sectionId;
    let total = heights[startIdx];
    let j = startIdx + 1;

    // Chain consecutive headings (e.g. H2 -> H3)
    while (j < blocks.length && blocks[j].sectionId === secId && blocks[j].kind === 'heading') {
      total += INTER_BLOCK_GAP + heights[j];
      j += 1;
    }

    // Attach the first content block immediately below the heading(s)
    if (j < blocks.length && blocks[j].sectionId === secId) {
      total += INTER_BLOCK_GAP + heights[j];
      // If that first block is a brief 1-2 line lead-in paragraph before a list/quote/table, keep the first item too if it fits a page
      if (
        blocks[j].kind === 'paragraph' &&
        heights[j] <= 84 &&
        j + 1 < blocks.length &&
        blocks[j + 1].sectionId === secId &&
        blocks[j + 1].kind !== 'heading' &&
        blocks[j + 1].kind !== 'hr'
      ) {
        const withFollow = total + INTER_BLOCK_GAP + heights[j + 1];
        if (withFollow <= maxBodyH) {
          total = withFollow;
        }
      }
    }

    return total;
  }

  function flushPage() {
    if (curItems.length === 0) return;
    pages.push({
      pageNumber: pages.length + 1,
      sectionIndex: curSecIdx,
      sectionId: curSecId,
      partLabel: curPartLabel,
      sectionTitle: curSecTitle,
      firstBlockIndex: curFirstBlockIdx,
      isChapterStart: curIsChapterStart,
      items: curItems,
    });
    curItems = [];
    curUsedH = 0;
    curIsChapterStart = false;
  }

  for (let i = 0; i < blocks.length; i += 1) {
    const blk = blocks[i];
    const h = heights[i];

    // Rule 1: Every new section (chapter/appendix) always opens on a fresh page
    if (blk.isSectionStart) {
      flushPage();
      curSecIdx = blk.sectionIndex;
      curSecId = blk.sectionId;
      curPartLabel = blk.partLabel;
      curSecTitle = blk.sectionTitle;
      curFirstBlockIdx = blk.blockIndexInSection;
      curIsChapterStart = true;
    }

    // Rule 1b: Never place a redundant <hr> as the very first item of a fresh page,
    // or as a trailing orphan at the bottom of a page when the next block will break to a new page.
    if (blk.kind === 'hr') {
      if (curItems.length === 0) {
        continue;
      }
      if (i + 1 < blocks.length && blocks[i + 1].sectionId === blk.sectionId) {
        const prevKind = curItems[curItems.length - 1].kind;
        const g1 = gapBetween(prevKind, 'hr');
        const nextBlk = blocks[i + 1];
        const nextRequired =
          nextBlk.kind === 'heading'
            ? computeHeadingKeepChainHeight(i + 1)
            : heights[i + 1];
        if (curUsedH + g1 + h + INTER_BLOCK_GAP + Math.min(nextRequired, maxBodyH) > maxBodyH) {
          flushPage();
          continue;
        }
      } else {
        continue;
      }
    }

    const prevKind = curItems.length > 0 ? curItems[curItems.length - 1].kind : null;
    const gap = gapBetween(prevKind, blk.kind);

    // Rule 2: Prevent ANY orphaned heading (H2/H3/H4) at the bottom of a page
    if (curItems.length > 0 && blk.kind === 'heading' && !blk.isSectionStart) {
      const chainH = computeHeadingKeepChainHeight(i);
      if (curUsedH + gap + Math.min(chainH, maxBodyH) > maxBodyH) {
        flushPage();
        curSecIdx = blk.sectionIndex;
        curSecId = blk.sectionId;
        curPartLabel = blk.partLabel;
        curSecTitle = blk.sectionTitle;
        curFirstBlockIdx = blk.blockIndexInSection;
      }
    }

    const effectivePrevKind = curItems.length > 0 ? curItems[curItems.length - 1].kind : null;
    const effectiveGap = gapBetween(effectivePrevKind, blk.kind);

    // Rule 2b: Never leave a chapter opener alone on its page. If the lead-in paragraph does not fit
    // under the opener, split it at a sentence boundary so the opener page is filled with real prose.
    if (
      curIsChapterStart &&
      curItems.length === 1 &&
      curItems[0].uid.endsWith('-opener') &&
      blk.kind === 'paragraph' &&
      curUsedH + effectiveGap + h > maxBodyH
    ) {
      const availH = maxBodyH - curUsedH - effectiveGap;
      const split = availH >= 48 ? splitParagraphToFit(blk.styledHtml, availH) : null;
      if (split) {
        curItems.push({
          uid: `${blk.uid}-s0`,
          kind: blk.kind,
          html: split.headHtml,
          scrollable: false,
        });
        curUsedH += effectiveGap + split.headH;
        flushPage();
        blocks.splice(i + 1, 0, {
          ...blk,
          uid: `${blk.uid}-s1`,
          isSectionStart: false,
          rawHtml: split.tailHtml,
          styledHtml: split.tailHtml,
        });
        heights.splice(i + 1, 0, split.tailH);
        continue;
      }
    }

    // Rule 3: If block does not fit in remaining space on a non-empty page, start a fresh page
    if (curItems.length > 0 && curUsedH + effectiveGap + h > maxBodyH) {
      flushPage();
      curSecIdx = blk.sectionIndex;
      curSecId = blk.sectionId;
      curPartLabel = blk.partLabel;
      curSecTitle = blk.sectionTitle;
      curFirstBlockIdx = blk.blockIndexInSection;
    }

    // Rule 4: Safety net for any single atomic block taller than 1 full page
    const exceedsSinglePage = h > maxBodyH;
    const finalPrevKind = curItems.length > 0 ? curItems[curItems.length - 1].kind : null;
    const addedGap = gapBetween(finalPrevKind, blk.kind);

    if (curItems.length === 0) {
      curSecIdx = blk.sectionIndex;
      curSecId = blk.sectionId;
      curPartLabel = blk.partLabel;
      curSecTitle = blk.sectionTitle;
      curFirstBlockIdx = blk.blockIndexInSection;
    }

    curItems.push({
      uid: blk.uid,
      kind: blk.kind,
      html: blk.styledHtml,
      scrollable: exceedsSinglePage && blk.kind !== 'figure',
    });
    curUsedH += addedGap + Math.min(h, maxBodyH);

    if (exceedsSinglePage) {
      flushPage();
    }
  }

  flushPage();

  contentPages.value = pages;
  const restored = findViewIndexForAnchor(pages, anchorToRestore);
  viewIndex.value = Math.min(maxViewIndex.value, Math.max(0, restored));
  scrubPreviewViewIndex.value = viewIndex.value;
  isPaginating.value = false;

  // Safety net: if the freshly rendered page still overflows (fonts changed mid-measure), re-typeset once.
  if (allowOverflowRetry) {
    await nextTick();
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    if (gen !== layoutGeneration) return;
    if (visiblePageOverflows()) {
      saveCurrentAnchor();
      await runPagination(true, false);
    }
  }
}

let lastPaginationFontSig = '';

function loadedFontSignature(): string {
  if (typeof document === 'undefined' || !('fonts' in document)) return '';
  let loaded = 0;
  let total = 0;
  document.fonts.forEach((ff) => {
    total += 1;
    if (ff.status === 'loaded') loaded += 1;
  });
  return `${loaded}/${total}`;
}

function visiblePageOverflows(): boolean {
  if (typeof document === 'undefined') return false;
  const bodies = Array.from(
    document.querySelectorAll<HTMLElement>('.paper-sheet .reader-page-body')
  ).filter((el) => !el.closest('.flip-leaf-3d') && !el.closest('.single-flip-leaf'));
  return bodies.some(
    (b) => !b.querySelector('.is-scrollable-block') && b.scrollHeight > b.clientHeight + 2
  );
}

async function ensureMeasurerFontsLoaded(measurer: HTMLElement) {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  // Force layout so the browser requests every unicode-range subset the measurer text needs
  void measurer.getBoundingClientRect();

  const data = bookData.value;
  const extraText = data
    ? [data.title, data.subtitle || '', ...data.sections.map((s) => `${s.partLabel}${s.title}`)].join('')
    : '';
  const text = Array.from(new Set(Array.from(`${measurer.textContent || ''}${extraText}`)))
    .filter((ch) => ch.trim().length > 0)
    .join('');
  if (!text) return;

  const families = new Set<string>();
  const sampleSelectors = ['', 'table', 'figcaption', 'li::marker', 'code', '.reader-opener-part'];
  for (const sel of sampleSelectors) {
    const el = sel === '' ? measurer : (measurer.querySelector(sel.replace('::marker', '')) as HTMLElement | null);
    if (el) families.add(getComputedStyle(el).fontFamily);
  }

  const loads: Promise<unknown>[] = [];
  for (const fam of families) {
    for (const weight of ['400', '500', '600', '700']) {
      loads.push(document.fonts.load(`${weight} 16px ${fam}`, text).catch(() => []));
    }
  }

  await Promise.race([
    Promise.allSettled(loads).then(() => document.fonts.ready),
    new Promise((r) => setTimeout(r, 8000)),
  ]);
  // Re-flush layout with final font metrics
  void measurer.getBoundingClientRect();
}

// Re-apply art style reactively without losing reading position
function updatePagesArtStyle(style: ArtStyle) {
  if (contentPages.value.length === 0) return;
  contentPages.value = contentPages.value.map((pg) => ({
    ...pg,
    items: pg.items.map((item) => ({
      ...item,
      html: applyArtStyleToBlockHtml(item.html, style),
    })),
  }));
}

// Synthesize subtle whisper-quiet paper brush sound via Web Audio API (no external audio files)
function playPaperFlipSound() {
  if (!soundEnabled.value || typeof window === 'undefined') return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const duration = 0.14;
    const sampleRate = audioCtx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    // Soft pink-ish smoothed noise envelope
    let lastOut = 0;
    for (let i = 0; i < frameCount; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = 0.82 * lastOut + 0.18 * white;
      const t = i / frameCount;
      const env = Math.sin(Math.PI * Math.pow(t, 0.72));
      data[i] = lastOut * env;
    }

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(620, audioCtx.currentTime + duration);
    filter.Q.value = 0.85;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, audioCtx.currentTime + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + duration);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    noiseSource.start();
    noiseSource.stop(audioCtx.currentTime + duration + 0.01);
  } catch {
    // Ignore audio context restrictions silently
  }
}

function finishFlipImmediate() {
  if (flipTimer) {
    clearTimeout(flipTimer);
    flipTimer = null;
  }
  if (isFlipping.value) {
    viewIndex.value = flipToView.value;
    isFlipping.value = false;
  }
}

function navigateToView(targetIdx: number, animate = true) {
  const clamped = Math.min(maxViewIndex.value, Math.max(0, targetIdx));
  if (isFlipping.value) {
    finishFlipImmediate();
  }
  if (clamped === viewIndex.value) return;

  const isAdjacent = Math.abs(clamped - viewIndex.value) === 1;
  const shouldAnimate = animate && isAdjacent && !prefersReducedMotion.value;

  playPaperFlipSound();

  if (!shouldAnimate) {
    viewIndex.value = clamped;
    scrubPreviewViewIndex.value = clamped;
    saveCurrentAnchor();
    return;
  }

  flipDirection.value = clamped > viewIndex.value ? 'next' : 'prev';
  flipFromView.value = viewIndex.value;
  flipToView.value = clamped;
  isFlipping.value = true;

  const durationMs = isSpreadMode.value ? 420 : 340;
  flipTimer = setTimeout(() => {
    viewIndex.value = clamped;
    scrubPreviewViewIndex.value = clamped;
    isFlipping.value = false;
    flipTimer = null;
    saveCurrentAnchor();
  }, durationMs);
}

function goNext() {
  const currentEffective = isFlipping.value ? flipToView.value : viewIndex.value;
  if (currentEffective >= maxViewIndex.value) return;
  navigateToView(currentEffective + 1, true);
}

function goPrev() {
  const currentEffective = isFlipping.value ? flipToView.value : viewIndex.value;
  if (currentEffective <= 0) return;
  navigateToView(currentEffective - 1, true);
}

function jumpToSection(sectionId: string) {
  isTocOpen.value = false;
  if (sectionId === 'cover') {
    navigateToView(0, false);
    return;
  }
  const pageNum = chapterStartPageMap.value[sectionId];
  if (!pageNum) return;
  const targetView = isSpreadMode.value ? Math.floor((pageNum - 1) / 2) + 1 : pageNum;
  navigateToView(targetView, false);
}

function setFontSize(nextSize: FontSizeKey) {
  if (fontSize.value === nextSize) return;
  saveCurrentAnchor();
  fontSize.value = nextSize;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey(STORAGE_FONT_KEY), nextSize);
    } catch {}
  }
  runPagination(true);
}

function toggleDeskTheme() {
  deskTheme.value = deskTheme.value === 'day' ? 'night' : 'day';
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey(STORAGE_DESK_KEY), deskTheme.value);
    } catch {}
  }
}

function toggleSound() {
  soundEnabled.value = !soundEnabled.value;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey(STORAGE_SOUND_KEY), soundEnabled.value ? '1' : '0');
    } catch {}
  }
  if (soundEnabled.value) {
    playPaperFlipSound();
  }
}

function handleScrubInput(e: Event) {
  const input = e.target as HTMLInputElement;
  isScrubbing.value = true;
  scrubPreviewViewIndex.value = Number(input.value);
}

function handleScrubCommit(e: Event) {
  const input = e.target as HTMLInputElement;
  const target = Number(input.value);
  isScrubbing.value = false;
  navigateToView(target, false);
}

// Handle clicks inside rendered page prose (figure zoom + internal chapter jumps)
function handleProseClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null;
  if (!target) return;

  // 1. Image / Figure click -> Open high-res zoom modal
  const imgEl =
    target.tagName === 'IMG'
      ? (target as HTMLImageElement)
      : (target.closest('figure.reader-figure')?.querySelector('img') as HTMLImageElement | null);

  if (imgEl && !target.closest('a')) {
    e.preventDefault();
    e.stopPropagation();
    const fig = imgEl.closest('figure');
    const caption = fig?.querySelector('figcaption')?.textContent?.trim() || imgEl.alt || '';
    const baseAttr = imgEl.getAttribute('data-style-base') || null;
    const baseName = baseAttr && STYLE_ASSET_BASES.has(baseAttr) ? baseAttr : null;
    zoomTwoX.value = false;
    zoomedImage.value = {
      src: baseName
        ? resolveStyleAssetUrl(baseName, currentArtStyle.value, { highRes: true, english: isEn.value })
        : imgEl.currentSrc || imgEl.src,
      baseName,
      alt: imgEl.alt || '',
      caption,
    };
    return;
  }

  // 2. Internal chapter link -> Smooth in-book chapter jump!
  const anchor = target.closest('a') as HTMLAnchorElement | null;
  if (anchor) {
    const href = anchor.getAttribute('href') || '';
    if (href && !href.startsWith('http://') && !href.startsWith('https://')) {
      const slug = href
        .split('#')[0]
        .split('?')[0]
        .replace(/\.html$/, '')
        .replace(/\.md$/, '')
        .split('/')
        .filter(Boolean)
        .pop();
      if (slug && chapterStartPageMap.value[slug] !== undefined) {
        e.preventDefault();
        e.stopPropagation();
        jumpToSection(slug);
      }
    }
  }
}

const activeZoomImageSrc = computed(() => {
  if (!zoomedImage.value) return '';
  if (zoomedImage.value.baseName) {
    return resolveStyleAssetUrl(zoomedImage.value.baseName, currentArtStyle.value, {
      highRes: true,
      english: isEn.value,
    });
  }
  return zoomedImage.value.src;
});

function closeZoomModal() {
  zoomedImage.value = null;
  zoomTwoX.value = false;
}

// Mobile Single-Sheet Edge Tap & Touch Swipe
function handleSingleSheetClick(e: MouseEvent) {
  if (isSpreadMode.value) return;
  const target = e.target as HTMLElement | null;
  if (!target) return;
  if (
    target.closest('a, button, input, figure.reader-figure, img, .is-scrollable-block, table')
  ) {
    return;
  }
  const sel = typeof window !== 'undefined' ? window.getSelection() : null;
  if (sel && sel.toString().length > 0) return;

  const sheet = e.currentTarget as HTMLElement;
  const rect = sheet.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
  if (relX <= 0.22) {
    goPrev();
  } else if (relX >= 0.78) {
    goNext();
  }
}

function handleTouchStart(e: TouchEvent) {
  if (e.touches.length !== 1 || zoomedImage.value || isTocOpen.value) {
    touchIgnore = true;
    return;
  }
  const target = e.target as HTMLElement | null;
  if (target?.closest('.is-scrollable-block, table, input[type="range"]')) {
    touchIgnore = true;
    return;
  }
  touchIgnore = false;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  touchStartTime = Date.now();
}

function handleTouchEnd(e: TouchEvent) {
  if (touchIgnore || e.changedTouches.length !== 1) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const elapsed = Date.now() - touchStartTime;

  if (elapsed < 650 && Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.35) {
    if (dx < 0) goNext();
    else goPrev();
  }
}

function handleKeydown(e: KeyboardEvent) {
  const activeTag = (document.activeElement?.tagName || '').toUpperCase();
  if (activeTag === 'INPUT' && (document.activeElement as HTMLInputElement).type !== 'range') {
    return;
  }
  if (document.querySelector('.book-lightbox-backdrop')) return;

  if (e.key === 'Escape') {
    if (zoomedImage.value) {
      e.preventDefault();
      closeZoomModal();
      return;
    }
    if (isTocOpen.value) {
      e.preventDefault();
      isTocOpen.value = false;
      return;
    }
  }

  if (zoomedImage.value) return;

  if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
    if (activeTag === 'BUTTON' && e.key === ' ') return;
    e.preventDefault();
    goNext();
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
    e.preventDefault();
    goPrev();
  } else if (e.key === 'Home') {
    e.preventDefault();
    navigateToView(0, false);
  } else if (e.key === 'End') {
    e.preventDefault();
    navigateToView(maxViewIndex.value, false);
  }
}

function handleWindowResize() {
  if (typeof window === 'undefined') return;
  const wChanged = Math.abs(window.innerWidth - viewportWidth.value) > 4;
  const hChanged = Math.abs(window.innerHeight - viewportHeight.value) > 4;
  if (!wChanged && !hChanged) return;

  saveCurrentAnchor();
  if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
  resizeDebounceTimer = setTimeout(() => {
    runPagination(true);
  }, 140);
}

let fontReflowTimer: ReturnType<typeof setTimeout> | null = null;

function handleFontsLoadingDone() {
  if (!bookData.value || isLoading.value || typeof document === 'undefined') return;
  if (fontReflowTimer) clearTimeout(fontReflowTimer);
  fontReflowTimer = setTimeout(async () => {
    await document.fonts.ready;
    // Only re-typeset once every pending font is loaded AND the loaded set actually changed
    if (document.fonts.status !== 'loaded') return;
    if (loadedFontSignature() === lastPaginationFontSig) return;
    saveCurrentAnchor();
    runPagination(true);
  }, 160);
}

async function fetchBookData() {
  isLoading.value = true;
  loadError.value = null;
  try {
    const res = await fetch(withBase(isEn.value ? '/en/reader_data.json' : '/reader_data.json'));
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as ReaderBookData;
    bookData.value = json;
    isLoading.value = false;
    await nextTick();

    // Trigger & wait briefly for Korean web fonts so line wrapping metrics are exact on cold load
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await Promise.race([
        Promise.allSettled([
          document.fonts.load('500 16px "Noto Serif KR"', '위임플레이북'),
          document.fonts.load('700 20px "Noto Serif KR"', '위임플레이북'),
          ...(isEn.value
            ? [
                document.fonts.load('400 16px "Source Serif 4"', 'Delegation Playbook'),
                document.fonts.load('700 20px "Source Serif 4"', 'Delegation Playbook'),
              ]
            : []),
          document.fonts.ready,
        ]),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]);
    }
    await runPagination(true);
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : t('도서 데이터를 불러오지 못했습니다.', 'Could not load the book data.');
    isLoading.value = false;
  }
}

watch(currentArtStyle, (nextStyle) => {
  updatePagesArtStyle(nextStyle);
});

onMounted(() => {
  initArtStyleFromStorage();

  try {
    const savedFont = window.localStorage.getItem(storageKey(STORAGE_FONT_KEY));
    if (savedFont === 'sm' || savedFont === 'md' || savedFont === 'lg') {
      fontSize.value = savedFont;
    }
    const savedDesk = window.localStorage.getItem(storageKey(STORAGE_DESK_KEY));
    if (savedDesk === 'day' || savedDesk === 'night') {
      deskTheme.value = savedDesk;
    } else if (document.documentElement.classList.contains('dark')) {
      deskTheme.value = 'night';
    }
    soundEnabled.value = window.localStorage.getItem(storageKey(STORAGE_SOUND_KEY)) === '1';
  } catch {
    // Ignore storage errors
  }

  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (mq) {
    prefersReducedMotion.value = mq.matches;
  }

  computePageDimensions();
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('resize', handleWindowResize);
  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.addEventListener('loadingdone', handleFontsLoadingDone);
  }

  fetchBookData();
});

onUnmounted(() => {
  if (flipTimer) clearTimeout(flipTimer);
  if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
  if (fontReflowTimer) clearTimeout(fontReflowTimer);
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('resize', handleWindowResize);
  }
  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.removeEventListener('loadingdone', handleFontsLoadingDone);
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
});
</script>

<template>
  <div
    class="flip-reader-app"
    :lang="isEn ? 'en' : 'ko'"
    :class="[
      `desk-${deskTheme}`,
      `reader-font-${fontSize}`,
      { 'is-blueprint-style': currentArtStyle === 'blueprint' },
    ]"
  >
    <!-- 1. Top Minimal Reading Desk Toolbar -->
    <header class="flip-topbar">
      <div class="flip-topbar-left">
        <a
          class="flip-btn flip-home-link"
          :href="localePath('/')"
          :title="t('책 표지 홈으로 돌아가기', 'Back to the book home')"
        >
          <span aria-hidden="true">←</span>
          <span class="hide-xs">{{ t('책 홈', 'Book Home') }}</span>
        </a>

        <button
          type="button"
          class="flip-btn flip-toc-btn"
          :aria-expanded="isTocOpen"
          :aria-label="t('목차 열기', 'Open contents')"
          @click="isTocOpen = !isTocOpen"
        >
          <span aria-hidden="true">☰</span>
          <span>{{ t('목차', 'Contents') }}</span>
        </button>

        <div class="flip-chapter-crumb" :title="activeHeaderSection.title">
          <span v-if="activeHeaderSection.partLabel" class="crumb-part">
            {{ activeHeaderSection.partLabel }}
          </span>
          <span class="crumb-title">{{ activeHeaderSection.title }}</span>
        </div>
      </div>

      <div class="flip-topbar-right">
        <!-- 3-Art-Style Real-Time Switcher -->
        <div class="flip-seg-group" role="group" :aria-label="t('도판 화풍 전환', 'Illustration style')">
          <button
            v-for="opt in ART_STYLE_OPTIONS"
            :key="opt.value"
            type="button"
            class="flip-seg-btn"
            :class="{ active: currentArtStyle === opt.value }"
            :aria-pressed="currentArtStyle === opt.value"
            :title="t(`${opt.label} 화풍`, `${opt.labelEn} style`)"
            @click="setArtStyle(opt.value)"
          >
            <span aria-hidden="true">{{ opt.icon }}</span>
            <span class="hide-sm">{{ t(opt.shortLabel, opt.shortLabelEn) }}</span>
          </button>
        </div>

        <!-- Font Size Control -->
        <div class="flip-seg-group" role="group" :aria-label="t('글자 크기 조절', 'Text size')">
          <button
            v-for="fOpt in FONT_SIZE_OPTIONS"
            :key="fOpt.key"
            type="button"
            class="flip-seg-btn flip-font-btn"
            :class="{ active: fontSize === fOpt.key }"
            :aria-pressed="fontSize === fOpt.key"
            :aria-label="t(fOpt.aria, fOpt.ariaEn)"
            :title="t(fOpt.aria, fOpt.ariaEn)"
            @click="setFontSize(fOpt.key)"
          >
            {{ t(fOpt.label, fOpt.labelEn) }}
          </button>
        </div>

        <!-- Day / Night Reading Desk Toggle -->
        <button
          type="button"
          class="flip-btn flip-icon-btn"
          :aria-label="
            deskTheme === 'day'
              ? t('밤 독서등 모드로 전환', 'Switch to Night Lamp')
              : t('낮 책상 모드로 전환', 'Switch to Day Desk')
          "
          :title="deskTheme === 'day' ? t('밤 독서등 모드', 'Night Lamp') : t('낮 책상 모드', 'Day Desk')"
          @click="toggleDeskTheme"
        >
          <span aria-hidden="true">{{ deskTheme === 'day' ? '☀️' : '🌙' }}</span>
        </button>

        <!-- Synthesized Paper Flip Sound Toggle -->
        <button
          type="button"
          class="flip-btn flip-icon-btn"
          :class="{ 'is-sound-on': soundEnabled }"
          :aria-pressed="soundEnabled"
          :aria-label="
            soundEnabled
              ? t('종이 넘김 소리 끄기', 'Turn off paper sound')
              : t('종이 넘김 소리 켜기', 'Turn on paper sound')
          "
          :title="soundEnabled ? t('종이 넘김 소리 켜짐', 'Paper Sound: on') : t('종이 넘김 소리 꺼짐', 'Paper Sound: off')"
          @click="toggleSound"
        >
          <span aria-hidden="true">{{ soundEnabled ? '🔊' : '🔇' }}</span>
        </button>
      </div>
    </header>

    <!-- 2. Main Study Desk & Hardcover Book Stage -->
    <main
      ref="stageRef"
      class="flip-stage"
      @touchstart.passive="handleTouchStart"
      @touchend.passive="handleTouchEnd"
    >
      <!-- Loading / Error States -->
      <div v-if="isLoading" class="flip-status-card" role="status">
        <div class="flip-spinner" aria-hidden="true"></div>
        <p class="flip-status-title">{{ t('종이책 판면을 조판하고 있습니다...', 'Typesetting the paper edition...') }}</p>
        <p class="flip-status-sub">
          {{ t('화면 크기와 글자 배율에 맞춰 쪽수를 계산합니다', 'Fitting pages to your screen size and text size') }}
        </p>
      </div>

      <div v-else-if="loadError" class="flip-status-card" role="alert">
        <p class="flip-status-title">{{ t('도서 데이터를 불러오지 못했습니다', 'Could not load the book data') }}</p>
        <p class="flip-status-sub">{{ loadError }}</p>
        <button type="button" class="flip-btn" @click="fetchBookData">{{ t('다시 시도', 'Try again') }}</button>
      </div>

      <!-- A. DESKTOP 2-PAGE HARDCOVER SPREAD (>= 1024px) -->
      <div
        v-else-if="isSpreadMode && bookData"
        class="flip-spread-shell"
        :class="{
          'is-cover-closed': !isFlipping && viewIndex === 0,
        }"
      >
        <button
          type="button"
          class="flip-side-arrow flip-side-prev"
          :disabled="viewIndex <= 0 && !isFlipping"
          :aria-label="t('이전 장으로 넘기기', 'Previous page')"
          :title="t('이전 장 (←)', 'Previous (←)')"
          @click="goPrev"
        >
          ‹
        </button>

        <div
          class="hardcover-book"
          :class="{
            'is-cover-only': !isFlipping && viewIndex === 0,
            'is-opening-cover': isFlipping && flipFromView === 0,
            'is-closing-cover': isFlipping && flipToView === 0,
          }"
          :style="{
            width: `${boardOuterW}px`,
            height: `${boardOuterH}px`,
            '--sheet-pad-x': `${sheetPadX}px`,
            '--reader-body-w': `${pageBodyWidth}px`,
            '--reader-body-h': `${pageBodyHeight}px`,
            '--left-stack-px': `${viewIndex <= 0 ? 0 : Math.round(3 + readingProgressRatio * 9)}px`,
            '--right-stack-px': `${Math.round(12 - readingProgressRatio * 9)}px`,
          }"
        >
          <!-- Stacked Paper Fore-Edges -->
          <div
            v-show="viewIndex > 0 || (isFlipping && flipToView > 0)"
            class="paper-stack paper-stack-left"
            aria-hidden="true"
          ></div>
          <div class="paper-stack paper-stack-right" aria-hidden="true"></div>

          <!-- Left Verso Static Sheet -->
          <div
            class="book-half book-half-left"
            :class="{ 'is-empty-desk': !renderedLeftPage }"
            @click="handleProseClick"
          >
            <div v-if="renderedLeftPage" class="paper-sheet paper-verso">
              <div class="page-running-head">
                <span v-if="!renderedLeftPage.isChapterStart && !renderedLeftPage.isBlank">
                  {{ renderedLeftPage.partLabel }}
                </span>
              </div>

              <div class="reader-page-body reader-prose">
                <template v-if="!renderedLeftPage.isBlank">
                  <div
                    v-for="item in renderedLeftPage.items"
                    :key="item.uid"
                    class="reader-block"
                    :class="[`kind-${item.kind}`, { 'is-scrollable-block': item.scrollable }]"
                    v-html="item.html"
                  ></div>
                </template>
              </div>

              <div class="page-folio page-folio-left">
                <span v-if="!renderedLeftPage.isBlank">{{ renderedLeftPage.pageNumber }}</span>
              </div>
            </div>
          </div>

          <!-- Right Recto Static Sheet (or Front Cover on Spread 0) -->
          <div class="book-half book-half-right" @click="handleProseClick">
            <div
              v-if="renderedRightPage?.isCover"
              class="paper-sheet paper-cover-front"
              role="button"
              tabindex="0"
              :aria-label="t('표지를 넘겨 첫 장 펼치기', 'Open the cover to the first page')"
              @click.stop="goNext"
              @keydown.enter.prevent="goNext"
            >
              <div class="cover-spine-hinge" aria-hidden="true"></div>
              <div class="cover-front-inner">
                <div class="cover-edition-tag">HARDCOVER READER EDITION</div>
                <div class="cover-art-frame">
                  <img :src="bookData.coverImage" :alt="bookData.title" />
                </div>
                <h1 class="cover-book-title">{{ bookData.title }}</h1>
                <p class="cover-book-subtitle">{{ bookData.subtitle }}</p>
                <span class="cover-open-cue">{{
                  t('표지를 클릭하거나 → 키를 눌러 펼치기 ›', 'Click the cover or press → to open ›')
                }}</span>
              </div>
            </div>

            <div v-else-if="renderedRightPage" class="paper-sheet paper-recto">
              <div class="page-running-head page-running-head-right">
                <span v-if="!renderedRightPage.isChapterStart && !renderedRightPage.isBlank">
                  {{ renderedRightPage.sectionTitle }}
                </span>
              </div>

              <div class="reader-page-body reader-prose">
                <template v-if="!renderedRightPage.isBlank">
                  <div
                    v-for="item in renderedRightPage.items"
                    :key="item.uid"
                    class="reader-block"
                    :class="[`kind-${item.kind}`, { 'is-scrollable-block': item.scrollable }]"
                    v-html="item.html"
                  ></div>
                </template>
              </div>

              <div class="page-folio page-folio-right">
                <span v-if="!renderedRightPage.isBlank">{{ renderedRightPage.pageNumber }}</span>
              </div>
            </div>
          </div>

          <!-- Center Spine Crease Shadow -->
          <div
            v-show="viewIndex > 0 || isFlipping"
            class="book-spine-gutter"
            aria-hidden="true"
          ></div>

          <!-- 3D Flipping Paper Leaf (Double-Sided) -->
          <div
            v-if="isFlipping"
            class="flip-leaf-3d"
            :class="flipDirection === 'next' ? 'anim-flip-next' : 'anim-flip-prev'"
            aria-hidden="true"
          >
            <!-- Front Face of Turning Leaf -->
            <div class="flip-leaf-face flip-leaf-front">
              <div
                v-if="flipFrontPage?.isCover"
                class="paper-sheet paper-cover-front"
              >
                <div class="cover-spine-hinge"></div>
                <div class="cover-front-inner">
                  <div class="cover-edition-tag">HARDCOVER READER EDITION</div>
                  <div class="cover-art-frame">
                    <img :src="bookData.coverImage" :alt="bookData.title" />
                  </div>
                  <h2 class="cover-book-title">{{ bookData.title }}</h2>
                  <p class="cover-book-subtitle">{{ bookData.subtitle }}</p>
                </div>
              </div>

              <div
                v-else-if="flipFrontPage"
                class="paper-sheet"
                :class="flipDirection === 'next' ? 'paper-recto' : 'paper-verso'"
              >
                <div
                  class="page-running-head"
                  :class="{ 'page-running-head-right': flipDirection === 'next' }"
                >
                  <span v-if="!flipFrontPage.isChapterStart && !flipFrontPage.isBlank">
                    {{
                      flipDirection === 'next'
                        ? flipFrontPage.sectionTitle
                        : flipFrontPage.partLabel
                    }}
                  </span>
                </div>
                <div class="reader-page-body reader-prose">
                  <template v-if="!flipFrontPage.isBlank">
                    <div
                      v-for="item in flipFrontPage.items"
                      :key="item.uid"
                      class="reader-block"
                      :class="`kind-${item.kind}`"
                      v-html="item.html"
                    ></div>
                  </template>
                </div>
                <div
                  class="page-folio"
                  :class="flipDirection === 'next' ? 'page-folio-right' : 'page-folio-left'"
                >
                  <span v-if="!flipFrontPage.isBlank">{{ flipFrontPage.pageNumber }}</span>
                </div>
              </div>
              <div class="flip-face-shadow"></div>
            </div>

            <!-- Back Face of Turning Leaf -->
            <div class="flip-leaf-face flip-leaf-back">
              <div
                v-if="flipBackPage?.isCover"
                class="paper-sheet paper-cover-front"
              >
                <div class="cover-spine-hinge"></div>
                <div class="cover-front-inner">
                  <div class="cover-edition-tag">HARDCOVER READER EDITION</div>
                  <div class="cover-art-frame">
                    <img :src="bookData.coverImage" :alt="bookData.title" />
                  </div>
                  <h2 class="cover-book-title">{{ bookData.title }}</h2>
                </div>
              </div>

              <div
                v-else-if="flipBackPage"
                class="paper-sheet"
                :class="flipDirection === 'next' ? 'paper-verso' : 'paper-recto'"
              >
                <div
                  class="page-running-head"
                  :class="{ 'page-running-head-right': flipDirection === 'prev' }"
                >
                  <span v-if="!flipBackPage.isChapterStart && !flipBackPage.isBlank">
                    {{
                      flipDirection === 'next'
                        ? flipBackPage.partLabel
                        : flipBackPage.sectionTitle
                    }}
                  </span>
                </div>
                <div class="reader-page-body reader-prose">
                  <template v-if="!flipBackPage.isBlank">
                    <div
                      v-for="item in flipBackPage.items"
                      :key="item.uid"
                      class="reader-block"
                      :class="`kind-${item.kind}`"
                      v-html="item.html"
                    ></div>
                  </template>
                </div>
                <div
                  class="page-folio"
                  :class="flipDirection === 'next' ? 'page-folio-left' : 'page-folio-right'"
                >
                  <span v-if="!flipBackPage.isBlank">{{ flipBackPage.pageNumber }}</span>
                </div>
              </div>
              <div class="flip-face-shadow"></div>
            </div>
          </div>
        </div>

        <button
          type="button"
          class="flip-side-arrow flip-side-next"
          :disabled="viewIndex >= maxViewIndex && !isFlipping"
          :aria-label="t('다음 장으로 넘기기', 'Next page')"
          :title="t('다음 장 (→)', 'Next (→)')"
          @click="goNext"
        >
          ›
        </button>
      </div>

      <!-- B. MOBILE / TABLET SINGLE-SHEET PAPER VIEW (< 1024px) -->
      <div
        v-else-if="bookData"
        class="flip-single-shell"
        :style="{
          '--sheet-pad-x': `${sheetPadX}px`,
          '--reader-body-w': `${pageBodyWidth}px`,
          '--reader-body-h': `${pageBodyHeight}px`,
        }"
      >
        <div
          class="single-book-frame"
          :style="{
            width: `${boardOuterW}px`,
            height: `${boardOuterH}px`,
          }"
          @click="
            handleProseClick($event);
            handleSingleSheetClick($event);
          "
        >
          <!-- Static Base Sheet -->
          <div
            v-if="renderedSingleBackgroundPage.isCover"
            class="paper-sheet paper-cover-front is-mobile-cover"
            role="button"
            tabindex="0"
            :aria-label="t('표지를 눌러 첫 장 펼치기', 'Tap the cover to open the first page')"
            @click.stop="goNext"
          >
            <div class="cover-spine-hinge" aria-hidden="true"></div>
            <div class="cover-front-inner">
              <div class="cover-edition-tag">PAPER READER EDITION</div>
              <div class="cover-art-frame">
                <img :src="bookData.coverImage" :alt="bookData.title" />
              </div>
              <h1 class="cover-book-title">{{ bookData.title }}</h1>
              <p class="cover-book-subtitle">{{ bookData.subtitle }}</p>
              <span class="cover-open-cue">{{
                t('화면을 밀거나 눌러 첫 장 펼치기 ›', 'Swipe or tap to open ›')
              }}</span>
            </div>
          </div>

          <div v-else class="paper-sheet paper-single">
            <div class="page-running-head">
              <template v-if="!renderedSingleBackgroundPage.isChapterStart">
                <span>{{ renderedSingleBackgroundPage.partLabel }}</span>
                <span class="single-head-title">{{
                  renderedSingleBackgroundPage.sectionTitle
                }}</span>
              </template>
            </div>

            <div class="reader-page-body reader-prose">
              <div
                v-for="item in renderedSingleBackgroundPage.items"
                :key="item.uid"
                class="reader-block"
                :class="[`kind-${item.kind}`, { 'is-scrollable-block': item.scrollable }]"
                v-html="item.html"
              ></div>
            </div>

            <div class="page-folio page-folio-single">
              <span>{{ renderedSingleBackgroundPage.pageNumber }} / {{ totalContentPages }}</span>
            </div>
          </div>

          <!-- Mobile 3D Turning Sheet Overlay -->
          <div
            v-if="isFlipping && flipFrontPage"
            class="single-flip-leaf"
            :class="flipDirection === 'next' ? 'anim-single-next' : 'anim-single-prev'"
            aria-hidden="true"
          >
            <div
              v-if="flipFrontPage.isCover"
              class="paper-sheet paper-cover-front is-mobile-cover"
            >
              <div class="cover-spine-hinge"></div>
              <div class="cover-front-inner">
                <div class="cover-art-frame">
                  <img :src="bookData.coverImage" :alt="bookData.title" />
                </div>
                <h2 class="cover-book-title">{{ bookData.title }}</h2>
              </div>
            </div>
            <div v-else class="paper-sheet paper-single">
              <div class="page-running-head">
                <span>{{ flipFrontPage.partLabel }}</span>
              </div>
              <div class="reader-page-body reader-prose">
                <div
                  v-for="item in flipFrontPage.items"
                  :key="item.uid"
                  class="reader-block"
                  :class="`kind-${item.kind}`"
                  v-html="item.html"
                ></div>
              </div>
              <div class="page-folio page-folio-single">
                <span>{{ flipFrontPage.pageNumber }} / {{ totalContentPages }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 3. Bottom Page Scrubber & Navigation Bar -->
    <footer class="flip-bottombar">
      <button
        type="button"
        class="flip-btn flip-nav-btn"
        :disabled="viewIndex <= 0 && !isFlipping"
        @click="goPrev"
      >
        ◀ <span class="hide-xs">{{ t('이전', 'Prev') }}</span>
      </button>

      <div class="flip-scrubber-wrap">
        <div
          v-if="isScrubbing"
          class="flip-scrub-tooltip"
          :style="{ left: `${scrubPercent}%` }"
        >
          {{ scrubTooltipText }}
        </div>
        <input
          type="range"
          class="flip-scrubber"
          min="0"
          :max="maxViewIndex"
          :value="isScrubbing ? scrubPreviewViewIndex : viewIndex"
          :disabled="maxViewIndex <= 0"
          :aria-label="t('책 쪽수 이동 슬라이더', 'Page slider')"
          @input="handleScrubInput"
          @change="handleScrubCommit"
        />
      </div>

      <div class="flip-page-readout" aria-live="polite">
        {{ pageReadoutText }}
      </div>

      <button
        type="button"
        class="flip-btn flip-nav-btn"
        :disabled="viewIndex >= maxViewIndex && !isFlipping"
        @click="goNext"
      >
        <span class="hide-xs">{{ t('다음', 'Next') }}</span> ▶
      </button>
    </footer>

    <!-- 4. Slide-Over Table of Contents Drawer -->
    <Transition name="toc-slide">
      <div
        v-if="isTocOpen && bookData"
        class="flip-toc-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="t('도서 목차', 'Table of contents')"
        @click.self="isTocOpen = false"
      >
        <aside class="flip-toc-drawer">
          <div class="flip-toc-header">
            <div>
              <div class="flip-toc-eyebrow">TABLE OF CONTENTS</div>
              <h2 class="flip-toc-heading">{{ t('목차 · 장별 바로가기', 'Contents · Jump to a Chapter') }}</h2>
            </div>
            <button
              type="button"
              class="flip-btn flip-icon-btn"
              :aria-label="t('목차 닫기', 'Close contents')"
              @click="isTocOpen = false"
            >
              ✕
            </button>
          </div>

          <ul class="flip-toc-list">
            <li>
              <button
                type="button"
                class="flip-toc-item"
                :class="{ active: activeHeaderSection.id === 'cover' }"
                @click="jumpToSection('cover')"
              >
                <span class="toc-item-part">COVER</span>
                <span class="toc-item-title">{{ t('표지 (책 맨 앞으로)', 'Cover (back to the front)') }}</span>
                <span class="toc-item-page">{{ t('표지', 'Cover') }}</span>
              </button>
            </li>
            <li v-for="sec in bookData.sections" :key="sec.id">
              <button
                type="button"
                class="flip-toc-item"
                :class="{ active: activeHeaderSection.id === sec.id }"
                @click="jumpToSection(sec.id)"
              >
                <span class="toc-item-part">{{ sec.partLabel }}</span>
                <span class="toc-item-title">{{ sec.title }}</span>
                <span v-if="chapterStartPageMap[sec.id]" class="toc-item-page">
                  p.{{ chapterStartPageMap[sec.id] }}
                </span>
              </button>
            </li>
          </ul>
        </aside>
      </div>
    </Transition>

    <!-- 5. Built-In High-Res Figure Zoom Modal (with 3-Art-Style Switcher) -->
    <Transition name="lightbox-fade">
      <div
        v-if="zoomedImage"
        class="flip-zoom-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="zoomedImage.alt || t('도판 확대 보기', 'Zoomed figure')"
        @click.self="closeZoomModal"
      >
        <div class="flip-zoom-toolbar">
          <div v-if="zoomedImage.baseName" class="flip-seg-group">
            <button
              v-for="opt in ART_STYLE_OPTIONS"
              :key="opt.value"
              type="button"
              class="flip-seg-btn"
              :class="{ active: currentArtStyle === opt.value }"
              @click="setArtStyle(opt.value)"
            >
              <span>{{ opt.icon }}</span>
              <span>{{ opt.shortLabel }}</span>
            </button>
          </div>

          <div class="flip-zoom-actions">
            <button
              type="button"
              class="flip-btn"
              :class="{ active: zoomTwoX }"
              @click="zoomTwoX = !zoomTwoX"
            >
              {{ zoomTwoX ? t('100% 맞춤', 'Fit 100%') : t('2× 크게 보기', '2× Zoom') }}
            </button>
            <button type="button" class="flip-btn" @click="closeZoomModal">{{ t('닫기 ✕', 'Close ✕') }}</button>
          </div>
        </div>

        <div
          class="flip-zoom-stage"
          :class="{ 'is-two-x': zoomTwoX }"
          @click.self="closeZoomModal"
        >
          <img
            :src="activeZoomImageSrc"
            :alt="zoomedImage.alt"
            class="flip-zoom-img"
            :class="{
              'is-blueprint-img': Boolean(zoomedImage.baseName) && currentArtStyle === 'blueprint',
            }"
            @dblclick.stop="zoomTwoX = !zoomTwoX"
          />
        </div>

        <p v-if="zoomedImage.caption" class="flip-zoom-caption">
          {{ zoomedImage.caption }}
        </p>
      </div>
    </Transition>

    <!-- 6. Offscreen Exact Pagination Measurement Container -->
    <div
      ref="measurerRef"
      class="reader-hidden-measurer reader-prose"
      aria-hidden="true"
    ></div>
  </div>
</template>
