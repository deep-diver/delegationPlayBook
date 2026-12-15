<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
  ART_STYLE_OPTIONS,
  currentArtStyle,
  extractStyleAssetBase,
  resolveStyleAssetUrl,
  setArtStyle,
  initArtStyleFromStorage,
  isEnglishAssetSrc,
} from '../artStyleStore';
import { useLocale } from '../i18n';

const { isEn, t } = useLocale();

// ART_STYLE_OPTIONS may gain optional English labels; fall back to Korean defensively.
function styleChipLabel(opt: { shortLabel: string; label: string }): string {
  if (!isEn.value) return opt.shortLabel;
  const o = opt as { shortLabel: string; label: string; shortLabelEn?: string; labelEn?: string };
  return o.shortLabelEn ?? o.labelEn ?? opt.shortLabel;
}

interface GalleryItem {
  baseName: string | null;
  isArchDiagram: boolean;
  inkSrc: string;
  fallbackSrc: string;
  alt: string;
  caption: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;

const isOpen = ref(false);
const gallery = ref<GalleryItem[]>([]);
const currentIndex = ref(0);

const scale = ref(1);
const panX = ref(0);
const panY = ref(0);
const isInteracting = ref(false);

const stageRef = ref<HTMLElement | null>(null);
const imgRef = ref<HTMLImageElement | null>(null);

// Mouse drag state
let mouseDown = false;
let mouseMoved = false;
let dragStartX = 0;
let dragStartY = 0;
let startPanX = 0;
let startPanY = 0;

// Touch gesture state (pinch-zoom, pan, double-tap, swipe)
let activeTouchMode: 'none' | 'single' | 'pinch' = 'none';
let pinchStartDist = 0;
let pinchStartScale = 1;
let pinchStartMidX = 0;
let pinchStartMidY = 0;
let touchStartX = 0;
let touchStartY = 0;
let touchMoved = false;
let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;

const currentItem = computed<GalleryItem>(() => {
  return (
    gallery.value[currentIndex.value] || {
      baseName: null,
      isArchDiagram: false,
      inkSrc: '',
      fallbackSrc: '',
      alt: '',
      caption: '',
    }
  );
});

const activeImgSrc = computed(() => {
  const item = currentItem.value;
  if (item.baseName) {
    return resolveStyleAssetUrl(item.baseName, currentArtStyle.value, {
      highRes: true,
      english: isEn.value || isEnglishAssetSrc(item.inkSrc) || isEnglishAssetSrc(item.fallbackSrc),
    });
  }
  return item.fallbackSrc;
});

const zoomPercent = computed(() => `${Math.round(scale.value * 100)}%`);
const isZoomed = computed(() => scale.value > 1.01);
const isTwoXActive = computed(() => scale.value >= 1.95 && scale.value <= 2.35);

const imgTransformStyle = computed(() => ({
  transform: `translate3d(${panX.value}px, ${panY.value}px, 0) scale(${scale.value})`,
  transition: isInteracting.value ? 'none' : 'transform 0.18s cubic-bezier(0.2, 0, 0.2, 1)',
}));

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function clampPan(nextX: number, nextY: number, targetScale: number) {
  if (targetScale <= 1.01) {
    panX.value = 0;
    panY.value = 0;
    return;
  }

  const imgEl = imgRef.value;
  const stageEl = stageRef.value;
  if (!imgEl || !stageEl) {
    panX.value = nextX;
    panY.value = nextY;
    return;
  }

  const baseW = imgEl.offsetWidth || stageEl.clientWidth * 0.9;
  const baseH = imgEl.offsetHeight || stageEl.clientHeight * 0.8;
  const stageW = stageEl.clientWidth;
  const stageH = stageEl.clientHeight;

  const overflowX = Math.max(0, (baseW * targetScale - stageW) / 2) + 48;
  const overflowY = Math.max(0, (baseH * targetScale - stageH) / 2) + 48;

  const limitX = Math.max(overflowX, (baseW * (targetScale - 1)) / 2);
  const limitY = Math.max(overflowY, (baseH * (targetScale - 1)) / 2);

  panX.value = clamp(nextX, -limitX, limitX);
  panY.value = clamp(nextY, -limitY, limitY);
}

function resetTransform() {
  scale.value = 1;
  panX.value = 0;
  panY.value = 0;
  isInteracting.value = false;
}

function setScaleAroundPoint(nextScaleRaw: number, clientX?: number, clientY?: number) {
  const prevScale = scale.value;
  const nextScale = clamp(Number(nextScaleRaw.toFixed(2)), MIN_SCALE, MAX_SCALE);

  if (nextScale <= 1.01) {
    resetTransform();
    return;
  }

  const stageEl = stageRef.value;
  if (stageEl && clientX !== undefined && clientY !== undefined && prevScale > 0) {
    const rect = stageEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const offsetX = clientX - cx;
    const offsetY = clientY - cy;
    const ratio = nextScale / prevScale;
    const targetPanX = offsetX - (offsetX - panX.value) * ratio;
    const targetPanY = offsetY - (offsetY - panY.value) * ratio;
    scale.value = nextScale;
    clampPan(targetPanX, targetPanY, nextScale);
  } else {
    const ratio = nextScale / prevScale;
    scale.value = nextScale;
    clampPan(panX.value * ratio, panY.value * ratio, nextScale);
  }
}

function zoomIn() {
  setScaleAroundPoint(scale.value + 0.5);
}

function zoomOut() {
  setScaleAroundPoint(scale.value - 0.5);
}

function toggleTwoX() {
  if (scale.value >= 1.95) {
    resetTransform();
  } else {
    scale.value = 2;
    panX.value = 0;
    panY.value = 0;
  }
}

function extractCaptionForImg(img: HTMLImageElement): string {
  const archFig = img.closest('.arch-topology-figure');
  if (archFig) {
    const capText = archFig.querySelector('.arch-topology-caption-text');
    if (capText && capText.textContent?.trim()) {
      return capText.textContent.trim();
    }
    return img.alt || '';
  }

  const parentP = img.closest('p');
  const inlineEm = parentP?.querySelector('em');
  if (inlineEm && inlineEm.textContent?.trim()) {
    return inlineEm.textContent.trim();
  }
  const nextEl = parentP?.nextElementSibling;
  if (nextEl && nextEl.classList.contains('book-figure-caption')) {
    return nextEl.textContent?.trim() || img.alt || '';
  }
  return img.alt || '';
}

function buildGalleryItem(el: HTMLImageElement): GalleryItem {
  const baseName = extractStyleAssetBase(el);
  const isArchDiagram = Boolean(
    el.classList.contains('arch-topology-img') || el.closest('.arch-topology-figure')
  );
  return {
    baseName,
    isArchDiagram,
    inkSrc: el.dataset.inkSrc || '',
    fallbackSrc: el.currentSrc || el.getAttribute('src') || el.src,
    alt: el.alt || '',
    caption: extractCaptionForImg(el),
  };
}

function openWithImg(clickedImg: HTMLImageElement, inDoc: Element) {
  const allImgs = Array.from(inDoc.querySelectorAll('img')).filter(
    (el) =>
      !el.closest('a') &&
      !el.closest('.no-print') &&
      !el.closest('.arch-drawer:not(.is-open)')
  );

  const items: GalleryItem[] = allImgs.map(buildGalleryItem);
  const idx = Math.max(0, allImgs.indexOf(clickedImg));

  gallery.value = items.length > 0 ? items : [buildGalleryItem(clickedImg)];
  currentIndex.value = idx;
  resetTransform();
  isOpen.value = true;

  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  isOpen.value = false;
  resetTransform();
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
}

function goPrev() {
  if (gallery.value.length <= 1) return;
  currentIndex.value = (currentIndex.value - 1 + gallery.value.length) % gallery.value.length;
  resetTransform();
}

function goNext() {
  if (gallery.value.length <= 1) return;
  currentIndex.value = (currentIndex.value + 1) % gallery.value.length;
  resetTransform();
}

function handleDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null;
  if (!target) return;
  if (target.closest('a')) return;

