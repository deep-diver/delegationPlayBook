<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { withBase } from 'vitepress';
import { ARCH_BLUEPRINTS_BY_ID } from '../../data/archBlueprints';
import type { ArchBlueprint, RealRecipeKind } from '../../data/archTypes';
import { useLocale } from '../i18n';
import { getBlueprintByIdEn } from '../../data/en/archBlueprintsEn';

function findEnBlueprint(id: string): ArchBlueprint | undefined {
  return getBlueprintByIdEn(id);
}

const RECIPE_KIND_LABEL_EN: Record<string, string> = {
  '오픈소스 레포': 'Open-Source Repo',
  '공식 쿡북': 'Official Cookbook',
  '실무자 레시피': 'Practitioner Recipe',
  '워크플로우 템플릿': 'Workflow Template',
};

const { isEn, t } = useLocale();

const props = defineProps<{
  id: string;
}>();

const isOpen = ref(false);
const activeTab = ref<0 | 1>(0);
const drawerEl = ref<HTMLElement | null>(null);
const checkedVerify = ref<Record<number, boolean>>({});

const blueprint = computed<ArchBlueprint | undefined>(() => {
  if (isEn.value) {
    return findEnBlueprint(props.id) || ARCH_BLUEPRINTS_BY_ID[props.id];
  }
  return ARCH_BLUEPRINTS_BY_ID[props.id];
});

function recipeKindLabel(kind: RealRecipeKind): string {
  return isEn.value ? RECIPE_KIND_LABEL_EN[kind] || String(kind) : String(kind);
}

const activeTrack = computed(() => {
  if (!blueprint.value) return null;
  return blueprint.value.tracks[activeTab.value] || blueprint.value.tracks[0];
});

const resolvedTopologySrc = computed(() => {
  if (!blueprint.value) return '';
  const raw = blueprint.value.topologyImage || `/assets/arch/${blueprint.value.id}.webp`;
  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('/delegationPlayBook/')
  ) {
    return raw;
  }
  return withBase(raw);
});

const completedVerifyCount = computed(() => {
  return Object.values(checkedVerify.value).filter(Boolean).length;
});

const recipesSectionNumber = computed(() => {
  let num = 4;
  if (blueprint.value?.deepSpec?.length) num += 1;
  if (blueprint.value?.verifyChecklist?.length) num += 1;
  return String(num).padStart(2, '0');
});

function recipeKindClass(kind: RealRecipeKind): string {
  switch (kind) {
    case '오픈소스 레포':
      return 'kind-repo';
    case '공식 쿡북':
      return 'kind-cookbook';
    case '실무자 레시피':
      return 'kind-practitioner';
    case '워크플로우 템플릿':
      return 'kind-workflow';
    default:
      return 'kind-repo';
  }
}

function toggleVerifyItem(idx: number) {
  checkedVerify.value = {
    ...checkedVerify.value,
    [idx]: !checkedVerify.value[idx],
  };
}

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

function handleRestore(e: Event) {
  const custom = e as CustomEvent<{ openIds?: string[] }>;
  if (Array.isArray(custom.detail?.openIds)) {
    isOpen.value = custom.detail.openIds.includes(props.id);
    notifyStateChange();
  }
}

onMounted(() => {
  window.addEventListener('arch-drawers:set-all', handleSetAll);
  window.addEventListener('arch-drawers:restore', handleRestore);
});

