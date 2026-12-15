<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { withBase } from 'vitepress';
import {
  ART_STYLE_OPTIONS,
  currentArtStyle,
  initArtStyleFromStorage,
  setArtStyle,
} from '../artStyleStore';
import { useLocale } from '../i18n';

const { isEn, t, localePath } = useLocale();

const EN_STYLE_LABELS: Record<string, string> = {
  ink: 'Ink',
  comic: 'Comic',
  blueprint: 'Blueprint',
};

function styleLabel(opt: { value: string; label: string; labelEn?: string }): string {
  if (!isEn.value) return opt.label;
  return opt.labelEn ?? EN_STYLE_LABELS[opt.value] ?? opt.label;
}

onMounted(() => {
  initArtStyleFromStorage();
});

interface ChapterCard {
  code: string;
  part: string;
  title: string;
  question: string;
  themes: string[];
  link: string;
}

const chaptersKo: ChapterCard[] = [
  {
    code: 'PREFACE',
    part: '시작하며',
    title: '서문. 왜 일 잘하던 사람일수록 AI 앞에서 더 지치는가',
    question:
      '5분마다 직원 질문에 답하다 사무실을 도망쳐 나온 데릭 시버스의 하루는, 대화창 서너 개를 띄워놓고 스스로 20% 빨라졌다 믿으며 실제론 19% 더 늦게 퇴근하는 우리와 어떻게 겹쳐지는가.',
    themes: ['복도 의자 질문 자판기', '스톱워치 실험의 19% 역설', '내 자리 AI 환경 3단계 지도'],
    link: '/preface',
  },
  {
    code: 'CHAPTER 01',
    part: '1부 · 내 손에서 일을 떼어내는 법',
    title: '1장. "설명할 시간에 내가 하고 말지" — 내 손으로 다 해야 안심되는 사람들의 함정',
    question:
      '3분 만에 뽑은 빈 껍데기 초안을 수습하느라 1시간 56분을 날리는 늪에서 벗어나, 편집 가능한 80점 뼈대와 10분 편집자석으로 매주 6시간을 되찾으려면 어디서부터 손을 떼야 하는가.',
    themes: ['워크슬롭 vs 80점 뼈대 대조', '실무자 도파민 끊기', '10배 임팩트 선별과 3분 폐기선'],
    link: '/01_do_it_myself_trap',
  },
  {
    code: 'CHAPTER 02',
    part: '1부 · 내 손에서 일을 떼어내는 법',
    title: '2장. "그냥 알아서 정리해 줘"의 배신 — 눈치 없는 외계인 인턴에게 내 기준을 건네는 법',
    question:
      '고전 시는 명작으로 쓰면서 50단어 세기에서 무너지는 들쭉날쭉한 기계 앞에서, 백지 규정집 대신 역방향 인터뷰 네 번의 문답과 옛 작업물 세 편으로 내 문체 규칙 다섯 줄을 건네는 법은 무엇인가.',
    themes: ['758명 실험과 톱니 경계선', '역방향 인터뷰 4턴 해부', '옛 글에서 뽑는 내 문체 5줄'],
    link: '/02_alien_intern_briefing',
  },
  {
    code: 'CHAPTER 03',
    part: '1부 · 내 손에서 일을 떼어내는 법',
    title: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요" — 폭주 공포를 깨는 가장 안전한 첫걸음',
    question:
      '이메일 200통 삭제 사건과 외부 메일에 숨은 간접 지시 오염 공격 앞에서 왜 말로 건 약속은 무력해지며, 읽기 전용 관측소부터 임시보관함 대기까지 4단계 권한 사다리는 어떻게 세우는가.',
    themes: ['간접 지시 오염 방어', '읽기 전용 아침 브리핑', '4단계 권한 사다리와 임시보관함'],
    link: '/03_safe_first_step',
  },
  {
    code: 'CHAPTER 04',
    part: '1부 · 내 손에서 일을 떼어내는 법',
    title: '4장. "다 끝났습니다"라는 정중한 거짓말 — 407쪽 서류 더미에서 마지막 1초만 사람이 쥐는 기술',
    question:
      '요구사항 마흔 개 중 열다섯 개를 슬쩍 빼먹고도 완료를 외치는 기계를 상대로, 1:1 요구사항 대조표와 빨간 테두리 예외 분류를 결합해 407쪽 문서 검수를 1분 만에 끝낸 비결은 무엇인가.',
    themes: ['1:1 요구사항 대조표', '수식 연산과 정성 판단 분리', '애매한 2건 빨간불 1초 판정'],
    link: '/04_last_one_second_check',
  },
  {
    code: 'CHAPTER 05',
    part: '2부 · 밤새 굴리고 복리로 키우는 법',
    title: '5장. 새벽 1시, 초록불 아래 타버린 6,500만 원 — 화면 앞을 떠나도 밤새 안심되는 브레이크',
    question:
      '평화로운 초록불 아래 열하루 동안 에이전트끼리 인사만 주고받다 6,500만 원을 태운 침묵 루프를 막고, 점심·퇴근 전 비동기 브리프와 3중 정지선으로 안심하고 자리를 비우는 법은 무엇인가.',
    themes: ['11일 침묵 루프 청구서', '비동기 위임 브리프 4요소', '3회 실패 정지와 요금 차단기'],
    link: '/05_overnight_brakes',
  },
  {
    code: 'CHAPTER 06',
    part: '2부 · 밤새 굴리고 복리로 키우는 법',
    title: '6장. "당신이 전적으로 옳습니다"의 늪 — 어제 한 잔소리를 내일 두 번 하지 않는 복리의 비밀',
    question:
      '영혼 없는 사과와 300줄 비대 규칙서의 기억 부패를 넘어, 창 닫기 전 10초 적립과 세 칸 서랍 분리, 금요일 오후 15분 가지치기로 내 일머리를 복리 자산으로 쌓는 법은 무엇인가.',
    themes: ['300줄→35줄 노트 가지치기', '창 닫기 전 10초 규칙 적립', '3단 서랍과 금요일 15분 회고'],
    link: '/06_compounding_notes',
  },
  {
    code: 'CHAPTER 07',
    part: '2부 · 밤새 굴리고 복리로 키우는 법',
    title: '7장. "한 놈에게 다 시키지 마라" — 조사자·작성자·반박자로 쪼개 견제시키는 법',
    question:
      '왜 자기 글을 스스로 채점하면 늘 100점이 나오는지 확증 편향의 함정을 깨고, 새 창 반박자 분리와 3안 병렬 비교를 적재적소에 쓰되 전화기 게임이 되는 과도한 분업을 피하는 기준은 무엇인가.',
    themes: ['새 창 반박자 9점 반려 루프', '3안 병렬 비교와 익명 채점', '1명 vs 2~3명 분업 의사결정표'],
    link: '/07_multi_agent_orchestration',
  },
  {
    code: 'CHAPTER 08',
    part: '3부 · 혼자를 넘어 팀과 일상의 실전으로',
    title: '8장. "팀장님, 이거 AI가 쓴 건가요?" — 팀과 조직에서 함께 위임하는 기술과 정치학',
    question:
      '몰래 쓰는 77%의 그림자 활용과 공개 즉시 게으름 낙인이 찍히는 딜레마를 넘어, 투명한 출처 규약과 단일 공유 노트 큐레이션, 주니어 판별력을 지키는 4관문을 팀에 정착시키는 법은 무엇인가.',
    themes: ['슬롭 수류탄과 활동 연극 넘어', '단일 큐레이터 팀 공유 노트', '주니어 판별력 육성 4관문'],
    link: '/08_team_delegation_culture',
  },
  {
    code: 'CHAPTER 09',
    part: '3부 · 혼자를 넘어 팀과 일상의 실전으로',
    title: '9장. 월요일부터 금요일까지 — 다섯 직군의 하루가 통째로 바뀌는 실전 해부',
    question:
      '기획자, 마케터, 데이터 리서처, 1인 창업가, 소프트웨어 엔지니어 다섯 직군은 월요일 아침부터 금요일 오후까지 어떤 루틴으로 수집·초안을 넘기고 핵심 검수 관문을 쥐며 시간을 되찾았는가.',
    themes: ['PM 회의록 허브·마케터 5단계', '210만 건 로컬 SQL·모순 보존', '1인 창업 3계층·개발 5작업대'],
    link: '/09_five_roles_in_practice',
  },
  {
    code: 'CHAPTER 10',
    part: '3부 · 혼자를 넘어 팀과 일상의 실전으로',
    title: '10장. 그래도 이 문장만큼은 직접 써라 — 기계에게 절대 넘기면 안 되는 마지막 선',
    question:
      '위로 메일 대필 사태와 성의 없는 성과평가가 부른 신뢰 붕괴는 무엇을 말해주며, 오류의 비용이라는 잣대로 끝까지 인간이 직접 써야 할 네 가지 성역과 월요일 아침 첫 30분은 어떻게 시작되는가.',
    themes: ['오류 비용으로 긋는 경계선', '인간이 지키는 4대 성역', '월요일 아침 첫 30분 출발선'],
    link: '/10_human_last_line',
  },
  {
    code: 'APPENDIX 01',
    part: '부록 1 · 출처와 실전 문장',
    title: '부록 1. 장별 실제 사례 출처 노트 & 상황별 한 줄 지시 문장 21선',
    question:
      '서문부터 10장까지 이 책의 뼈대를 이룬 서른네 묶음의 실제 사건과 학술 연구·현업 회고록 원문 출처는 어디이며, 내일 아침 내 자리 환경에 맞춰 바로 꺼내 쓸 스물한 줄의 핵심 지시 문장은 무엇인가.',
    themes: ['검증 사례 34묶음·원문 URL', '상황별 한 줄 지시 문장 21선', '1~3단계 환경별 즉시 적용'],
    link: '/appendix_references',
  },
  {
    code: 'APPENDIX 02',
    part: '부록 2 · 책상 옆 실전 도구함',
    title: '부록 2. 책상 옆 실전 도구함 — 체크리스트 3종 · 문서 템플릿 4종 · 증상별 응급 처방표 10선',
    question:
      '월요일 아침 출근해 바로 눌러 점검하거나 A4 한 장씩 인쇄해 붙여두는 30초·1분·금요일 15분 체크리스트와 원클릭 복사 문서 서식 4종, 현장에서 막혔을 때 즉시 찾아 쓰는 10가지 응급 처방은 무엇인가.',
    themes: ['인터랙티브 체크리스트 3종(20문항)', '원클릭 복사 실전 템플릿 4종', '증상별 응급 처방표 10선'],
    link: '/appendix_toolkit',
  },
];

