<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { ARCH_BLUEPRINTS_BY_ID } from '../../data/archBlueprints';
import type { ArchBlueprint } from '../../data/archTypes';

const props = defineProps<{
  id: string;
}>();

const isOpen = ref(false);
const activeTab = ref<0 | 1>(0);
const drawerEl = ref<HTMLElement | null>(null);

const blueprint = computed<ArchBlueprint | undefined>(() => {
  return ARCH_BLUEPRINTS_BY_ID[props.id];
});

const activeTrack = computed(() => {
  if (!blueprint.value) return null;
  return blueprint.value.tracks[activeTab.value] || blueprint.value.tracks[0];
});

function notifyStateChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('arch-drawers:state-change', {
        detail: { id: props.id, open: isOpen.value },
      })
    );
  }
}

function toggleDrawer() {
  isOpen.value = !isOpen.value;
  notifyStateChange();
}

function closeFromBottom() {
  isOpen.value = false;
  notifyStateChange();

  if (typeof window !== 'undefined' && drawerEl.value) {
    const rect = drawerEl.value.getBoundingClientRect();
    if (rect.top < 72) {
      const targetY = window.scrollY + rect.top - 88;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    }
  }
}

function handleSetAll(e: Event) {
  const custom = e as CustomEvent<{ open?: boolean }>;
  if (typeof custom.detail?.open === 'boolean') {
    isOpen.value = custom.detail.open;
    notifyStateChange();
  }
}

onMounted(() => {
  window.addEventListener('arch-drawers:set-all', handleSetAll);
});

onUnmounted(() => {
  window.removeEventListener('arch-drawers:set-all', handleSetAll);
});
</script>