onUnmounted(() => {
  window.removeEventListener('arch-drawers:set-all', handleSetAll);
  window.removeEventListener('arch-drawers:restore', handleRestore);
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
          <span class="arch-badge">⚙ {{ t('실제 구현 아키텍처', 'Implementation Architecture') }}</span>
          <span v-if="blueprint.updatedAt" class="arch-updated-tag">
            {{ blueprint.updatedAt }}
          </span>
          <span class="arch-case-ref">{{ blueprint.caseRef }}</span>
        </div>
        <div class="arch-title">{{ blueprint.title }}</div>
        <div class="arch-teaser">{{ blueprint.teaser }}</div>
      </div>

      <span class="arch-toggle-pill no-print">
        {{ isOpen ? t('덮어두기 ▴', 'Collapse ▴') : t('꺼내보기 ▾', 'Expand ▾') }}
      </span>
    </button>

    <!-- Expanded Practical Blueprint Content -->
    <div v-show="isOpen" class="arch-drawer-body">
      <!-- 1. Responsive Pipeline Diagram (+ per-stage protocol chip) -->
      <div class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">01 · SYSTEM PIPELINE · {{ t('한눈에 보는 실행 흐름', 'Execution Flow at a Glance') }}</span>
          <div class="arch-tone-legend" aria-hidden="true">
            <span class="legend-dot tone-neutral">{{ t('입력·저장', 'Input · Storage') }}</span>
            <span class="legend-dot tone-ai">{{ t('AI 추론', 'AI Reasoning') }}</span>
            <span class="legend-dot tone-gate">{{ t('안전 관문', 'Safety Gate') }}</span>
            <span class="legend-dot tone-human">{{ t('인간 판정', 'Human Decision') }}</span>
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

      <!-- 2. Generated Architecture & Trust Boundary Diagram (1:1 WebP + Lightbox Zoom) -->
      <div v-if="resolvedTopologySrc" class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">
            02 · TOPOLOGY &amp; BOUNDARY · {{ t('아키텍처·신뢰 경계 도판', 'Topology Diagram') }}
          </span>
          <span class="arch-section-hint no-print">{{
            t('도판을 누르면 크게 확대됩니다', 'Tap the diagram to zoom in')
          }}</span>
        </div>

        <figure class="arch-topology-figure">
          <div class="arch-topology-img-frame">
            <img
              class="arch-topology-img"
              :src="resolvedTopologySrc"
              :alt="t(`${blueprint.title} 아키텍처 및 신뢰 경계 도판`, `${blueprint.title} — architecture and trust boundary diagram`)"
              width="1536"
              height="1536"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption class="arch-topology-caption">
            <span class="arch-topology-caption-text">
              {{
                blueprint.topologyCaption ||
                t(
                  `${blueprint.title} — 핵심 신뢰 경계와 데이터 흐름 구조도`,
                  `${blueprint.title} — core trust boundaries and data flow`
                )
              }}
            </span>
            <span class="arch-topology-zoom-pill no-print">{{
              t('⤢ 터치·클릭해 크게 보기', '⤢ Tap or click to zoom')
            }}</span>
          </figcaption>
        </figure>
      </div>

      <!-- 3. Two-Tab Practical Step-by-Step Setup Guide -->
      <div v-if="activeTrack" class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">03 · PRACTICAL GUIDE · {{ t('따라 하는 실전 세팅 절차', 'Step-by-Step Practical Guide') }}</span>
          <span class="arch-section-hint">{{
            t('내 환경에 맞는 트랙을 골라 순서대로 세팅하세요', 'Pick the track that fits your setup and follow it in order')
          }}</span>
        </div>

        <div class="arch-tabs" role="tablist" :aria-label="t('구현 환경 선택', 'Choose your implementation environment')">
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
          <div class="arch-track-print-heading">{{ activeTrack.label }}</div>
          <p class="arch-track-summary">{{ activeTrack.summary }}</p>

          <div class="arch-tools-row">
            <span class="arch-tools-label">{{ t('활용 도구·프로토콜', 'Tools · Protocols') }}</span>
            <div class="arch-tools-chips">
              <span v-for="tool in activeTrack.tools" :key="tool" class="arch-tool-chip">
                {{ tool }}
              </span>
            </div>
          </div>

          <ol class="arch-how-list">
            <li
              v-for="(stepText, sIdx) in activeTrack.howItWorks"
              :key="sIdx"
              class="arch-step-card"
            >
              <span class="arch-step-badge">STEP {{ sIdx + 1 }}</span>
              <span class="arch-how-text">{{ stepText }}</span>
            </li>
          </ol>
        </div>
      </div>

      <!-- 4. Deep Architecture Specification (3-Column Grid: Boundary / Contract / Control) -->
      <div v-if="blueprint.deepSpec && blueprint.deepSpec.length" class="arch-section">
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">
            04 · CORE GUARDRAILS · {{
              t('권한 경계 · 데이터 계약 · 장애 제어', 'Deep Spec: Permission Boundary · Data Contract · Failure Control')
            }}
          </span>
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

      <!-- 5. Pre-Flight Verification Checklist (3 Hands-On Tests Before Going Live) -->
      <div
        v-if="blueprint.verifyChecklist && blueprint.verifyChecklist.length"
        class="arch-section"
      >
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">
            {{ blueprint.deepSpec?.length ? '05' : '04' }} · PRE-FLIGHT CHECKLIST ·
            {{ t('가동 전 검증 테스트 3가지', 'Verification Checklist: 3 Tests Before Going Live') }}
          </span>
          <span class="arch-verify-progress no-print">
            {{ t('눌러서 점검', 'Tap to check') }} · {{ completedVerifyCount }}/{{ blueprint.verifyChecklist.length }}
            {{ t('확인', 'done') }}
          </span>
        </div>

        <div class="arch-verify-list" role="group" :aria-label="t('가동 전 실전 검증 테스트', 'Pre-flight verification tests')">
          <button
            v-for="(testItem, vIdx) in blueprint.verifyChecklist"
            :key="vIdx"
            type="button"
            role="checkbox"
            class="arch-verify-card"
            :class="{ 'is-checked': Boolean(checkedVerify[vIdx]) }"
            :aria-checked="Boolean(checkedVerify[vIdx])"
            @click="toggleVerifyItem(vIdx)"
          >
            <span class="arch-verify-box" aria-hidden="true">
              {{ checkedVerify[vIdx] ? '✓' : '' }}
            </span>
            <span class="arch-verify-content">
              <span class="arch-verify-tag">TEST {{ vIdx + 1 }}</span>
              <span class="arch-verify-text">{{ testItem }}</span>
            </span>
          </button>
        </div>
      </div>

      <!-- 6. Verified Hands-On Public Recipes & Playbooks (rendered ONLY when realRecipes exist) -->
      <div
        v-if="blueprint.realRecipes && blueprint.realRecipes.length > 0"
        class="arch-section arch-recipes-section"
      >
        <div class="arch-section-head">
          <span class="arch-section-eyebrow">
            {{ recipesSectionNumber }} · HANDS-ON PLAYBOOK ·
            {{ t('실제 공개 레시피 · 핸즈온 플레이북', 'Verified Hands-On Recipes') }}
          </span>
          <span class="arch-section-hint no-print">{{
            t('검증된 1차 구현 자료·레시피', 'Verified primary sources and recipes')
          }}</span>
        </div>

        <div class="arch-recipes-list">
          <article
            v-for="(recipe, rIdx) in blueprint.realRecipes"
            :key="recipe.url + rIdx"
            class="arch-recipe-card"
          >
            <div class="arch-recipe-main">
              <div class="arch-recipe-meta">
                <span class="arch-recipe-kind" :class="recipeKindClass(recipe.kind)">
                  {{ recipeKindLabel(recipe.kind) }}
                </span>
                <span class="arch-recipe-author">
                  {{ recipe.author }} · {{ recipe.year }}
                </span>
              </div>
              <div class="arch-recipe-title">{{ recipe.title }}</div>
              <p class="arch-recipe-summary">{{ recipe.summary }}</p>
            </div>

            <a
              class="arch-recipe-link no-print"
              :href="recipe.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{{ t('원문 레시피 열기', 'Open Recipe') }}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
      </div>

      <!-- 6. Core Invariants & Practical Gotcha -->
      <div class="arch-section arch-section-bottom">
        <div class="arch-invariants-box">
          <div class="arch-section-eyebrow">CORE INVARIANTS · {{ t('흔들리지 않는 설계 원칙', 'Non-Negotiable Design Principles') }}</div>
          <ul class="arch-invariants-list">
            <li v-for="(inv, iIdx) in blueprint.invariants" :key="iIdx">
              <span class="arch-check" aria-hidden="true">✓</span>
              <span>{{ inv }}</span>
            </li>
          </ul>
        </div>

        <div class="arch-gotcha-box">
          <span class="arch-gotcha-label">{{ t('실전 함정', 'Field Gotcha') }}</span>
          <p class="arch-gotcha-text">{{ blueprint.gotcha }}</p>
        </div>
      </div>

      <!-- 7. Bottom Quick-Fold Button -->
      <div class="arch-drawer-footer no-print">
        <button type="button" class="arch-fold-btn" @click="closeFromBottom">
          {{ t('서랍 덮어두기 ▴', 'Close Drawer ▴') }}
        </button>
      </div>
    </div>
  </aside>
</template>
