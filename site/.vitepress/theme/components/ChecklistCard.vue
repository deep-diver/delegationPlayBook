<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useLocale } from '../i18n';

export interface ChecklistItem {
  title: string;
  detail: string;
}

const props = defineProps<{
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  items: ChecklistItem[];
}>();

const checkedIndices = ref<Set<number>>(new Set());

const { t, storageKey: localeStorageKey } = useLocale();

const storageKey = computed(() => localeStorageKey(`delegation-checklist-${props.id}`));
const totalCount = computed(() => props.items.length);
const completedCount = computed(() => {
  let count = 0;
  for (let i = 0; i < props.items.length; i += 1) {
    if (checkedIndices.value.has(i)) count += 1;
  }
  return count;
});

const progressPercent = computed(() => {
  if (totalCount.value === 0) return 0;
  return Math.round((completedCount.value / totalCount.value) * 100);
});

const isAllCompleted = computed(
  () => totalCount.value > 0 && completedCount.value === totalCount.value
);

function loadFromStorage() {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(storageKey.value);
    if (!raw) {
      checkedIndices.value = new Set();
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (idx): idx is number =>
          typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < props.items.length
      );
      checkedIndices.value = new Set(valid);
    } else {
      checkedIndices.value = new Set();
    }
  } catch {
    checkedIndices.value = new Set();
  }
}

function saveToStorage(nextSet: Set<number>) {
  if (typeof window === 'undefined') return;
  try {
    if (nextSet.size === 0) {
      window.localStorage.removeItem(storageKey.value);
    } else {
      window.localStorage.setItem(storageKey.value, JSON.stringify(Array.from(nextSet)));
    }
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

function isChecked(idx: number): boolean {
  return checkedIndices.value.has(idx);
}

function toggleItem(idx: number) {
  const next = new Set(checkedIndices.value);
  if (next.has(idx)) {
    next.delete(idx);
  } else {
    next.add(idx);
  }
  checkedIndices.value = next;
  saveToStorage(next);
}

function resetAll() {
  if (checkedIndices.value.size === 0) return;
  const empty = new Set<number>();
  checkedIndices.value = empty;
  saveToStorage(empty);
}

onMounted(() => {
  loadFromStorage();
});

watch(
  () => storageKey.value,
  () => {
    loadFromStorage();
  }
);
</script>

<template>
  <section
    class="checklist-card"
    :class="{ 'is-all-done': isAllCompleted }"
    :data-checklist-id="id"
  >
    <header class="checklist-card-header">
      <div class="checklist-header-top">
        <div class="checklist-title-wrap">
          <span class="checklist-badge">{{ badge }}</span>
          <h4 class="checklist-title">{{ title }}</h4>
          <p v-if="subtitle" class="checklist-subtitle">{{ subtitle }}</p>
        </div>

        <div class="checklist-actions no-print">
          <span
            class="checklist-progress-pill"
            :class="{ 'is-complete': isAllCompleted }"
            aria-live="polite"
          >
            {{ completedCount }} / {{ totalCount }} {{ t('완료', 'done') }}
          </span>
          <button
            type="button"
            class="checklist-reset-btn"
            :disabled="completedCount === 0"
            :aria-label="t('체크리스트 초기화', 'Reset checklist')"
            @click="resetAll"
          >
            {{ t('초기화', 'Reset') }}
          </button>
        </div>
      </div>

      <div
        class="checklist-progress-track no-print"
        role="progressbar"
        :aria-valuenow="completedCount"
        :aria-valuemin="0"
        :aria-valuemax="totalCount"
      >
        <div
          class="checklist-progress-fill"
          :style="{ width: `${progressPercent}%` }"
        />
      </div>
    </header>

    <ul class="checklist-items">
      <li
        v-for="(item, idx) in items"
        :key="idx"
        class="checklist-item"
        :class="{ 'is-checked': isChecked(idx) }"
      >
        <label class="checklist-label">
          <input
            type="checkbox"
            class="checklist-native-input"
            :checked="isChecked(idx)"
            @change="toggleItem(idx)"
          />
          <span class="checklist-box" aria-hidden="true">
            <svg
              class="checklist-check-icon"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="checklist-content">
            <strong class="checklist-item-title">{{ item.title }}</strong>
            <span v-if="item.detail" class="checklist-item-sep" aria-hidden="true"> — </span>
            <span v-if="item.detail" class="checklist-item-detail">{{ item.detail }}</span>
          </span>
        </label>
      </li>
    </ul>
  </section>
</template>
