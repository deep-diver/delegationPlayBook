<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vitepress';
import {
  ART_STYLE_OPTIONS,
  currentArtStyle,
  initArtStyleFromStorage,
  setArtStyle,
  applyArtStyleToDocument,
} from '../artStyleStore';

const route = useRoute();
const figureCount = ref(0);
const totalDrawers = ref(0);
const openDrawers = ref(0);

const shouldShowToolbar = computed(() => {
  return figureCount.value > 0 || totalDrawers.value > 0;
});

function syncPageState() {
  if (typeof document === 'undefined') return;
  figureCount.value = applyArtStyleToDocument(currentArtStyle.value);

  const drawers = Array.from(document.querySelectorAll('.vp-doc .arch-drawer'));
  totalDrawers.value = drawers.length;
  openDrawers.value = drawers.filter((el) => el.classList.contains('is-open')).length;
}

function toggleAllDrawers() {
  if (typeof window === 'undefined') return;
  const shouldOpen = openDrawers.value < totalDrawers.value;
  window.dispatchEvent(
    new CustomEvent('arch-drawers:set-all', {
      detail: { open: shouldOpen },
    })
  );
  nextTick(syncPageState);
}

function handleDrawerStateChange() {
  nextTick(syncPageState);
}

watch(
  () => route.path,
  () => {
    nextTick(() => {
      syncPageState();
      setTimeout(syncPageState, 70);
    });
  }
);

onMounted(() => {
  initArtStyleFromStorage();
  syncPageState();
  window.addEventListener('arch-drawers:state-change', handleDrawerStateChange);
});

onUnmounted(() => {
  window.removeEventListener('arch-drawers:state-change', handleDrawerStateChange);
});
</script>

<template>
  <div v-if="shouldShowToolbar" class="book-reader-toolbar no-print">
    <!-- Left: 3-Art-Style Segmented Switcher -->
    <div v-if="figureCount > 0" class="reader-style-group" role="group" aria-label="도판 화풍 선택">
      <span class="reader-style-label">그림 화풍</span>
      <div class="reader-style-segments">
        <button
          v-for="opt in ART_STYLE_OPTIONS"
          :key="opt.value"
          type="button"
          class="reader-style-btn"
          :class="{ active: currentArtStyle === opt.value }"
          :aria-pressed="currentArtStyle === opt.value"
          @click="setArtStyle(opt.value)"
        >
          <span class="style-btn-icon" aria-hidden="true">{{ opt.icon }}</span>
          <span>{{ opt.label }}</span>
        </button>
      </div>
    </div>

    <!-- Right: Collapsible Architecture Drawers Bulk Toggle (only on pages with drawers) -->
    <button
      v-if="totalDrawers > 0"
      type="button"
      class="reader-drawer-bulk-btn"
      @click="toggleAllDrawers"
    >
      <span aria-hidden="true">⚙</span>
      <span>
        구현 서랍 {{ totalDrawers }}개 ·
        {{ openDrawers < totalDrawers ? '모두 펼치기 ▾' : '모두 덮어두기 ▴' }}
      </span>
    </button>
  </div>
</template>