  const inDoc = target.closest('.vp-doc');
  if (!inDoc) return;

  let img: HTMLImageElement | null = null;
  if (target.tagName === 'IMG') {
    img = target as HTMLImageElement;
  } else {
    const frame = target.closest('.book-figure-frame, .arch-topology-figure');
    if (frame) {
      img = frame.querySelector('img');
    }
  }

  if (!img) return;
  openWithImg(img, inDoc);
}

function handleKeydown(e: KeyboardEvent) {
  if (!isOpen.value) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeLightbox();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    goPrev();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    goNext();
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault();
    zoomIn();
  } else if (e.key === '-') {
    e.preventDefault();
    zoomOut();
  } else if (e.key === '0') {
    e.preventDefault();
    resetTransform();
  }
}

function handleWheel(e: WheelEvent) {
  const delta = -e.deltaY;
  const step = Math.abs(delta) > 40 ? 0.32 : 0.18;
  const nextScale = delta > 0 ? scale.value + step : scale.value - step;
  setScaleAroundPoint(nextScale, e.clientX, e.clientY);
}

function handleDoubleClick(e: MouseEvent) {
  if (scale.value > 1.05) {
    resetTransform();
  } else {
    setScaleAroundPoint(2, e.clientX, e.clientY);
  }
}

