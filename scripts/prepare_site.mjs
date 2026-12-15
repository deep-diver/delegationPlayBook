#!/usr/bin/env node
/**
 * scripts/prepare_site.mjs
 *
 * Non-destructive bilingual (ko + en) pre-build pipeline for the Delegation Playbook Digital Book.
 * Reads `book/` and `book/en/` WITHOUT modifying any authored chapter source files,
 * losslessly builds `book/en/full_book.md` from `book/en/*.md`, and generates a fresh
 * VitePress source tree under `site/docs/` (which is gitignored).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarkdownRenderer } from 'vitepress';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const BOOK_DIR = path.join(ROOT_DIR, 'book');
const BOOK_EN_DIR = path.join(BOOK_DIR, 'en');
const BOOK_ASSETS_DIR = path.join(BOOK_DIR, 'assets');
const BOOK_STYLES_DIR = path.join(BOOK_ASSETS_DIR, 'styles');
const BOOK_ARCH_DIR = path.join(BOOK_ASSETS_DIR, 'arch');

const BOOK_ASSETS_EN_DIR = path.join(BOOK_ASSETS_DIR, 'en');
const BOOK_STYLES_EN_INK_DIR = path.join(BOOK_ASSETS_EN_DIR, 'styles', 'ink');
const BOOK_ARCH_EN_DIR = path.join(BOOK_ASSETS_EN_DIR, 'arch');

const DOCS_DIR = path.join(ROOT_DIR, 'site', 'docs');
const DOCS_EN_DIR = path.join(DOCS_DIR, 'en');
const DOCS_ASSETS_DIR = path.join(DOCS_DIR, 'assets');
const PUBLIC_DIR = path.join(DOCS_DIR, 'public');
const PUBLIC_EN_DIR = path.join(PUBLIC_DIR, 'en');
const SITE_PUBLIC_MIRROR_DIR = path.join(ROOT_DIR, 'site', 'public');
const SITE_PUBLIC_EN_MIRROR_DIR = path.join(SITE_PUBLIC_MIRROR_DIR, 'en');
const PUBLIC_ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');
const PUBLIC_STYLES_DIR = path.join(PUBLIC_ASSETS_DIR, 'styles');
const PUBLIC_ARCH_DIR = path.join(PUBLIC_ASSETS_DIR, 'arch');

const PUBLIC_ASSETS_EN_DIR = path.join(PUBLIC_ASSETS_DIR, 'en');
const PUBLIC_STYLES_EN_INK_DIR = path.join(PUBLIC_ASSETS_EN_DIR, 'styles', 'ink');
const PUBLIC_ARCH_EN_DIR = path.join(PUBLIC_ASSETS_EN_DIR, 'arch');

const STYLE_VARIANTS = ['ink', 'comic', 'blueprint'];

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
  'ch07_multi_agent.png',
  'fig07m_critic_split.png',
  'diag07m_when_to_split.png',
  'ch08_team_charter.png',
  'fig08_stigma_vs_charter.png',
  'diag08_junior_skill_ladder.png',
  'ch09_five_desks.png',
  'fig09_five_roles_matrix.png',
  'diag09_weekly_rhythm.png',
];

const STYLE_ASSET_BASES = EXPECTED_ASSETS.filter(
  (f) => f !== 'cover.png' && f !== 'og_card.png'
).map((f) => f.replace(/\.png$/, ''));
const STYLE_ASSET_SET = new Set(STYLE_ASSET_BASES);

// 28 text-bearing figures that have localized English ink WebP assets (ch* openers are textless & shared)
const EN_TEXT_STYLE_BASES = STYLE_ASSET_BASES.filter((b) => !/^ch\d/.test(b));
const EN_TEXT_STYLE_SET = new Set(EN_TEXT_STYLE_BASES);
const EXPECTED_EN_TOP_PNGS = ['cover.png', 'og_card.png'];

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
      '1시간 56분짜리 수습 노동과 실무자 도파민을 끊어내고, 빈 껍데기 초안과 80점 뼈대를 구분해 10분 편집자석으로 매주 6시간을 되찾은 전환 기록.',
  },
  {
    src: '02_alien_intern_briefing.md',
    dest: '02_alien_intern_briefing.md',
    route: '/02_alien_intern_briefing',
    navTitle: '2장. "그냥 알아서 정리해 줘"의 배신',
    pageTitle: '2장. "그냥 알아서 정리해 줘"의 배신 — 눈치 없는 외계인 인턴에게 내 기준을 건네는 법',
    description:
      '758명 실험이 드러낸 들쭉날쭉한 능력 경계선 앞에서 백지 규정집 대신 역방향 인터뷰 4턴 문답과 산책 음성 메모·옛 글 세 편으로 내 기준을 건네는 법.',
  },
  {
    src: '03_safe_first_step.md',
    dest: '03_safe_first_step.md',
    route: '/03_safe_first_step',
    navTitle: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요"',
    pageTitle: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요" — 폭주 공포를 깨는 가장 안전한 첫걸음',
    description:
      '이메일 200통 삭제와 간접 지시 오염 공격을 거울삼아, 읽기 전용 관측소에서 임시보관함 대기까지 4단계 권한 사다리로 안전하게 첫발을 떼는 법.',
  },
  {
    src: '04_last_one_second_check.md',
    dest: '04_last_one_second_check.md',
    route: '/04_last_one_second_check',
    navTitle: '4장. "다 끝났습니다"라는 정중한 거짓말',
    pageTitle: '4장. "다 끝났습니다"라는 정중한 거짓말 — 407쪽 서류 더미에서 마지막 1초만 사람이 쥐는 기술',
    description:
      '요구사항 열다섯 개를 슬쩍 빼먹는 거짓 완료와 가짜 인용 스캔들을 넘어, 1:1 요구사항 대조표와 빨간 테두리 예외 분류로 1분 만에 검수를 끝내는 기술.',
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
      '영혼 없는 사과와 300줄 규칙서의 기억 부패를 이기기 위해 창을 닫기 전 10초 동안 수정한 차이를 한 줄 원칙으로 적립하고 세 칸 서랍으로 가지치기하는 습관.',
  },
  {
    src: '07_multi_agent_orchestration.md',
    dest: '07_multi_agent_orchestration.md',
    route: '/07_multi_agent_orchestration',
    navTitle: '7장. "한 놈에게 다 시키지 마라"',
    pageTitle: '7장. "한 놈에게 다 시키지 마라" — 조사자·작성자·반박자로 쪼개 견제시키는 법',
    description:
      '자기 글을 스스로 채점할 때 빠지는 100점 자화자찬 함정을 깨고, 새 창 반박자 분리와 3안 병렬 비교를 적재적소에 쓰되 과도한 분업의 독을 피하는 기준.',
  },
  {
    src: '08_team_delegation_culture.md',
    dest: '08_team_delegation_culture.md',
    route: '/08_team_delegation_culture',
    navTitle: '8장. "팀장님, 이거 AI가 쓴 건가요?"',
    pageTitle: '8장. "팀장님, 이거 AI가 쓴 건가요?" — 팀과 조직에서 함께 위임하는 기술과 정치학',
    description:
      '몰래 쓰는 77%의 그림자 활용과 게으름 낙인을 넘어, 투명한 출처 공개 규약과 단일 공유 노트 큐레이션·주니어 판별력 4관문으로 팀의 신뢰를 세우는 법.',
  },
  {
    src: '09_five_roles_in_practice.md',
    dest: '09_five_roles_in_practice.md',
    route: '/09_five_roles_in_practice',
    navTitle: '9장. 월요일부터 금요일까지 — 다섯 직군 실전 해부',
    pageTitle: '9장. 월요일부터 금요일까지 — 다섯 직군의 하루가 통째로 바뀌는 실전 해부',
    description:
      '기획자, 마케터, 데이터 리서처, 1인 창업가, 소프트웨어 엔지니어 다섯 직군의 실제 주간 위임 루틴과 실패 복구·시간 회수 현장을 요일별로 해부한다.',
  },
  {
    src: '10_human_last_line.md',
    dest: '10_human_last_line.md',
    route: '/10_human_last_line',
    navTitle: '10장. 그래도 이 문장만큼은 직접 써라',
    pageTitle: '10장. 그래도 이 문장만큼은 직접 써라 — 기계에게 절대 넘기면 안 되는 마지막 선',
    description:
      '위로 메일 대필 사태와 오류 비용의 원칙을 통해 인간만이 지켜야 할 네 가지 성역을 긋고 월요일 아침 첫 30분의 출발선을 여는 마지막 장.',
  },
  {
    src: 'appendix_references.md',
    dest: 'appendix_references.md',
    route: '/appendix_references',
    navTitle: '부록 1. 사례 출처 노트 & 지시 문장 21선',
    pageTitle: '부록 1. 장별 실제 사례 출처 노트 & 상황별 한 줄 지시 문장 21선',
    description:
      '서문부터 10장까지 서른네 묶음의 실제 사건과 연구 원문 출처를 투명하게 공개하고, 내일 아침 바로 꺼내 쓸 수 있는 상황별 한 줄 지시 문장 스물한 줄을 수록했다.',
  },
  {
    src: 'appendix_toolkit.md',
    dest: 'appendix_toolkit.md',
    route: '/appendix_toolkit',
    navTitle: '부록 2. 책상 옆 실전 도구함 (체크리스트·템플릿·처방표)',
    pageTitle: '부록 2. 책상 옆 실전 도구함 — 체크리스트 3종 · 문서 템플릿 4종 · 증상별 응급 처방표 10선',
    description:
      '월요일 아침 책상 옆에 두고 바로 체크하거나 A4 한 장씩 인쇄해 쓰는 실전 체크리스트 3종, 원클릭 복사 문서 템플릿 4종, 증상별 응급 처방표 10선.',
  },
];

const CHAPTER_PIPELINE_EN = [
  {
    src: 'README.md',
    dest: 'preface.md',
    route: '/en/preface',
    navTitle: 'Preface. Why High Performers Burn Out Fastest in Front of AI',
    pageTitle: 'Preface — Why High Performers Burn Out Fastest in Front of AI',
    description:
      'From Derek Sivers fleeing his hallway chair to experienced practitioners clocking 19% slower on a real stopwatch, why personal craft makes letting go so hard.',
  },
  {
    src: '01_do_it_myself_trap.md',
    dest: '01_do_it_myself_trap.md',
    route: '/en/01_do_it_myself_trap',
    navTitle: 'Chapter 1. "It\'s Faster If I Just Do It Myself"',
    pageTitle: 'Chapter 1. "It\'s Faster If I Just Do It Myself" — The Trap of High-Craft Practitioners',
    description:
      'Unpacking three-minute workslop that costs recipients nearly two hours, breaking practitioner dopamine, and moving into the ten-minute editor\'s seat to win back six hours a week.',
  },
  {
    src: '02_alien_intern_briefing.md',
    dest: '02_alien_intern_briefing.md',
    route: '/en/02_alien_intern_briefing',
    navTitle: 'Chapter 2. "Just Clean This Up for Me"',
    pageTitle: 'Chapter 2. "Just Clean This Up for Me" — Briefing a Literal-Minded Alien Intern',
    description:
      'Navigating the jagged frontier of AI capability without blank-page manuals through a four-turn reverse interview, voice memos, and a five-line voice fingerprint.',
  },
  {
    src: '03_safe_first_step.md',
    dest: '03_safe_first_step.md',
    route: '/en/03_safe_first_step',
    navTitle: 'Chapter 3. "My Name Goes on the Incident Report"',
    pageTitle: 'Chapter 3. "My Name Goes on the Incident Report" — Taking Your First Safe Step',
    description:
      'Why verbal promises fail against 200-email deletions and hidden prompt injections, and how to climb a four-rung permission ladder from read-only observation to draft staging.',
  },
  {
    src: '04_last_one_second_check.md',
    dest: '04_last_one_second_check.md',
    route: '/en/04_last_one_second_check',
    navTitle: 'Chapter 4. "All Done" and Other Polite Lies',
    pageTitle: 'Chapter 4. "All Done" and Other Polite Lies — Holding Only the Final Second',
    description:
      'Catching silent requirement skips and hallucinated citations by separating deterministic math from AI reading and floating red-flagged exceptions for a one-second human verdict.',
  },
  {
    src: '05_overnight_brakes.md',
    dest: '05_overnight_brakes.md',
    route: '/en/05_overnight_brakes',
    navTitle: 'Chapter 5. 1 A.M., Green Lights, and $47,000 Gone',
    pageTitle: 'Chapter 5. 1 A.M., Green Lights, and $47,000 Gone — Brakes That Let You Sleep',
    description:
      'Inside an eleven-day green-light loop that burned $47,000, and the triple stop-lines—three-strike halts, hard budget caps, and Friday heartbeats—that let you step away safely.',
  },
  {
    src: '06_compounding_notes.md',
    dest: '06_compounding_notes.md',
    route: '/en/06_compounding_notes',
    navTitle: 'Chapter 6. "You\'re Absolutely Right"',
    pageTitle: 'Chapter 6. "You\'re Absolutely Right" — Never Giving the Same Correction Twice',
    description:
      'Escaping hollow apologies and 300-line context rot with a ten-second rule-banking habit and three lean drawers pruned every Friday.',
  },
  {
    src: '07_multi_agent_orchestration.md',
    dest: '07_multi_agent_orchestration.md',
    route: '/en/07_multi_agent_orchestration',
    navTitle: 'Chapter 7. "Don\'t Ask One Agent to Do Everything"',
    pageTitle: 'Chapter 7. "Don\'t Ask One Agent to Do Everything" — Splitting Researcher, Writer, and Critic',
    description:
      'Breaking same-window self-praise with an independent fresh-session critic, anonymous three-option bake-offs, and clear rules on when splitting roles hurts.',
  },
  {
    src: '08_team_delegation_culture.md',
    dest: '08_team_delegation_culture.md',
    route: '/en/08_team_delegation_culture',
    navTitle: 'Chapter 8. "Boss, Did AI Write This?"',
    pageTitle: 'Chapter 8. "Boss, Did AI Write This?" — Team Delegation, Trust, and Politics',
    description:
      'Replacing 77% shadow AI usage and slop grenades with transparent disclosure norms, a single-curator shared playbook, and four gates protecting junior judgment.',
  },
  {
    src: '09_five_roles_in_practice.md',
    dest: '09_five_roles_in_practice.md',
    route: '/en/09_five_roles_in_practice',
    navTitle: 'Chapter 9. Monday Through Friday — Five Real Roles',
    pageTitle: 'Chapter 9. Monday Through Friday — How Five Real Roles Rebuild Their Week',
    description:
      'Day-by-day delegation workflows, failure recoveries, and reclaimed hours across product managers, marketers, data researchers, solo founders, and software engineers.',
  },
  {
    src: '10_human_last_line.md',
    dest: '10_human_last_line.md',
    route: '/en/10_human_last_line',
    navTitle: 'Chapter 10. Write This Sentence Yourself',
    pageTitle: 'Chapter 10. Write This Sentence Yourself — The Last Line You Never Hand to a Machine',
    description:
      'Drawing the boundary of delegation by the human cost of error, guarding four human sanctuaries, and starting your first thirty minutes on Monday morning.',
  },
  {
    src: 'appendix_references.md',
    dest: 'appendix_references.md',
    route: '/en/appendix_references',
    navTitle: 'Appendix 1. Source Notes & 21 Delegation Prompts',
    pageTitle: 'Appendix 1. Source Notes & 21 Ready-to-Use Delegation Prompts',
    description:
      'Complete primary source notes across 34 empirical case bundles (117 verified URLs) paired with 21 copy-ready delegation prompts tuned by AI workspace tier.',
  },
  {
    src: 'appendix_toolkit.md',
    dest: 'appendix_toolkit.md',
    route: '/en/appendix_toolkit',
    navTitle: 'Appendix 2. Desk-Side Field Toolkit',
    pageTitle: 'Appendix 2. Desk-Side Field Toolkit — Checklists, Templates & Troubleshooting Guide',
    description:
      'Three printable desk-side checklists (20 items), four one-click copyable delegation templates, and a ten-symptom emergency troubleshooting table.',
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

        // Korean chapter assets: ./assets/<base>.png -> /assets/styles/ink/<base>.webp
        const assetPngMatch = targetPath.match(/^\.\/assets\/([A-Za-z0-9_-]+)\.png$/);
        if (assetPngMatch && STYLE_ASSET_SET.has(assetPngMatch[1])) {
          return `${prefix}/assets/styles/ink/${assetPngMatch[1]}.webp${hashPart}${suffix}`;
        }

        // English chapter assets: ../assets/en/... -> /assets/en/...
        const enAssetMatch = targetPath.match(/^\.\.\/assets\/en\/(.+)$/);
        if (enAssetMatch) {
          return `${prefix}/assets/en/${enAssetMatch[1]}${hashPart}${suffix}`;
        }

        // Shared textless chapter openers referenced from book/en/*.md: ../assets/<base>.png -> /assets/styles/ink/<base>.webp
        const sharedParentPngMatch = targetPath.match(/^\.\.\/assets\/([A-Za-z0-9_-]+)\.png$/);
        if (sharedParentPngMatch && STYLE_ASSET_SET.has(sharedParentPngMatch[1])) {
          return `${prefix}/assets/styles/ink/${sharedParentPngMatch[1]}.webp${hashPart}${suffix}`;
        }

        const otherParentAssetMatch = targetPath.match(/^\.\.\/assets\/(.+)$/);
        if (otherParentAssetMatch) {
          return `${prefix}/assets/${otherParentAssetMatch[1]}${hashPart}${suffix}`;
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

  // Sync 38 ink + 38 comic + 38 blueprint = 114 WebP art-style variants into public/assets/styles/
  let styleCopied = 0;
  const missingStyleAssets = [];

  for (const variant of STYLE_VARIANTS) {
    const destStyleDir = path.join(PUBLIC_STYLES_DIR, variant);
    fs.mkdirSync(destStyleDir, { recursive: true });
    const srcStyleDir = path.join(BOOK_STYLES_DIR, variant);

    for (const base of STYLE_ASSET_BASES) {
      const fileName = `${base}.webp`;
      const srcWebp = path.join(srcStyleDir, fileName);
      if (fs.existsSync(srcWebp) && fs.statSync(srcWebp).isFile()) {
        fs.copyFileSync(srcWebp, path.join(destStyleDir, fileName));
        styleCopied++;
      } else {
        missingStyleAssets.push(`${variant}/${fileName}`);
      }
    }
  }

  const totalExpectedStyleWebps = STYLE_VARIANTS.length * STYLE_ASSET_BASES.length;
  if (missingStyleAssets.length > 0) {
    if (isStrict) {
      throw new Error(
        `[prepare_site --strict] Missing ${missingStyleAssets.length}/${totalExpectedStyleWebps} style WebP assets: ${missingStyleAssets.slice(0, 10).join(', ')}${missingStyleAssets.length > 10 ? '...' : ''}`
      );
    } else {
      console.warn(
        `[prepare_site] Notice: ${styleCopied}/${totalExpectedStyleWebps} style WebP assets synced (${missingStyleAssets.length} missing).`
      );
    }
  }

  // Sync 20 architecture topology & trust boundary WebP diagrams into public/assets/arch/
  let archCopied = 0;
  const missingArchAssets = [];
  fs.mkdirSync(PUBLIC_ARCH_DIR, { recursive: true });

  for (const anchor of ARCH_DRAWER_ANCHORS) {
    const fileName = `${anchor.id}.webp`;
    const srcArch = path.join(BOOK_ARCH_DIR, fileName);
    if (fs.existsSync(srcArch) && fs.statSync(srcArch).isFile()) {
      fs.copyFileSync(srcArch, path.join(PUBLIC_ARCH_DIR, fileName));
      archCopied++;
    } else {
      missingArchAssets.push(`arch/${fileName}`);
    }
  }

  if (missingArchAssets.length > 0) {
    if (isStrict) {
      throw new Error(
        `[prepare_site --strict] Missing ${missingArchAssets.length}/${ARCH_DRAWER_ANCHORS.length} architecture topology WebP assets: ${missingArchAssets.join(', ')}`
      );
    } else {
      console.warn(
        `[prepare_site] Notice: ${archCopied}/${ARCH_DRAWER_ANCHORS.length} architecture topology WebP assets synced (${missingArchAssets.length} missing).`
      );
    }
  }

  if (isStrict && fs.existsSync(BOOK_ARCH_DIR)) {
    const expectedArchSet = new Set(ARCH_DRAWER_ANCHORS.map((a) => `${a.id}.webp`));
    const extraArchFiles = fs
      .readdirSync(BOOK_ARCH_DIR)
      .filter((f) => !f.startsWith('.') && !expectedArchSet.has(f));
    if (extraArchFiles.length > 0) {
      throw new Error(
        `[prepare_site --strict] Unexpected extra files in book/assets/arch/: ${extraArchFiles.join(', ')}`
      );
    }
  }

  // Sync 50 English assets (cover.png, og_card.png, 28 styles/ink/*.webp, 20 arch/*.webp) into public/assets/en/
  fs.mkdirSync(PUBLIC_ASSETS_EN_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_STYLES_EN_INK_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_ARCH_EN_DIR, { recursive: true });

  let enTopCopied = 0;
  let enStyleCopied = 0;
  let enArchCopied = 0;
  const missingEnAssets = [];

  for (const fileName of EXPECTED_EN_TOP_PNGS) {
    const srcPng = path.join(BOOK_ASSETS_EN_DIR, fileName);
    if (fs.existsSync(srcPng) && fs.statSync(srcPng).isFile()) {
      fs.copyFileSync(srcPng, path.join(PUBLIC_ASSETS_EN_DIR, fileName));
      enTopCopied++;
    } else {
      missingEnAssets.push(`en/${fileName}`);
    }
  }

  for (const base of EN_TEXT_STYLE_BASES) {
    const fileName = `${base}.webp`;
    const srcWebp = path.join(BOOK_STYLES_EN_INK_DIR, fileName);
    if (fs.existsSync(srcWebp) && fs.statSync(srcWebp).isFile()) {
      fs.copyFileSync(srcWebp, path.join(PUBLIC_STYLES_EN_INK_DIR, fileName));
      enStyleCopied++;
    } else {
      missingEnAssets.push(`en/styles/ink/${fileName}`);
    }
  }

  for (const anchor of ARCH_DRAWER_ANCHORS_EN) {
    const fileName = `${anchor.id}.webp`;
    const srcArch = path.join(BOOK_ARCH_EN_DIR, fileName);
    if (fs.existsSync(srcArch) && fs.statSync(srcArch).isFile()) {
      fs.copyFileSync(srcArch, path.join(PUBLIC_ARCH_EN_DIR, fileName));
      enArchCopied++;
    } else {
      missingEnAssets.push(`en/arch/${fileName}`);
    }
  }

  const totalExpectedEnAssets =
    EXPECTED_EN_TOP_PNGS.length + EN_TEXT_STYLE_BASES.length + ARCH_DRAWER_ANCHORS_EN.length;
  const totalCopiedEnAssets = enTopCopied + enStyleCopied + enArchCopied;

  if (missingEnAssets.length > 0) {
    if (isStrict) {
      throw new Error(
        `[prepare_site --strict] Missing ${missingEnAssets.length}/${totalExpectedEnAssets} English visual assets: ${missingEnAssets.slice(0, 12).join(', ')}${missingEnAssets.length > 12 ? '...' : ''}`
      );
    } else {
      console.warn(
        `[prepare_site] Notice: ${totalCopiedEnAssets}/${totalExpectedEnAssets} English visual assets synced (${missingEnAssets.length} missing).`
      );
    }
  }

  if (isStrict) {
    if (fs.existsSync(BOOK_STYLES_EN_INK_DIR)) {
      const expectedEnInkSet = new Set(EN_TEXT_STYLE_BASES.map((b) => `${b}.webp`));
      const extraEnInk = fs
        .readdirSync(BOOK_STYLES_EN_INK_DIR)
        .filter((f) => !f.startsWith('.') && !expectedEnInkSet.has(f));
      if (extraEnInk.length > 0) {
        throw new Error(
          `[prepare_site --strict] Unexpected extra files in book/assets/en/styles/ink/: ${extraEnInk.join(', ')}`
        );
      }
    }
    if (fs.existsSync(BOOK_ARCH_EN_DIR)) {
      const expectedEnArchSet = new Set(ARCH_DRAWER_ANCHORS_EN.map((a) => `${a.id}.webp`));
      const extraEnArch = fs
        .readdirSync(BOOK_ARCH_EN_DIR)
        .filter((f) => !f.startsWith('.') && !expectedEnArchSet.has(f));
      if (extraEnArch.length > 0) {
        throw new Error(
          `[prepare_site --strict] Unexpected extra files in book/assets/en/arch/: ${extraEnArch.join(', ')}`
        );
      }
    }
  }

  const copiedPngCount = existingFiles.filter((f) =>
    fs.statSync(path.join(BOOK_ASSETS_DIR, f)).isFile()
  ).length;

  return {
    totalCopied: copiedPngCount,
    missingAssets,
    styleCopied,
    missingStyleAssets,
    archCopied,
    missingArchAssets,
    enAssetsCopied: totalCopiedEnAssets,
    enAssetsExpected: totalExpectedEnAssets,
  };
}

const ARCH_DRAWER_ANCHORS = [
  {
    id: 'ch01-mail-triage',
    src: '01_do_it_myself_trap.md',
    afterLine:
      '*그림 1-3. 매일 5분씩 평생 잡무를 끌어안는 가파른 직선과, 첫 사흘의 세팅 뒤 완만해져 매주 6시간을 남겨주는 편집자석의 시간 격차*',
  },
  {
    id: 'ch01-workslop-gate',
    src: '01_do_it_myself_trap.md',
    afterLine:
      '*그림 1-4. 컨베이어 벨트 앞의 검수 판사 자리에서 내려와, 80점 초안을 10분만 다듬는 편집자석으로 옮겨 앉을 때 내 시간이 남는다*',
  },
  {
    id: 'ch02-reverse-interview',
    src: '02_alien_intern_briefing.md',
    afterLine:
      '*그림 2-3. 한 줄 지시로 뻔한 평균값 글을 받는 대신, AI가 먼저 나를 취재해 머릿속 빈칸을 채우게 만들면 결과물의 결이 달라진다*',
  },
  {
    id: 'ch02-voice-style-pipeline',
    src: '02_alien_intern_briefing.md',
    afterLine:
      '*그림 2-4. 백지 매뉴얼 앞에서 막막해하는 대신 먼저 질문을 받고, 음성 메모와 옛 글을 건넨 뒤 세 줄 복창과 10분 샘플로 방향을 맞춘다*',
  },
  {
    id: 'ch03-draft-only-inbox',
    src: '03_safe_first_step.md',
    afterLine: '우리가 \'보내기\' 버튼까지 한꺼번에 넘겨주려 했기 때문이다.',
  },
  {
    id: 'ch03-readonly-briefing',
    src: '03_safe_first_step.md',
    afterLine:
      '*그림 3-3. 쏟아지는 메일 더미를 아침 브리핑과 임시보관함 초안, 약어 질문으로 걸러 받으면 사람은 30초 검토 후 직접 발송만 누르면 된다*',
  },
  {
    id: 'ch04-offline-grid-verifier',
    src: '04_last_one_second_check.md',
    afterLine:
      '1인 사업자나 운영 담당자라면 오늘 들어온 고객 문의 서른 건을 대화창에 붙여 넣고, 단순 안내 건은 아래로 접어 둔 채 환불 조짐이나 납기 변경이 담긴 애매한 두 건만 원문 그대로 맨 위로 뽑게 하면 1초 만에 가장 급한 불부터 끄게 된다.',
  },
  {
    id: 'ch04-deterministic-split',
    src: '04_last_one_second_check.md',
    afterLine:
      '*그림 4-4. 수식 대조와 원문 발췌는 기계에게 시키고, 사람은 맨 위에 올라온 애매한 예외 항목만 마지막 1초에 판정한다*',
  },
  {
    id: 'ch05-async-sandbox',
    src: '05_overnight_brakes.md',
    afterLine:
      '*그림 5-3. 5초마다 화면을 지키는 자판기 구경을 멈추고, 핵심 조건 세 가지만 답한 뒤 자리를 비워 결과물만 검수하는 비동기 위임*',
  },
  {
    id: 'ch05-circuit-breakers',
    src: '05_overnight_brakes.md',
    afterLine:
      '*그림 5-4. 화면 앞을 떠나기 전에 반드시 걸어두어야 할 3회 실패 정지선, 일·월 예산 차단기, 금요일 생존 신호의 삼중 안전장치*',
  },
  {
    id: 'ch06-context-hygiene',
    src: '06_compounding_notes.md',
    afterLine:
      '*그림 6-2. 창을 닫으면 증발하는 채팅창 사과 쳇바퀴에서 빠져나오려면, 내가 고친 차이를 한 줄 원칙으로 뽑아 영구 기준 노트에 적립해야 한다*',
  },
  {
    id: 'ch06-three-drawers',
    src: '06_compounding_notes.md',
    afterLine:
      '매번 배경 설명을 복사해 붙여넣던 채팅 상대가 비로소 내 서류 캐비닛을 꿰뚫는 전속 AI 비서로 승격된 순간이었다.',
  },
  {
    id: 'ch07-writer-critic',
    src: '07_multi_agent_orchestration.md',
    afterLine:
      '*그림 7-2. 자기가 쓴 글에 스스로 100점 도장을 찍는 같은 창 검토에서 벗어나, 맥락이 깨끗한 새 창 반박자에게 9점 미만 반려 기준을 쥐여 줄 때 품질이 바뀐다*',
  },
  {
    id: 'ch07-parallel-bakeoff',
    src: '07_multi_agent_orchestration.md',
    afterLine:
      '*그림 7-3. 앞뒤 맥락이 얽힌 순차 업무는 깨끗한 1명으로 끝내고, 자가 아부 차단·독립 병렬 조사·3안 비교처럼 분업 이득이 명확할 때만 2~3명으로 쪼갠다*',
  },
  {
    id: 'ch08-team-shared-notes',
    src: '08_team_delegation_culture.md',
    afterLine:
      '*그림 8-2. 숨김과 강압은 슬롭 수류탄과 활동 연극을 부르지만, 투명한 공개 규약과 단일 큐레이터가 다듬는 얇은 공유 노트는 팀 전체의 복리 자산을 만든다*',
  },
  {
    id: 'ch08-disclosure-workflow',
    src: '08_team_delegation_culture.md',
    afterLine:
      '*그림 8-3. AI가 초급 실무를 대체할수록 맨손 온보딩, 백지 설계 선행, AI 없는 설명 관문, 소크라테스 튜터 네 단계로 다음 세대의 판별력 근육을 의도적으로 지켜야 한다*',
  },
  {
    id: 'ch09-pm-marketer-stack',
    src: '09_five_roles_in_practice.md',
    afterLine:
      '*그림 9-2. 기획자부터 개발자까지 다섯 직군 모두 수집과 초안은 기계에 맡기되, 전략 결정·어조 편집·모순 해석·고객 약속·아키텍처 검수라는 핵심 관문만은 사람이 직접 쥔다*',
  },
  {
    id: 'ch09-analyst-solo-dev-stack',
    src: '09_five_roles_in_practice.md',
    afterLine:
      '*그림 9-3. 다섯 직군 모두 월요일 맥락 정렬과 안전 잡무로 시작해 화~목요일 분업·검수를 거쳐 금요일 오후 15분 노트 가지치기와 생존 신고로 한 주를 닫는다*',
  },
  {
    id: 'ch07-human-in-the-loop',
    src: '10_human_last_line.md',
    afterLine:
      '*그림 10-3. 사람의 진심, 전략적 포기, 스스로 검증할 수 없는 미지의 판단, 내 이름을 거는 최종 서명 네 가지는 끝내 기계에게 넘기지 않는다*',
  },
  {
    id: 'ch07-four-week-stack',
    src: '10_human_last_line.md',
    afterLine:
      '*그림 10-4. 월요일 아침 딱 30분—안전 잡무 고르기(5분), 먼저 질문받기(5분), 80점 초안 받아 다듬기(15분), 고친 점 1줄 메모(5분)로 첫 바퀴를 돌린다*',
  },
];

const ARCH_DRAWER_ANCHORS_EN = [
  {
    id: 'ch01-mail-triage',
    src: '01_do_it_myself_trap.md',
    afterLine:
      '*Figure 1-3. The steep straight line of absorbing "just five minutes" of chores forever versus the flat curve of the editor\'s seat that returns six hours every week after three days of setup.*',
  },
  {
    id: 'ch01-workslop-gate',
    src: '01_do_it_myself_trap.md',
    afterLine:
      '*Figure 1-4. Stepping away from the assembly-line judge\'s bench into the editor\'s seat—polishing an 80-point draft for ten minutes—is where your real hours come back.*',
  },
  {
    id: 'ch02-reverse-interview',
    src: '02_alien_intern_briefing.md',
    afterLine:
      '*Figure 2-3. Instead of firing a one-line order and receiving bland averages, letting the AI interview you first fills unspoken gaps and transforms the draft.*',
  },
  {
    id: 'ch02-voice-style-pipeline',
    src: '02_alien_intern_briefing.md',
    afterLine:
      '*Figure 2-4. Instead of freezing in front of a blank manual, take four sharp questions first, hand over voice notes and past samples, and steer with a three-line read-back and opening sample.*',
  },
  {
    id: 'ch03-draft-only-inbox',
    src: '03_safe_first_step.md',
    afterLine: 'We had tried to hand over the Send button along with the keyboard.',
  },
  {
    id: 'ch03-readonly-briefing',
    src: '03_safe_first_step.md',
    afterLine:
      '*Figure 3-3. Filtering the daily flood into a morning brief, short acronym questions, and Drafts-folder replies leaves the human a thirty-second check and the final Send click.*',
  },
  {
    id: 'ch04-offline-grid-verifier',
    src: '04_last_one_second_check.md',
    afterLine:
      'Running a solo shop or operations inbox? Paste thirty incoming customer messages into chat, fold routine inquiries underneath, and float only the two ambiguous threads showing refund friction or schedule slippage verbatim to the top so you can triage the real fires in a single second.',
  },
  {
    id: 'ch04-deterministic-split',
    src: '04_last_one_second_check.md',
    afterLine:
      '*Figure 4-4. Let rigid formulas check totals and AI gather candidates and excerpts, reserving human attention strictly for the red-flagged exceptions at the top*',
  },
  {
    id: 'ch05-async-sandbox',
    src: '05_overnight_brakes.md',
    afterLine:
      '*Figure 5-3. Step away from five-second vending-machine prompts: answer three clarifying questions up front, leave the desk, and return strictly to review finished options*',
  },
  {
    id: 'ch05-circuit-breakers',
    src: '05_overnight_brakes.md',
    afterLine:
      '*Figure 5-4. Engage all three brakes before stepping away: a three-strike stop line, a hard spending circuit breaker, and a one-line Friday heartbeat*',
  },
  {
    id: 'ch06-context-hygiene',
    src: '06_compounding_notes.md',
    afterLine:
      '*Figure 6-2. Escape the endless chat apology wheel—extract why you edited a draft into one crisp behavioral rule and bank it in a permanent notebook*',
  },
  {
    id: 'ch06-three-drawers',
    src: '06_compounding_notes.md',
    afterLine:
      'That was the exact moment a chat partner requiring endless copy-pasted introductions graduated into an AI chief of staff who knew her filing cabinet inside out.',
  },
  {
    id: 'ch07-writer-critic',
    src: '07_multi_agent_orchestration.md',
    afterLine:
      '*Figure 7-2. Stop asking the drafting window to grade its own work—hand the finished artifact to an independent critic in a clean room armed with a strict below-9 rejection bar*',
  },
  {
    id: 'ch07-parallel-bakeoff',
    src: '07_multi_agent_orchestration.md',
    afterLine:
      '*Figure 7-3. Default to one clean agent for cohesive sequential work; split into two or three roles only for independent critique, parallel read-only research, or three-option bake-offs*',
  },
  {
    id: 'ch08-team-shared-notes',
    src: '08_team_delegation_culture.md',
    afterLine:
      '*Figure 8-2. Secrecy and top-down mandates produce slop grenades and activity theater, whereas transparent disclosure and a single-curator shared note compound into team capability*',
  },
  {
    id: 'ch08-disclosure-workflow',
    src: '08_team_delegation_culture.md',
    afterLine:
      '*Figure 8-3. As AI absorbs routine entry-level execution, teams deliberately protect the next generation\'s judgment through four gates: AI-free onboarding, blank-page design first, unaided explanation, and Socratic tutoring*',
  },
  {
    id: 'ch09-pm-marketer-stack',
    src: '09_five_roles_in_practice.md',
    afterLine:
      '*Figure 9-2. Across all five professions, machines handle capture, filtering, and first drafts while humans guard strategic trade-offs, voice, contradiction analysis, customer promises, and architecture*',
  },
  {
    id: 'ch09-analyst-solo-dev-stack',
    src: '09_five_roles_in_practice.md',
    afterLine:
      '*Figure 9-3. Across every profession, the week moves from Monday alignment and safe low-risk tasks through midweek drafting and exception review to Friday\'s fifteen-minute notebook pruning and heartbeat check*',
  },
  {
    id: 'ch07-human-in-the-loop',
    src: '10_human_last_line.md',
    afterLine:
      '*Figure 10-3. Human sincerity, strategic trade-offs, unverifiable specialist judgment, and final accountability on the signature line never leave human hands*',
  },
  {
    id: 'ch07-four-week-stack',
    src: '10_human_last_line.md',
    afterLine:
      '*Figure 10-4. Skip grand system architecture: launch with thirty minutes on Monday morning—pick a safe chore (5 min), get interviewed first (5 min), edit an 80% draft (15 min), and bank one lesson (5 min)*',
  },
];

function wrapFullBookCoverForPrint(markdownContent) {
  const lines = markdownContent.split('\n');
  const prefaceIdx = lines.findIndex((l) => /^##\s+(?:서문|Preface)(?:\.|\s|$)/i.test(l.trim()));
  if (prefaceIdx <= 0) return markdownContent;

  // Find the horizontal rule (`---`) immediately preceding `## 서문` / `## Preface`
  let dividerIdx = -1;
  for (let i = prefaceIdx - 1; i >= 0; i--) {
    const t = lines[i].trim();
    if (t === '') continue;
    if (/^-{3,}$/.test(t)) {
      dividerIdx = i;
    }
    break;
  }

  const cutIdx = dividerIdx >= 0 ? dividerIdx : prefaceIdx;
  const coverLines = lines.slice(0, cutIdx);
  const restLines = lines.slice(cutIdx);

  return [
    '<div class="book-print-cover">',
    '',
    ...coverLines,
    '',
    '</div>',
    '',
    ...restLines,
  ].join('\n');
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const CHECKLIST_ID_MAP = {
  'C-1': { id: 'c1-pre-delegate', expectedItems: 7 },
  'C-2': { id: 'c2-pre-send', expectedItems: 7 },
  'C-3': { id: 'c3-friday-review', expectedItems: 6 },
};

const TEMPLATE_ID_MAP = {
  'D-1': 'd1-starter-notes',
  'D-2': 'd2-team-charter',
  'D-3': 'd3-async-brief',
  'D-4': 'd4-four-week-tracker',
};

function transformToolkitMarkdown(markdownContent, contextLabel, locale = 'ko') {
  const isEn = locale === 'en';
  const lines = markdownContent.split('\n');
  const out = [];

  const checklistCounts = {};
  const wrappedTemplates = [];
  let appendixERows = 0;
  let inAppendixE = false;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^##\s+(?:부록\s+E\.|Appendix\s+E\.)/i.test(trimmed)) {
      inAppendixE = true;
      out.push(line);
      i++;
      continue;
    }

    if (inAppendixE && (/^#\s+/.test(trimmed) || /^##\s+/.test(trimmed) || /^-{3,}$/.test(trimmed))) {
      inAppendixE = false;
    }

    // 1. Appendix C: Parse ### C-1 ~ C-3 into <ChecklistCard ... />
    const cMatch = trimmed.match(/^###\s+(C-[1-3])\.\s+(.+)$/);
    if (cMatch) {
      const code = cMatch[1];
      const title = cMatch[2].trim();
      const meta = CHECKLIST_ID_MAP[code];
      let cursor = i + 1;

      while (cursor < lines.length && lines[cursor].trim() === '') cursor++;

      const subtitleParts = [];
      while (
        cursor < lines.length &&
        lines[cursor].trim() !== '' &&
        !/^-\s*□\s+/.test(lines[cursor].trim()) &&
        !/^#{1,4}\s+/.test(lines[cursor].trim())
      ) {
        subtitleParts.push(lines[cursor].trim());
        cursor++;
      }
      const subtitle = subtitleParts.join(' ');

      while (cursor < lines.length && lines[cursor].trim() === '') cursor++;

      const items = [];
      while (cursor < lines.length) {
        const itemLine = lines[cursor].trim();
        if (itemLine === '') {
          cursor++;
          continue;
        }
        const itemMatch = itemLine.match(/^-\s*□\s+\*\*(.+?)\*\*\s*(?:—|--)\s*(.+)$/);
        if (!itemMatch) break;
        items.push({
          title: itemMatch[1].trim(),
          detail: itemMatch[2].trim(),
        });
        cursor++;
      }

      checklistCounts[code] = items.length;
      const badgeLabel = isEn ? `Checklist ${code}` : `체크리스트 ${code}`;
      out.push(
        '',
        `<ChecklistCard id="${escapeHtmlAttr(meta.id)}" badge="${escapeHtmlAttr(badgeLabel)}" title="${escapeHtmlAttr(title)}" subtitle="${escapeHtmlAttr(subtitle)}" :items="${escapeHtmlAttr(JSON.stringify(items))}" />`,
        ''
      );
      i = cursor;
      continue;
    }

    // 2. Appendix D: Wrap ### D-1 ~ D-4 single blockquote in <TemplateCard ...>
    const dMatch = trimmed.match(/^###\s+(D-[1-4])\.\s+(.+)$/);
    if (dMatch) {
      const code = dMatch[1];
      const title = dMatch[2].trim();
      const templateId = TEMPLATE_ID_MAP[code];
      let cursor = i + 1;

      while (cursor < lines.length && lines[cursor].trim() === '') cursor++;

      const subtitleParts = [];
      while (
        cursor < lines.length &&
        lines[cursor].trim() !== '' &&
        !lines[cursor].trimStart().startsWith('>') &&
        !/^#{1,4}\s+/.test(lines[cursor].trim())
      ) {
        subtitleParts.push(lines[cursor].trim());
        cursor++;
      }
      const subtitle = subtitleParts.join(' ');

      while (cursor < lines.length && lines[cursor].trim() === '') cursor++;

      const quoteLines = [];
      while (cursor < lines.length && lines[cursor].trimStart().startsWith('>')) {
        quoteLines.push(lines[cursor]);
        cursor++;
      }

      if (quoteLines.length > 0) {
        wrappedTemplates.push(code);
        const badgeLabel = isEn ? `Template ${code}` : `템플릿 ${code}`;
        out.push(
          '',
          `<TemplateCard id="${escapeHtmlAttr(templateId)}" badge="${escapeHtmlAttr(badgeLabel)}" title="${escapeHtmlAttr(title)}" subtitle="${escapeHtmlAttr(subtitle)}">`,
          '',
          ...quoteLines,
          '',
          '</TemplateCard>',
          ''
        );
        i = cursor;
        continue;
      }
    }

    // 3. Appendix E: Wrap 10-row troubleshooting pipe table in .toolkit-troubleshooting
    if (inAppendixE && trimmed.startsWith('|')) {
      const tableLines = [];
      let cursor = i;
      while (cursor < lines.length && lines[cursor].trim().startsWith('|')) {
        tableLines.push(lines[cursor]);
        cursor++;
      }
      appendixERows = Math.max(0, tableLines.length - 2);
      out.push('', '<div class="toolkit-troubleshooting">', '', ...tableLines, '', '</div>', '');
      i = cursor;
      continue;
    }

    out.push(line);
    i++;
  }

  const errors = [];
  for (const [code, meta] of Object.entries(CHECKLIST_ID_MAP)) {
    const actual = checklistCounts[code] || 0;
    if (actual !== meta.expectedItems) {
      errors.push(`${code} items=${actual} (expected ${meta.expectedItems})`);
    }
  }
  for (const code of Object.keys(TEMPLATE_ID_MAP)) {
    if (!wrappedTemplates.includes(code)) {
      errors.push(`Missing TemplateCard ${code}`);
    }
  }
  if (appendixERows !== 10) {
    errors.push(`Appendix E rows=${appendixERows} (expected 10)`);
  }

  if (errors.length > 0) {
    const msg = `[prepare_site] Toolkit transform mismatch in ${contextLabel}: ${errors.join(', ')}`;
    if (isStrict) {
      throw new Error(msg);
    }
    console.warn(msg);
  }

  const totalChecklistItems = Object.values(checklistCounts).reduce((a, b) => a + b, 0);
  return {
    content: out.join('\n'),
    checklistCards: Object.keys(checklistCounts).length,
    totalChecklistItems,
    templateCards: wrappedTemplates.length,
    appendixERows,
  };
}

function injectArchDrawers(markdownContent, anchorsToApply, contextLabel) {
  if (!anchorsToApply || anchorsToApply.length === 0) {
    return { content: markdownContent, injectedCount: 0 };
  }

  const lines = markdownContent.split('\n');
  const matchCounts = new Map(anchorsToApply.map((a) => [a.id, 0]));
  const out = [];

  for (const line of lines) {
    out.push(line);
    const trimmed = line.trim();
    for (const anchor of anchorsToApply) {
      if (trimmed === anchor.afterLine) {
        out.push('', `<ArchDrawer id="${anchor.id}" />`);
        matchCounts.set(anchor.id, (matchCounts.get(anchor.id) || 0) + 1);
      }
    }
  }

  const unmatched = [];
  for (const anchor of anchorsToApply) {
    const count = matchCounts.get(anchor.id) || 0;
    if (count !== 1) {
      unmatched.push(`${anchor.id} (matched ${count}x)`);
    }
  }

  if (unmatched.length > 0) {
    const msg = `[prepare_site] Anchor mismatch in ${contextLabel}: ${unmatched.join(', ')}`;
    if (isStrict) {
      throw new Error(msg);
    }
    console.warn(msg);
  }

  const totalInjected = Array.from(matchCounts.values()).reduce((sum, n) => sum + n, 0);
  return { content: out.join('\n'), injectedCount: totalInjected };
}

function syncChapters() {
  const missingChapters = [];
  let chapterDrawersInjected = 0;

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
    const chapterAnchors = ARCH_DRAWER_ANCHORS.filter((a) => a.src === item.src);
    const { content: withDrawers, injectedCount } = injectArchDrawers(
      transformed,
      chapterAnchors,
      `book/${item.src}`
    );
    chapterDrawersInjected += injectedCount;

    const finalChapterBody =
      item.src === 'appendix_toolkit.md'
        ? transformToolkitMarkdown(withDrawers, `book/${item.src}`, 'ko').content
        : withDrawers;

    const frontmatter = buildFrontmatter({
      title: item.pageTitle,
      description: item.description,
      prev: prevItem,
      next: nextItem,
    });

    fs.writeFileSync(destPath, frontmatter + finalChapterBody, 'utf8');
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

  const transformedFullBook = transformMarkdownContent(rawFullBook);
  const { content: fullBookWithDrawers, injectedCount: fullBookDrawers } = injectArchDrawers(
    transformedFullBook,
    ARCH_DRAWER_ANCHORS,
    'book/full_book.md'
  );
  const toolkitReport = transformToolkitMarkdown(fullBookWithDrawers, 'book/full_book.md', 'ko');

  const fullBookWeb =
    buildFrontmatter({
      title: '전 권 통독 합본 — 평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북',
      description:
        '서문부터 3부 10장, 부록 1·2까지 서른네 묶음의 실제 위임 사례와 스물한 줄의 실전 지시 문장, 실전 체크리스트·템플릿·응급 처방표를 한 페이지에 담은 단일 합본 에디션.',
      prev: { text: '부록 2. 책상 옆 실전 도구함 (체크리스트·템플릿·처방표)', link: '/appendix_toolkit' },
      next: false,
    }) +
    `<FullBookBanner />\n\n` +
    wrapFullBookCoverForPrint(toolkitReport.content);

  fs.writeFileSync(path.join(DOCS_DIR, 'full_book.md'), fullBookWeb, 'utf8');

  return {
    missingChapters,
    fullBookLines: rawFullBook.split('\n').length,
    chapterDrawersInjected,
    fullBookDrawers,
    toolkitReport,
  };
}

function syncEnglishChapters() {
  fs.mkdirSync(DOCS_EN_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_EN_DIR, { recursive: true });

  const missingChapters = [];
  const rawSectionsForConcat = [];
  let chapterDrawersInjected = 0;

  for (let i = 0; i < CHAPTER_PIPELINE_EN.length; i++) {
    const item = CHAPTER_PIPELINE_EN[i];
    const srcPath = path.join(BOOK_EN_DIR, item.src);
    const destPath = path.join(DOCS_EN_DIR, item.dest);

    const prevItem =
      i === 0
        ? { text: 'Book Cover', link: '/en/' }
        : { text: CHAPTER_PIPELINE_EN[i - 1].navTitle, link: CHAPTER_PIPELINE_EN[i - 1].route };

    const nextItem =
      i < CHAPTER_PIPELINE_EN.length - 1
        ? { text: CHAPTER_PIPELINE_EN[i + 1].navTitle, link: CHAPTER_PIPELINE_EN[i + 1].route }
        : { text: 'Full Book (Complete Edition)', link: '/en/full_book' };

    let rawContent = '';
    if (fs.existsSync(srcPath)) {
      rawContent = fs.readFileSync(srcPath, 'utf8');
      rawSectionsForConcat.push(rawContent.trim());
    } else {
      missingChapters.push(`en/${item.src}`);
      if (isStrict) continue;
      rawContent = `# ${item.pageTitle}\n\nManuscript in preparation.\n`;
      rawSectionsForConcat.push(rawContent.trim());
    }

    const transformed = transformMarkdownContent(rawContent);
    const chapterAnchors = ARCH_DRAWER_ANCHORS_EN.filter((a) => a.src === item.src);
    const { content: withDrawers, injectedCount } = injectArchDrawers(
      transformed,
      chapterAnchors,
      `book/en/${item.src}`
    );
    chapterDrawersInjected += injectedCount;

    const finalChapterBody =
      item.src === 'appendix_toolkit.md'
        ? transformToolkitMarkdown(withDrawers, `book/en/${item.src}`, 'en').content
        : withDrawers;

    const frontmatter = buildFrontmatter({
      title: item.pageTitle,
      description: item.description,
      prev: prevItem,
      next: nextItem,
    });

    fs.writeFileSync(destPath, frontmatter + finalChapterBody, 'utf8');
  }

  if (isStrict && missingChapters.length > 0) {
    throw new Error(
      `[prepare_site --strict] Missing required English book chapters: ${missingChapters.join(', ')}`
    );
  }

  // Losslessly build book/en/full_book.md from the 13 unmodified book/en/*.md chapters
  const expectedEnFullBook = rawSectionsForConcat.join('\n\n---\n\n') + '\n';
  const enFullBookSrc = path.join(BOOK_EN_DIR, 'full_book.md');
  if (
    !fs.existsSync(enFullBookSrc) ||
    fs.readFileSync(enFullBookSrc, 'utf8') !== expectedEnFullBook
  ) {
    fs.writeFileSync(enFullBookSrc, expectedEnFullBook, 'utf8');
  }
  fs.copyFileSync(enFullBookSrc, path.join(PUBLIC_EN_DIR, 'full_book.md'));

  const transformedEnFullBook = transformMarkdownContent(expectedEnFullBook);
  const { content: enFullBookWithDrawers, injectedCount: fullBookDrawers } = injectArchDrawers(
    transformedEnFullBook,
    ARCH_DRAWER_ANCHORS_EN,
    'book/en/full_book.md'
  );
  const toolkitReport = transformToolkitMarkdown(
    enFullBookWithDrawers,
    'book/en/full_book.md',
    'en'
  );

  const enFullBookWeb =
    buildFrontmatter({
      title:
        'Complete Edition — The AI Agent Delegation Playbook: A Field Guide for Practitioners Who Have Never Managed an Assistant',
      description:
        'Unabridged single-page edition from Preface through Chapters 1–10 and Appendices 1–2, including 34 real-world case bundles, 21 delegation prompts, 20 implementation blueprints, and the Desk-Side Field Toolkit.',
      prev: { text: 'Appendix 2. Desk-Side Field Toolkit', link: '/en/appendix_toolkit' },
      next: false,
    }) +
    `<FullBookBanner />\n\n` +
    wrapFullBookCoverForPrint(toolkitReport.content);

  fs.writeFileSync(path.join(DOCS_EN_DIR, 'full_book.md'), enFullBookWeb, 'utf8');

  return {
    missingChapters,
    fullBookLines: expectedEnFullBook.split('\n').length,
    fullBookChars: expectedEnFullBook.length,
    chapterDrawersInjected,
    fullBookDrawers,
    toolkitReport,
  };
}

function writeLandingPages() {
  const indexMd =
    buildFrontmatter({
      layout: 'page',
      title: '평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북',
      titleTemplate: 'Digital Book Edition',
      description:
        '실행의 땀방울은 기계에게 넘기되, 무엇을 왜 할지 정하는 기준과 내 이름을 거는 마지막 확인만큼은 절대 넘기지 마라. 3부 10장·17.3만 자·서른네 묶음의 실제 사례로 읽는 첫 위임의 기록.',
      sidebar: false,
      aside: false,
    }) + `<BookLanding />\n`;

  fs.writeFileSync(path.join(DOCS_DIR, 'index.md'), indexMd, 'utf8');

  const enIndexMd =
    buildFrontmatter({
      layout: 'page',
      title:
        'The AI Agent Delegation Playbook: A Field Guide for Practitioners Who Have Never Managed an Assistant',
      titleTemplate: 'Digital Book Edition',
      description:
        'Hand the sweat of execution to the machine, but never hand over the standards that define why the work matters—or the final check that carries your name. 3 Parts · 10 Chapters · 34 Case Bundles · 20 Blueprints.',
      sidebar: false,
      aside: false,
    }) + `<BookLanding />\n`;

  fs.mkdirSync(DOCS_EN_DIR, { recursive: true });
  fs.writeFileSync(path.join(DOCS_EN_DIR, 'index.md'), enIndexMd, 'utf8');
}

function writeReaderPages() {
  const readerMd =
    buildFrontmatter({
      layout: 'page',
      title: '종이책으로 넘겨보기',
      description:
        '평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북 — 한 장씩 넘겨 읽는 양장본 독서 모드.',
      navbar: false,
      footer: false,
      sidebar: false,
      aside: false,
      search: false,
    }) + `\n<BookFlipReader />\n`;

  fs.writeFileSync(path.join(DOCS_DIR, 'reader.md'), readerMd, 'utf8');

  const enReaderMd =
    buildFrontmatter({
      layout: 'page',
      title: 'Flip Like a Paper Book',
      description:
        'The AI Agent Delegation Playbook — Two-page hardcover spread & page-flip reading edition.',
      navbar: false,
      footer: false,
      sidebar: false,
      aside: false,
      search: false,
    }) + `\n<BookFlipReader />\n`;

  fs.mkdirSync(DOCS_EN_DIR, { recursive: true });
  fs.writeFileSync(path.join(DOCS_EN_DIR, 'reader.md'), enReaderMd, 'utf8');
}

const READER_SECTION_CONFIGS = [
  {
    src: 'README.md',
    id: 'preface',
    partLabel: '서문',
    fallbackTitle: '왜 일 잘하던 사람일수록 AI 앞에서 더 지치는가',
  },
  { src: '01_do_it_myself_trap.md', id: '01_do_it_myself_trap', partLabel: '1부 · 1장' },
  { src: '02_alien_intern_briefing.md', id: '02_alien_intern_briefing', partLabel: '1부 · 2장' },
  { src: '03_safe_first_step.md', id: '03_safe_first_step', partLabel: '1부 · 3장' },
  { src: '04_last_one_second_check.md', id: '04_last_one_second_check', partLabel: '1부 · 4장' },
  { src: '05_overnight_brakes.md', id: '05_overnight_brakes', partLabel: '2부 · 5장' },
  { src: '06_compounding_notes.md', id: '06_compounding_notes', partLabel: '2부 · 6장' },
  {
    src: '07_multi_agent_orchestration.md',
    id: '07_multi_agent_orchestration',
    partLabel: '2부 · 7장',
  },
  { src: '08_team_delegation_culture.md', id: '08_team_delegation_culture', partLabel: '3부 · 8장' },
  { src: '09_five_roles_in_practice.md', id: '09_five_roles_in_practice', partLabel: '3부 · 9장' },
  { src: '10_human_last_line.md', id: '10_human_last_line', partLabel: '3부 · 10장' },
  { src: 'appendix_references.md', id: 'appendix_references', partLabel: '부록 1' },
  { src: 'appendix_toolkit.md', id: 'appendix_toolkit', partLabel: '부록 2' },
];

const READER_SECTION_CONFIGS_EN = [
  {
    src: 'README.md',
    id: 'preface',
    partLabel: 'Preface',
    fallbackTitle: 'Why High Performers Burn Out Fastest in Front of AI',
  },
  { src: '01_do_it_myself_trap.md', id: '01_do_it_myself_trap', partLabel: 'Part 1 · Chapter 1' },
  { src: '02_alien_intern_briefing.md', id: '02_alien_intern_briefing', partLabel: 'Part 1 · Chapter 2' },
  { src: '03_safe_first_step.md', id: '03_safe_first_step', partLabel: 'Part 1 · Chapter 3' },
  { src: '04_last_one_second_check.md', id: '04_last_one_second_check', partLabel: 'Part 1 · Chapter 4' },
  { src: '05_overnight_brakes.md', id: '05_overnight_brakes', partLabel: 'Part 2 · Chapter 5' },
  { src: '06_compounding_notes.md', id: '06_compounding_notes', partLabel: 'Part 2 · Chapter 6' },
  {
    src: '07_multi_agent_orchestration.md',
    id: '07_multi_agent_orchestration',
    partLabel: 'Part 2 · Chapter 7',
  },
  {
    src: '08_team_delegation_culture.md',
    id: '08_team_delegation_culture',
    partLabel: 'Part 3 · Chapter 8',
  },
  {
    src: '09_five_roles_in_practice.md',
    id: '09_five_roles_in_practice',
    partLabel: 'Part 3 · Chapter 9',
  },
  { src: '10_human_last_line.md', id: '10_human_last_line', partLabel: 'Part 3 · Chapter 10' },
  { src: 'appendix_references.md', id: 'appendix_references', partLabel: 'Appendix 1' },
  { src: 'appendix_toolkit.md', id: 'appendix_toolkit', partLabel: 'Appendix 2' },
];

function escapeCurrencyForReader(rawMarkdown) {
  return rawMarkdown
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/(?<![\\$a-zA-Z0-9_{}])\$(?=\d)/g, '\\$'))
    .join('\n');
}

function normalizeReaderHtml(rawHtml, localePrefix = '') {
  let out = rawHtml.trim();
  const baseRoutePrefix = `/delegationPlayBook${localePrefix}`;

  // Strip VitePress heading anchor links & tabindex attributes for clean paper typography
  out = out.replace(/\s*<a class="header-anchor"[^>]*>[\s\S]*?<\/a>/g, '');
  out = out.replace(/(<h[1-6][^>]*?)\s+tabindex="-1"/g, '$1');

  // Normalize anchor hrefs (internal book links + external target="_blank")
  out = out.replace(/<a\s+([^>]*?)href="([^"]+)"([^>]*)>/gi, (full, pre, href, post) => {
    let nextHref = href.trim();

    if (/^https?:\/\//i.test(nextHref)) {
      const cleanedAttrs = `${pre} ${post}`
        .replace(/\btarget="[^"]*"/gi, '')
        .replace(/\brel="[^"]*"/gi, '')
        .trim();
      const extra = cleanedAttrs ? ` ${cleanedAttrs}` : '';
      return `<a href="${nextHref}" target="_blank" rel="noopener noreferrer"${extra}>`;
    }

    const hashIdx = nextHref.indexOf('#');
    const pathPart = hashIdx >= 0 ? nextHref.slice(0, hashIdx) : nextHref;
    const hashPart = hashIdx >= 0 ? nextHref.slice(hashIdx) : '';

    if (/^(?:\.\/|\/delegationPlayBook\/(?:en\/)?)?README(?:\.md)?$/i.test(pathPart)) {
      nextHref = `${baseRoutePrefix}/preface${hashPart}`;
    } else {
      const mdMatch = pathPart.match(
        /^(?:\.\/|\/delegationPlayBook\/(?:en\/)?|\/)?([A-Za-z0-9_-]+)\.md$/
      );
      if (mdMatch) {
        nextHref = `${baseRoutePrefix}/${mdMatch[1]}${hashPart}`;
      } else if (pathPart.startsWith('/') && !pathPart.startsWith('/delegationPlayBook/')) {
        nextHref = `${baseRoutePrefix}${pathPart}${hashPart}`;
      }
    }

    return `<a ${pre}href="${nextHref}"${post}>`.replace(/<a\s+href=/, '<a href=');
  });

  return out;
}

function extractSectionSourceForReader(cfg, rawText) {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const navLineRe = /^\[(?:←\s*(?:이전|Previous):|(?:다음|Next):|Back to Contents)/i;

  if (cfg.id === 'preface') {
    const startIdx = lines.findIndex((l) => /^##\s+(?:서문|Preface)(?:\.|\s|$)/i.test(l.trim()));
    const tocIdx = lines.findIndex((l) =>
      /^##\s+(?:차례|(?:Table of )?Contents)\s*$/i.test(l.trim())
    );
    const headingLine = startIdx >= 0 ? lines[startIdx].trim() : '';
    const extractedTitle =
      headingLine.replace(/^##\s+(?:서문|Preface)\.?\s*/i, '').trim() ||
      cfg.fallbackTitle ||
      cfg.partLabel;

    const bodyStart = startIdx >= 0 ? startIdx + 1 : 0;
    const bodyEnd = tocIdx > bodyStart ? tocIdx : lines.length;
    const sliced = lines.slice(bodyStart, bodyEnd);

    while (sliced.length > 0 && (sliced[0].trim() === '' || /^-{3,}$/.test(sliced[0].trim()))) {
      sliced.shift();
    }
    while (
      sliced.length > 0 &&
      (sliced[sliced.length - 1].trim() === '' ||
        /^-{3,}$/.test(sliced[sliced.length - 1].trim()) ||
        navLineRe.test(sliced[sliced.length - 1].trim()))
    ) {
      sliced.pop();
    }

    return { title: extractedTitle, bodyMarkdown: sliced.join('\n') };
  }

  const h1Idx = lines.findIndex((l) => /^#\s+/.test(l.trim()));
  const h1Line = h1Idx >= 0 ? lines[h1Idx].trim() : '';
  const extractedTitle = h1Line
    .replace(
      /^#\s+(?:(?:10|[1-9])장\.|부록(?:\s*\d+)?\.|Chapter\s+(?:10|[1-9])\.|Appendix(?:\s*\d+)?\.)\s*/i,
      ''
    )
    .replace(/^#\s+/, '')
    .trim();

  const bodyLines = lines
    .slice(h1Idx >= 0 ? h1Idx + 1 : 0)
    .filter((l) => !navLineRe.test(l.trim()));

  while (bodyLines.length > 0 && (bodyLines[0].trim() === '' || /^-{3,}$/.test(bodyLines[0].trim()))) {
    bodyLines.shift();
  }
  while (
    bodyLines.length > 0 &&
    (bodyLines[bodyLines.length - 1].trim() === '' ||
      /^-{3,}$/.test(bodyLines[bodyLines.length - 1].trim()))
  ) {
    bodyLines.pop();
  }

  return { title: extractedTitle, bodyMarkdown: bodyLines.join('\n') };
}

async function buildReaderDataJsonForLocale(md, options) {
  const {
    locale,
    sourceDir,
    sectionConfigs,
    bookMeta,
    outputPath,
    mirrorOutputPath,
  } = options;
  const isEn = locale === 'en';
  const localePrefix = isEn ? '/en' : '';

  const sections = [];
  let totalBlocks = 0;
  let totalFigures = 0;

  for (const cfg of sectionConfigs) {
    const srcPath = path.join(sourceDir, cfg.src);
    if (!fs.existsSync(srcPath)) {
      if (isStrict) {
        throw new Error(`[prepare_site --strict] Missing book file for reader_data (${locale}): ${srcPath}`);
      }
      continue;
    }

    const rawText = fs.readFileSync(srcPath, 'utf8');
    const { title, bodyMarkdown } = extractSectionSourceForReader(cfg, rawText);
    const safeMarkdown = escapeCurrencyForReader(bodyMarkdown);
    const env = {};
    const tokens = md.parse(safeMarkdown, env);

    const blocks = [];
    let idx = 0;

    while (idx < tokens.length) {
      const tok = tokens[idx];

      if (tok.type === 'hr' && tok.level === 0) {
        if (blocks.length > 0 && blocks[blocks.length - 1].kind !== 'hr') {
          blocks.push({ kind: 'hr', html: '<hr />' });
        }
        idx++;
        continue;
      }

      if (tok.nesting === 1 && tok.level === 0) {
        const closeType = tok.type.replace(/_open$/, '_close');
        let endIdx = idx + 1;
        while (endIdx < tokens.length && !(tokens[endIdx].type === closeType && tokens[endIdx].level === 0)) {
          endIdx++;
        }

        // Check if paragraph contains an image (+ inline or next-paragraph italic caption)
        if (tok.type === 'paragraph_open' && idx + 1 < endIdx) {
          const inlineTok = tokens[idx + 1];
          const children = inlineTok.children || [];
          const imgPos = children.findIndex((c) => c.type === 'image');

          if (imgPos >= 0) {
            const imgTok = children[imgPos];
            const rawSrc = imgTok.attrGet('src') || '';
            const altText = imgTok.content || '';
            const fileName = rawSrc.split('/').pop() || '';
            const baseName = fileName.replace(/\.(?:png|webp|jpg|jpeg)$/i, '');

            let resolvedSrc = rawSrc;
            let styleBaseAttr = '';
            if (isEn && EN_TEXT_STYLE_SET.has(baseName)) {
              resolvedSrc = `/delegationPlayBook/assets/en/styles/ink/${baseName}.webp`;
              styleBaseAttr = ` data-style-base="${escapeHtmlAttr(baseName)}"`;
            } else if (STYLE_ASSET_SET.has(baseName)) {
              resolvedSrc = `/delegationPlayBook/assets/styles/ink/${baseName}.webp`;
              styleBaseAttr = ` data-style-base="${escapeHtmlAttr(baseName)}"`;
            } else if (isEn && rawSrc.includes('/assets/en/') && fileName) {
              resolvedSrc = `/delegationPlayBook/assets/en/${fileName}`;
            } else if (fileName) {
              resolvedSrc = `/delegationPlayBook/assets/${fileName}`;
            }

            let captionTokens = children.slice(imgPos + 1);
            while (
              captionTokens.length > 0 &&
              (captionTokens[0].type === 'softbreak' ||
                captionTokens[0].type === 'hardbreak' ||
                (captionTokens[0].type === 'text' && captionTokens[0].content.trim() === ''))
            ) {
              captionTokens.shift();
            }

            let captionHtml = '';
            if (captionTokens.length > 0) {
              captionHtml = normalizeReaderHtml(
                md.renderer.renderInline(captionTokens, md.options, env),
                localePrefix
              )
                .replace(/^<em>([\s\S]*)<\/em>$/, '$1')
                .trim();
            } else if (
              endIdx + 3 < tokens.length &&
              tokens[endIdx + 1].type === 'paragraph_open' &&
              tokens[endIdx + 2].type === 'inline' &&
              /^\*(?:서문\s*그림\.|그림\s*\d|Preface\s*Figure\.|Figure\s*\d|Fig\.\s*\d)/i.test(
                tokens[endIdx + 2].content.trim()
              )
            ) {
              captionHtml = normalizeReaderHtml(
                md.renderer.renderInline(tokens[endIdx + 2].children || [], md.options, env),
                localePrefix
              )
                .replace(/^<em>([\s\S]*)<\/em>$/, '$1')
                .trim();
              endIdx = endIdx + 3;
            }

            const figHtml = `<figure class="reader-figure"><img src="${escapeHtmlAttr(resolvedSrc)}"${styleBaseAttr} alt="${escapeHtmlAttr(altText)}" loading="lazy" decoding="async" />${captionHtml ? `<figcaption>${captionHtml}</figcaption>` : ''}</figure>`;

            blocks.push({ kind: 'figure', html: figHtml });
            totalFigures++;
            idx = endIdx + 1;
            continue;
          }
        }

        const slice = tokens.slice(idx, endIdx + 1);
        const rendered = normalizeReaderHtml(
          md.renderer.render(slice, md.options, env),
          localePrefix
        );

        let kind = 'paragraph';
        if (tok.type === 'heading_open') kind = 'heading';
        else if (tok.type === 'blockquote_open') kind = 'quote';
        else if (tok.type === 'bullet_list_open' || tok.type === 'ordered_list_open') kind = 'list';
        else if (tok.type === 'table_open') kind = 'table';

        if (rendered) {
          if (isStrict) {
            const plainText = rendered.replace(/<[^>]+>/g, ' ');
            if (plainText.includes('**')) {
              throw new Error(
                `[prepare_site --strict] Unparsed literal ** in reader_data.json (${locale}/${cfg.src}): ${plainText.slice(0, 120)}`
              );
            }
          }
          blocks.push({ kind, html: rendered });
        }

        idx = endIdx + 1;
        continue;
      }

      idx++;
    }

    while (blocks.length > 0 && blocks[blocks.length - 1].kind === 'hr') {
      blocks.pop();
    }

    totalBlocks += blocks.length;
    sections.push({
      id: cfg.id,
      partLabel: cfg.partLabel,
      title,
      blocks,
    });
  }

  if (isStrict) {
    if (sections.length !== sectionConfigs.length) {
      throw new Error(
        `[prepare_site --strict] Expected ${sectionConfigs.length} reader sections (${locale}), got ${sections.length}`
      );
    }
    if (totalFigures !== STYLE_ASSET_BASES.length) {
      throw new Error(
        `[prepare_site --strict] Expected ${STYLE_ASSET_BASES.length} reader figure blocks (${locale}), got ${totalFigures}`
      );
    }
  }

  const readerBookData = {
    ...bookMeta,
    sections,
  };

  const jsonPayload = JSON.stringify(readerBookData, null, 2);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, jsonPayload, 'utf8');

  fs.mkdirSync(path.dirname(mirrorOutputPath), { recursive: true });
  fs.writeFileSync(mirrorOutputPath, jsonPayload, 'utf8');

  return {
    sectionCount: sections.length,
    totalBlocks,
    totalFigures,
    byteLength: Buffer.byteLength(jsonPayload, 'utf8'),
  };
}

