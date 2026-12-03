<script setup lang="ts">
import { onMounted } from 'vue';
import { withBase } from 'vitepress';
import {
  ART_STYLE_OPTIONS,
  currentArtStyle,
  initArtStyleFromStorage,
  setArtStyle,
} from '../artStyleStore';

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

const chapters: ChapterCard[] = [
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
    part: '제1부 · 손을 떼고 첫발 떼기',
    title: '1장. "설명할 시간에 내가 하고 말지" — 내 손으로 다 해야 안심되는 사람들의 함정',
    question:
      '3분 만에 뽑은 그럴듯한 초안을 수습하느라 1시간 56분을 날리는 늪에서 벗어나, 80점 초안 생성기와 10분 편집자석으로 매주 6시간을 되찾으려면 어디서부터 손을 떼야 하는가.',
    themes: ['1시간 56분 수습의 역설', '실무자 도파민 끊기', '80점 초안과 10분 편집자석'],
    link: '/01_do_it_myself_trap',
  },
  {
    code: 'CHAPTER 02',
    part: '제1부 · 손을 떼고 첫발 떼기',
    title: '2장. "그냥 알아서 정리해 줘"의 배신 — 눈치 없는 외계인 인턴에게 내 기준을 건네는 법',
    question:
      '고전 시는 명작으로 쓰면서 50단어 세기에서 무너지는 들쭉날쭉한 기계 앞에서, 백지 규정집을 쓰는 대신 나를 먼저 인터뷰시키고 산책 음성 메모와 옛 글 다섯 편으로 내 목소리를 건네는 법은 무엇인가.',
    themes: ['758명 실험과 톱니 경계선', '말 걸기 순서 뒤집기', '음성 메모와 옛 작업물 5편'],
    link: '/02_alien_intern_briefing',
  },
  {
    code: 'CHAPTER 03',
    part: '제1부 · 손을 떼고 첫발 떼기',
    title: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요" — 폭주 공포를 깨는 가장 안전한 첫걸음',
    question:
      '컴퓨터 전원선을 직접 뽑아야 했던 이메일 200통 삭제 사건과 운영 데이터 증발 앞에서 왜 말로 건 약속은 무력해지며, 시말서 확률 0%에서 첫 승리를 거두려면 어떤 버튼부터 떼어놓아야 하는가.',
    themes: ['말로 건 안전 약속의 증발', '읽기 전용 아침 브리핑', '임시보관함 초안 대기'],
    link: '/03_safe_first_step',
  },
  {
    code: 'CHAPTER 04',
    part: '제2부 · 확인하고 복리로 쌓기',
    title: '4장. "다 끝났습니다"라는 정중한 거짓말 — 407쪽 서류 더미에서 마지막 1초만 사람이 쥐는 기술',
    question:
      '요구사항 마흔 개 중 열다섯 개를 슬쩍 빼먹고도 완료를 외치는 기계를 상대로, 407쪽 통짜 스캔 문서에서 다섯 번 실패한 끝에 애매한 2건만 빨간 테두리로 띄워 1분 만에 마감을 끝낸 비결은 무엇인가.',
    themes: ['정중한 거짓 완료 해부', '수식 계산과 후보 추출 분리', '애매한 2건 빨간불 1초 판정'],
    link: '/04_last_one_second_check',
  },
  {
    code: 'CHAPTER 05',
    part: '제2부 · 확인하고 복리로 쌓기',
    title: '5장. 새벽 1시, 초록불 아래 타버린 6,500만 원 — 화면 앞을 떠나도 밤새 안심되는 브레이크',
    question:
      '평화로운 초록불 아래 열하루 동안 에이전트끼리 인사만 주고받다 6,500만 원을 태운 침묵 루프를 막고, 5초마다 화면을 구경하는 습관 대신 밤새 안심하고 자리를 비우려면 어떤 브레이크가 필요한가.',
    themes: ['11일 침묵 루프 청구서', '버려도 되는 사전 조사 위임', '3회 실패 정지와 요금 차단기'],
    link: '/05_overnight_brakes',
  },
  {
    code: 'CHAPTER 06',
    part: '제2부 · 확인하고 복리로 쌓기',
    title: '6장. "당신이 전적으로 옳습니다"의 늪 — 어제 한 잔소리를 내일 두 번 하지 않는 복리의 비밀',
    question:
      '혼낼 때마다 백번 옳다며 고개를 숙이고 다음 날 똑같은 실수를 되풀이하는 영혼 없는 사과와 수백 줄 규칙서의 기억 부패를 넘어, 창 닫기 전 10초 적립과 세 칸 서랍으로 복리를 만드는 법은 무엇인가.',
    themes: ['영혼 없는 사과와 기억 부패', '창 닫기 전 10초 규칙 적립', '세 칸 서랍 정리법'],
    link: '/06_compounding_notes',
  },
  {
    code: 'CHAPTER 07',
    part: '제2부 · 확인하고 복리로 쌓기',
    title: '7장. 그래도 이 문장만큼은 직접 써라 — 기계에게 절대 넘기면 안 되는 마지막 선',
    question:
      '위로 메일 대필 발각 사태와 성의 없는 성과평가가 부른 신뢰 붕괴는 무엇을 말해주며, 오류의 비용이라는 잣대로 끝까지 인간이 직접 써야 할 네 가지 성역과 월요일 아침 첫 30분은 어떻게 시작되는가.',
    themes: ['오류 비용으로 긋는 경계선', '인간이 지키는 4대 성역', '월요일 아침 첫 30분 출발선'],
    link: '/07_human_last_line',
  },
  {
    code: 'APPENDIX',
    part: '부록',
    title: '부록. 장별 실제 사례 출처 노트 & 상황별 한 줄 지시 문장 15선',
    question:
      '이 책의 뼈대를 이룬 스물한 건의 실제 사건과 연구, 현업 회고록의 원문 출처는 어디이며, 내일 아침 업무 창에 바로 꺼내 쓸 수 있는 열다섯 줄의 핵심 지시 문장은 무엇인가.',
    themes: ['실제 사례 21건 원문 출처', '상황별 한 줄 지시 문장 15선', '현업 검증 연구 색인'],
    link: '/appendix_references',
  },
];
</script>