function handleMouseDown(e: MouseEvent) {
  if (e.button !== 0) return;
  mouseDown = true;
  mouseMoved = false;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  startPanX = panX.value;
  startPanY = panY.value;
  if (scale.value > 1.01) {
    isInteracting.value = true;
  }
}

function handleWindowMouseMove(e: MouseEvent) {
  if (!mouseDown || !isOpen.value) return;
  const dx = e.clientX - dragStartX;
  const dy = e.clientY - dragStartY;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
    mouseMoved = true;
  }
  if (scale.value > 1.01) {
    clampPan(startPanX + dx, startPanY + dy, scale.value);
  }
}

function handleWindowMouseUp() {
  if (!mouseDown) return;
  mouseDown = false;
  isInteracting.value = false;
}

function handleStageClick(e: MouseEvent) {
  if (mouseMoved) {
    mouseMoved = false;
    return;
  }
  const target = e.target as HTMLElement | null;
  if (target && target.tagName !== 'IMG' && scale.value <= 1.01) {
    closeLightbox();
  }
}

function getTouchDist(t1: Touch, t2: Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

function handleTouchStart(e: TouchEvent) {
  if (e.touches.length === 2) {
    activeTouchMode = 'pinch';
    isInteracting.value = true;
    touchMoved = true;
    pinchStartDist = Math.max(10, getTouchDist(e.touches[0], e.touches[1]));
    pinchStartScale = scale.value;
    pinchStartMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    pinchStartMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    startPanX = panX.value;
    startPanY = panY.value;
  } else if (e.touches.length === 1) {
    activeTouchMode = 'single';
    touchMoved = false;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    startPanX = panX.value;
    startPanY = panY.value;
    if (scale.value > 1.01) {
      isInteracting.value = true;
    }
  }
}

function handleTouchMove(e: TouchEvent) {
  if (e.touches.length === 2 && activeTouchMode === 'pinch') {
    const dist = getTouchDist(e.touches[0], e.touches[1]);
    const nextScale = clamp(pinchStartScale * (dist / pinchStartDist), MIN_SCALE, MAX_SCALE);
    const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

    const stageEl = stageRef.value;
    scale.value = nextScale;
    if (stageEl && pinchStartScale > 0) {
      const rect = stageEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const originX = pinchStartMidX - cx;
      const originY = pinchStartMidY - cy;
      const ratio = nextScale / pinchStartScale;
      const targetX = originX - (originX - startPanX) * ratio + (midX - pinchStartMidX);
      const targetY = originY - (originY - startPanY) * ratio + (midY - pinchStartMidY);
      clampPan(targetX, targetY, nextScale);
    } else {
      clampPan(startPanX + (midX - pinchStartMidX), startPanY + (midY - pinchStartMidY), nextScale);
    }
  } else if (e.touches.length === 1 && activeTouchMode === 'single') {
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      touchMoved = true;
    }
    if (scale.value > 1.01) {
      clampPan(startPanX + dx, startPanY + dy, scale.value);
    }
  }
}

function handleTouchEnd(e: TouchEvent) {
  if (e.touches.length === 1 && activeTouchMode === 'pinch') {
    activeTouchMode = 'single';
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    startPanX = panX.value;
    startPanY = panY.value;
    return;
  }

  if (e.touches.length === 0) {
    isInteracting.value = false;

    if (activeTouchMode === 'single' && e.changedTouches.length === 1) {
      const endTouch = e.changedTouches[0];
      const dx = endTouch.clientX - touchStartX;
      const dy = endTouch.clientY - touchStartY;

      if (!touchMoved) {
        const now = Date.now();
        const tapDist = Math.hypot(endTouch.clientX - lastTapX, endTouch.clientY - lastTapY);
        if (now - lastTapTime < 280 && tapDist < 36) {
          lastTapTime = 0;
          if (scale.value > 1.05) {
            resetTransform();
          } else {
            setScaleAroundPoint(2.2, endTouch.clientX, endTouch.clientY);
          }
          activeTouchMode = 'none';
          return;
        }
        lastTapTime = now;
        lastTapX = endTouch.clientX;
        lastTapY = endTouch.clientY;
      } else if (scale.value <= 1.01 && Math.abs(dx) > 64 && Math.abs(dy) < 48) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }

    if (scale.value < 1.02) {
      resetTransform();
    }
    activeTouchMode = 'none';
  }
}

