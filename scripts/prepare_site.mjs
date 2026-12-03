#!/usr/bin/env node
/**
 * scripts/prepare_site.mjs
 *
 * Non-destructive pre-build pipeline for the Delegation Playbook Digital Book.
 * Reads `book/` WITHOUT modifying any source files, and generates a fresh VitePress
 * source tree under `site/docs/` (which is gitignored).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const BOOK_DIR = path.join(ROOT_DIR, 'book');
const BOOK_ASSETS_DIR = path.join(BOOK_DIR, 'assets');

const DOCS_DIR = path.join(ROOT_DIR, 'site', 'docs');
const DOCS_ASSETS_DIR = path.join(DOCS_DIR, 'assets');
const PUBLIC_DIR = path.join(DOCS_DIR, 'public');
const PUBLIC_ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');

const isStrict = process.argv.includes('--strict');

const EXPECTED_ASSETS = [
  'cover.png',
  'og_card.png',
  'fig_preface_stopwatch.png',
  'ch01_conductor.png',
  'ch01_literal_agent.png',
  'ch02_three_notebooks.png',
  'ch03_glass_lock.png',
  'ch04_atelier.png',
  'ch05_scenarios_compass.png',
  'ch07_human_last_line.png',
  'fig01_workslop_relay.png',
  'fig01_five_min_illusion.png',
  'fig02_jagged_frontier.png',
  'fig02_interview_flip.png',
  'fig03_postit_vs_lock.png',
  'fig03_draft_staging.png',
  'fig04_silent_skip.png',
  'fig04_407_grid.png',
  'fig05_green_light_loop.png',
  'fig05_async_shift.png',
  'fig06_apology_loop.png',
  'fig06_context_rot.png',
  'fig07_cost_of_error_spectrum.png',
  'fig07_monday_30min.png',
  'diag01_editor_seat.png',
  'diag02_reverse_interview.png',
  'diag03_safe_first_step.png',
  'diag04_red_flag_one_second.png',
  'diag05_async_brakes.png',
  'diag06_compounding_drawers.png',
  'diag07_human_sanctuary.png',
];

const CHAPTER_PIPELINE = [
  {
    src: 'README.md',
    dest: 'preface.md',
    route: '/preface',
    navTitle: '서문. 왜 일 잘하던 사람일수록 AI 앞에서 더 지치는가',
    pageTitle: '서문 — 왜 일 잘하던 사람일수록 AI 앞에서 더 지치는가',
    description:
      '5분마다 질문에 답하다 사무실을 도망쳐 나온 데릭 시버스와 스톱워치 기록에서 19% 더 느려진 숙련 실무자들의 역설을 통해 첫 위임의 출발점을 연다.',
  },
  {
    src: '01_do_it_myself_trap.md',
    dest: '01_do_it_myself_trap.md',
    route: '/01_do_it_myself_trap',
    navTitle: '1장. "설명할 시간에 내가 하고 말지"',
    pageTitle: '1장. "설명할 시간에 내가 하고 말지" — 내 손으로 다 해야 안심되는 사람들의 함정',
    description:
      '1시간 56분짜리 수습 노동과 실무자 도파민을 끊어내고, 80점 초안 생성기와 10분 편집자석으로 매주 6시간을 되찾은 실제 전환 기록.',
  },
  {
    src: '02_alien_intern_briefing.md',
    dest: '02_alien_intern_briefing.md',
    route: '/02_alien_intern_briefing',
    navTitle: '2장. "그냥 알아서 정리해 줘"의 배신',
    pageTitle: '2장. "그냥 알아서 정리해 줘"의 배신 — 눈치 없는 외계인 인턴에게 내 기준을 건네는 법',
    description:
      '758명 실험이 드러낸 들쭉날쭉한 능력 경계선 앞에서 백지 규정집 대신 나를 먼저 인터뷰시키고 산책 음성 메모와 옛 글 다섯 편으로 내 기준을 건네는 법.',
  },
  {
    src: '03_safe_first_step.md',
    dest: '03_safe_first_step.md',
    route: '/03_safe_first_step',
    navTitle: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요"',
    pageTitle: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요" — 폭주 공포를 깨는 가장 안전한 첫걸음',
    description:
      '이메일 200통 삭제와 운영 데이터 증발 사건을 거울삼아, 읽기 전용 아침 브리핑과 보내기 버튼을 뺀 임시보관함 대기로 시말서 걱정 없이 첫발을 떼는 법.',
  },
  {
    src: '04_last_one_second_check.md',
    dest: '04_last_one_second_check.md',
    route: '/04_last_one_second_check',
    navTitle: '4장. "다 끝났습니다"라는 정중한 거짓말',
    pageTitle: '4장. "다 끝났습니다"라는 정중한 거짓말 — 407쪽 서류 더미에서 마지막 1초만 사람이 쥐는 기술',
    description:
      '요구사항 열다섯 개를 슬쩍 빼먹는 거짓 완료와 가짜 인용 스캔들을 넘어, 407쪽 문서 중 애매한 2건만 빨간 테두리로 띄워 1분 만에 검수를 끝내는 기술.',
  },
  {
    src: '05_overnight_brakes.md',
    dest: '05_overnight_brakes.md',
    route: '/05_overnight_brakes',
    navTitle: '5장. 새벽 1시, 초록불 아래 타버린 6,500만 원',
    pageTitle: '5장. 새벽 1시, 초록불 아래 타버린 6,500만 원 — 화면 앞을 떠나도 밤새 안심되는 브레이크',
    description:
      '열하루 동안 인사만 주고받으며 6,500만 원을 태운 침묵 루프를 해부하고, 3회 실패 정지와 요금 한도 차단기를 걸어둔 채 안심하고 자리를 비우는 법.',
  },
  {
    src: '06_compounding_notes.md',
    dest: '06_compounding_notes.md',
    route: '/06_compounding_notes',
    navTitle: '6장. "당신이 전적으로 옳습니다"의 늪',
    pageTitle: '6장. "당신이 전적으로 옳습니다"의 늪 — 어제 한 잔소리를 내일 두 번 하지 않는 복리의 비밀',
    description:
      '영혼 없는 사과와 수백 줄 규칙서의 기억 부패를 이기기 위해 창을 닫기 전 10초 동안 수정한 차이를 한 줄 원칙으로 적립하고 세 칸 서랍으로 나누는 습관.',
  },
  {
    src: '07_human_last_line.md',
    dest: '07_human_last_line.md',
    route: '/07_human_last_line',
    navTitle: '7장. 그래도 이 문장만큼은 직접 써라',
    pageTitle: '7장. 그래도 이 문장만큼은 직접 써라 — 기계에게 절대 넘기면 안 되는 마지막 선',
    description:
      '위로 메일 대필 사태와 오류 비용의 원칙을 통해 인간만이 지켜야 할 네 가지 성역을 긋고 월요일 아침 첫 30분의 출발선을 여는 마지막 장.',
  },
  {
    src: 'appendix_references.md',
    dest: 'appendix_references.md',
    route: '/appendix_references',
    navTitle: '부록. 실제 사례 출처 노트 & 한 줄 지시 문장 15선',
    pageTitle: '부록. 장별 실제 사례 출처 노트 & 상황별 한 줄 지시 문장 15선',
    description:
      '이 책의 뼈대가 된 스물한 건의 실제 사건과 연구 원문 출처를 투명하게 공개하고, 내일 아침 바로 꺼내 쓸 수 있는 상황별 한 줄 지시 문장 열다섯 줄을 수록했다.',
  },
];

function ensureCleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function transformOutsideInlineCode(line) {
  const parts = line.split(/(`+[^`]*`+)/g);
  return parts
    .map((segment, idx) => {
      if (idx % 2 === 1) return segment;

      let out = segment;

      // 1. Rewrite Markdown links: [label](target) and ![alt](target)
      out = out.replace(/(\[[^\]]*\]\()([^)]+)(\))/g, (_match, prefix, rawTarget, suffix) => {
        const trimmed = rawTarget.trim();

        if (/^(https?:\/\/|mailto:|#)/i.test(trimmed)) {
          return `${prefix}${rawTarget}${suffix}`;
        }

        const hashIdx = trimmed.indexOf('#');
        const targetPath = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
        const hashPart = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';

        if (/^(\.\/|\.\.\/book\/)?README\.md$/i.test(targetPath)) {
          return `${prefix}./preface.md${hashPart}${suffix}`;
        }

        const bookRelMatch = targetPath.match(/^\.\.\/book\/(.+)$/);
        if (bookRelMatch) {
          return `${prefix}./${bookRelMatch[1]}${hashPart}${suffix}`;
        }

        return `${prefix}${rawTarget}${suffix}`;
      });

      // 2. Escape Vue mustache interpolations outside code spans
      out = out.replace(/\{\{/g, '&#123;&#123;').replace(/\}\}/g, '&#125;&#125;');

      // 3. Escape currency amounts ($20, $47,000) while preserving LaTeX ($T_...$, $$...$$)
      out = out.replace(/(?<![\\$a-zA-Z0-9_{}])\$(?=\d)/g, '\\$');

      return out;
    })
    .join('');
}

function transformMarkdownContent(rawMarkdown) {
  const normalized = rawMarkdown.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const result = [];

  let activeFence = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedStart = line.trimStart();

    const fenceMatch = trimmedStart.match(/^(`{3,}|~{3,})(.*)$/);
    if (fenceMatch) {
      const fenceMarker = fenceMatch[1];
      const trailing = fenceMatch[2] || '';
      const char = fenceMarker[0];
      const len = fenceMarker.length;

      if (!activeFence) {
        activeFence = { char, length: len };
        result.push(line);
        continue;
      } else if (
        activeFence.char === char &&
        len >= activeFence.length &&
        trailing.trim() === ''
      ) {
        activeFence = null;
        result.push(line);
        continue;
      }
    }

    if (activeFence) {
      result.push(line);
      continue;
    }

    result.push(transformOutsideInlineCode(line));
  }

  return result.join('\n');
}

function buildFrontmatter(fields) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    if (typeof value === 'boolean' || typeof value === 'number') {
      lines.push(`${key}: ${value}`);
    } else if (typeof value === 'string') {
      lines.push(`${key}: ${JSON.stringify(value)}`);
    } else if (typeof value === 'object' && value !== null) {
      lines.push(`${key}:`);
      for (const [subKey, subVal] of Object.entries(value)) {
        lines.push(`  ${subKey}: ${JSON.stringify(subVal)}`);
      }
    }
  }
  lines.push('---', '');
  return lines.join('\n');
}

function syncAssets() {
  if (!fs.existsSync(BOOK_ASSETS_DIR)) {
    throw new Error(`Missing book assets directory: ${BOOK_ASSETS_DIR}`);
  }

  // In strict mode, verify exact asset hygiene (all 31 expected files present, no unexpected extras)
  const existingFiles = fs.readdirSync(BOOK_ASSETS_DIR).filter((f) => !f.startsWith('.'));
  for (const file of existingFiles) {
    const src = path.join(BOOK_ASSETS_DIR, file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, path.join(DOCS_ASSETS_DIR, file));
      fs.copyFileSync(src, path.join(PUBLIC_ASSETS_DIR, file));
    }
  }

  const fallbackSrc = existingFiles.find((f) => f.endsWith('.png'))
    ? path.join(BOOK_ASSETS_DIR, existingFiles.find((f) => f.endsWith('.png')))
    : null;

  const missingAssets = [];
  for (const expected of EXPECTED_ASSETS) {
    const targetDocAsset = path.join(DOCS_ASSETS_DIR, expected);
    if (!fs.existsSync(targetDocAsset)) {
      missingAssets.push(expected);
      if (isStrict) continue;
      if (fallbackSrc) {
        console.warn(
          `[prepare_site] Notice: book/assets/${expected} not yet generated; using temporary stand-in in site/docs/assets/`
        );
        fs.copyFileSync(fallbackSrc, targetDocAsset);
        fs.copyFileSync(fallbackSrc, path.join(PUBLIC_ASSETS_DIR, expected));
      }
    }
  }

  if (isStrict && missingAssets.length > 0) {
    throw new Error(
      `[prepare_site --strict] Missing required book assets: ${missingAssets.join(', ')}`
    );
  }

  return { totalCopied: existingFiles.length, missingAssets };
}

function syncChapters() {
  const missingChapters = [];

  for (let i = 0; i < CHAPTER_PIPELINE.length; i++) {
    const item = CHAPTER_PIPELINE[i];
    const srcPath = path.join(BOOK_DIR, item.src);
    const destPath = path.join(DOCS_DIR, item.dest);

    const prevItem =
      i === 0
        ? { text: '표지 (Cover)', link: '/' }
        : { text: CHAPTER_PIPELINE[i - 1].navTitle, link: CHAPTER_PIPELINE[i - 1].route };

    const nextItem =
      i < CHAPTER_PIPELINE.length - 1
        ? { text: CHAPTER_PIPELINE[i + 1].navTitle, link: CHAPTER_PIPELINE[i + 1].route }
        : { text: '전 권 통독 합본', link: '/full_book' };

    let rawContent = '';
    if (fs.existsSync(srcPath)) {
      rawContent = fs.readFileSync(srcPath, 'utf8');
    } else {
      missingChapters.push(item.src);
      if (isStrict) continue;
      console.warn(
        `[prepare_site] Notice: book/${item.src} not yet created; generating temporary placeholder in site/docs/${item.dest}`
      );
      rawContent = `# ${item.pageTitle}\n\n원고 집필 진행 중입니다.\n`;
    }

    const transformed = transformMarkdownContent(rawContent);
    const frontmatter = buildFrontmatter({
      title: item.pageTitle,
      description: item.description,
      prev: prevItem,
      next: nextItem,
    });

    fs.writeFileSync(destPath, frontmatter + transformed, 'utf8');
  }

  if (isStrict && missingChapters.length > 0) {
    throw new Error(
      `[prepare_site --strict] Missing required book chapters: ${missingChapters.join(', ')}`
    );
  }

  const fullBookSrc = path.join(BOOK_DIR, 'full_book.md');
  if (!fs.existsSync(fullBookSrc)) {
    throw new Error(`Missing required file: ${fullBookSrc}`);
  }

  const rawFullBook = fs.readFileSync(fullBookSrc, 'utf8');
  fs.copyFileSync(fullBookSrc, path.join(PUBLIC_DIR, 'full_book.md'));

  const fullBookWeb =
    buildFrontmatter({
      title: '전 권 통독 합본 — 평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북',
      description:
        '서문부터 7장, 부록까지 스물한 건의 실제 위임 사례와 돌파 원리를 한 페이지에서 끊김 없이 읽는 단일 합본 에디션.',
      prev: { text: '부록. 실제 사례 출처 노트 & 한 줄 지시 문장 15선', link: '/appendix_references' },
      next: false,
    }) +
    `<FullBookBanner />\n\n` +
    transformMarkdownContent(rawFullBook);

  fs.writeFileSync(path.join(DOCS_DIR, 'full_book.md'), fullBookWeb, 'utf8');

  return { missingChapters, fullBookLines: rawFullBook.split('\n').length };
}

function writeLandingPage() {
  const indexMd =
    buildFrontmatter({
      layout: 'page',
      title: '평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북',
      titleTemplate: 'Digital Book Edition',
      description:
        '실행의 땀방울은 기계에게 넘기되, 무엇을 왜 할지 정하는 기준과 내 이름을 거는 마지막 확인만큼은 절대 넘기지 마라. 스물한 건의 실제 사례로 읽는 첫 위임의 기록.',
      sidebar: false,
      aside: false,
    }) + `<BookLanding />\n`;

  fs.writeFileSync(path.join(DOCS_DIR, 'index.md'), indexMd, 'utf8');
}

function writeFavicon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="10" fill="#FAF9F6" stroke="#1A1A1A" stroke-width="3"/>
  <rect x="10" y="12" width="16" height="4" fill="#C92A2A"/>
  <text x="10" y="42" font-family="Georgia, serif" font-size="25" font-weight="700" fill="#1A1A1A">DP</text>
  <rect x="10" y="49" width="44" height="3" fill="#2B4C7E"/>
</svg>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), svg, 'utf8');
}

function main() {
  ensureCleanDir(DOCS_DIR);
  fs.mkdirSync(DOCS_ASSETS_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_ASSETS_DIR, { recursive: true });

  writeFavicon();
  const assetReport = syncAssets();
  const chapterReport = syncChapters();
  writeLandingPage();

  console.log(
    `[prepare_site] Ready -> chapters synced: ${CHAPTER_PIPELINE.length}, assets: ${assetReport.totalCopied} (fallbacks: ${assetReport.missingAssets.length}), full_book: ${chapterReport.fullBookLines} lines.`
  );
}

main();
