import type { ArchBlueprint } from './archTypes';

export const blueprintsPart1: ArchBlueprint[] = [
  {
    id: 'ch01-mail-triage',
    chapter: 1,
    caseRef: '1.3절 · 문과 마케터의 아침 메일 분류와 80점 주간 보고서',
    title: '메일 트리아지 & 80점 주간 보고서 반자동 파이프라인',
    teaser: '한국식 인사치레 오판 없이 실제 후속 조치 건만 추리고, 주간 보고서 뼈대를 아침 커피 전에 차려 놓는 구조',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 읽기 수합',
        title: '신규 메일·주간 지표 수집',
        detail: '수신함 미열람 건 및 주간 성과 시트 로드',
        protocol: 'Read-Only OAuth / MCP',
        tone: 'neutral',
      },
      {
        step: '02 의도 필터',
        title: '사교성 인사치레 분리',
        detail: '명시적 요청·문의·환불 신호만 구조화 추출',
        protocol: 'JSON Schema FSM',
        tone: 'ai',
      },
      {
        step: '03 초안 조합',
        title: '80점 요약·보고서 뼈대 생성',
        detail: '고정 프리픽스 캐시 위에서 빈칸만 배치',
        protocol: 'Prompt Caching Prefix',
        tone: 'ai',
      },
      {
        step: '04 반자동 격리',
        title: '개인 알림 채널·초안함 적재',
        detail: '외부 자동 회신 차단 및 내부 DM 전송',
        protocol: 'No-Send Tool Allowlist',
        tone: 'gate',
      },
      {
        step: '05 편집 마감',
        title: '10분 눈 검수 및 수동 발송',
        detail: '수치·어조 최종 보정 후 사람이 직접 발송',
        protocol: 'Human Final Sign-off',
        tone: 'human',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '외부 발송 권한을 뺀 채 이벤트 감지 → 구조화 분류 → 개인 메신저 브리핑 및 80점 보고서 초안 적재로 잇는다.',
        tools: [
          'Google Workspace Studio (Gemini Skills)',
          'ChatGPT Dots (Activity View)',
          'Grok Bot 1.0 (이벤트 트리거 · Team Bots)',
          'n8n (MCP Client) / Make (Maia)',
          '1단계 사내 보안 AI 복붙 루틴',
        ],
        howItWorks: [
          'Google Workspace Studio 플로우나 n8n·Make(Maia)에서 신규 메일 도착 이벤트를 받아 Gemini Skills 또는 AI 분류 노드로 넘기되, 인사치레 제외 규칙을 통과한 후속 조치 건만 Slack·Teams 개인 DM으로 발송한다.',
          '상시 자율 에이전트인 ChatGPT Dots나 Grok Bot 1.0을 쓸 때는 주간 광고·운영 시트를 읽어 고정 보고서 양식에 80점 초안만 채워 두게 하고, 대외 발송 앞에서는 결정 장벽 승인과 Activity View 실시간 관제를 유지한다.',
          '외부 연동이 차단된 사내 보안망(1단계)에서는 오전 9시에 미처리 메일 10통 본문을 복사해 사내 대화창에 한 번에 붙여 넣고, 인사치레 제외 고정 지시문으로 1분 만에 후속 조치 표와 답장 뼈대를 뽑아 수동 반영한다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: '읽기 전용 MCP와 문법 제약 디코딩(FSM)으로 분류 스키마를 강제하고, 프롬프트 캐싱으로 반복 트리아지 비용을 90% 절감한다.',
        tools: [
          'Claude Code / OpenAI Codex / Gemini CLI',
          'Streamable HTTP 읽기 전용 MCP',
          'Constrained Decoding (JSON Schema FSM)',
          'KV-Cache 고정 Prefix 설계',
          'OpenTelemetry GenAI 트레이싱',
        ],
        howItWorks: [
          '에이전트 하네스(Claude Code /schedule, OpenAI Codex, Gemini CLI)에 조회 스코프만 바인딩된 메일·시트 MCP 서버를 연결해, 원본 변경이나 외부 전송 도구 자체가 도구 목록에 노출되지 않도록 격리한다.',
          '출력 JSON Schema를 유한 상태 기계(FSM)로 컴파일해 로짓을 마스킹하는 Constrained Decoding으로 필수 키(action_required, due_date, evidence_quote)와 한국어 사교성 종결어("조만간 뵙죠") 네거티브 분류를 수학적으로 보장한다.',
          'Tools → System → Few-shot 상단 프리픽스를 바이트 단위로 고정하고 변동 메일 본문과 실행 시각은 메시지 말미에만 추가(Append-only)해 KV 프롬프트 캐시 적중률을 극대화한다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '수신함·시트 조회 전용 스코프(gmail.readonly, spreadsheets.readonly)만 바인딩하고 외부 발송 도구는 MCP 게이트웨이 허용 목록에서 물리적으로 배제한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: 'JSON Schema FSM 로짓 마스킹(strict: true)으로 분류 열거형(enum) 이탈을 차단하고, 판단 근거가 된 원문 발췌 문자열(evidence_quote) 첨부를 강제한다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: '시스템 프롬프트 상단의 동적 타임스탬프를 제거해 캐시 파괴(비용 10배 급증)를 막고, OAuth 토큰 만료 침묵 장애에 대비해 에러 웹훅과 역방향 하트비트 감시를 쌍으로 건다.',
      },
    ],
    topology: `[수신함·주간 시트] ──(Read-Only OAuth / MCP)──▶ [고정 Prefix 캐시]
                                                        │
                                             [JSON Schema FSM 분류]
                                                        │
      ┌───(사교성 인사치레)───┴───(명시적 요청·수치 추출)───┐
      ▼                                                      ▼
[아카이브·제외]                         [개인 DM 알림 + 80점 초안함]
                                                             │
                                                             ▼
                                           [인간 편집자 10분 검수·발송]`,
    invariants: [
      '100점 무인 발송 대신 80점 초안 생성 + 인간 10분 편집으로 목표치를 고정해 프롬프트 수정 늪을 차단한다.',
      '모호한 행간 추론을 막기 위해 날짜·금액·자료 요청이나 신규 의뢰·환불 조짐 같은 명시적 신호가 있을 때만 후속 조치로 통과시킨다.',
      '복잡한 전체 파이프라인을 한 번에 잇지 않고 수신 감지 → 메신저 알림 → 조건 분기 순으로 한 마디씩 검증하며 연결한다.',
    ],
    gotcha: '외부 광고·메일 API의 OAuth 리프레시 토큰은 주말이나 비밀번호 변경 시 만료되어 조용히 수집이 멈추므로, 반드시 워크플로 에러 핸들러와 외부 생존 감시(Heartbeat) 핑을 함께 연결해 두어야 한다.',
  },
  {
    id: 'ch01-workslop-gate',
    chapter: 1,
    caseRef: '도입부 & 1.4절 · 워크슬롭 수습 지옥과 3분 폐기선',
    title: '워크슬롭 차단용 뼈대 선행(Outline-First) 2단계 생성 게이트',
    teaser: '처음부터 10장짜리 그럴듯한 괴물 문서를 뽑지 못하게 잠그고, 3분 안에 전제 오류를 걸러내는 검문소',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 분량 봉쇄',
        title: '서술형 장문 생성 잠금',
        detail: '1차 출력 상한을 15줄 개조식으로 제한',
        protocol: 'Plan Mode / PreToolUse',
        tone: 'gate',
      },
      {
        step: '02 골조 도출',
        title: '핵심 전제·근거·목차 생성',
        detail: '결론 수치·가정·미확인 빈칸만 추출',
        protocol: 'Outline JSON Schema',
        tone: 'ai',
      },
      {
        step: '03 3분 검문',
        title: '전제 승인 또는 즉시 폐기',
        detail: '논리 축 이탈 시 미련 없이 세션 폐기',
        protocol: 'MCP Apps (SEP-1865 ui://)',
        tone: 'human',
      },
      {
        step: '04 본문 확장',
        title: '승인된 골조 위 초안 집필',
        detail: '확정된 뼈대 범위 안에서만 문단 생성',
        protocol: 'Section-Scoped Generation',
        tone: 'ai',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '프로젝트 지침이나 재사용 스킬에 2턴 수문 규칙을 심어, 내가 뼈대를 승인하기 전에는 긴 서술형 문단을 쓰지 못하게 막는다.',
        tools: [
          'Claude Projects / Claude Cowork',
          'ChatGPT Projects',
          'Gemini Skills (SKILL.md 인라인 호출)',
          '2-턴 뼈대 승인 지침',
        ],
        howItWorks: [
          '프로젝트 맞춤 지침이나 Gemini Skills(SKILL.md) 첫머리에 "모든 기획·보고서 요청 시 1차 응답에서는 서술형 본문을 생략하고 핵심 전제 3가지·절별 한 줄 결론·확인 필요한 빈칸 숫자만 15줄 이내로 제시해 승인을 대기하라"고 고정한다.',
          '올라온 15줄 뼈대를 3분 동안 훑어보며 사실 전제나 논리 방향이 어긋났다면 부분 수정을 반복하지 않고 즉시 새 세션을 열어 전제를 다시 준다.',
          'Claude Cowork 등에 다단계 문서 작업을 맡길 때도 1단계 개요 아티팩트 승인 후 2단계 본문 집필로 넘어가도록 지시해 80/20 매몰비용 늪을 원천 예방한다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: '읽기 전용 Plan Mode와 PreToolUse 하드 차단 훅으로 승인 전 대량 쓰기를 봉쇄하고, MCP Apps 카드로 3분 원클릭 검문을 수행한다.',
        tools: [
          'Claude Code / Grok Build Plan Mode',
          'PreToolUse Hook (exit code 2 차단)',
          'Constrained Decoding 2단계 스키마',
          'MCP Apps (SEP-1865 ui:// 승인 카드)',
        ],
        howItWorks: [
          '장문 보고서 생성이나 다중 파일 변경 시작 시 에이전트를 읽기 전용 Plan Mode로 진입시켜 관련 자료만 탐색한 뒤 전제·목차·근거 매핑이 담긴 1페이지 스펙만 출력하게 강제한다.',
          '계획 승인 플래그가 세팅되기 전에는 파일 생성·수정 도구 호출 시 PreToolUse 라이프사이클 훅이 결정론적 하드 차단 코드(exit code 2)를 반환해 장문 워크슬롭 양산을 런타임에서 막는다.',
          '호스트 화면 내 격리된 MCP Apps(SEP-1865) ui:// 카드에서 전제 항목별 승인·제외를 3분 안에 체크해 넘기고, 전제 축이 틀렸다면 오염된 세션을 즉시 폐기하고 재시작한다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '1단계 계획 단계에서는 파일시스템·문서 저장소 쓰기 도구를 PreToolUse(exit code 2)로 물리 차단하고 순수 읽기·탐색만 허용한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: '1차 출력 계약을 핵심 가정 3항목(assumptions), 절별 주장(section_claims), 미확인 근거(missing_facts) 스키마로 고정해 미사여구가 빈약한 논리를 가리지 못하게 강제한다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: '3분 검문에서 핵심 전제 오류가 확인되면 후속 교정 프롬프트를 누적하지 않고 세션을 즉시 종료해 토큰 낭비와 어텐션 오염을 동시에 끊는다.',
      },
    ],
    topology: `[업무 요청 투입] ──▶ [1단계: Plan Mode + 15줄 뼈대 FSM]
                                  │
        ┌─────────────────────────┴───────────────────────┐
        ▼ (전제 축 이탈: 3분 폐기)        ▼ (MCP App ui:// 승인)
 [세션 즉시 파기·재설계]          [쓰기 잠금 해제 (PreToolUse)]
                                                 │
                                                 ▼
                                    [2단계: 승인 골조 내 본문 생성]`,
    invariants: [
      '논리 골조 검증(인간 3분)과 문장 살 붙이기(기계 1분) 사이에 반드시 멈춤 수문을 두어야 수습 시간이 생성 시간을 역전하지 않는다.',
      '전제가 틀린 초안은 고쳐 쓰는 비용이 새로 뽑는 비용보다 언제나 크므로, 3분 안에 핵심 축이 틀렸으면 즉시 세션을 버린다.',
      '동료에게서 넘어온 AI 초안 역시 핵심 사실 3줄과 결정 선택지 요약을 먼저 역요청해 검증 책임이 하류로 전가되는 것을 막는다.',
    ],
    gotcha: '1차 뼈대 확인 단계에서 참고 파일을 수십 개 한꺼번에 첨부하면 뼈대 자체가 장황해지므로, 1단계에서는 핵심 목표와 제약 조건만 간결히 주고 본문 확장 단계에서 세부 자료를 결합하는 편이 빠르다.',
  },
  {
    id: 'ch02-reverse-interview',
    chapter: 2,
    caseRef: '2.2절 · 알렉스 리버만과 하퍼 리드의 역방향 인터뷰 & 탐색형 소거법',
    title: '역방향 인터뷰(Spec Interview) & 소거법 탐색 워크플로',
    teaser: '한 줄 지시의 평균값 추측을 막고, 인터뷰 세션과 집필 세션을 분리해 내 머릿속 암묵지를 끌어내는 구조',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 거친 착상',
        title: '2~5줄 초기 의도 투입',
        detail: '백지 매뉴얼 대신 거친 목표만 전달',
        protocol: 'Raw Intent Seed',
        tone: 'human',
      },
      {
        step: '02 역방향 취재',
        title: '결정적 분기점 1문항씩 질문',
        detail: '3~5문항 상한으로 숨은 제약 조건 역추적',
        protocol: 'MCP Elicitation (Form)',
        tone: 'ai',
      },
      {
        step: '03 소거법 분기',
        title: '극단 3안 비교 및 오답 제거',
        detail: '전례 없는 탐색 과제는 선택지 소거로 확정',
        protocol: 'Contrastive Option Schema',
        tone: 'human',
      },
      {
        step: '04 명세 응축',
        title: '문답 잡음 뺀 1쪽 명세 추출',
        detail: '합의된 목적·독자·제약·구조만 동결',
        protocol: 'Frozen Spec Artifact',
        tone: 'gate',
      },
      {
        step: '05 세션 분리 실행',
        title: '깨끗한 창에서 본문 생성',
        detail: '확정 명세만 넘겨 초기 추측 잔재 제거',
        protocol: 'Clean Context Handoff',
        tone: 'ai',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '재사용 스킬로 질문 3~5개만 먼저 받아 구두나 단답으로 답한 뒤, 정제된 1쪽 요약 명세만 깨끗한 새 창으로 옮긴다.',
        tools: [
          'Gemini Skills (역방향 인터뷰 스킬)',
          'Claude Projects / ChatGPT Projects',
          '모바일 실시간 음성 대화 모드',
          '극단 3안 소거법 프롬프트',
        ],
        howItWorks: [
          'Gemini에서 / 또는 @로 역방향 인터뷰 Skill을 인라인 호출하거나 대화창에 지시문을 넣어, 본문 작성 전 과제의 구조를 가르는 핵심 질문 3~5개만 한 번에 하나씩 묻게 한다.',
          '나조차 기준이 막막한 신사업·신규 기획이라면 질문 대신 보수적 안·공격적 안·최소 비용 안 세 갈래 극단적 선택지를 먼저 깔게 한 뒤 마음에 안 드는 요소를 지워 나가며 내 기준을 찾는다.',
          '문답이 끝나면 합의된 목표·타깃·제외 조건·단락 구성을 1페이지 명세서로만 요약하게 한 뒤, 그 명세서를 복사해 깨끗한 새 대화창에 붙여 넣어 본초안을 생성한다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: 'MCP Elicitation 폼과 Agent Skills로 요구사항 명세 아티팩트를 디스크에 동결한 뒤, 컨텍스트를 비운 새 세션에서 실행한다.',
        tools: [
          'MCP Elicitation (elicitation/create Form)',
          'Agent Skills 오픈 표준 (SKILL.md)',
          'Claude Code / OpenAI Codex / Antigravity',
          'AGENTS.md + 스펙 세션 핸드오프',
        ],
        howItWorks: [
          'AAIF 표준 SKILL.md로 정의된 인터뷰 스킬을 호출하고, 누락된 결정 변수는 MCP Elicitation(Form Mode)의 JSON Schema 입력 폼으로 띄워 모호한 기본값 추측 없이 사용자의 명시적 선택(accept)을 수집한다.',
          '수렴된 요구사항·제약 조건·합격 기준을 작업 폴더 내 정형 명세 파일로 기록하고 탐색 세션을 즉시 종료해 문답 과정의 노이즈를 버린다.',
          '새 에이전트 세션을 띄워 루트 AGENTS.md 헌법과 방금 동결한 명세 파일만 깨끗한 컨텍스트 윈도우로 읽어 들여 오염 없는 일발 생성을 수행한다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '탐색·취재 세션과 실제 생성·구현 세션의 컨텍스트 윈도우를 물리적으로 분리해 인터뷰 중 기각된 가정이 최종 결과물에 스며드는 현상을 차단한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: 'MCP Elicitation JSON Schema 폼으로 목적·독자·범위·성공 지표 중 비어 있는 필수 슬롯만 최대 5턴 이내로 질의해 명세 완결성을 보장한다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: '기준이 없는 탐색형 과제에서는 단일 초안 생성을 억제하고 상호 배타적 3안 비교 스키마를 먼저 출력해 인간의 인지적 고착(Anchoring)을 예방한다.',
      },
    ],
    topology: `[세션 A: 거친 착상] ──▶ [MCP Elicitation 역취재 / 극단 3안 소거]
                                        │
                                        ▼
                             [1쪽 확정 명세 아티팩트 동결]
                                        │ (세션 A 문답 컨텍스트 파기)
                                        ▼
                [세션 B: 깨끗한 컨텍스트 + AGENTS.md] ──▶ [초안·구현]`,
    invariants: [
      '질문 개수 상한(3~5문항)과 핵심 분기점 집중 조건을 걸어야 교과서적이고 뻔한 20문답 인터뷰 피로에 빠지지 않는다.',
      '전례 없는 탐색형 과제는 매끄러운 단일 초안부터 읽으면 인지적 고착(Anchoring)에 갇히므로 반드시 내 거친 메모나 극단 3안 소거법을 거친다.',
      '인터뷰 과정의 문답 기록과 실제 초안 생성 세션을 분리해야 기각된 가정이 최종 산출물을 오염시키지 않는다.',
    ],
    gotcha: '인터뷰가 끝난 바로 그 긴 대화창에서 곧장 최종 본문까지 쓰게 하면 초반에 기각했던 아이디어 조각이 다시 스며들기 쉬우므로, 확정된 1쪽 요약 명세만 새 창으로 옮겨 생성하는 습관이 품질을 크게 높인다.',
  },
  {
    id: 'ch02-voice-style-pipeline',
    chapter: 2,
    caseRef: '2.3~2.4절 · 헬렌 리 컵의 산책 음성 메모 + 옛 글 복제 & 데이터 비식별화',
    title: '음성 메모 → 비식별화 게이트 → 내 문체 복제 파이프라인',
    teaser: '두서없는 산책 독백을 사내 보안·기밀 유출 없이 내 고유 호흡과 결재자 기준이 살아 있는 초안으로 바꾸는 흐름',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 날것 수집',
        title: '산책 음성 메모·독백 녹음',
        detail: '두서없는 핵심 발상과 현장 판단 구술',
        protocol: 'Raw Voice Capture',
        tone: 'human',
      },
      {
        step: '02 로컬 전사',
        title: '음성을 원문 텍스트로 전사',
        detail: 'AI 윤문 없는 날것의 구술 기록 확보',
        protocol: 'On-Device Whisper STT',
        tone: 'neutral',
      },
      {
        step: '03 비식별화 게이트',
        title: '고객명·단가·기밀 가명 치환',
        detail: '학습 비활용 잠금 및 민감 수치 비율화',
        protocol: 'Local DLP / PII Scrubber',
        tone: 'gate',
      },
      {
        step: '04 문체 규칙 추출',
        title: '과거 합격본 3~5편 패턴 분석',
        detail: '문장 호흡·구성 규칙 및 반려 기준 결합',
        protocol: 'Static Prefix Caching',
        tone: 'ai',
      },
      {
        step: '05 맞춤 초안',
        title: '내 목소리 기반 초안 합성',
        detail: '추출된 문체 규칙 위에 음성 알맹이 배치',
        protocol: 'MCP Sampling / Rubric Check',
        tone: 'ai',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '음성 받아쓰기 원문과 3원칙으로 비식별화한 과거 대표 글 3~5편, 반려 패턴 5줄을 프로젝트·스킬에 묶어 재사용한다.',
        tools: [
          '스마트폰 음성 메모 / 클로바노트 / MacWhisper',
          'Google Workspace Studio (Ask NotebookLM)',
          'Claude Cowork / Claude Projects',
          'Gemini Skills (문체·반려 기준 스킬)',
        ],
        howItWorks: [
          '사내 승인 AI를 열거나 외부 대화창의 모델 학습 활용 옵션을 끄고, 과거 잘 쓴 글 3~5편에서 고객사명·실제 매출·단가·미공개 일정을 [A사]와 100 기준 상대 비율로 치환(또는 대외비 없는 공개 문안 선택)해 NotebookLM이나 Projects에 올려 둔다.',
          '내 문체 본보기 옆에 팀장·임원이나 주요 고객사의 단골 반려 패턴 5줄(첫 3줄 내 결론 수치 배치, 표는 3열 이내 등)을 함께 저장해 둔다.',
          '산책이나 이동 중 녹음한 음성 메모 원문을 넣고, Workspace Studio의 Ask NotebookLM이나 Claude Cowork로 내 문체 규칙과 반려 기준이 결합된 초안을 한 호흡에 뽑아낸다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: '온디바이스 음성 전사와 결정론적 PII·수치 마스킹 필터를 거친 뒤, 캐싱된 문체 레퍼런스 프리픽스 위에서 초안을 합성한다.',
        tools: [
          '로컬 Whisper.cpp / mlx-whisper (에어갭 STT)',
          '결정론적 DLP·PII 마스킹 파이프라인',
          'Prompt Caching 고정 문체 레퍼런스',
          'MCP Sampling (호스트 중앙 과금 통제)',
        ],
        howItWorks: [
          '음성 파일을 외부 클라우드로 전송하지 않고 내 기기 안에서 구동되는 Whisper.cpp 또는 mlx-whisper로 로컬 전사해 사내 DLP 규정과 클라이언트 NDA를 준수한다.',
          '전사 텍스트와 레퍼런스 문서가 모델 API로 나가기 직전 로컬 정규식·개체명(NER) 마스킹 게이트를 통과시켜 인명·법인명·계좌·단가 수치를 가명 토큰으로 자동 치환한다.',
          '비식별화된 합격본 3~5편과 결재자 채점 루브릭은 정적 시스템 프리픽스에 고정해 Prompt Caching 적중률을 확보하고, 하위 요약·교열은 MCP Sampling으로 호스트가 모델과 토큰 상한을 중앙 통제한다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '음성 전사와 고유명사·단가·계약 수치 가명화(Local DLP Scrubber)를 외부 네트워크 호출 이전 로컬 계층에서 완료해 기밀 원문 반출을 0바이트로 차단한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: '과거 합격본 3~5편의 평균 문장 길이·단락 전개·결론 방식과 결재자 반려 루브릭 5항목을 명시적 스타일 계약 스키마로 추출해 초안 생성 시 강제 대조한다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: '부피가 큰 과거 글 샘플 묶음을 캐시 브레이크포인트 앞단 정적 영역에 고정해 반복 집필 시 입력 토큰 비용을 90% 절감하고 응답 지연을 줄인다.',
      },
    ],
    topology: `[산책 음성 메모] ──▶ [로컬 Whisper 전사] ──▶ [DLP 가명·비율 치환]
                                                     │ (기밀 0 Byte)
[비식별 합격본 3~5편 + 반려 패턴] ──(Prefix 캐시)─┐  │
                                                  ▼  ▼
                                       [내 목소리 초안 + 루브릭 검수]`,
    invariants: [
      '추상적 형용사("친근하고 전문적으로") 열 줄보다 실제 내 손을 거친 완성본 3~5편(Show, Do Not Tell)이 훨씬 일관된 문체를 만든다.',
      '음성 전사 단계에서는 AI 자동 요약을 끄고 투박한 날것의 단어와 비유가 살아 있는 원문 전사본을 넘겨야 내 고유 관점이 죽지 않는다.',
      '고객사 이름만 지운 사내 보고서는 단가·전략 숫자로 인해 보안 사고가 되므로 반드시 수치 비율화 또는 공개 문안 기반 문체 추출 원칙을 지킨다.',
    ],
    gotcha: '성격이 전혀 다른 문서(예: 감성 에세이 2편과 딱딱한 재무 보고서 3편)를 한데 섞어 문체 규칙을 뽑게 하면 이도 저도 아닌 어색한 말투가 나오므로, 문서 갈래별로 대표 샘플 묶음을 나누어 주어야 한다.',
  },
  {
    id: 'ch03-draft-only-inbox',
    chapter: 3,
    caseRef: '3.2절 · 댄 쉬퍼 팀의 보내기 버튼 뽑아낸 임시보관함 대기',
    title: 'OAuth 2.1 최소 권한 기반 임시보관함 전용(Draft-Only) 메일 아키텍처',
    teaser: '프롬프트 당부에 기대지 않고 API 스코프·도구 해시 핀닝·Dual-LLM 계층에서 발송·삭제를 도려내는 격리 설계',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 최소 권한 열람',
        title: '수신함 읽기 전용 조회',
        detail: '수신자 귀속 단기 토큰으로 본문만 열람',
        protocol: 'OAuth 2.1 + RFC 8707',
        tone: 'neutral',
      },
      {
        step: '02 격리 파싱',
        title: '비신뢰 외부 본문 분리 요약',
        detail: '도구 권한 없는 격리 모델이 본문만 요약',
        protocol: 'CaMeL Quarantined LLM',
        tone: 'ai',
      },
      {
        step: '03 초안 적재',
        title: '임시보관함(Drafts) 초안 생성',
        detail: '미확정 일정·단가는 [확인 필요] 빈칸 유지',
        protocol: 'gmail.compose Only',
        tone: 'ai',
      },
      {
        step: '04 발송 하드락',
        title: 'Send·Delete 호출 원천 봉쇄',
        detail: '발송 스코프 배제 및 훅 레벨 강제 차단',
        protocol: 'PreToolUse (exit code 2)',
        tone: 'gate',
      },
      {
        step: '05 인간 결재',
        title: '30초 검토 후 수동 발송 클릭',
        detail: '사람 계정 화면에서만 최종 발송 버튼 작동',
        protocol: 'Human Outbound Gate',
        tone: 'human',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '1단계는 수동 복붙으로 물리적 격리를 확보하고, 상시 에이전트·노코드에서는 발송 노드를 빼고 임시보관함 생성과 승인 장벽만 켠다.',
        tools: [
          'ChatGPT Dots (발송 확인 장벽 · Activity View)',
          'Grok Bot 1.0 (Credential Vault · 결정 장벽)',
          'n8n / Make / Zapier (Create Draft 전용 노드)',
          '1단계 사내 채팅창 수동 복붙 격리',
        ],
        howItWorks: [
          '사내 보안망이나 입문 단계(1단계)에서는 메일함을 AI와 직접 연결하지 않고, 비식별화한 본문을 채팅창에 붙여 넣어 답장 초안만 받은 뒤 내 손으로 메일함에 옮겨 붙이는 것만으로 완벽한 발송 차단을 달성한다.',
          'n8n·Make·Zapier로 워크플로를 짤 때는 캔버스 전체에 Send Email이나 Delete Email 노드를 아예 올리지 않고 오직 Create Draft 노드만 배선해 외부 발송 경로 자체를 없앤다.',
          'ChatGPT Dots나 Grok Bot 1.0에 메일 정리를 맡길 때는 대외 발송·삭제 앞 결정 장벽(승인 전 정지)을 활성화하고, 오전·오후 하루 두 번 임시보관함을 열어 30초 눈 검토 후 내 손으로 발송을 누른다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: 'OAuth 2.1 리소스 바인딩, CaMeL Dual-LLM 인젝션 격리, 스키마 SHA-256 핀닝, PreToolUse(exit 2) 사중 잠금으로 폭주를 원천 봉쇄한다.',
        tools: [
          'OAuth 2.1 + RFC 8707 (gmail.compose 전용)',
          'CaMeL Dual-LLM 제어·데이터 흐름 분리',
          'MCP Tool Annotations + SHA-256 해시 핀닝',
          'PreToolUse Hook (exit code 2) & Cedar 정책',
        ],
        howItWorks: [
          'OAuth 2.1 + RFC 8707(Resource Indicators) 수신자 귀속 토큰에 gmail.readonly와 gmail.compose 스코프만 부여하고 gmail.send를 제외(Outlook은 Mail.Send 제외)해 치명적 삼중 결합(Lethal Trifecta)의 외부 전송 고리를 끊는다.',
          'Google DeepMind CaMeL 패턴에 따라 외부인이 보낸 이메일 본문 요약은 도구 호출 권한이 전혀 없는 격리 모델(Quarantined LLM)에만 맡겨 간접 프롬프트 인젝션이 실행 제어 흐름을 탈취하지 못하게 막는다.',
          '연결된 MCP 도구의 스키마·설명을 SHA-256 해시 핀닝해 Tool Poisoning / Rug-Pull 변조를 감지하고(비신뢰 서버의 readOnlyHint 단독 신뢰 금지), 허용 목록 외 호출 시 PreToolUse 훅이 exit code 2(exit 1 비차단 함정 주의)로 즉시 하드 차단한다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: 'OAuth 2.1 + RFC 8707로 토큰 수신자(aud)를 단일 MCP 서버에 귀속시키고 gmail.send 스코프를 제거해, 설령 모델이 탈취되어도 API 서버가 403 Forbidden으로 거부하게 잠근다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: 'CaMeL 출처 정책(Capability & Provenance)으로 사내 비공개 문서에서 유래한 문자열이 외부 수신자 초안으로 흘러가는 것을 검사하고 미확정 조건은 [확인 필요]로 비운다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: 'MCP 도구 설명 변조(Rug-Pull) 방지를 위해 승인 시점 스키마 SHA-256 핀닝을 강제하고, 정책 위반 시 PreToolUse 훅이 반드시 exit code 2(Fail-Closed)를 반환하도록 구성한다.',
      },
    ],
    topology: `[외부 수신 메일] ──▶ [Quarantined LLM (도구 권한 0 · 데이터만 추출)]
                                     │
                      (제어·데이터 분리 + SHA-256 핀닝)
                                     ▼
  [Privileged Agent + PreToolUse(exit 2)] ──(compose 전용)──▶ [임시보관함]
                                                                    │
                                                          [인간 30초 검토·발송]`,
    invariants: [
      '대화가 길어져 컨텍스트 압축이 일어나도 절대 깨지지 않는 안전장치는 프롬프트 금지문이 아니라 OAuth 스코프 제거와 훅 레벨 하드 차단뿐이다.',
      '확정되지 않은 일정·금액·약속 조건은 에이전트가 임의로 채우지 않고 눈에 띄는 빈칸 표식([확인 필요])으로 비워 두게 강제한다.',
      '샘플 메일 10통에서의 성공을 믿지 않고, 대량 수신함 연결 전 반드시 삭제·발송 권한이 물리적으로 꺼져 있는지 권한 화면부터 확인한다.',
    ],
    gotcha: '일부 올인원 메일 커넥터는 연결 시 읽기·초안·발송·삭제 통합 권한을 한꺼번에 요구하며, 비신뢰 MCP 서버의 readOnlyHint 어노테이션은 위조될 수 있으므로 반드시 호스트 Allowlist와 OAuth 스코프 화면을 직접 대조해야 한다.',
  },
  {
    id: 'ch03-readonly-briefing',
    chapter: 3,
    caseRef: '3.3절 · 다니엘 블룸의 읽기 전용 아침 브리핑 & 사내 약어 질문 쪽지',
    title: '읽기 전용 아침 브리핑 & 미확인 약어 질문 큐 파이프라인',
    teaser: '원본 업무 보드는 손대지 못하게 잠그고, 모르는 사내 은어는 지어내는 대신 질문 쪽지로 쌓아 똑똑해지는 구조',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 읽기 수집',
        title: '어제 회의록·메시지·할 일 열람',
        detail: '단일 무상태 엔드포인트로 변경분만 조회',
        protocol: 'Streamable HTTP MCP',
        tone: 'neutral',
      },
      {
        step: '02 용어 대조',
        title: '우선순위 기준·용어집 매칭',
        detail: '허용 경로 내 사내 약어 사전과 교차 대조',
        protocol: 'MCP Roots + Glossary',
        tone: 'ai',
      },
      {
        step: '03 환각 방어막',
        title: '미등록 약어·일정 추측 차단',
        detail: '불명확 용어는 하단 확인 질문 큐로 격리',
        protocol: 'Unknown-Term Quarantine',
        tone: 'gate',
      },
      {
        step: '04 아침 배달',
        title: '핵심 3건 + 질문 쪽지 브리핑',
        detail: '출근 시각에 맞춰 읽기 전용 요약본 전달',
        protocol: 'Read-Only Digest Push',
        tone: 'ai',
      },
      {
        step: '05 지식 환류',
        title: '30초 답변으로 용어집 갱신',
        detail: '내 짧은 답변이 다음 날 브리핑 사전에 반영',
        protocol: 'Glossary Diff Patch',
        tone: 'human',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '업무 보드와 캘린더를 읽기 전용으로만 엮어 아침 브리핑을 받고, 사내 약어 문서에 한 줄씩 답을 보태 도메인 정확도를 높인다.',
        tools: [
          'Google Workspace Studio (Ask Gemini · Ask NotebookLM)',
          'Grok Bot 1.0 (아침 스케줄 · Slack/Teams Team Bots)',
          'Zapier MCP / n8n (읽기 전용 토큰 연동)',
          '1단계 어제 메모 수동 복붙 브리핑',
        ],
        howItWorks: [
          'Google Workspace Studio에서 어제 회의록·일정과 NotebookLM에 넣어 둔 사내 용어집·우선순위 기준표를 매일 오전 8시 반에 Ask NotebookLM 스텝으로 교차 조회하게 구성한다.',
          '브리핑 양식을 [오늘 가장 먼저 착수할 핵심 과제 3건]과 [의미 확인이 필요한 사내 약어·미확정 일정 질문 3개] 두 칸으로 고정해 내 개인 채널에 읽기 전용으로 배달한다.',
          '1단계 일반 대화창 사용자라면 출근 직후 어제 회의 메모와 오늘 할 일 목록을 복사해 붙여 넣고 동일한 브리핑·질문 추출 지시문을 실행해 30분짜리 아침 결정 피로를 2분으로 줄인다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: 'Streamable HTTP 원격 MCP와 SELECT 전용 DB 롤, MCP Roots 경계를 결합해 변조 위험 없는 야간 배치 브리핑과 용어집 환류를 구현한다.',
        tools: [
          'Streamable HTTP MCP (Mcp-Session-Id)',
          'DB SELECT 전용 Role (RLS) & MCP Roots',
          'Claude Code /schedule / GitHub Actions 배치',
          'CaMeL 외부 텍스트 데이터 격리',
        ],
        howItWorks: [
          '과거 이중 상태 연결 대신 단일 엔드포인트 표준인 Streamable HTTP MCP 게이트웨이 뒤에 SELECT 전용 데이터베이스 계정(행 수준 보안 RLS 적용)만 연결하고, 로컬 파일 접근은 MCP Roots로 브리핑 폴더에만 한정한다.',
          '외부 고객 메시지나 미검증 텍스트가 포함된 피드는 CaMeL 데이터 격리 원칙에 따라 명령 해석 없이 순수 문자열로만 요약하고, 로컬 용어집에 없는 사내 약어는 unknown_terms_questions 배열로 강제 분리한다.',
          '실무자가 질문 큐에 한 줄 답변을 달면 용어집 사전 파일에 Diff 패치로 병합되어 다음 날 배치부터 동일 약어 환각이 영구히 사라진다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '데이터베이스 SELECT 전용 Role(INSERT·UPDATE·DELETE 권한 회수)과 MCP Roots URI 경계 선언으로 원본 업무 현황판 덮어쓰기를 시스템 레벨에서 원천 차단한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: '출력 스키마를 최우선 과제 배열(top_priorities)과 미확인 약어 배열(unknown_terms)로 분리해 미등록 은어·미확정 일정을 문맥으로 지어내는 환각 경로를 막는다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: 'Streamable HTTP MCP 단일 엔드포인트 앞단의 엔터프라이즈 API 게이트웨이에서 세션 재개(Mcp-Session-Id), 호출 감사 로그, 일일 토큰 상한을 일괄 통제한다.',
      },
    ],
    topology: `[회의록·일정] ──(SELECT 전용)──▶ [Streamable HTTP MCP 게이트웨이]
                                              │
                           [MCP Roots: 용어집 매칭 + CaMeL 격리]
                                              │
                ┌─────────────────────────────┴─────────────────┐
                ▼                                               ▼
     [오늘 최우선 착수 3건]                         [미확인 약어 질문 큐]
                                                                │
                                                   [30초 답변 → 용어집 패치]`,
    invariants: [
      '아침 브리핑 에이전트는 외부 발송도 원본 보드 덮어쓰기도 하지 않는 순수 읽기 전용이므로 시말서·클레임 위험이 정확히 0이다.',
      '모르는 약어를 그럴듯하게 넘겨짚지 않고 질문으로 빼내게 설계하면 초반 세팅이 가벼워도 시간이 갈수록 도메인 지식이 복리로 쌓인다.',
      '무엇이 중요한지 가르는 우선순위 기준표 자체의 갱신 책임은 기계에 넘기지 않고 언제나 사람이 직접 쥔다.',
    ],
    gotcha: '브리핑에 읽을 채널을 욕심내어 스무 개씩 한꺼번에 연결하면 정작 중요한 일정이 소음에 묻히므로, 처음에는 내 할 일 목록과 핵심 회의록 딱 두 곳만 연결해 15줄 이내 브리핑으로 시작해야 오래 유지된다.',
  },
  {
    id: 'ch04-offline-grid-verifier',
    chapter: 4,
    caseRef: '4.2절 · 조 차장의 407쪽 통짜 스캔본 → 서명란 68개 바둑판 → 애매한 2건 빨간불',
    title: '보안망 오프라인 예외 집중 바둑판(Exception-First UI) 검수 구조',
    teaser: '민감 문서를 외부 클라우드에 단 1바이트도 올리지 않고, 애매한 예외 2건만 상단 빨간불로 모아 1초에 판정하는 설계',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 무유출 설계',
        title: '빈 양식 구조만 말로 설명',
        detail: '실제 사내 서류 외부 업로드 0바이트 유지',
        protocol: 'Zero-Data Specification',
        tone: 'human',
      },
      {
        step: '02 에어갭 스캔',
        title: '사내 PC 오프라인 복합 탐지',
        detail: '여백·상단 띠·하단 구역 약한 신호 중첩',
        protocol: 'Seatbelt / Air-Gap Local',
        tone: 'neutral',
      },
      {
        step: '03 영역 절취',
        title: '표지 후보 68건 서명란 크롭',
        detail: '407쪽 전체 대신 판정 구역만 바둑판 배열',
        protocol: 'High-Recall ROI Crop',
        tone: 'neutral',
      },
      {
        step: '04 예외 상단화',
        title: '불확실 농도 2건 적색 격리',
        detail: '신뢰도 오름차순으로 애매한 건 최상단 고정',
        protocol: 'MCP Apps (SEP-1865 ui://)',
        tone: 'gate',
      },
      {
        step: '05 1초 판정',
        title: '사람 눈으로 최종 마감 확정',
        detail: '1시간 눈싸움을 1분 확인과 감사 증빙으로 전환',
        protocol: 'Immutable Audit Snapshot',
        tone: 'human',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '보안 PC에서도 별도 설치 없이 인터넷을 끈 웹 브라우저에서 열리는 단일 HTML 검수기나 대화창 예외 상단화 기법을 활용한다.',
        tools: [
          '오프라인 단일 HTML 검수기 (PDF.js + Canvas)',
          'Claude Cowork (로컬 폴더 문서 정리·대조)',
          '사내 보안 AI 채팅창 (예외 상단 추출)',
        ],
        howItWorks: [
          '실제 스캔 문서는 외부 AI에 절대 올리지 않고 "상단 검은 띠가 있는 표지의 우측 하단 서명란만 잘라 바둑판으로 보여주고 잉크 밀도가 낮은 칸을 맨 위에 빨간 테두리로 표시하는 단일 웹페이지 도구를 만들어 달라"고 빈 양식 구조만 설명해 코드를 받는다.',
          '생성된 단일 HTML 파일은 사내 PC 웹 브라우저에서 네트워크 연결 없이 로컬 메모리 안에서만 작동하므로 개인정보 유출이나 외부 프로그램 설치 차단 규정에 저촉되지 않는다.',
          '도구 제작 없이 오늘 당장 텍스트 문서를 검수할 때는 계약서 조항이나 고객 문의 30건을 사내 대화창에 넣고 표준 기준과 일치하는 건은 아래로 접어 둔 채 애매한 예외 2건만 원문 그대로 맨 위에 띄우게 한다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: '네트워크가 차단된 커널 샌드박스 안에서 로컬 비전 휴리스틱으로 고재현율 후보를 뽑고 MCP Apps 샌드박스 그리드 UI로 1초 결재한다.',
        tools: [
          'Python PyMuPDF (fitz) / pdfplumber + OpenCV',
          'MCP Apps (SEP-1865, ui:// 샌드박스 iframe)',
          '커널 네트워크 차단 (Seatbelt / Landlock)',
          '감사 증빙 해시·스냅샷 아카이브',
        ],
        howItWorks: [
          '아웃바운드 네트워크가 OS 커널(macOS Seatbelt 또는 Linux bubblewrap+Landlock)에서 완전히 차단된 로컬 샌드박스 안에서 상단 여백·헤더 농도·박스 좌표 등 복수의 약한 신호 점수를 합산해 표지 후보 68건을 빠짐없이(High Recall) 잡아낸다.',
          '검출 페이지의 서명란 관심 영역(ROI)만 크롭해 잉크 픽셀 밀도를 산출한 뒤, 확신도가 낮은 경계선 항목이 최상단 적색 카드로 정렬된 MCP Apps(SEP-1865) ui:// 샌드박스 iframe 그리드 뷰를 렌더링한다.',
          '검수자가 상단 적색 카드 2건을 원클릭 판정(postMessage JSON-RPC 브리지)하면 전체 68건 그리드와 판정 시각·문서 SHA-256 해시가 마감 감사 증빙용 스냅샷으로 불변 저장된다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '실제 개인정보·인감 스캔본은 외부 이그레스가 0바이트로 봉쇄된 로컬 브라우저 Canvas 또는 OS 커널 샌드박스(Seatbelt·Landlock) 내부에서만 처리한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: '누락(False Negative) 비용이 오탐(False Positive)보다 치명적이므로 다중 신호 합산으로 재현율(Recall)을 극대화하고 신뢰도 오름차순 정렬을 강제한다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: 'MCP Apps(ui://) 격리 프레임으로 수백 페이지 스크롤 피로를 제거하고, 인간의 최종 1초 판정 결과를 원본 해시와 함께 감사 증빙 레코드로 보존한다.',
      },
    ],
    topology: `[사내 407쪽 스캔본] ──(외부 송신 0 Byte)──▶ [다중 신호 탐지 + 크롭(68건)]
                                                          │
                                           [잉크 농도 신뢰도 오름차순 정렬]
                                                          │
                       ┌──────────────────────────────────┴─────────────┐
                       ▼                                                ▼
        [상단 적색: 애매한 예외 2건]                        [하단 접힘: 확실한 66건]
                       │
        [MCP Apps ui:// 인간 1초 판정]`,
    invariants: [
      'AI나 자동화 규칙에 100% 무결점 최종 판정을 강요하지 않고, 빠뜨림 없는 후보 수집(기계)과 경계선 예외 1초 판정(인간)으로 역할을 나눈다.',
      '사내 기밀·개인정보 원본은 외부 클라우드에 올리지 않고 빈 양식의 구조 명세만 주고받아 사내에서 실행 가능한 로컬 도구를 얻는다.',
      '검수 화면은 항상 기계의 확신도가 가장 낮은 항목부터 맨 위에 배치해 인간의 맑은 주의력이 첫 10초에 급소에 쓰이게 설계한다.',
    ],
    gotcha: '정밀도(오탐 제거)를 높이겠다고 판별 기준을 지나치게 빡빡하게 조이면 흐리게 찍힌 진짜 서명 누락 건까지 표지가 아닌 것으로 빠져버리므로, 표지 후보는 조금 넉넉히 잡되 확실한 건을 아래로 내리는 설계가 안전하다.',
  },
  {
    id: 'ch04-deterministic-split',
    chapter: 4,
    caseRef: '4.3~4.4절 · 규칙·판단 분리, 숫자 대사 표 & 외부 웹 출처 교차 검증',
    title: '언어 추론(LLM)과 결정론적 연산(DuckDB·수식) 분리 & 1:1 대조 파이프라인',
    teaser: '점수 널뛰기와 전체 통과 뒤 15개 누락을 막기 위해 셈과 존재 확인은 엔진에, 정성 해석은 AI에 가르는 설계',
    updatedAt: '2026.12 최신 기준',
    pipeline: [
      {
        step: '01 결정론적 연산',
        title: '합계·건수·유무를 엔진으로 잠금',
        detail: '언어 모델 투입 전 정확한 모수와 사실 확정',
        protocol: 'DuckDB SQL / Pandas',
        tone: 'neutral',
      },
      {
        step: '02 대사 표 검문',
        title: '전체 = 처리 + 제외 행 아귀 검증',
        detail: '행 개수 불일치 시 요약 단계 진입 차단',
        protocol: 'Reconciliation Gate',
        tone: 'gate',
      },
      {
        step: '03 정성 추론',
        title: '제한된 범위 내 분류·원문 발췌',
        detail: '댓글창 등 노이즈 제거 후 토씨 그대로 인용',
        protocol: 'Scoped Context + Quotes',
        tone: 'ai',
      },
      {
        step: '04 1:1 추적표',
        title: '요구사항 번호별 근거 매핑',
        detail: '미반영·모호 항목은 [사람 확인 필요] 격리',
        protocol: 'Traceability Matrix FSM',
        tone: 'ai',
      },
      {
        step: '05 급소 대조',
        title: '빈칸 항목 및 핵심 출처 3건 클릭',
        detail: '원문 문자열 대조·URL 열람으로 최종 확정',
        protocol: 'OTel GenAI Audit Span',
        tone: 'human',
      },
    ],
    tracks: [
      {
        label: '노코드·2026 최신 AI 서비스 (1~2단계)',
        summary: '1단계에서는 스프레드시트 함수로 합계를 먼저 잠그고, 문헌·외부 조사는 출처 고정 도구와 실시간 탭 비교로 핵심 3건을 확인한다.',
        tools: [
          'Excel / Google Sheets (SUM·COUNTIF·UNIQUE)',
          'Google Workspace Studio (Ask NotebookLM Data Tables)',
          'Perplexity Comet (실시간 탭 비교) & Perplexity Computer',
          'ChatGPT / Claude 코드 실행 데이터 분석',
        ],
        howItWorks: [
          '계산 기능이 없는 1단계 일반 대화창을 쓸 때는 총 행 수, 금액 합산, 중복 제거를 내 스프레드시트 기본 함수로 먼저 고정해 두고, 대화창에는 각 행의 불만 유형 분류와 원문 근거 발췌만 맡긴다.',
          '내부 문서 대조는 업로드 원문에 근거를 고정하는 NotebookLM의 Data Tables 기능으로 요구사항별 근거 표를 뽑고, 코드 실행기가 켜진 2단계 환경에서는 전체 건수와 제외 건수가 맞물리는 숫자 확인표(대사 표)부터 맨 앞에 출력하게 한다.',
          '경쟁사 가격이나 지원사업·법령처럼 외부 웹을 조사할 때는 Perplexity Computer로 비동기 출처 수집 후 Perplexity Comet 브라우저에서 핵심 수치 3건의 원문 페이지와 발행 연월을 나란히 열어 1분 만에 육안 대조한다.',
        ],
      },
      {
        label: '에이전트·엔지니어링 심화 (2~3단계)',
        summary: '정량 집계는 인메모리 DuckDB·샌드박스 Pandas로 완전히 분리하고, 읽기 전용 테스트 잠금과 FSM 추적표로 보상 해킹을 원천 차단한다.',
        tools: [
          'DuckDB 인메모리 SQL & 샌드박스 Pandas',
          'Constrained Decoding 요구사항 추적 매트릭스',
          '읽기 전용 테스트 잠금 (PreToolUse exit 2)',
          'OpenTelemetry GenAI 검증 스팬 (Langfuse / Arize)',
        ],
        howItWorks: [
          '수만 행 원본 데이터를 컨텍스트에 넣지 않고 에이전트에는 테이블 스키마(DESCRIBE)만 노출한 뒤, 인메모리 DuckDB SQL 또는 격리 Pandas 엔진이 100% 결정론적으로 산출한 합계·대사 표·예외 행만 받아 해석하게 분리한다.',
          '구현 에이전트가 통과를 꾸며 내기 위해 테스트를 지우거나 완화하는 보상 해킹(Reward Hacking)을 막도록 테스트 스위트 경로는 PreToolUse 훅(exit code 2)으로 쓰기 금지 성역화한다.',
          '원본 요구사항 배열(예: 40개 ID)과 반영 위치·원문 부분 문자열(substring 일치 검증)을 1:1로 매핑한 Requirement Traceability Matrix 스키마를 FSM으로 강제하고, 전 검증 이력을 OpenTelemetry GenAI 스팬으로 기록한다.',
        ],
      },
    ],
    deepSpec: [
      {
        category: 'boundary',
        label: '권한·격리 경계',
        spec: '정량 연산은 DuckDB·스크립트 샌드박스로 완전히 오프로딩하고, 채점 기준인 테스트 폴더와 원본 데이터는 PreToolUse(exit 2) 읽기 전용으로 잠가 자가 변조를 봉쇄한다.',
      },
      {
        category: 'contract',
        label: '데이터 계약·검증',
        spec: '전체 행 = 정상 처리 + 중복·오류 제외 대사 등식과 40개 요구사항 ID 전수 1:1 매핑 스키마(Traceability Matrix FSM) 통과 전에는 완료 상태를 반환할 수 없게 강제한다.',
      },
      {
        category: 'control',
        label: '장애·비용·관측 제어',
        spec: '발췌된 인용구의 원본 내 정확 문자열 존재 여부와 외부 URL 응답을 후처리 검증기로 자동 대조하고, OpenTelemetry GenAI 트레이스로 누락·재시도 지점을 추적한다.',
      },
    ],
    topology: `[원본 데이터 / 요구사항 40건]
  ├─(정량 규칙)─▶ [DuckDB SQL / 고정 수식] ──▶ [전체 = 처리 + 제외 대사 표]
  └─(본문 범위)─▶ [LLM 분류 + 원문 발췌]   ──▶ [1:1 요구사항 추적표 FSM]
                                                        │ (테스트 Read-Only)
                                                        ▼
                                  [[사람 확인 필요] + 핵심 출처 3건 클릭]`,
    invariants: [
      '확률적으로 다음 단어를 예측하는 언어 모델에게 직접 숫자 암산이나 누락 없는 개수 세기를 맡기지 않고 결정론적 수식·엔진과 분리한다.',
      '서술형 "작업 완료" 보고 대신 원본 항목 번호와 반영 근거가 1:1로 맞물린 추적표를 먼저 받아야 조용히 증발한 15건을 3초 만에 잡는다.',
      '외부 문서로 나가는 통계·판례·법령 인용구는 원문 발췌 문장 대조와 실제 출처 클릭 확인을 거치기 전까지 증거가 아닌 초안 힌트로만 취급한다.',
    ],
    gotcha: '코드 실행 기능이 꺼진 일반 채팅창에 수식 검증 지시문만 입력하면 수식을 돌린 척 암산으로 숫자를 맞춰 적는 착시가 일어나므로, 실제 코드 실행 표시가 뜨는지 확인하거나 내 스프레드시트 함수로 모수를 먼저 잠가야 한다.',
  },
];