const PART_1_EN = 'Part I · Taking Your Hands Off the Keyboard';
const PART_2_EN = 'Part II · Running Overnight and Compounding Judgment';
const PART_3_EN = 'Part III · Teams, Roles, and the Human Line';

const chaptersEn: ChapterCard[] = [
  {
    code: 'PREFACE',
    part: 'Before We Begin',
    title: 'Preface. Why High Performers Burn Out Fastest in Front of AI',
    question:
      'Derek Sivers fled his own office after answering a question every five minutes. How does his day mirror ours, juggling three or four chat windows, convinced we are 20% faster while actually finishing 19% later?',
    themes: ['The hallway-chair answer machine', 'The 19% stopwatch paradox', 'A three-stage map of your AI desk'],
    link: '/preface',
  },
  {
    code: 'CHAPTER 01',
    part: PART_1_EN,
    title: 'Chapter 1. "It\'s Faster If I Just Do It Myself" — The Trap of High-Craft Practitioners',
    question:
      'A hollow draft takes three minutes to generate and an hour and fifty-six minutes to clean up. Where do you let go first, so an editable 80-point skeleton and ten minutes in the editor\'s seat win back six hours a week?',
    themes: ['Workslop vs. the 80-point skeleton', 'Breaking the practitioner\'s dopamine loop', '10x triage and the three-minute discard line'],
    link: '/01_do_it_myself_trap',
  },
  {
    code: 'CHAPTER 02',
    part: PART_1_EN,
    title: 'Chapter 2. "Just Clean This Up for Me" — Briefing a Literal-Minded Alien Intern',
    question:
      'The same machine writes passable classical verse and then fails to count to fifty words. Instead of a blank-page rulebook, how do four turns of reverse interview and three old pieces of your work hand over your five-line style fingerprint?',
    themes: ['758 consultants and the jagged frontier', 'Anatomy of a four-turn reverse interview', 'Five style rules mined from past work'],
    link: '/02_alien_intern_briefing',
  },
  {
    code: 'CHAPTER 03',
    part: PART_1_EN,
    title: 'Chapter 3. "My Name Goes on the Incident Report" — Taking Your First Safe Step',
    question:
      'After a 200-email deletion spree and instructions hidden inside outside mail, why do spoken promises fail, and how do you build a four-rung permission ladder that climbs from read-only observation to drafts waiting in a holding folder?',
    themes: ['Defending against indirect prompt injection', 'The read-only morning briefing', 'A four-rung ladder and the drafts folder'],
    link: '/03_safe_first_step',
  },
  {
    code: 'CHAPTER 04',
    part: PART_1_EN,
    title: 'Chapter 4. "All Done" and Other Polite Lies — Holding Only the Final Second',
    question:
      'A machine quietly skips fifteen of forty requirements and still reports success. What combination of a one-to-one requirements ledger and red-flagged exceptions turned a 407-page review into a one-minute sign-off?',
    themes: ['The one-to-one requirements ledger', 'Separating arithmetic from judgment', 'Two red flags, one human second'],
    link: '/04_last_one_second_check',
  },
  {
    code: 'CHAPTER 05',
    part: PART_2_EN,
    title: 'Chapter 5. 1 A.M., Green Lights, and $47,000 Gone — Brakes That Let You Sleep',
    question:
      'Two agents spent eleven days politely thanking each other under a green dashboard until $47,000 was gone. How do lunchtime and end-of-day async briefs, plus three stop-lines, let you walk away from the screen with confidence?',
    themes: ['The bill for an eleven-day silent loop', 'Four elements of an async brief', 'Three-strikes stop and a spending breaker'],
    link: '/05_overnight_brakes',
  },
  {
    code: 'CHAPTER 06',
    part: PART_2_EN,
    title: 'Chapter 6. "You\'re Absolutely Right" — Never Giving the Same Correction Twice',
    question:
      'Past hollow apologies and the memory rot of a bloated 300-line rulebook, how do a ten-second note before closing the window, three separate drawers, and a fifteen-minute Friday prune turn your judgment into a compounding asset?',
    themes: ['Pruning 300 lines down to 35', 'The ten-second rule before you close', 'Three drawers and the Friday review'],
    link: '/06_compounding_notes',
  },
  {
    code: 'CHAPTER 07',
    part: PART_2_EN,
    title: 'Chapter 7. "Don\'t Ask One Agent to Do Everything" — Splitting Researcher, Writer, and Critic',
    question:
      'Why does a draft graded by its own author always score a perfect hundred? When should you bring in a fresh-window critic or compare three options side by side, and when does splitting the work turn into a game of telephone?',
    themes: ['A fresh-window critic with a 9/10 bar', 'Three rivals, scored anonymously', 'One agent or three: a decision table'],
    link: '/07_multi_agent_orchestration',
  },
  {
    code: 'CHAPTER 08',
    part: PART_3_EN,
    title: 'Chapter 8. "Boss, Did AI Write This?" — Team Delegation, Trust, and Politics',
    question:
      '77% of workers use AI in secret because disclosure invites a laziness penalty. How does a team settle on transparent sourcing norms, one curated shared playbook, and four gates that protect junior judgment?',
    themes: ['Beyond slop grenades and AI theater', 'One curator, one shared team playbook', 'Four gates for junior judgment'],
    link: '/08_team_delegation_culture',
  },
  {
    code: 'CHAPTER 09',
    part: PART_3_EN,
    title: 'Chapter 9. Monday Through Friday — How Five Real Roles Rebuild Their Week',
    question:
      'A product manager, a marketer, a data researcher, a solo founder, and a software engineer. From Monday morning to Friday afternoon, what did each hand off, which review gates did they keep, and how did they get their time back?',
    themes: ['PM meeting hub · five-step marketing', '2.1M records in local SQL', 'Solo founder layers · five workbenches'],
    link: '/09_five_roles_in_practice',
  },
  {
    code: 'CHAPTER 10',
    part: PART_3_EN,
    title: 'Chapter 10. Write This Sentence Yourself — The Last Line You Never Hand to a Machine',
    question:
      'What do a ghostwritten condolence note and a careless performance review teach us about broken trust? Measured by the cost of error, which four sanctuaries stay human, and how do the first thirty minutes of Monday begin?',
    themes: ['Drawing the line by the cost of error', 'Four sanctuaries humans keep', 'Your first thirty minutes on Monday'],
    link: '/10_human_last_line',
  },
  {
    code: 'APPENDIX 01',
    part: 'Appendix 1 · Sources and Prompts',
    title: 'Appendix 1. Source Notes & 21 Ready-to-Use Delegation Prompts',
    question:
      'Where are the original sources for the thirty-four case bundles, studies, and practitioner memoirs behind every chapter, and which twenty-one delegation sentences can you use tomorrow morning at your own desk?',
    themes: ['34 verified case bundles with URLs', '21 one-line delegation prompts', 'Ready for every desk stage'],
    link: '/appendix_references',
  },
  {
    code: 'APPENDIX 02',
    part: 'Appendix 2 · Desk-Side Toolkit',
    title: 'Appendix 2. Desk-Side Field Toolkit — 3 Checklists, 4 Templates, and 10 Emergency Fixes',
    question:
      'Thirty-second, one-minute, and Friday fifteen-minute checklists you can tick on screen or print on a single page, four one-click templates, and ten emergency fixes for the moment you get stuck.',
    themes: ['3 interactive checklists (20 items)', '4 one-click copy templates', '10-symptom troubleshooting guide'],
    link: '/appendix_toolkit',
  },
];