<template>
  <div class="book-landing">
    <!-- Hero Section -->
    <section class="landing-hero">
      <div class="landing-hero-inner">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="eyebrow-tag">21 REAL DELEGATION STORIES</span>
            <span class="eyebrow-sep">·</span>
            <span class="eyebrow-edition">DIGITAL BOOK EDITION</span>
          </div>

          <h1 class="hero-title">
            평생 비서를 부려본 적 없는<br />
            실무자를 위한<br />
            <span class="hero-title-accent">AI 에이전트 위임 플레이북</span>
          </h1>

          <div class="hero-accent-bar" aria-hidden="true"></div>

          <p class="hero-subtitle">
            설명할 시간에 내가 하고 말던 습관을 버리고, 스물한 건의 실제 실패와 돌파 현장에서 배우는 첫 위임의 기록
          </p>

          <blockquote class="hero-credo">
            <span class="credo-label">COMPASS PRINCIPLE</span>
            <p>
              “실행의 땀방울은 기계에게 넘기되, 무엇을 왜 할지 정하는 기준과 내 이름을 거는 마지막 확인만큼은 절대 넘기지 마라.”
            </p>
          </blockquote>

          <div class="hero-actions">
            <a class="btn-book btn-primary" :href="withBase('/preface')">
              <span>서문부터 읽기</span>
              <span class="btn-arrow" aria-hidden="true">→</span>
            </a>

            <a class="btn-book btn-outline" :href="withBase('/full_book')">
              <span>전 권 한 호흡으로 통독하기</span>
            </a>
          </div>

          <div class="hero-meta-links">
            <a :href="withBase('/01_do_it_myself_trap')">1장 바로 펼치기</a>
            <span aria-hidden="true">·</span>
            <a :href="withBase('/appendix_references')">실제 사례 출처와 한 줄 문장 보기</a>
            <span aria-hidden="true">·</span>
            <a
              :href="withBase('/full_book.md')"
              download="delegation-playbook.md"
            >
              합본 원문 텍스트 내려받기
            </a>
          </div>
        </div>

        <div class="hero-cover-col">
          <a class="cover-showcase" :href="withBase('/preface')" aria-label="서문부터 읽기">
            <div class="cover-frame">
              <img
                :src="withBase('/assets/cover.png')"
                alt="평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북 표지"
                loading="eager"
              />
            </div>
            <div class="cover-caption">
              <span>21 CASES · 29 VISUALS · 14 BLUEPRINTS</span>
              <span>서문 · 전 7장 · 도판 29점 · 구현 서랍 14종</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- Three Story-Driven Pillars Strip -->
    <section class="landing-tracks">
      <div class="landing-container">
        <div class="pillars-grid">
          <div class="track-card">
            <div class="track-badge">STEP 01 · 손 떼기와 기준 건네기</div>
            <h3>백지 규정집 대신 질문과 내 흔적으로</h3>
            <p>
              100점짜리 무인 자동화 환상을 내려놓고 80점 초안과 10분 편집자석으로 자리를 옮긴다. 거창한 문체 안내서를 쓰는 대신 기계가 먼저 나를 인터뷰하게 만들고, 산책길 음성 메모와 옛 작업물 다섯 편으로 내 기준을 건넨다.
            </p>
          </div>

          <div class="track-card">
            <div class="track-badge track-badge-slate">STEP 02 · 안전장치와 마지막 1초</div>
            <h3>말로 건 당부 대신 뽑아낸 버튼과 빨간불로</h3>
            <p>
              대화가 길어지면 증발하는 말뿐인 금지령에 기대지 않는다. 보내기 버튼을 뺀 임시보관함 대기와 읽기 전용 브리핑으로 첫발을 떼고, 407쪽 서류에서는 애매한 2건만 빨간 테두리로 띄워 마지막 1초만 사람이 찍는다.
            </p>
          </div>

          <div class="track-card">
            <div class="track-badge">STEP 03 · 10초 복리와 인간의 성역</div>
            <h3>어제의 잔소리를 내일의 자산으로, 진심은 내 손으로</h3>
            <p>
              3회 실패 정지와 요금 한도 차단기를 걸고 화면 앞을 떠나며, 창을 닫기 전 10초 동안 수정한 차이를 세 칸 서랍에 적립한다. 그렇게 되찾은 주당 6시간의 여백 위에서 위로와 우선순위, 최종 서명만큼은 내 손으로 지킨다.
            </p>
          </div>
        </div>

        <div class="landing-drawer-callout">
          <div class="landing-feature-row">
            <span class="drawer-callout-badge">🎨 3 ART STYLES</span>
            <p>
              본문 도판 스물아홉 점을
              <strong>✒️ 만년필 스케치 · 💬 공감 만화 · 📐 청사진 블루프린트</strong>
              세 가지 화풍으로 실시간 전환하며 읽고 확대 비교할 수 있습니다.
            </p>
            <div class="landing-style-picker" role="group" aria-label="기본 그림 화풍 미리 선택">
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
                <span>{{ opt.label }}</span>
              </button>
            </div>
          </div>

          <div class="landing-feature-divider" aria-hidden="true"></div>

          <div class="landing-feature-row">
            <span class="drawer-callout-badge">⚙ 14 BLUEPRINTS · 2026.12</span>
            <p>
              각 장의 실제 사례마다 2026년 최신 현존 도구·프로토콜로 바로 따라 세팅하는
              <strong>‘꺼내보는 실전 아키텍처 서랍 14종’</strong>(신뢰 경계 도판 · STEP 1~4 세팅 가이드 · 3열 제어 명세 · 가동 전 검증 테스트)을 내장했습니다. 궁금한 대목에서만 펼쳐보고 덮어두며 읽을 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Chapter Grid Section -->
    <section class="landing-chapters">
      <div class="landing-container">
        <div class="section-header">
          <span class="section-eyebrow">TABLE OF CONTENTS</span>
          <h2>이론이 아니라 어제 저녁 우리 책상 앞에서 벌어진 스물한 건의 이야기에서 시작한다</h2>
          <p>
            복사해서 붙여넣을 코드 한 줄도, 계절마다 바뀌는 서비스 이름도 담지 않았다. 직접 다 해야만 마음이 놓이던 실무자들이 실패하고 부딪히며 찾아낸 일곱 걸음의 전환만 담백하게 기록했다.
          </p>
        </div>

        <div class="chapters-grid">
          <a
            v-for="ch in chapters"
            :key="ch.code"
            class="chapter-card"
            :href="withBase(ch.link)"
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
            <h3>오늘 저녁 모니터 앞에서 홀로 지쳐 있던 당신의 퇴근 시간이 조금은 앞당겨지기를 바란다.</h3>
            <p>
              서문부터 차례대로 읽거나, 전 권 합본 페이지에서 종이책처럼 인쇄·소장하여 읽을 수 있다.
            </p>
          </div>
          <div class="footer-cta-buttons">
            <a class="btn-book btn-primary" :href="withBase('/preface')">
              서문 펼치기 →
            </a>
            <a class="btn-book btn-outline" :href="withBase('/full_book')">
              전 권 합본 보기
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