onMounted(() => {
  initArtStyleFromStorage();
  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('mousemove', handleWindowMouseMove);
  window.addEventListener('mouseup', handleWindowMouseUp);
});

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick);
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('mousemove', handleWindowMouseMove);
  window.removeEventListener('mouseup', handleWindowMouseUp);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="lightbox-fade">
      <div
        v-if="isOpen"
        class="book-lightbox-backdrop no-print"
        role="dialog"
        aria-modal="true"
        :aria-label="currentItem.alt || t('도판 크게 보기', 'Enlarged figure')"
      >
        <!-- Floating Top Toolbar -->
        <div class="book-lightbox-toolbar" @click.stop>
          <div v-if="gallery.length > 1" class="lightbox-nav-group">
            <button
              type="button"
              class="lightbox-btn"
              :aria-label="t('이전 도판', 'Previous figure')"
              :title="t('이전 도판 (←)', 'Previous figure (←)')"
              @click="goPrev"
            >
              ←
            </button>
            <span class="lightbox-counter">
              {{ currentIndex + 1 }} / {{ gallery.length }}
            </span>
            <button
              type="button"
              class="lightbox-btn"
              :aria-label="t('다음 도판', 'Next figure')"
              :title="t('다음 도판 (→)', 'Next figure (→)')"
              @click="goNext"
            >
              →
            </button>
          </div>

          <!-- Real-Time Art Style Comparison Chips inside Lightbox -->
          <div
            v-if="currentItem.baseName"
            class="lightbox-style-group"
            role="group"
            :aria-label="t('확대 화풍 전환', 'Switch art style')"
          >
            <button
              v-for="opt in ART_STYLE_OPTIONS"
              :key="opt.value"
              type="button"
              class="lightbox-btn lightbox-style-chip"
              :class="{ active: currentArtStyle === opt.value }"
              :aria-pressed="currentArtStyle === opt.value"
              @click="setArtStyle(opt.value)"
            >
              {{ styleChipLabel(opt) }}
            </button>
          </div>

          <div class="lightbox-zoom-group">
            <button
              type="button"
              class="lightbox-btn"
              :disabled="scale <= 1.01"
              :aria-label="t('축소', 'Zoom out')"
              :title="t('축소 (−)', 'Zoom out (−)')"
              @click="zoomOut"
            >
              −
            </button>
            <button
              type="button"
              class="lightbox-btn lightbox-btn-pct"
              :aria-label="t('배율 초기화', 'Reset zoom')"
              :title="t('클릭하여 100%로 초기화', 'Click to reset to 100%')"
              @click="resetTransform"
            >
              {{ zoomPercent }}
            </button>
            <button
              type="button"
              class="lightbox-btn"
              :disabled="scale >= 3.99"
              :aria-label="t('확대', 'Zoom in')"
              :title="t('확대 (+)', 'Zoom in (+)')"
              @click="zoomIn"
            >
              +
            </button>
            <button
              type="button"
              class="lightbox-btn lightbox-btn-2x"
              :class="{ active: isTwoXActive }"
              :aria-label="t('2배 크게 보기 토글', 'Toggle 2× zoom')"
              @click="toggleTwoX"
            >
              {{ t('2× 크게', '2× Zoom') }}
            </button>
          </div>

          <button
            type="button"
            class="lightbox-btn lightbox-btn-close"
            :aria-label="t('확대 창 닫기', 'Close enlarged view')"
            :title="t('닫기 (ESC)', 'Close (Esc)')"
            @click="closeLightbox"
          >
            {{ t('닫기 ✕', 'Close ✕') }}
          </button>
        </div>

        <!-- Interactive Pinch-Zoom & Drag-Pan Stage -->
        <div
          ref="stageRef"
          class="book-lightbox-viewport"
          :class="{ 'is-zoomed': isZoomed, 'is-dragging': isInteracting && isZoomed }"
          @wheel.prevent="handleWheel"
          @mousedown="handleMouseDown"
          @click="handleStageClick"
          @touchstart.passive="handleTouchStart"
          @touchmove.prevent="handleTouchMove"
          @touchend="handleTouchEnd"
          @touchcancel="handleTouchEnd"
        >
          <img
            ref="imgRef"
            :key="currentIndex"
            class="book-lightbox-img"
            :class="{
              'is-blueprint-art': Boolean(currentItem.baseName) && currentArtStyle === 'blueprint',
              'is-arch-diagram': currentItem.isArchDiagram,
            }"
            :src="activeImgSrc"
            :alt="currentItem.alt"
            :style="imgTransformStyle"
            draggable="false"
            @dblclick.stop="handleDoubleClick"
          />
        </div>

        <!-- Bottom Caption & Gesture Hint -->
        <div class="book-lightbox-footer" @click.stop>
          <p v-if="currentItem.caption" class="book-lightbox-caption">
            {{ currentItem.caption }}
          </p>
          <p class="book-lightbox-gesture-hint">
            {{ t('두 손가락 확대·이동 · 더블 탭 2× 확대 · 화살표 이전/다음', 'Pinch to zoom and pan · Double-tap for 2× · Arrow keys for previous/next') }}<template
              v-if="currentItem.baseName"
            >
              {{ t('· 상단 화풍 비교', '· Compare art styles above') }}
            </template>
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
