<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();
const totalCount = ref(0);
const openCount = ref(0);

function syncDrawerCounts() {
  if (typeof document === 'undefined') return;
  const drawers = Array.from(document.querySelectorAll('.vp-doc .arch-drawer'));
  totalCount.value = drawers.length;
  openCount.value = drawers.filter((el) => el.classList.contains('is-open')).length;
}

function toggleAllDrawers() {
  if (typeof window === 'undefined') return;
  const shouldOpen = openCount.value < totalCount.value;
  window.dispatchEvent(
    new CustomEvent('arch-drawers:set-all', {
      detail: { open: shouldOpen },
    })
  );
  nextTick(syncDrawerCounts);
}

function handleDrawerStateChange() {
  nextTick(syncDrawerCounts);
}

watch(
  () => route.path,
  () => {
    setTimeout(syncDrawerCounts, 60);
  }
);

onMounted(() => {
  syncDrawerCounts();
  window.addEventListener('arch-drawers:state-change', handleDrawerStateChange);
});

onUnmounted(() => {
  window.removeEventListener('arch-drawers:state-change', handleDrawerStateChange);
});
</script>

<template>
  <div v-if="totalCount > 0" class="arch-global-bar no-print">
    <div class="arch-global-info">
      <span class="arch-global-icon" aria-hidden="true">⚙</span>
      <span class="arch-global-text">
        본문 사례 사이사이에 현존 도구로 구축하는
        <strong>실제 구현 아키텍처 서랍 {{ totalCount }}종</strong>이 들어 있습니다.
      </span>
    </div>

    <button type="button" class="arch-global-btn" @click="toggleAllDrawers">
      {{ openCount < totalCount ? '구현 서랍 모두 펼치기 ▾' : '모두 덮어두기 ▴' }}
    </button>
  </div>
</template>