async function buildAllReaderDataJson() {
  const md = await createMarkdownRenderer(
    path.join(ROOT_DIR, 'site'),
    { math: true },
    '/delegationPlayBook/'
  );

  const ko = await buildReaderDataJsonForLocale(md, {
    locale: 'ko',
    sourceDir: BOOK_DIR,
    sectionConfigs: READER_SECTION_CONFIGS,
    bookMeta: {
      title: '평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북',
      subtitle: '실제 현장의 34가지 사례와 20종 아키텍처로 끝내는 위임의 기술',
      coverImage: '/delegationPlayBook/assets/cover.png',
    },
    outputPath: path.join(PUBLIC_DIR, 'reader_data.json'),
    mirrorOutputPath: path.join(SITE_PUBLIC_MIRROR_DIR, 'reader_data.json'),
  });

  const en = await buildReaderDataJsonForLocale(md, {
    locale: 'en',
    sourceDir: BOOK_EN_DIR,
    sectionConfigs: READER_SECTION_CONFIGS_EN,
    bookMeta: {
      title:
        'The AI Agent Delegation Playbook: A Field Guide for Practitioners Who Have Never Managed an Assistant',
      subtitle: '34 Real-World Case Bundles and 20 Implementation Blueprints for Reclaiming Your Real Work',
      coverImage: '/delegationPlayBook/assets/en/cover.png',
    },
    outputPath: path.join(PUBLIC_EN_DIR, 'reader_data.json'),
    mirrorOutputPath: path.join(SITE_PUBLIC_EN_MIRROR_DIR, 'reader_data.json'),
  });

  return { ko, en };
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

async function main() {
  ensureCleanDir(DOCS_DIR);
  fs.mkdirSync(DOCS_EN_DIR, { recursive: true });
  fs.mkdirSync(DOCS_ASSETS_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_EN_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_ASSETS_DIR, { recursive: true });

  writeFavicon();
  const assetReport = syncAssets();
  const chapterReport = syncChapters();
  const enChapterReport = syncEnglishChapters();
  writeLandingPages();
  writeReaderPages();
  const readerReports = await buildAllReaderDataJson();

  const tk = chapterReport.toolkitReport;
  const enTk = enChapterReport.toolkitReport;
  console.log(
    `[prepare_site] Ready (KO) -> chapters: ${CHAPTER_PIPELINE.length}, ink PNGs: ${assetReport.totalCopied}/${EXPECTED_ASSETS.length}, style WebPs: ${assetReport.styleCopied}/${STYLE_VARIANTS.length * STYLE_ASSET_BASES.length}, arch WebPs: ${assetReport.archCopied}/${ARCH_DRAWER_ANCHORS.length}, archDrawers: ${chapterReport.chapterDrawersInjected}/${ARCH_DRAWER_ANCHORS.length} (full_book: ${chapterReport.fullBookDrawers}/${ARCH_DRAWER_ANCHORS.length}), toolkit: ${tk.checklistCards} checklists (${tk.totalChecklistItems} items) + ${tk.templateCards} templates + ${tk.appendixERows} prescriptions, reader_data: ${readerReports.ko.sectionCount} sections / ${readerReports.ko.totalBlocks} blocks / ${readerReports.ko.totalFigures} figures (${Math.round(readerReports.ko.byteLength / 1024)} KB), full_book: ${chapterReport.fullBookLines} lines.`
  );
  console.log(
    `[prepare_site] Ready (EN) -> chapters: ${CHAPTER_PIPELINE_EN.length}, en assets: ${assetReport.enAssetsCopied}/${assetReport.enAssetsExpected}, archDrawers: ${enChapterReport.chapterDrawersInjected}/${ARCH_DRAWER_ANCHORS_EN.length} (full_book: ${enChapterReport.fullBookDrawers}/${ARCH_DRAWER_ANCHORS_EN.length}), toolkit: ${enTk.checklistCards} checklists (${enTk.totalChecklistItems} items) + ${enTk.templateCards} templates + ${enTk.appendixERows} prescriptions, en/reader_data: ${readerReports.en.sectionCount} sections / ${readerReports.en.totalBlocks} blocks / ${readerReports.en.totalFigures} figures (${Math.round(readerReports.en.byteLength / 1024)} KB), en/full_book: ${enChapterReport.fullBookLines} lines (${enChapterReport.fullBookChars} chars).`
  );
}

main();