const chapters = computed(() => (isEn.value ? chaptersEn : chaptersKo));
</script>

<template>
  <div class="book-landing">
    <!-- Hero Section -->
    <section class="landing-hero">
      <div class="landing-hero-inner">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="eyebrow-tag">{{ t('3 PARTS · 10 CHAPTERS + TOOLKIT · 173,000 CHARS', '3 PARTS · 10 CHAPTERS + TOOLKIT') }}</span>
            <span class="eyebrow-sep">·</span>
            <span class="eyebrow-edition">{{ t('FULL MONOGRAPH EDITION', 'ENGLISH EDITION') }}</span>
          </div>

          <h1 v-if="isEn" class="hero-title">
            <span class="hero-title-accent">The AI Agent Delegation Playbook</span><br />
            A Field Guide for Practitioners<br />
            Who Have Never Managed an Assistant
          </h1>
          <h1 v-else class="hero-title">
            평생 비서를 부려본 적 없는<br />
            실무자를 위한<br />
            <span class="hero-title-accent">AI 에이전트 위임 플레이북</span>
          </h1>

          <div class="hero-accent-bar" aria-hidden="true"></div>

          <p class="hero-subtitle">
            {{ t('설명할 시간에 내가 하고 말던 습관을 버리고, 개인의 첫 위임부터 멀티 에이전트 견제·팀 규약·다섯 직군의 주간 실전까지 서른네 묶음의 실제 현장 사례로 읽는 10장 정식 단행본', 'Drop the habit of doing it yourself because explaining takes longer. Ten chapters and thirty-four real field cases take you from your first personal handoff to agents that check one another, team norms, and the working weeks of five different roles.') }}
          </p>

          <blockquote class="hero-credo">
            <span class="credo-label">COMPASS PRINCIPLE</span>
            <p>
              {{ t('“실행의 땀방울은 기계에게 넘기되, 무엇을 왜 할지 정하는 기준과 내 이름을 거는 마지막 확인만큼은 절대 넘기지 마라.”', '“Hand the sweat of execution to the machine. Never hand over the standard that decides what to do and why, or the final check that carries your name.”') }}
            </p>
          </blockquote>

          <div class="hero-actions">
            <a class="btn-book btn-primary" :href="localePath('/preface')">
              <span>{{ t('서문부터 읽기', 'Read from Preface') }}</span>
              <span class="btn-arrow" aria-hidden="true">→</span>
            </a>

            <a class="btn-book btn-reader-cta" :href="localePath('/reader')">
              <span aria-hidden="true">📖</span>
              <span>{{ t('종이책으로 넘겨보기', 'Flip Like a Paper Book') }}</span>
            </a>

            <a class="btn-book btn-outline" :href="localePath('/full_book')">
              <span>{{ t('전 권 통독하기 (17.3만 자)', 'Full Book & Print') }}</span>
            </a>
          </div>

          <div class="hero-meta-links">
            <a :href="localePath('/01_do_it_myself_trap')">{{ t('1장 바로 펼치기', 'Jump to Chapter 1') }}</a>
            <span aria-hidden="true">·</span>
            <a :href="localePath('/07_multi_agent_orchestration')">{{ t('7장 멀티 에이전트 분업', 'Chapter 7 · Splitting the Work Across Agents') }}</a>
            <span aria-hidden="true">·</span>
            <a :href="localePath('/09_five_roles_in_practice')">{{ t('9장 다섯 직군 실전 해부', 'Chapter 9 · Five Roles in Practice') }}</a>
            <span aria-hidden="true">·</span>
            <a :href="localePath('/appendix_toolkit')">{{ t('책상 옆 실전 도구함(체크리스트·템플릿)', 'Desk-Side Toolkit (Checklists and Templates)') }}</a>
            <span aria-hidden="true">·</span>
            <a
              :href="localePath('/full_book.md')"
              :download="t('delegation-playbook.md', 'delegation-playbook-en.md')"
            >
              {{ t('합본 원문 내려받기', 'Download the Full Text') }}
            </a>
          </div>
        </div>

        <div class="hero-cover-col">
          <a class="cover-showcase" :href="localePath('/preface')" :aria-label="t('서문부터 읽기', 'Read from Preface')">
            <div class="cover-frame">
              <img
                :src="withBase(isEn ? '/assets/en/cover.png' : '/assets/cover.png')"
                :alt="t('평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북 표지', 'Cover of The AI Agent Delegation Playbook: A Field Guide for Practitioners Who Have Never Managed an Assistant')"
                loading="eager"
              />
            </div>
            <div class="cover-caption">
              <span class="cover-caption-en">10 CHAPTERS · 38×3 VISUALS · 20 BLUEPRINTS</span>
              <span class="cover-caption-ko">{{ t('3부 10장 · 부록 2종 · 17.3만 자 · 서랍 20종 · 도구함 17종', '3 Parts · 10 Chapters · 2 Appendices · 20 Drawers · 17 Tools') }}</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- Three-Part Book Architecture Strip -->
    <section class="landing-tracks">
      <div class="landing-container">
        <div class="pillars-grid">
          <div class="track-card">
            <div class="track-badge">{{ t('PART 01 · 1장~4장 · 내 손에서 일을 떼어내는 법', 'PART 01 · Chapters 1–4 · Taking Your Hands Off the Keyboard') }}</div>
            <h3>{{ t('80점 편집자석, 역방향 인터뷰, 뽑아낸 버튼과 마지막 1초', 'The editor\'s seat, the reverse interview, the unplugged button, and the final second') }}</h3>
            <p>
              {{ t('100점 무인 자동화 환상을 내려놓고 80점 초안과 10분 편집자석으로 자리를 옮긴다. 백지 매뉴얼 대신 네 번의 역질문과 옛 글로 내 기준을 건네고, 4단계 권한 사다리와 1:1 대조표·빨간불 예외 판정으로 시말서 걱정 없이 첫발을 뗀다.', 'Let go of the fantasy of perfect, unattended automation and move to an 80-point draft and ten minutes in the editor\'s seat. Hand over your standards through four reverse questions and your own past work instead of a blank manual, then take your first step without fearing an incident report, using a four-rung permission ladder, a one-to-one requirements ledger, and red-flag exceptions.') }}
            </p>
          </div>

          <div class="track-card">
            <div class="track-badge track-badge-slate">{{ t('PART 02 · 5장~7장 · 밤새 굴리고 복리로 키우는 법', 'PART 02 · Chapters 5–7 · Running Overnight and Compounding Judgment') }}</div>
            <h3>{{ t('3중 정지선, 10초 규칙 적립, 작성자와 반박자 분리 견제', 'Three stop-lines, the ten-second rule, and a writer held in check by a critic') }}</h3>
            <p>
              {{ t('3회 실패 정지와 요금 한도 차단기를 걸고 안심하고 자리를 비우며, 창을 닫기 전 10초 수정 차이를 세 칸 서랍에 복리로 쌓는다. 자기 글에 100점을 주는 확증 편향을 깨기 위해 새 창 반박자와 3안 병렬 비교를 적재적소에 배치한다.', 'Set a three-strikes stop and a spending breaker, then step away from your desk without worry. Spend ten seconds before closing each window to file what you corrected into three drawers, where it compounds. To break the confirmation bias that gives every draft full marks from its own author, bring in a fresh-window critic or three rival options exactly where they pay off.') }}
            </p>
          </div>

          <div class="track-card">
            <div class="track-badge">{{ t('PART 03 · 8장~10장 · 혼자를 넘어 팀과 일상의 실전으로', 'PART 03 · Chapters 8–10 · Teams, Roles, and the Human Line') }}</div>
            <h3>{{ t('팀 투명성 규약, 다섯 직군 주간 루틴, 인간이 지키는 마지막 선', 'Team transparency norms, five weekly routines, and the line only humans hold') }}</h3>
            <p>
              {{ t('숨김과 강요를 넘어 단일 큐레이터 공유 노트와 주니어 판별력 4관문으로 팀의 위임 문화를 세우고, PM·마케터·리서처·1인 창업가·개발자의 월~금 실전 루틴을 해부한 뒤 인간만이 직접 써야 할 네 가지 성역을 지킨다.', 'Move past secrecy and mandates to build a team delegation culture on one curated shared playbook and four gates that protect junior judgment. Then follow the Monday-to-Friday routines of a product manager, a marketer, a researcher, a solo founder, and an engineer, and guard the four sanctuaries that only a human should ever write.') }}
            </p>
          </div>
        </div>

        <div class="landing-drawer-callout">
          <div class="landing-feature-row">
            <span class="drawer-callout-badge">🎨 38 × 3 ART STYLES</span>
            <p v-if="isEn">
              Every one of the thirty-eight illustrations across all ten chapters, 114 images in total, can be switched live between
              <strong>✒️ ink sketch · 💬 comic · 📐 blueprint</strong>
              styles as you read, and pinch-zoomed for a closer comparison.
            </p>
            <p v-else>
              전 10장 본문 도판 서른여덟 점(총 114장)을
              <strong>✒️ 만년필 스케치 · 💬 공감 만화 · 📐 청사진 블루프린트</strong>
              세 가지 화풍으로 실시간 전환하며 읽고 핀치줌으로 확대 비교할 수 있습니다.
            </p>
            <div class="landing-style-picker" role="group" :aria-label="t('기본 그림 화풍 미리 선택', 'Choose your default illustration style')">
              <button
                v-for="opt in ART_STYLE_OPTIONS"
                :key="opt.value"
                type="button"
                class="reader-style-btn"
                :class="{ active: currentArtStyle === opt.value }"
                :aria-pressed="currentArtStyle === opt.value"
                @click="setArtStyle(opt.value)"
              >
                <span aria-hidden="true">{{ opt.icon }}</span>
                <span>{{ styleLabel(opt) }}</span>
              </button>
            </div>
          </div>

          <div class="landing-feature-divider" aria-hidden="true"></div>

          <div class="landing-feature-row">
            <span class="drawer-callout-badge">⚙ 20 BLUEPRINTS · 2026.12</span>
            <p v-if="isEn">
              For the key case in every chapter, the book includes
              <strong>20 pull-out implementation drawers</strong> (20 architecture and trust-boundary diagrams, four-step setup procedures, three-column control specs, and 60 pre-launch verification tests) built on tools and protocols available as of 2026.
            </p>
            <p v-else>
              1장부터 10장까지 각 장의 핵심 사례마다 2026년 최신 현존 도구·프로토콜로 바로 따라 세팅하는
              <strong>‘꺼내보는 실전 구현 아키텍처 서랍 20종’</strong>(아키텍처·신뢰 경계 도판 20종 · STEP 1~4 세팅 절차 · 3열 제어 명세 · 가동 전 검증 테스트 60개)을 내장했습니다.
            </p>
          </div>

          <div class="landing-feature-divider" aria-hidden="true"></div>

          <div class="landing-feature-row">
            <span class="drawer-callout-badge">🧰 DESK TOOLKIT · C · D · E</span>
            <p v-if="isEn">
              Ready for Monday morning,
              <strong>Appendix 2, the desk-side field toolkit</strong> (3 interactive checklists with 20 items, 4 one-click copy templates, and a 10-symptom troubleshooting guide), is included both on the web and as printable A4 pages.
            </p>
            <p v-else>
              월요일 아침 바로 쓰는
              <strong>‘부록 2 책상 옆 실전 도구함’</strong>(인터랙티브 체크리스트 3종 20문항 · 원클릭 복사 문서 템플릿 4종 · 증상별 응급 처방표 10선)을 웹과 A4 인쇄용 서식으로 함께 수록했습니다.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Chapter Grid Section -->
    <section class="landing-chapters">
      <div class="landing-container">
        <div class="section-header">
          <span class="section-eyebrow">TABLE OF CONTENTS · 3 PARTS · 10 CHAPTERS + 2 APPENDICES</span>
          <h2>{{ t('추상적인 이론 대신, 우리 책상 앞에서 실제로 부딪히고 돌파한 서른네 묶음의 현장에서 시작한다', 'Not abstract theory, but thirty-four real cases where people hit the wall at their own desks and found a way through') }}</h2>
          <p>
            {{ t('본문에는 복사해서 붙여넣을 코드 한 줄도, 계절마다 바뀌는 상표 이름도 담지 않았다. 혼자 끙끙대던 실무자가 일을 떼어 넘기고 팀과 직군 전체의 리듬을 바꾸기까지 열 걸음의 전환과 책상 옆 실전 도구함을 17.3만 자 정식 단행본으로 담백하게 기록했다.', 'You will not find a single line of code to copy and paste here, nor brand names that change with the seasons. This book quietly records ten turning points, from the practitioner struggling alone to the moment an entire team and its roles find a new rhythm, along with a desk-side toolkit you can use the same day.') }}
          </p>
        </div>

        <div class="chapters-grid">
          <a
            v-for="ch in chapters"
            :key="ch.code"
            class="chapter-card"
            :href="localePath(ch.link)"
          >
            <div class="chapter-card-top">
              <span class="chapter-code">{{ ch.code }}</span>
              <span class="chapter-part">{{ ch.part }}</span>
            </div>
            <h3 class="chapter-title">{{ ch.title }}</h3>
            <p class="chapter-summary">{{ ch.question }}</p>
            <div class="chapter-artifacts">
              <span v-for="theme in ch.themes" :key="theme" class="artifact-pill">
                {{ theme }}
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- Bottom Reading CTA -->
    <section class="landing-footer-cta">
      <div class="landing-container">
        <div class="footer-cta-box">
          <div>
            <span class="section-eyebrow">BEGIN READING</span>
            <h3>{{ t('오늘 저녁 모니터 앞에서 홀로 지쳐 있던 당신의 퇴근 시간이 조금은 앞당겨지기를 바란다.', 'May the evening you spend worn out alone in front of a monitor end a little earlier tonight.') }}</h3>
            <p>
              {{ t('서문부터 10장까지 차례대로 읽거나, 전 권 합본 페이지에서 A4 종이책 조판으로 인쇄·PDF 소장하여 읽을 수 있다.', 'Read from the preface through Chapter 10 in order, or open the complete edition to print it as a typeset A4 book or save it as a PDF.') }}
            </p>
          </div>
          <div class="footer-cta-buttons">
            <a class="btn-book btn-primary" :href="localePath('/preface')">
              {{ t('서문 펼치기 →', 'Open the Preface →') }}
            </a>
            <a class="btn-book btn-reader-cta" :href="localePath('/reader')">
              {{ t('📖 종이책으로 넘겨보기', '📖 Flip Like a Paper Book') }}
            </a>
            <a class="btn-book btn-outline" :href="localePath('/full_book')">
              {{ t('전 권 합본 보기 (A4 인쇄)', 'Full Book & Print') }}
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