<template>
  <aside
    v-if="blueprint"
    ref="drawerEl"
    class="arch-drawer"
    :class="{ 'is-open': isOpen }"
    :data-arch-id="id"
  >
    <!-- Collapsed / Header Bar -->
    <button
      type="button"
      class="arch-drawer-header"
      :aria-expanded="isOpen"
      @click="toggleDrawer"
    >
      <div class="arch-header-main">
        <div class="arch-header-meta">
          <span class="arch-badge">⚙ 실제 구현 아키텍처</span>
          <span v-if="blueprint.updatedAt" class="arch-updated-tag">
            {{ blueprint.updatedAt }}
          </span>
          <span class="arch-case-ref">{{ blueprint.caseRef }}</span>
        </div>
        <div class="arch-title">{{ blueprint.title }}</div>
        <div class="arch-teaser">{{ blueprint.teaser }}</div>
      </div>

      <span class="arch-toggle-pill no-print">
        {{ isOpen ? '덮어두기 ▴' : '꺼내보기 ▾' }}
      </span>
    </button>

    <!-- Expanded Blueprint Content -->
    <div v-show="isOpen" class="arch-drawer-body">
      <!-- 1. Responsive Pipeline Diagram (+ per-stage protocol chip) -->
      <div class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">01 · SYSTEM PIPELINE</span>
          <div class="arch-tone-legend" aria-hidden="true">
            <span class="legend-dot tone-neutral">입력·저장</span>
            <span class="legend-dot tone-ai">AI 추론</span>
            <span class="legend-dot tone-gate">안전 관문</span>
            <span class="legend-dot tone-human">인간 판정</span>
          </div>
        </div>

        <div class="arch-pipeline">
          <template v-for="(stage, idx) in blueprint.pipeline" :key="stage.step + idx">
            <div class="arch-stage-node" :class="`tone-${stage.tone}`">
              <div class="arch-stage-step">{{ stage.step }}</div>
              <div class="arch-stage-title">{{ stage.title }}</div>
              <div class="arch-stage-detail">{{ stage.detail }}</div>
              <span v-if="stage.protocol" class="arch-stage-protocol">
                {{ stage.protocol }}
              </span>
            </div>
            <div
              v-if="idx < blueprint.pipeline.length - 1"
              class="arch-stage-arrow"
              aria-hidden="true"
            >
              <span class="arrow-desktop">→</span>
              <span class="arrow-mobile">↓</span>
            </div>
          </template>
        </div>
      </div>

      <!-- 2. Two-Tab Execution Environment Switcher -->
      <div v-if="activeTrack" class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">02 · IMPLEMENTATION STACK</span>
          <span class="arch-section-hint">내 환경에 맞는 탭을 골라 확인하세요</span>
        </div>

        <div class="arch-tabs" role="tablist" aria-label="구현 수준 선택">
          <button
            v-for="(track, tIdx) in blueprint.tracks"
            :key="track.label"
            type="button"
            role="tab"
            class="arch-tab-btn"
            :class="{ active: activeTab === tIdx }"
            :aria-selected="activeTab === tIdx"
            @click="activeTab = tIdx as 0 | 1"
          >
            {{ track.label }}
          </button>
        </div>

        <div class="arch-track-panel" role="tabpanel">
          <p class="arch-track-summary">{{ activeTrack.summary }}</p>

          <div class="arch-tools-row">
            <span class="arch-tools-label">활용 도구·프로토콜</span>
            <div class="arch-tools-chips">
              <span v-for="tool in activeTrack.tools" :key="tool" class="arch-tool-chip">
                {{ tool }}
              </span>
            </div>
          </div>

          <ol class="arch-how-list">
            <li v-for="(stepText, sIdx) in activeTrack.howItWorks" :key="sIdx">
              <span class="arch-how-num">{{ sIdx + 1 }}</span>
              <span class="arch-how-text">{{ stepText }}</span>
            </li>
          </ol>
        </div>
      </div>

      <!-- 3. Deep Architecture Specification (3-Column Grid: Boundary / Contract / Control) -->
      <div v-if="blueprint.deepSpec && blueprint.deepSpec.length" class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">03 · DEEP ARCHITECTURE SPEC · 심화 제어 명세</span>
        </div>

        <div class="arch-deepspec-grid">
          <div
            v-for="item in blueprint.deepSpec"
            :key="item.category + item.label"
            class="arch-deepspec-card"
            :class="`spec-${item.category}`"
          >
            <div class="arch-deepspec-label">{{ item.label }}</div>
            <p class="arch-deepspec-text">{{ item.spec }}</p>
          </div>
        </div>
      </div>

      <!-- 4. Monospace Topology & Boundary Diagram -->
      <div v-if="blueprint.topology" class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">
            {{ blueprint.deepSpec?.length ? '04' : '03' }} · TOPOLOGY &amp; BOUNDARY · 아키텍처 토폴로지 도식
          </span>
        </div>

        <div class="arch-topology-wrap">
          <pre class="arch-topology-pre"><code>{{ blueprint.topology }}</code></pre>
        </div>
      </div>

      <!-- 5. Architectural Invariants & Operational Gotcha -->
      <div class="arch-section arch-section-bottom">
        <div class="arch-invariants-box">
          <div class="arch-section-eyebrow">
            {{
              blueprint.deepSpec?.length && blueprint.topology
                ? '05'
                : blueprint.deepSpec?.length || blueprint.topology
                  ? '04'
                  : '03'
            }}
            · CORE INVARIANTS · 흔들리지 않는 설계 원칙
          </div>
          <ul class="arch-invariants-list">
            <li v-for="(inv, iIdx) in blueprint.invariants" :key="iIdx">
              <span class="arch-check" aria-hidden="true">✓</span>
              <span>{{ inv }}</span>
            </li>
          </ul>
        </div>

        <div class="arch-gotcha-box">
          <span class="arch-gotcha-label">실전 주의점</span>
          <p class="arch-gotcha-text">{{ blueprint.gotcha }}</p>
        </div>
      </div>

      <!-- 6. Bottom Quick-Fold Button -->
      <div class="arch-drawer-footer no-print">
        <button type="button" class="arch-fold-btn" @click="closeFromBottom">
          서랍 덮어두기 ▴
        </button>
      </div>
    </div>
  </aside>
</template>
