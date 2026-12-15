import { defineConfig } from 'vitepress';

const SITE_ORIGIN = 'https://deep-diver.github.io';
const BASE_PATH = '/delegationPlayBook/';
const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;
const OG_IMAGE_KO_URL = `${SITE_URL}assets/og_card.png`;
const OG_IMAGE_EN_URL = `${SITE_URL}assets/en/og_card.png`;

const KO_SEARCH_TRANSLATIONS = {
  button: {
    buttonText: '본문 검색...',
    buttonAriaLabel: '책 전체 본문 검색',
  },
  modal: {
    displayDetails: '문맥 함께 보기',
    resetButtonTitle: '검색어 지우기',
    backButtonTitle: '닫기',
    noResultsText: '일치하는 구절을 찾지 못했습니다:',
    footer: {
      selectText: '이동',
      selectKeyAriaLabel: '엔터 키',
      navigateText: '탐색',
      navigateUpKeyAriaLabel: '위쪽 화살표',
      navigateDownKeyAriaLabel: '아래쪽 화살표',
      closeText: '닫기',
      closeKeyAriaLabel: 'ESC 키',
    },
  },
};

const EN_SEARCH_TRANSLATIONS = {
  button: {
    buttonText: 'Search book...',
    buttonAriaLabel: 'Search across the entire book',
  },
  modal: {
    displayDetails: 'Show context',
    resetButtonTitle: 'Clear query',
    backButtonTitle: 'Close',
    noResultsText: 'No matching passages found for',
    footer: {
      selectText: 'to open',
      selectKeyAriaLabel: 'Enter key',
      navigateText: 'to navigate',
      navigateUpKeyAriaLabel: 'Up arrow',
      navigateDownKeyAriaLabel: 'Down arrow',
      closeText: 'to close',
      closeKeyAriaLabel: 'Escape key',
    },
  },
};

