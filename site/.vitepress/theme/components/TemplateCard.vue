<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { useLocale } from '../i18n';

const { t } = useLocale();

defineProps<{
  id?: string;
  badge: string;
  title: string;
  subtitle?: string;
}>();

const slotContainerRef = ref<HTMLElement | null>(null);
const isCopied = ref(false);
let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

function serializeListItem(li: HTMLElement, prefix: string, indent = ''): string {
  const clone = li.cloneNode(true) as HTMLElement;
  const nestedLists = Array.from(clone.querySelectorAll(':scope > ul, :scope > ol')) as HTMLElement[];
  nestedLists.forEach((n) => n.remove());

  const headText = (clone.innerText || clone.textContent || '').replace(/\s*\n+\s*/g, ' ').trim();
  const lines: string[] = [];
  if (headText) {
    lines.push(`${indent}${prefix}${headText}`);
  }

  const realNested = Array.from(li.children).filter(
    (c): c is HTMLElement => c.tagName === 'UL' || c.tagName === 'OL'
  );
  for (const listEl of realNested) {
    const isOrdered = listEl.tagName === 'OL';
    const items = Array.from(listEl.children).filter(
      (c): c is HTMLElement => c.tagName === 'LI'
    );
    items.forEach((childLi, i) => {
      const childPrefix = isOrdered ? `${i + 1}) ` : '- ';
      const serialized = serializeListItem(childLi, childPrefix, `${indent}  `);
      if (serialized) lines.push(serialized);
    });
  }

  return lines.join('\n');
}

function extractCleanTemplateText(): string {
  const el = slotContainerRef.value;
  if (!el) return '';

  const root = (el.querySelector('blockquote') as HTMLElement | null) ?? el;
  const blocks = Array.from(root.children) as HTMLElement[];

  if (blocks.length > 0) {
    const out: string[] = [];
    blocks.forEach((block, idx) => {
      const tag = block.tagName;
      if (tag === 'UL' || tag === 'OL') {
        const isOrdered = tag === 'OL';
        const items = Array.from(block.children).filter(
          (c): c is HTMLElement => c.tagName === 'LI'
        );
        const listText = items
          .map((li, i) => serializeListItem(li, isOrdered ? `${i + 1}. ` : '- '))
          .filter(Boolean)
          .join('\n');
        if (listText) {
          const prevTag = idx > 0 ? blocks[idx - 1].tagName : '';
          out.push((prevTag === 'P' ? '\n' : '\n\n') + listText);
        }
      } else {
        const text = (block.innerText || block.textContent || '').trim();
        if (text) {
          out.push((out.length > 0 ? '\n\n' : '') + text);
        }
      }
    });

    const formatted = out.join('').trim();
    if (formatted) return formatted;
  }

  const raw = root.innerText || root.textContent || '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function fallbackCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let succeeded = false;
  try {
    succeeded = document.execCommand('copy');
  } catch {
    succeeded = false;
  }
  document.body.removeChild(textarea);
  return succeeded;
}

async function copyTemplate() {
  const text = extractCleanTemplateText();
  if (!text) return;

  let ok = false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = fallbackCopyText(text);
    }
  } else {
    ok = fallbackCopyText(text);
  }

  if (ok) {
    isCopied.value = true;
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      isCopied.value = false;
      copyResetTimer = null;
    }, 2000);
  }
}

onUnmounted(() => {
  if (copyResetTimer) {
    clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
});
</script>

<template>
  <section class="template-card" :data-template-id="id || undefined">
    <header class="template-card-header">
      <div class="template-title-wrap">
        <span class="template-badge">{{ badge }}</span>
        <h4 class="template-title">{{ title }}</h4>
        <p v-if="subtitle" class="template-subtitle">{{ subtitle }}</p>
      </div>

      <button
        type="button"
        class="template-copy-btn no-print"
        :class="{ 'is-copied': isCopied }"
        :aria-label="isCopied
          ? t('양식이 클립보드에 복사되었습니다', 'Template copied to clipboard')
          : t(`${title} 양식 복사`, `Copy template: ${title}`)"
        @click="copyTemplate"
      >
        {{ isCopied ? t('복사됨 ✓', 'Copied ✓') : t('양식 복사', 'Copy Template') }}
      </button>
    </header>

    <div ref="slotContainerRef" class="template-card-body">
      <slot />
    </div>
  </section>
</template>