export default defineConfig({
  srcDir: './docs',
  srcExclude: ['public/**'],
  base: BASE_PATH,
  cleanUrls: true,
  lastUpdated: false,

  vite: {
    build: {
      chunkSizeWarningLimit: 1500,
    },
  },

  head: [
    ['meta', { name: 'theme-color', content: '#FAF9F6' }],
    ['meta', { name: 'author', content: 'AI Agent Delegation Playbook' }],
    ['meta', { property: 'og:type', content: 'book' }],
    ['meta', { property: 'og:image:width', content: '1600' }],
    ['meta', { property: 'og:image:height', content: '900' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    [
      'link',
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: `${BASE_PATH}favicon.svg`,
      },
    ],
    ['link', { rel: 'preconnect', href: 'https://cdn.jsdelivr.net', crossorigin: '' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css',
      },
    ],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Serif+KR:wght@500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,400&display=swap',
      },
    ],
    [
      'script',
      {},
      "(function(){try{var s=localStorage.getItem('delegation-playbook-art-style');if(s==='comic'||s==='blueprint'||s==='ink'){document.documentElement.dataset.artStyle=s;if(s!=='ink'){var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var ns=ms[i].addedNodes;for(var j=0;j<ns.length;j++){var n=ns[j];if(n.nodeType===1){var imgs=n.tagName==='IMG'?[n]:(n.querySelectorAll?n.querySelectorAll('img'):[]);for(var k=0;k<imgs.length;k++){var u=imgs[k].getAttribute('src');if(u&&u.indexOf('/styles/ink/')!==-1&&u.indexOf('/assets/en/')===-1){imgs[k].setAttribute('src',u.replace('/styles/ink/','/styles/'+s+'/'));}}}}}});mo.observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',function(){mo.disconnect();},{once:true});}}}catch(e){}})();",
    ],
  ],

  transformHead({ pageData }) {
    const cleanRel = (pageData.relativePath || '').replace(/^\/+/, '');
    const isEn = cleanRel.startsWith('en/');
    const relativeRoute = cleanRel
      .replace(/index\.md$/, '')
      .replace(/\.md$/, '');
    const pageUrl = `${SITE_URL}${relativeRoute}`;

    if (isEn) {
      const pageTitle = pageData.frontmatter.title
        ? `${pageData.frontmatter.title} | The AI Agent Delegation Playbook`
        : 'The AI Agent Delegation Playbook: A Field Guide for Practitioners Who Have Never Managed an Assistant';
      const pageDesc =
        pageData.frontmatter.description ||
        'Hand the sweat of execution to the machine, but never hand over the standards that define why the work matters—or the final check that carries your name.';

      return [
        ['link', { rel: 'canonical', href: pageUrl }],
        ['meta', { property: 'og:site_name', content: 'The AI Agent Delegation Playbook' }],
        ['meta', { property: 'og:locale', content: 'en_US' }],
        ['meta', { property: 'og:locale:alternate', content: 'ko_KR' }],
        ['meta', { property: 'og:url', content: pageUrl }],
        ['meta', { property: 'og:title', content: pageTitle }],
        ['meta', { property: 'og:description', content: pageDesc }],
        ['meta', { property: 'og:image', content: OG_IMAGE_EN_URL }],
        [
          'meta',
          {
            property: 'og:image:alt',
            content:
              'The AI Agent Delegation Playbook: A Field Guide for Practitioners Who Have Never Managed an Assistant',
          },
        ],
        ['meta', { name: 'twitter:title', content: pageTitle }],
        ['meta', { name: 'twitter:description', content: pageDesc }],
        ['meta', { name: 'twitter:image', content: OG_IMAGE_EN_URL }],
      ];
    }

    const pageTitle = pageData.frontmatter.title
      ? `${pageData.frontmatter.title} | AI 에이전트 위임 플레이북`
      : '평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북';
    const pageDesc =
      pageData.frontmatter.description ||
      '실행의 땀방울은 기계에게 넘기되, 무엇을 왜 할지 정하는 기준과 내 이름을 거는 마지막 확인만큼은 절대 넘기지 마라.';

    return [
      ['link', { rel: 'canonical', href: pageUrl }],
      ['meta', { property: 'og:site_name', content: 'AI 에이전트 위임 플레이북' }],
      ['meta', { property: 'og:locale', content: 'ko_KR' }],
      ['meta', { property: 'og:locale:alternate', content: 'en_US' }],
      ['meta', { property: 'og:url', content: pageUrl }],
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { property: 'og:image', content: OG_IMAGE_KO_URL }],
      [
        'meta',
        {
          property: 'og:image:alt',
          content: '평생 비서를 부려본 적 없는 실무자를 위한 AI 에이전트 위임 플레이북',
        },
      ],
      ['meta', { name: 'twitter:title', content: pageTitle }],
      ['meta', { name: 'twitter:description', content: pageDesc }],
      ['meta', { name: 'twitter:image', content: OG_IMAGE_KO_URL }],
    ];
  },

  markdown: {
    math: true,
    image: {
      lazyLoading: true,
    },
    codeCopyButtonTitle: 'Copy to clipboard',
    theme: {
      light: 'github-light',
      dark: 'github-dark',
    },
    config(md) {
      md.core.ruler.after('inline', 'book_editorial_enhancements', (state) => {
        const tokens = state.tokens;
        const relPath = (state.env?.relativePath || '').replace(/^\/+/, '');
        const isFullBook = relPath === 'full_book.md' || relPath === 'en/full_book.md';

        for (let i = 0; i < tokens.length; i++) {
          const tok = tokens[i];

          // 0. Print pagination & web-only nav cleanup (Korean & English full_book.md)
          if (isFullBook && tok.type === 'heading_open' && i + 1 < tokens.length) {
            const headingText = (tokens[i + 1].content || '').trim();
            const isMajorSection =
              (tok.tag === 'h2' &&
                (/^(?:서문|Preface)(?:\.|\s|$)/i.test(headingText) ||
                  /^(?:차례|(?:Table of )?Contents)$/i.test(headingText))) ||
              (tok.tag === 'h1' &&
                /^(?:(?:10|[1-9])장\.|부록(?:\s*\d+)?\.|Chapter\s+(?:10|[1-9])\.|Appendix(?:\s*\d+)?\.)/i.test(
                  headingText
                ));

            if (isMajorSection) {
              tok.attrJoin('class', 'print-chapter-start');
              if (i > 0 && tokens[i - 1].type === 'hr') {
                tokens[i - 1].attrJoin('class', 'no-print');
              }
            }
          }

          if (tok.type === 'paragraph_open' && i + 1 < tokens.length) {
            const navText = (tokens[i + 1].content || '').trim();
            if (/^\[(?:←\s*(?:이전|Previous):|(?:다음|Next):|Back to Contents)/i.test(navText)) {
              tok.attrJoin('class', 'no-print book-web-nav-line');
              if (i > 0 && tokens[i - 1].type === 'hr') {
                tokens[i - 1].attrJoin('class', 'no-print');
              }
              if (
                i + 3 < tokens.length &&
                tokens[i + 2].type === 'paragraph_close' &&
                tokens[i + 3].type === 'hr'
              ) {
                tokens[i + 3].attrJoin('class', 'no-print');
              }
            }
          }

          // 1. Classify epigraphs & editorial callout quotes
          if (tok.type === 'blockquote_open') {
            let depth = 1;
            let combinedText = '';
            for (let j = i + 1; j < tokens.length && depth > 0; j++) {
              if (tokens[j].type === 'blockquote_open') depth++;
              else if (tokens[j].type === 'blockquote_close') depth--;
              else if (depth === 1 && tokens[j].type === 'inline') {
                combinedText += tokens[j].content + '\n';
              }
            }

            const trimmed = combinedText.trim();
            if (
              /실행의 땀방울.*넘기되|일의 실행.*위임하되|Hand the sweat of execution to the machine/i.test(
                trimmed
              )
            ) {
              tok.attrJoin('class', 'callout-epigraph');
            } else if (/핵심 요약|이 장의 핵심|Chapter Summary|Key Takeaway/i.test(trimmed)) {
              tok.attrJoin('class', 'callout-box callout-summary');
            }
          }

          // 2. Style figure paragraphs & italic captions (`*그림 X-Y. ...*` / `*Figure X-Y. ...*`)
          if (tok.type === 'paragraph_open' && i + 1 < tokens.length) {
            const inlineTok = tokens[i + 1];
            if (inlineTok.type === 'inline' && inlineTok.children) {
              const imgChildren = inlineTok.children.filter((c) => c.type === 'image');
              if (imgChildren.length > 0) {
                tok.attrJoin('class', 'book-figure-frame');
                for (const imgTok of imgChildren) {
                  imgTok.attrSet('loading', 'lazy');
                  imgTok.attrSet('decoding', 'async');
                  const srcAttr = imgTok.attrGet('src') || '';
                  if (srcAttr.includes('cover')) {
                    imgTok.attrSet('width', '1200');
                    imgTok.attrSet('height', '1600');
                  } else if (srcAttr.includes('ch0')) {
                    imgTok.attrSet('width', '1536');
                    imgTok.attrSet('height', '1024');
                  } else if (srcAttr.includes('fig') || srcAttr.includes('diag')) {
                    imgTok.attrSet('width', '1536');
                    imgTok.attrSet('height', '1536');
                  }
                }
              } else if (
                /^\*(?:서문\s*그림\.|Preface\s*Figure\.|(?:그림|표|Figure|Fig\.)\s*[0-9A-Za-z-]+)/i.test(
                  inlineTok.content.trim()
                )
              ) {
                tok.attrJoin('class', 'book-figure-caption');
              }
            }
          }
        }
      });
    },
  },

  locales: {
    root: {
      label: '한국어',
      lang: 'ko-KR',
      title: 'AI 에이전트 위임 플레이북',
      titleTemplate: ':title — AI 에이전트 위임 플레이북',
      description:
        '설명할 시간에 내가 하고 말던 습관을 버리고 진짜 내 시간을 되찾는 첫 위임의 기록. 3부 10장·16만 자·서른네 묶음의 실제 실패와 돌파 사례로 읽는 디지털 단행본.',
      themeConfig: {
        siteTitle: 'AI 에이전트 위임 플레이북',

        nav: [
          { text: '표지', link: '/' },
          { text: '서문', link: '/preface' },
          {
            text: '전체 목차 (10장)',
            items: [
              { text: '서문 · 왜 일 잘하던 사람일수록 더 지치는가', link: '/preface' },
              { text: '1장 · "설명할 시간에 내가 하고 말지"', link: '/01_do_it_myself_trap' },
              { text: '2장 · "그냥 알아서 정리해 줘"의 배신', link: '/02_alien_intern_briefing' },
              { text: '3장 · "사고 나면 시말서는 제 이름으로 쓰잖아요"', link: '/03_safe_first_step' },
              { text: '4장 · "다 끝났습니다"라는 정중한 거짓말', link: '/04_last_one_second_check' },
              { text: '5장 · 새벽 1시, 초록불 아래 타버린 6,500만 원', link: '/05_overnight_brakes' },
              { text: '6장 · "당신이 전적으로 옳습니다"의 늪', link: '/06_compounding_notes' },
              { text: '7장 · "한 놈에게 다 시키지 마라"', link: '/07_multi_agent_orchestration' },
              { text: '8장 · "팀장님, 이거 AI가 쓴 건가요?"', link: '/08_team_delegation_culture' },
              { text: '9장 · 월요일부터 금요일까지 — 다섯 직군 실전 해부', link: '/09_five_roles_in_practice' },
              { text: '10장 · 그래도 이 문장만큼은 직접 써라', link: '/10_human_last_line' },
              { text: '부록 1 · 사례 출처 노트 & 지시 문장 21선', link: '/appendix_references' },
              { text: '부록 2 · 책상 옆 실전 도구함 (체크리스트·템플릿·처방표)', link: '/appendix_toolkit' },
            ],
          },
          { text: '전 권 통독', link: '/full_book' },
          { text: '종이책 보기', link: '/reader' },
        ],

        sidebar: [
          {
            text: '시작하기',
            items: [
              { text: '표지 (Book Cover)', link: '/' },
              { text: '서문. 왜 일 잘하던 사람일수록 더 지치는가', link: '/preface' },
            ],
          },
          {
            text: '1부 · 내 손에서 일을 떼어내는 법',
            items: [
              { text: '1장. "설명할 시간에 내가 하고 말지"', link: '/01_do_it_myself_trap' },
              { text: '2장. "그냥 알아서 정리해 줘"의 배신', link: '/02_alien_intern_briefing' },
              { text: '3장. "사고 나면 시말서는 제 이름으로 쓰잖아요"', link: '/03_safe_first_step' },
              { text: '4장. "다 끝났습니다"라는 정중한 거짓말', link: '/04_last_one_second_check' },
            ],
          },
          {
            text: '2부 · 밤새 굴리고 복리로 키우는 법',
            items: [
              { text: '5장. 새벽 1시, 초록불 아래 타버린 6,500만 원', link: '/05_overnight_brakes' },
              { text: '6장. "당신이 전적으로 옳습니다"의 늪', link: '/06_compounding_notes' },
              { text: '7장. "한 놈에게 다 시키지 마라"', link: '/07_multi_agent_orchestration' },
            ],
          },
          {
            text: '3부 · 혼자를 넘어 팀과 일상의 실전으로',
            items: [
              { text: '8장. "팀장님, 이거 AI가 쓴 건가요?"', link: '/08_team_delegation_culture' },
              { text: '9장. 월요일부터 금요일까지 — 다섯 직군 실전 해부', link: '/09_five_roles_in_practice' },
              { text: '10장. 그래도 이 문장만큼은 직접 써라', link: '/10_human_last_line' },
            ],
          },
          {
            text: '부록 및 합본',
            items: [
              { text: '부록 1. 사례 출처 노트 & 지시 문장 21선', link: '/appendix_references' },
              { text: '부록 2. 책상 옆 실전 도구함 (체크리스트·템플릿·처방표)', link: '/appendix_toolkit' },
              { text: '전 권 통독 합본', link: '/full_book' },
            ],
          },
        ],

        outline: {
          level: [2, 3],
          label: '이 장의 흐름',
        },

        docFooter: {
          prev: '이전 장',
          next: '다음 장',
        },

        returnToTopLabel: '맨 위로 이동',
        sidebarMenuLabel: '도서 목차',
        darkModeSwitchLabel: '테마 전환',
        lightModeSwitchTitle: '라이트 모드(종이 테마)로 전환',
        darkModeSwitchTitle: '다크 모드로 전환',
        langMenuLabel: '언어 선택',
      },
    },

    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'AI Agent Delegation Playbook',
      titleTemplate: ':title — AI Agent Delegation Playbook',
      description:
        'Breaking the "It\'s Faster If I Just Do It Myself" Habit and Reclaiming Your Real Work. A 3-part, 10-chapter digital book built on 34 real-world delegation case bundles and 20 implementation blueprints.',
      themeConfig: {
        siteTitle: 'AI Agent Delegation Playbook',

        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Preface', link: '/en/preface' },
          {
            text: 'Chapters (10)',
            items: [
              { text: 'Preface · Why High Performers Burn Out Fastest', link: '/en/preface' },
              { text: 'Ch 1 · "It\'s Faster If I Just Do It Myself"', link: '/en/01_do_it_myself_trap' },
              { text: 'Ch 2 · "Just Clean This Up for Me"', link: '/en/02_alien_intern_briefing' },
              { text: 'Ch 3 · "My Name Goes on the Incident Report"', link: '/en/03_safe_first_step' },
              { text: 'Ch 4 · "All Done" and Other Polite Lies', link: '/en/04_last_one_second_check' },
              { text: 'Ch 5 · 1 A.M., Green Lights, and $47,000 Gone', link: '/en/05_overnight_brakes' },
              { text: 'Ch 6 · "You\'re Absolutely Right"', link: '/en/06_compounding_notes' },
              { text: 'Ch 7 · "Don\'t Ask One Agent to Do Everything"', link: '/en/07_multi_agent_orchestration' },
              { text: 'Ch 8 · "Boss, Did AI Write This?"', link: '/en/08_team_delegation_culture' },
              { text: 'Ch 9 · Monday Through Friday — Five Real Roles', link: '/en/09_five_roles_in_practice' },
              { text: 'Ch 10 · Write This Sentence Yourself', link: '/en/10_human_last_line' },
              { text: 'Appendix 1 · Source Notes & 21 Prompts', link: '/en/appendix_references' },
              { text: 'Appendix 2 · Desk-Side Field Toolkit', link: '/en/appendix_toolkit' },
            ],
          },
          { text: 'Full Book', link: '/en/full_book' },
          { text: 'Paper Book', link: '/en/reader' },
          { text: 'Toolkit', link: '/en/appendix_toolkit' },
        ],

        sidebar: [
          {
            text: 'Getting Started',
            items: [
              { text: 'Book Cover', link: '/en/' },
              { text: 'Preface. Why High Performers Burn Out Fastest', link: '/en/preface' },
            ],
          },
          {
            text: 'Part I · Taking Your Hands Off the Keyboard',
            items: [
              { text: 'Ch 1. "It\'s Faster If I Just Do It Myself"', link: '/en/01_do_it_myself_trap' },
              { text: 'Ch 2. "Just Clean This Up for Me"', link: '/en/02_alien_intern_briefing' },
              { text: 'Ch 3. "My Name Goes on the Incident Report"', link: '/en/03_safe_first_step' },
              { text: 'Ch 4. "All Done" and Other Polite Lies', link: '/en/04_last_one_second_check' },
            ],
          },
          {
            text: 'Part II · Running Overnight & Compounding Judgment',
            items: [
              { text: 'Ch 5. 1 A.M., Green Lights, and $47,000 Gone', link: '/en/05_overnight_brakes' },
              { text: 'Ch 6. "You\'re Absolutely Right"', link: '/en/06_compounding_notes' },
              { text: 'Ch 7. "Don\'t Ask One Agent to Do Everything"', link: '/en/07_multi_agent_orchestration' },
            ],
          },
          {
            text: 'Part III · Teams, Roles & the Human Line',
            items: [
              { text: 'Ch 8. "Boss, Did AI Write This?"', link: '/en/08_team_delegation_culture' },
              { text: 'Ch 9. Monday Through Friday — Five Real Roles', link: '/en/09_five_roles_in_practice' },
              { text: 'Ch 10. Write This Sentence Yourself', link: '/en/10_human_last_line' },
            ],
          },
          {
            text: 'Appendices & Complete Edition',
            items: [
              { text: 'Appendix 1. Source Notes & 21 Prompts', link: '/en/appendix_references' },
              { text: 'Appendix 2. Desk-Side Field Toolkit', link: '/en/appendix_toolkit' },
              { text: 'Full Book (Complete Edition)', link: '/en/full_book' },
            ],
          },
        ],

        outline: {
          level: [2, 3],
          label: 'On this page',
        },

        docFooter: {
          prev: 'Previous',
          next: 'Next',
        },

        returnToTopLabel: 'Back to top',
        sidebarMenuLabel: 'Contents',
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light paper theme',
        darkModeSwitchTitle: 'Switch to dark theme',
        langMenuLabel: 'Change language',
      },
    },
  },

  themeConfig: {
    socialLinks: [
      { icon: 'github', link: 'https://github.com/deep-diver/delegationPlayBook' },
    ],

    search: {
      provider: 'local',
      options: {
        detailedView: true,
        _render(src, env, md) {
          const rel = (env.relativePath || '').replace(/^\/+/, '');
          if (rel === 'full_book.md' || rel === 'reader.md' || rel === 'en/full_book.md' || rel === 'en/reader.md') {
            return '';
          }
          if (env.frontmatter?.search === false) return '';
          return md.render(src, env);
        },
        miniSearch: {
          options: {
            tokenize: (text: string) => {
              const normalized = text.normalize('NFC').toLowerCase();
              const rawMatches = normalized.match(/[a-z0-9_.-]+|[가-힣]+/g) || [];
              const tokens = new Set<string>();
              const josaRe =
                /(은|는|이|가|을|를|의|에|에서|으로|로|과|와|도|만|까지|부터|이란|란|이며|며|이고|고)$/;

              for (const word of rawMatches) {
                if (!word) continue;
                tokens.add(word);
                if (/^[가-힣]+$/.test(word) && word.length >= 2) {
                  const stripped = word.replace(josaRe, '');
                  if (stripped.length >= 2) tokens.add(stripped);
                  for (let len = 2; len <= 3; len++) {
                    for (let i = 0; i <= word.length - len; i++) {
                      tokens.add(word.slice(i, i + len));
                    }
                  }
                } else if (word.includes('.') || word.includes('_') || word.includes('-')) {
                  for (const part of word.split(/[._-]+/)) {
                    if (part.length >= 2) tokens.add(part);
                  }
                }
              }
              return Array.from(tokens);
            },
          },
          searchOptions: {
            prefix: true,
            fuzzy: 0.15,
            combineWith: 'AND',
            boost: { title: 4, titles: 2.5, text: 1 },
            tokenize: (query: string) => {
              const normalized = query.normalize('NFC').toLowerCase();
              const words = normalized.match(/[a-z0-9_.-]+|[가-힣]+/g) || [];
              const josaRe =
                /(은|는|이|가|을|를|의|에|에서|으로|로|과|와|도|만|까지|부터|이란|란)$/;
              return words.map((w) => {
                if (/^[가-힣]{3,}$/.test(w)) {
                  const stripped = w.replace(josaRe, '');
                  return stripped.length >= 2 ? stripped : w;
                }
                return w;
              });
            },
          },
        },
        translations: KO_SEARCH_TRANSLATIONS,
        locales: {
          root: {
            translations: KO_SEARCH_TRANSLATIONS,
          },
          en: {
            translations: EN_SEARCH_TRANSLATIONS,
          },
        },
      },
    },
  },
});
