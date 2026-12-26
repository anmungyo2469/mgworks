/* ==========================================================================
   MGWorks 가상 데모 04 — 「열여덟의 미디어 노트」 (개인 · 포트폴리오)
   가상 데모 — 실제 고객 사례가 아닙니다.

   - 화면에 보이는 소개 · 시간표 · 생각 노트 · 일기 · 소식 · 링크 · 방명록은
     모두 아래 SAMPLE 예시 데이터로만 그립니다.
   - 서버 · 저장소(localStorage) · 관리자 로그인 · 자동 뉴스 수집 기능은
     이 데모에 넣지 않았습니다. 수정 · 등록 버튼과 방명록 폼은 안내만 띄웁니다.
   ========================================================================== */
(function () {
  'use strict';

  /* ───────── 기본 상수 ───────── */
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const pad2 = function (n) { return String(n).padStart(2, '0'); };
  const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; /* 월 ~ 일 */
  const EXAM = Date.UTC(2027, 10, 18); /* 2028학년도 대수능: 2027-11-18 (목) */

  const CATS = [
    { key: 'study', label: '수능 공부', color: '#3b82f6' },
    { key: 'admission', label: '입시·진학 준비', color: '#0ea5e9' },
    { key: 'media', label: '미디어 활동', color: '#6366f1' },
    { key: 'watch', label: '콘텐츠 감상', color: '#14b8a6' },
    { key: 'rest', label: '휴식·충전', color: '#f59e0b' },
    { key: 'daily', label: '학교·일상', color: '#94a3b8' }
  ];
  const CAT_MAP = {};
  CATS.forEach(function (c) { CAT_MAP[c.key] = c; });

  const NOTE_TYPES = [
    { key: 'article', label: '기사', sourceLabel: '언론사 · 매체', ph: '예: 미디어 리터러시 칼럼' },
    { key: 'movie', label: '영화', sourceLabel: '감독 · 개봉 연도', ph: '예: 피터 위어, 1998' },
    { key: 'drama', label: '드라마', sourceLabel: '방송사 · 플랫폼', ph: '예: tvN, 2022' },
    { key: 'book', label: '도서', sourceLabel: '저자 · 출판사', ph: '예: 한강, 문학동네' }
  ];
  const NOTE_MAP = {};
  NOTE_TYPES.forEach(function (t) { NOTE_MAP[t.key] = t; });

  const DEFAULTS = {
    intro: '열여덟 살, 미디어커뮤니케이션 · 언론정보 · 영상콘텐츠 학과를 꿈꾸는 예비 고3이에요. 좋아하는 기사는 세 번 읽고, 좋아하는 영화는 엔딩 크레딧까지 봅니다. 세상에 꼭 필요한 이야기를 정확하게 전하는 사람이 되고 싶어요.',
    motto: '보이는 그대로 믿지 않고, 그 너머의 이야기를 쓰는 사람이 되자.'
  };

  /* ───────── 한국 시간 기준 날짜 도구 ───────── */
  function kst() { return new Date(Date.now() + 9 * 3600 * 1000); }
  function todayLong() {
    const d = kst();
    return d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일 ' + WEEK[d.getUTCDay()] + '요일';
  }
  function fmtKo(s) {
    if (!s) return '';
    const p = String(s).split('-').map(Number);
    if (p.length < 3 || !p[0] || !p[1] || !p[2]) return String(s);
    const dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    const now = kst();
    const year = (p[0] === now.getUTCFullYear()) ? '' : p[0] + '년 ';
    return year + p[1] + '월 ' + p[2] + '일 ' + WEEK[dt.getUTCDay()] + '요일';
  }
  function fmtDot(s) {
    if (!s) return '';
    const p = String(s).split('-').map(Number);
    if (p.length < 3 || !p[0] || !p[1] || !p[2]) return String(s);
    return p[0] + '. ' + p[1] + '. ' + p[2] + '.';
  }
  function parseHM(t) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ''));
    if (!m) return NaN;
    const h = Number(m[1]), mi = Number(m[2]);
    if (h > 23 || mi > 59) return NaN;
    return h * 60 + mi;
  }
  function fmtDur(min) {
    min = Math.max(0, Math.round(min));
    const h = Math.floor(min / 60), m = min % 60;
    if (h && m) return h + '시간 ' + m + '분';
    if (h) return h + '시간';
    return m + '분';
  }
  function fmtPct(x) {
    const r = Math.round(x * 10) / 10;
    return (r % 1 === 0 ? r.toFixed(0) : r.toFixed(1)) + '%';
  }

  /* ───────── 가상 데모 예시 데이터 (모두 가상의 예시입니다) ───────── */
  const SAMPLE_SCHEDULE = [
    /* 월 */
    ['sch01', 1, '07:30', '08:10', '아침 산책 · 오늘 계획', 'daily', ''],
    ['sch02', 1, '08:30', '12:00', '국어 · 수학 수능 공부', 'study', '문학 2지문 + 미적분 12문항'],
    ['sch03', 1, '13:00', '15:00', '영어 · 한국사', 'study', ''],
    ['sch04', 1, '15:30', '17:00', '신문 스크랩 · 사설 요약', 'media', '같은 사건, 세 신문 비교'],
    ['sch05', 1, '19:00', '21:00', '탐구 과목 정리', 'study', ''],
    ['sch06', 1, '21:30', '22:30', '하루 정리 · 내일 시간표', 'daily', ''],
    /* 화 */
    ['sch07', 2, '08:00', '10:00', '국어 문학 · 독서', 'study', ''],
    ['sch08', 2, '10:30', '12:30', '수학 오답 노트', 'study', ''],
    ['sch09', 2, '14:00', '15:30', '미디어과 대학 입시 정보 정리', 'admission', '모집 요강 · 전형 방법 비교'],
    ['sch10', 2, '16:00', '17:00', '다큐멘터리 한 편 보기', 'watch', ''],
    ['sch11', 2, '17:10', '18:10', '보고 든 생각 메모', 'media', '생각 노트에 남기기'],
    ['sch12', 2, '19:30', '21:30', '영어 독해 · 듣기', 'study', ''],
    /* 수 */
    ['sch13', 3, '08:00', '12:00', '모의고사 시간표대로 실전 연습', 'study', ''],
    ['sch14', 3, '13:30', '15:00', '오답 · 취약 유형 정리', 'study', ''],
    ['sch15', 3, '15:40', '17:10', '1분 영상 편집 연습', 'media', '컷 편집 · 자막 넣기'],
    ['sch16', 3, '17:30', '18:30', '방송부 대본 쓰기', 'media', ''],
    ['sch17', 3, '21:00', '22:00', '잠들기 전 독서', 'rest', ''],
    /* 목 */
    ['sch18', 4, '08:30', '10:30', '국어 비문학', 'study', ''],
    ['sch19', 4, '11:00', '12:30', '수학', 'study', ''],
    ['sch20', 4, '14:00', '15:30', '영어', 'study', ''],
    ['sch21', 4, '16:00', '17:00', '미디어 리터러시 온라인 강연', 'admission', ''],
    ['sch22', 4, '17:15', '18:15', '드라마 한 화 정리하며 보기', 'watch', ''],
    ['sch23', 4, '19:30', '21:30', '탐구 과목', 'study', ''],
    ['sch24', 4, '22:00', '22:40', '내일 시간표 짜기', 'daily', ''],
    /* 금 */
    ['sch25', 5, '08:00', '10:00', '국어', 'study', ''],
    ['sch26', 5, '10:30', '12:30', '수학', 'study', ''],
    ['sch27', 5, '14:00', '16:00', '학교 기록 · 자기소개서 메모', 'admission', ''],
    ['sch28', 5, '16:30', '18:00', '관심 기사 스크랩', 'media', ''],
    ['sch29', 5, '19:30', '21:00', '탐구 과목', 'study', ''],
    ['sch30', 5, '21:30', '22:30', '가족과 산책 · 충전', 'rest', ''],
    /* 토 */
    ['sch31', 6, '09:00', '11:00', '주간 오답 총정리', 'study', ''],
    ['sch32', 6, '11:30', '12:30', '영어 듣기', 'study', ''],
    ['sch33', 6, '14:00', '16:00', '영화 한 편 · 생각 노트', 'watch', ''],
    ['sch34', 6, '16:30', '17:30', '책 읽기', 'rest', ''],
    ['sch35', 6, '18:00', '19:00', '자유 시간', 'rest', ''],
    ['sch36', 6, '20:00', '21:30', '미디어과 진학 자료 조사', 'admission', ''],
    /* 일 */
    ['sch37', 0, '09:00', '10:00', '늦잠 자고 천천히 아침', 'daily', ''],
    ['sch38', 0, '10:30', '12:00', '한 주 복습', 'study', ''],
    ['sch39', 0, '13:00', '14:30', '밀린 생각 노트 정리', 'media', ''],
    ['sch40', 0, '15:00', '16:30', '드라마 · 영화 감상', 'watch', ''],
    ['sch41', 0, '17:00', '18:00', '산책 · 좋아하는 노래', 'rest', ''],
    ['sch42', 0, '19:00', '20:30', '일기 쓰기 · 다음 주 계획', 'daily', '']
  ];

  const SAMPLE_THOUGHTS = [
    {
      id: 'nt01', type: 'article',
      title: '알고리즘이 고른 뉴스, 우리는 얼마나 믿어도 될까',
      source: '미디어 리터러시 칼럼', rating: 4,
      keywords: '알고리즘, 필터버블, 뉴스 리터러시',
      thought: '숏폼 피드가 내가 좋아할 만한 것만 골라 보여 주는 게 당연해진 시대다. 편한 만큼 나도 모르게 같은 목소리만 듣고 있었구나 싶어서 조금 서늘했다.\n\n같은 사건을 다룬 기사 세 개를 나란히 놓고 "누가, 무엇을, 왜 이렇게 썼는지" 비교해 보는 습관을 가져야겠다.',
      date: '2026-12-19', order: 13
    },
    {
      id: 'nt02', type: 'article',
      title: '같은 사건, 세 신문의 제목은 왜 다를까',
      source: '한국언론진흥재단 미디어리터러시', rating: 4,
      keywords: '프레이밍, 제목, 사실과 의견',
      thought: '같은 사건을 다룬 세 신문의 1면 제목을 나란히 놓고 읽었다. 어떤 신문은 "급증"이라고 쓰고, 어떤 신문은 "안정세"라고 썼다. 같은 숫자를 두고도 강조하는 말이 이렇게 달라진다는 게 신기하면서도 조금 무서웠다.\n\n제목 하나가 사건을 바라보는 틀을 만든다는 걸 알았다. 기사를 읽을 때 제목부터 의심하고 본문의 근거를 확인하는 습관을 들여야겠다.',
      date: '2026-12-16', order: 12
    },
    {
      id: 'nt03', type: 'article',
      title: '숏폼 뉴스, 30초 안에 맥락을 담을 수 있을까',
      source: '미디어오늘 칼럼', rating: 4,
      keywords: '숏폼, 뉴스 소비, 맥락',
      thought: '요즘은 뉴스를 유튜브 쇼츠나 릴스로 처음 접하는 친구들이 많다. 30초짜리 영상은 빠르게 핵심을 전하지만, 왜 그런 일이 일어났는지 배경을 설명할 시간은 거의 없다.\n\n속도와 맥락은 둘 다 필요하다. 짧은 영상으로 알게 된 이슈는 꼭 원문 기사를 찾아 읽어야겠다.',
      date: '2026-12-11', order: 11
    },
    {
      id: 'nt04', type: 'article',
      title: '미디어 리터러시, 교실에서 시작된다',
      source: '교육 미디어 연구소', rating: 4,
      keywords: '미디어 리터러시, 교육, 질문',
      thought: '수업에서 뉴스 한 편을 놓고 "누가, 왜 이렇게 썼을까"를 함께 질문해 보는 시간을 가졌다. 답을 외우기보다 질문을 만드는 연습이 오래 남았다.\n\n학교 신문과 방송부 활동도 같은 질문을 계속 던지는 연습이 되면 좋겠다.',
      date: '2026-12-05', order: 10
    },
    {
      id: 'nt05', type: 'movie',
      title: '트루먼 쇼',
      source: '피터 위어, 1998', rating: 5,
      keywords: '리얼리티 TV, 미디어 권력, 감시',
      thought: '트루먼은 진짜 세상에 살고 있다고 믿었지만, 그를 둘러싼 하늘과 바다는 전부 세트장이었다. 카메라가 보여 주는 것은 세상 전부가 아니라 누군가 고른 장면이라는 걸 이 영화만큼 분명하게 보여 주는 작품은 드물다.\n\n재미로 보는 예능이 누군가의 하루를 감시하는 방식으로 바뀌지 않도록, 보는 사람도 질문을 멈추면 안 되겠다고 생각했다.',
      date: '2026-12-18', order: 9
    },
    {
      id: 'nt06', type: 'movie',
      title: '스포트라이트',
      source: '톰 매카시, 2015', rating: 5,
      keywords: '탐사보도, 지역 신문, 침묵',
      thought: '보스턴 글로브의 탐사보도팀이 오래 묻혀 있던 사건을 파헤치는 과정을 차분하게 따라간다. 화려한 액션 없이도 인터뷰 한 줄, 문서 한 장이 진실에 가까워지는 장면이 이렇게 긴장될 수 있다는 게 놀라웠다.\n\n기사 한 편이 세상을 바꿀 수 있다면, 그 힘은 끝까지 확인하려는 태도에서 나오는 것 같다.',
      date: '2026-12-15', order: 8
    },
    {
      id: 'nt07', type: 'movie',
      title: '소셜 네트워크',
      source: '데이비드 파인처, 2010', rating: 4,
      keywords: 'SNS, 연결, 소통의 역설',
      thought: '사람을 더 많이 연결해 주는 서비스가 왜 정작 만든 사람은 더 외로워 보이게 했는지 궁금해졌다.\n\n플랫폼은 사람과 사람 사이를 어떻게 바꾸는지, 미디어과에서 배우고 싶은 질문이 하나 더 생겼다.',
      date: '2026-12-09', order: 7
    },
    {
      id: 'nt08', type: 'drama',
      title: '스물다섯 스물하나',
      source: 'tvN, 2022', rating: 5,
      keywords: '기자, 열여덟, 꿈',
      thought: '18살의 두 주인공이 각자의 꿈을 향해 달리는 모습이 나와 겹쳐서 자꾸 보게 된다. 기자가 되어 진실을 전하려고 고민하는 장면을 보며, 카메라 뒤에서 세상을 바르게 바라보는 사람이 되고 싶다고 다시 한번 생각했다.',
      date: '2026-12-17', order: 6
    },
    {
      id: 'nt09', type: 'drama',
      title: '허쉬',
      source: 'JTBC, 2020', rating: 4,
      keywords: '기자, 신문사, 진실 보도',
      thought: '취재 기자와 사회부 기자들이 서로 부딪히며 진짜 기사란 무엇인지 고민하는 모습이 인상적이었다. 회사의 눈치를 보면서도 양심과 사실을 지키려는 장면에서 마음이 뭉클했다.\n\n"기자는 기사로 말한다"는 말처럼, 결국 좋은 글이란 사실을 끝까지 확인해서 쓴 글이라는 걸 다시 느꼈다.',
      date: '2026-12-14', order: 5
    },
    {
      id: 'nt10', type: 'drama',
      title: '빅마우스',
      source: 'MBC, 2022', rating: 4,
      keywords: '언론 권력, 기자, 팩트체크',
      thought: '거대한 권력과 언론이 얽힌 사건을 한 기자가 파헤쳐 가는 이야기다. 카메라 앞에 보이는 모습과 이면의 진실이 얼마나 다를 수 있는지를 끝까지 추적한다.\n\n어떤 주장을 들으면 바로 믿지 않고 근거를 체크하는 습관을 기르고 싶다.',
      date: '2026-12-08', order: 4
    },
    {
      id: 'nt11', type: 'book',
      title: '미디어의 이해',
      source: '마셜 매클루언, 커뮤니케이션북스', rating: 5,
      keywords: '미디어는 메시지다, 매체, 감각의 확장',
      thought: '"미디어는 메시지다"라는 문장이 무슨 뜻인지 그동안 잘 모르고 있었다. 읽고 나니, 우리가 무엇을 보는지보다 어떤 매체를 통해 보는지가 세상과 우리의 감각을 더 크게 바꾼다는 말이었다.\n\n어렵지만 한 장씩 천천히 다시 읽고 싶다.',
      date: '2026-12-13', order: 3
    },
    {
      id: 'nt12', type: 'book',
      title: '뉴스의 시대',
      source: '알랭 드 보통, 민음사', rating: 4,
      keywords: '뉴스, 정보 과잉, 주의력',
      thought: '뉴스가 우리의 하루와 감정을 어떻게 흔드는지 차분하게 짚어 주는 책이다. 사건 소식만 빼곡한 뉴스가 삶에 필요한 이야기는 줄어들었다는 대목이 특히 인상적이었다.\n\n아침에 무심코 넘기는 뉴스 피드를 내 방식으로 하나씩 읽어 보게 됐다.',
      date: '2026-12-12', order: 2
    },
    {
      id: 'nt13', type: 'book',
      title: '팩트풀니스',
      source: '한스 로슬링, 갈릴리', rating: 4,
      keywords: '데이터, 사실, 편향',
      thought: '뉴스는 나쁜 소식을 더 많이 보여 준다. 이 책은 데이터로 세상을 보는 눈을 알려 주며, 많은 지표가 예전보다 나아졌다는 사실을 하나씩 보여 준다.\n\n숫자와 사실을 근거로 판단하려는 태도가 중요하다는 걸 배웠다. 기사를 읽을 때도 공포를 키우는 말보다 데이터를 찾아보게 될 것 같다.',
      date: '2026-12-07', order: 1
    }
  ];

  const SAMPLE_DIARY = [
    {
      id: 'dr01', date: '2026-12-21', title: '겨울방학 첫날', order: 3,
      text: '아침 일찍 일어나 밀린 신문 스크랩을 정리했다. 방학이라도 시간표를 만들어 두니 하루가 훨씬 길게 느껴진다.\n\n점심 뒤에는 미디어과 입시 자료를 찾아 모집 요강을 정리했다. 숫자만 봐도 긴장된다.'
    },
    {
      id: 'dr02', date: '2026-12-18', title: '기사를 읽는 법', order: 2,
      text: '국어 시간에 같은 사건을 다룬 두 신문의 사설을 나란히 읽었다. 제목이 이렇게 다른데도 다루는 사실은 같다는 게 신기했다.\n\n나도 언젠가 누군가에게 꼭 필요한 사실을 정확하게 전하는 사람이 되고 싶다.'
    },
    {
      id: 'dr03', date: '2026-12-15', title: '보이는 대로 믿지 않기', order: 1,
      text: '숏폼으로 본 뉴스 하나가 마음에 걸려 원문 기사를 찾아 읽었다. 영상에서는 빠져 있던 배경 설명이 기사에는 길게 적혀 있었다.\n\n짧은 영상은 입구일 뿐, 결론은 원문에서 내려야겠다고 다짐했다.'
    }
  ];

  const SAMPLE_NEWS = [
    { title: '2027학년도 수시 미디어커뮤니케이션학과 전형 방법 한눈에 보기', source: '예시 소식', date: '2026-12-10', url: '', summary: '수시 모집에서 미디어 관련 학과가 어떤 전형으로 학생을 뽑는지 정리한 가상 데모용 예시 카드입니다.' },
    { title: '미디어학과, 대학마다 다른 학과명과 커리큘럼 비교', source: '예시 소식', date: '2026-12-08', url: '', summary: '같은 미디어 계열 학과도 대학마다 이름과 교육 과정이 어떻게 다른지 비교한 예시 카드입니다.' },
    { title: '언론정보학과 입학 전에 읽어 두면 좋은 기사 5편', source: '예시 소식', date: '2026-12-05', url: '', summary: '입시를 준비하며 함께 읽어 두면 좋은 기사를 골라 묶은 예시 목록입니다.' },
    { title: '영상콘텐츠 전공 실기·면접 준비 안내', source: '예시 소식', date: '2026-12-02', url: '', summary: '영상콘텐츠 관련 학과의 실기와 면접 준비 방법을 정리한 예시 카드입니다.' },
    { title: '미디어 리터러시 교육 프로그램 참여 안내', source: '예시 소식', date: '2026-11-28', url: '', summary: '청소년 대상 미디어 리터러시 교육 프로그램을 소개하는 예시 카드입니다.' },
    { title: '수능 이후 진로 설계, 미디어 분야 학과 탐색', source: '예시 소식', date: '2026-11-25', url: '', summary: '수능 이후 진로를 설계하며 미디어 분야 학과를 살펴보는 방법을 담은 예시 카드입니다.' }
  ];

  const SAMPLE_LINKS = [
    { id: 'lk01', name: '서울대학교 입학처', url: 'https://admission.snu.ac.kr', memo: '서울대 입학 공지 · 언론정보학과 전형 확인', cat: '입시', order: 1 },
    { id: 'lk02', name: '연세대학교 입학처', url: 'https://admission.yonsei.ac.kr', memo: '미디어·언론 관련 전형과 모집 요강 확인', cat: '입시', order: 2 },
    { id: 'lk03', name: '고려대학교 입학처', url: 'https://oku.korea.ac.kr', memo: '미디어학과 전형 · 입시 자료 확인', cat: '입시', order: 3 },
    { id: 'lk04', name: '성균관대학교 입학처', url: 'https://admission.skku.edu', memo: '미디어커뮤니케이션학과 전형 확인', cat: '입시', order: 4 },
    { id: 'lk05', name: '중앙대학교 입학처', url: 'https://admission.cau.ac.kr', memo: '미디어커뮤니케이션학부 입시 정보', cat: '입시', order: 5 },
    { id: 'lk06', name: 'KISDI 정보통신정책연구원', url: 'https://www.kisdi.re.kr', memo: '미디어·통신 정책 보고서와 이슈 페이퍼', cat: '공부·자료', order: 6 },
    { id: 'lk07', name: '한국언론진흥재단', url: 'https://www.kpf.or.kr', memo: '언론 정책 · 미디어 리터러시 자료', cat: '뉴스·언론', order: 7 },
    { id: 'lk08', name: '한국콘텐츠진흥원', url: 'https://www.kocca.kr', memo: '영상·콘텐츠 산업 정책과 지원 사업 자료', cat: '공부·자료', order: 8 }
  ];

  const SAMPLE_GUESTS = [
    { id: 'g01', name: '민서', date: '2026-12-20', order: 3, text: '미디어 노트 너무 예쁘다! 방학 때 같이 영상제 출품작 만들어 보자.' },
    { id: 'g02', name: '영상반 선배', date: '2026-12-19', order: 2, text: '기사 스크랩이 차곡차곡 쌓이는 거 보기 좋아요. 응원할게요!' },
    { id: 'g03', name: '소담', date: '2026-12-18', order: 1, text: '시간표 시계 그래프 신기하다. 나도 하나 만들어 보고 싶어요.' }
  ];

  const SAMPLE_CHRON = [
    { id: 'c01', year: '2023', text: '교내 방송부에 들어가 첫 아나운서를 맡다', order: 1 },
    { id: 'c02', year: '2024', text: '학교 신문에 첫 기사를 써 보다', order: 2 },
    { id: 'c03', year: '2025', text: '교내 미디어 리터러시 UCC 대회에서 우수상을 받다', order: 3 },
    { id: 'c04', year: '2026', text: '개인 홈페이지 「열여덟의 미디어 노트」를 열다', order: 4 },
    { id: 'c05', year: '지금', text: '미디어커뮤니케이션학과를 목표로 수능과 탐구를 준비하는 중', order: 5 }
  ];

  /* ───────── 상태 ───────── */
  const state = {
    day: kst().getUTCDay(),
    thoughtTab: 'article',
    thoughtPage: 1,
    newsShown: 6,
    schedule: [],
    thoughts: [],
    diary: [],
    guests: [],
    links: [],
    news: [],
    chronicle: []
  };
  let openLayerId = null;
  let lastFocus = null;

  const byOrder = function (a, b) { return (a.order || 0) - (b.order || 0); };

  function loadAll() {
    state.schedule = SAMPLE_SCHEDULE.map(function (row, i) {
      return { id: row[0], day: row[1], start: row[2], end: row[3], activity: row[4], cat: row[5], memo: row[6], order: i + 1 };
    }).sort(byOrder);
    state.thoughts = SAMPLE_THOUGHTS.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || '')) || ((b.order || 0) - (a.order || 0));
    });
    state.diary = SAMPLE_DIARY.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || '')) || ((b.order || 0) - (a.order || 0));
    });
    state.guests = SAMPLE_GUESTS.slice().sort(function (a, b) { return (b.order || 0) - (a.order || 0); });
    state.links = SAMPLE_LINKS.slice().sort(byOrder);
    state.news = SAMPLE_NEWS.map(function (n) { return { title: n.title, source: n.source, date: n.date, url: safeUrl(n.url), summary: n.summary }; });
    state.chronicle = SAMPLE_CHRON.slice().sort(byOrder);
  }

  /* ───────── 작은 도구 ───────── */
  function el(tag, o) {
    const n = document.createElement(tag);
    if (o) {
      if (o.cls) n.className = o.cls;
      if (o.text != null) n.textContent = o.text;
      if (o.attrs) {
        for (const k in o.attrs) {
          const v = o.attrs[k];
          if (v === null || v === undefined || v === false) continue;
          n.setAttribute(k, v === true ? '' : v);
        }
      }
    }
    const kids = Array.prototype.slice.call(arguments, 2);
    kids.forEach(function (kid) {
      if (kid === null || kid === undefined) return;
      n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return n;
  }
  function btn(label, cls, onClick, attrs) {
    const b = el('button', { cls: 'btn ' + (cls || ''), text: label, attrs: Object.assign({ type: 'button' }, attrs || {}) });
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function safeUrl(u) {
    let s = String(u || '').trim();
    if (!s) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
    if (!/^https?:\/\//i.test(s)) return '';
    return s;
  }
  function domainOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u || ''; }
  }
  function parseKeywords(s) {
    const out = [];
    const raw = String(s || '').trim();
    if (!raw) return out;
    const parts = raw.indexOf(',') !== -1 ? raw.split(',') : raw.split(/\s+/);
    parts.forEach(function (k) {
      const t = k.replace(/^#+/, '').trim();
      if (t && out.indexOf(t) === -1 && out.length < 8) out.push(t);
    });
    return out;
  }

  /* ───────── 토스트 ───────── */
  let toastTimer = null;
  function toast(msg) {
    const box = $('#toast');
    if (!box) return;
    $('#toastMsg').textContent = msg;
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove('show'); }, 3600);
  }

  /* ───────── 레이어(모달) ───────── */
  function openLayer(id) {
    if (openLayerId && openLayerId !== id) closeLayer(openLayerId, true);
    lastFocus = document.activeElement;
    const layer = $('#' + id);
    if (!layer) return;
    layer.hidden = false;
    openLayerId = id;
    document.body.classList.add('modal-open');
  }
  function closeLayer(id, silent) {
    const layer = $('#' + id);
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    if (openLayerId === id) openLayerId = null;
    if (!document.querySelector('.layer:not([hidden])')) document.body.classList.remove('modal-open');
    if (!silent && lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
    }
  }
  function trapFocus(ev, layer) {
    const nodes = $$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', layer)
      .filter(function (n) { return !n.hidden && n.offsetParent !== null; });
    if (!nodes.length) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }

  /* ───────── 01 소개 ───────── */
  function renderToday() {
    $('#todayText').textContent = todayLong();
  }
  function renderDday() {
    const d = kst();
    const today = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const diff = Math.round((EXAM - today) / 86400000);
    const pre = $('#ddayPre'), num = $('#ddayNum'), cap = $('#ddayCap'), sub = $('#ddaySub');
    pre.hidden = false;
    if (diff > 0) {
      pre.textContent = 'D-'; num.textContent = String(diff);
      cap.textContent = '2028학년도 대학수학능력시험까지';
      sub.textContent = '2027년 11월 18일 목요일';
    } else if (diff === 0) {
      pre.textContent = ''; num.textContent = 'D-DAY';
      cap.textContent = '오늘은 2028학년도 대학수학능력시험일'; sub.textContent = '2027년 11월 18일 목요일';
    } else {
      pre.textContent = 'D+'; num.textContent = String(Math.abs(diff));
      cap.textContent = '2028학년도 대학수학능력시험에서'; sub.textContent = '2027년 11월 18일 목요일';
    }
  }
  function renderProfile() {
    $('#introText').textContent = DEFAULTS.intro;
    $('#mottoText').textContent = DEFAULTS.motto;
  }
  function renderChron() {
    const ol = $('#chronList');
    ol.innerHTML = '';
    if (!state.chronicle.length) {
      ol.append(el('li', { cls: 'chron-item' }, el('span', { cls: 'chron-year', text: '·' }), el('span', { cls: 'chron-text', text: '연보가 아직 없어요.' })));
      return;
    }
    state.chronicle.forEach(function (c) {
      ol.append(el('li', { cls: 'chron-item' },
        el('span', { cls: 'chron-year', text: c.year || '' }),
        el('span', { cls: 'chron-text', text: c.text || '' })));
    });
  }

  /* ───────── 02 오늘의 시간표 · 24시간 아날로그 시계 그래프 ───────── */
  const CLOCK = {
    cx: 120, cy: 120,
    rBezel: 112.5, rBezelIn: 109.5, rRing: 107, rNowDot: 108,
    rTickOut: 105.5, rTickMinor: 103.3, rTickHour: 100.5, rTickMajor: 98,
    rNum: 88.75, numMajorSize: 12.5, numSubSize: 9,
    rBandOut: 79.5, rBandIn: 36, rPlate: 33.5,
    handHourTailY: 125, handHourEndY: 102, handMinTailY: 127.5, handMinEndY: 93,
    rHub: 4.2, rHubDot: 1.7, rNowDotDot: 1.8
  };
  let clockActiveId = null;
  let clockHoverId = null;

  function escSvg(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function scheduleMinutes(it) {
    const s = parseHM(it.start), e = parseHM(it.end);
    if (!isFinite(s) || !isFinite(e) || e <= s) return 0;
    return e - s;
  }
  function clockPoint(r, minutes) {
    const rad = (minutes / 1440) * 2 * Math.PI;
    return { x: CLOCK.cx + r * Math.sin(rad), y: CLOCK.cy - r * Math.cos(rad) };
  }
  function clockArcPath(startMin, endMin) {
    const span = endMin - startMin;
    const large = span > 720 ? 1 : 0;
    const o1 = clockPoint(CLOCK.rBandOut, startMin), o2 = clockPoint(CLOCK.rBandOut, endMin);
    const i2 = clockPoint(CLOCK.rBandIn, endMin), i1 = clockPoint(CLOCK.rBandIn, startMin);
    return 'M' + o1.x.toFixed(2) + ' ' + o1.y.toFixed(2) +
      ' A' + CLOCK.rBandOut + ' ' + CLOCK.rBandOut + ' 0 ' + large + ' 1 ' + o2.x.toFixed(2) + ' ' + o2.y.toFixed(2) +
      ' L' + i2.x.toFixed(2) + ' ' + i2.y.toFixed(2) +
      ' A' + CLOCK.rBandIn + ' ' + CLOCK.rBandIn + ' 0 ' + large + ' 0 ' + i1.x.toFixed(2) + ' ' + i1.y.toFixed(2) + ' Z';
  }
  function clockNowMinutes() {
    const d = kst();
    return d.getUTCHours() * 60 + d.getUTCMinutes();
  }
  function clockNowText() {
    const d = kst();
    return pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
  }
  function updateClockNote() {
    const n = $('#clockNote');
    if (n) n.textContent = '24시간 시계판에 일정을 실제 시작·종료 시각 자리에 놓았어요. 가운데 바늘과 가장자리 점은 지금 시각(' + clockNowText() + ')을 가리키고, 일정을 누르면 자세한 시간이 보여요.';
  }
  function clockHandsMarkup() {
    const now = clockNowMinutes();
    const hAng = (now / 1440) * 360;
    const mAng = ((now % 60) / 60) * 360;
    const dot = clockPoint(CLOCK.rNowDot, now);
    return '<g id="clockHandsHour" transform="rotate(' + hAng.toFixed(2) + ' ' + CLOCK.cx + ' ' + CLOCK.cy + ')">' +
      '<line class="clock-hand-hour" x1="' + CLOCK.cx + '" y1="' + CLOCK.handHourTailY + '" x2="' + CLOCK.cx + '" y2="' + CLOCK.handHourEndY + '"/></g>' +
      '<g id="clockHandsMin" transform="rotate(' + mAng.toFixed(2) + ' ' + CLOCK.cx + ' ' + CLOCK.cy + ')">' +
      '<line class="clock-hand-minute" x1="' + CLOCK.cx + '" y1="' + CLOCK.handMinTailY + '" x2="' + CLOCK.cx + '" y2="' + CLOCK.handMinEndY + '"/></g>' +
      '<circle class="clock-now-dot" cx="' + dot.x.toFixed(2) + '" cy="' + dot.y.toFixed(2) + '" r="' + CLOCK.rNowDotDot + '"/>' +
      '<circle class="clock-hub" cx="' + CLOCK.cx + '" cy="' + CLOCK.cy + '" r="' + CLOCK.rHub + '"/><circle class="clock-hub-dot" cx="' + CLOCK.cx + '" cy="' + CLOCK.cy + '" r="' + CLOCK.rHubDot + '"/>';
  }
  function updateClockHands() {
    const now = clockNowMinutes();
    const h = $('#clockHandsHour'), m = $('#clockHandsMin');
    if (h) h.setAttribute('transform', 'rotate(' + ((now / 1440) * 360).toFixed(2) + ' ' + CLOCK.cx + ' ' + CLOCK.cy + ')');
    if (m) m.setAttribute('transform', 'rotate(' + (((now % 60) / 60) * 360).toFixed(2) + ' ' + CLOCK.cx + ' ' + CLOCK.cy + ')');
    const dot = $('.clock-now-dot');
    if (dot) { const p = clockPoint(CLOCK.rNowDot, now); dot.setAttribute('cx', p.x.toFixed(2)); dot.setAttribute('cy', p.y.toFixed(2)); }
    updateClockNote();
  }
  function renderDay() {
    const tabs = $('#dayTabs');
    tabs.innerHTML = '';
    const todayIdx = kst().getUTCDay();
    DAY_ORDER.forEach(function (d) {
      const b = el('button', {
        cls: 'day-tab' + (d === state.day ? ' is-active' : ''),
        attrs: { type: 'button', role: 'tab', 'aria-selected': d === state.day ? 'true' : 'false', 'aria-label': WEEK[d] + '요일' + (d === todayIdx ? ' (오늘)' : '') }
      });
      b.append(el('span', { text: WEEK[d] }));
      if (d === todayIdx) b.append(el('i', { cls: 'today-dot' }));
      b.addEventListener('click', function () { state.day = d; clockActiveId = null; clockHoverId = null; renderDay(); });
      tabs.append(b);
    });

    const items = state.schedule.filter(function (it) { return Number(it.day) === state.day && scheduleMinutes(it) > 0; })
      .sort(function (a, b) { return parseHM(a.start) - parseHM(b.start); });
    const total = items.reduce(function (s, it) { return s + scheduleMinutes(it); }, 0);
    const dayName = WEEK[state.day] + '요일';

    /* 24시간 아날로그 시계판: 24시(0시)가 위, 6시 오른쪽, 12시 아래, 18시 왼쪽 */
    let html = '<rect class="clock-crown" x="114.5" y="0.5" width="11" height="6.5" rx="2.5"/>' +
      '<circle class="clock-bezel" cx="' + CLOCK.cx + '" cy="' + CLOCK.cy + '" r="' + CLOCK.rBezel + '"/>' +
      '<circle class="clock-bezel-inner" cx="' + CLOCK.cx + '" cy="' + CLOCK.cy + '" r="' + CLOCK.rBezelIn + '"/>' +
      '<circle class="clock-ring" cx="' + CLOCK.cx + '" cy="' + CLOCK.cy + '" r="' + CLOCK.rRing + '"/>';
    /* 15분 눈금 (15의 배수마다 작은 눈금, 매시·6시간마다 길고 굵게) */
    for (let q = 0; q < 96; q++) {
      const min = q * 15;
      const isHour = q % 4 === 0, isMajor = q % 24 === 0;
      const r2 = isMajor ? CLOCK.rTickMajor : (isHour ? CLOCK.rTickHour : CLOCK.rTickMinor);
      const p1 = clockPoint(CLOCK.rTickOut, min), p2 = clockPoint(r2, min);
      const cls = isMajor ? 'clock-tick major' : (isHour ? 'clock-tick hour' : 'clock-tick');
      const w = isMajor ? 2.2 : (isHour ? 1.5 : 0.8);
      html += '<line class="' + cls + '" x1="' + p1.x.toFixed(2) + '" y1="' + p1.y.toFixed(2) + '" x2="' + p2.x.toFixed(2) + '" y2="' + p2.y.toFixed(2) + '" stroke-width="' + w + '"/>';
    }
    /* 숫자: 24 · 6 · 12 · 18 크게, 3 · 9 · 15 · 21 작게 */
    [0, 6, 12, 18].forEach(function (h) {
      const p = clockPoint(CLOCK.rNum, h * 60);
      html += '<text class="clock-num" x="' + p.x.toFixed(2) + '" y="' + p.y.toFixed(2) + '" font-size="' + CLOCK.numMajorSize + '" text-anchor="middle" dominant-baseline="central">' + (h === 0 ? '24' : h) + '</text>';
    });
    [3, 9, 15, 21].forEach(function (h) {
      const p = clockPoint(CLOCK.rNum, h * 60);
      html += '<text class="clock-num sub" x="' + p.x.toFixed(2) + '" y="' + p.y.toFixed(2) + '" font-size="' + CLOCK.numSubSize + '" text-anchor="middle" dominant-baseline="central">' + h + '</text>';
    });
    /* 일정 고리 트랙 */
    html += '<circle class="clock-band-track" cx="120" cy="120" r="' + CLOCK.rBandOut + '"/>';
    /* 일정 부채꼴: 실제 시작~종료 시각 위치에 표시 */
    items.forEach(function (it) {
      const sMin = parseHM(it.start), eMin = parseHM(it.end);
      let a0 = sMin, a1 = eMin;
      if (a1 - a0 < 1.2) { const mid = (a0 + a1) / 2; a0 = Math.max(0, mid - 0.6); a1 = Math.min(1440, mid + 0.6); }
      const cat = CAT_MAP[it.cat] || CAT_MAP.daily;
      const mins = scheduleMinutes(it);
      const label = it.activity + ' · ' + it.start + '–' + it.end + ' (' + fmtDur(mins) + ', ' + fmtPct(mins / total * 100) + ')';
      html += '<path class="clock-sector" data-sched-id="' + escSvg(it.id) + '" d="' + clockArcPath(a0, a1) + '" fill="' + cat.color + '" stroke="var(--paper-2)" stroke-width="1.2" stroke-linejoin="round" tabindex="0" role="button" aria-label="' + escSvg(label + ' 자세히 보기') + '"><title>' + escSvg(label) + '</title></path>';
    });
    /* 가운데 판 + 현재 시각 시침·분침·축 */
    html += '<circle cx="' + CLOCK.cx + '" cy="' + CLOCK.cy + '" r="' + CLOCK.rPlate + '" fill="var(--paper)" stroke="var(--line)" stroke-width="1"/>' + clockHandsMarkup();

    const svg = $('#clockSvg');
    svg.innerHTML = html;
    updateClockNote();
    if (items.length) {
      svg.setAttribute('aria-label', dayName + ' 24시간 일정 시계: ' + items.map(function (it) {
        return it.activity + ' ' + it.start + '부터 ' + it.end + '까지 ' + fmtDur(scheduleMinutes(it)) + ' ' + fmtPct(scheduleMinutes(it) / total * 100);
      }).join(', '));
    } else {
      svg.setAttribute('aria-label', dayName + '에는 등록된 일정이 없어요.');
    }

    /* 범례 */
    const legend = $('#dayLegend');
    legend.innerHTML = '';
    const legendItems = [];
    if (!items.length) {
      legend.append(el('li', { cls: 'empty', text: dayName + '에 등록된 일정이 없어요.' }));
    } else {
      items.forEach(function (it) {
        const mins = scheduleMinutes(it);
        const cat = CAT_MAP[it.cat] || CAT_MAP.daily;
        const li = el('li', {
          cls: 'legend-item',
          attrs: { tabindex: '0', role: 'button', 'data-sched-id': it.id, 'aria-label': (it.activity || '일정') + ' ' + it.start + '부터 ' + it.end + '까지 · 자세히 보기' }
        });
        const dot = el('span', { cls: 'legend-dot' });
        dot.style.background = cat.color;
        const main = el('div', { cls: 'legend-main' });
        main.append(el('span', { cls: 'legend-activity', text: it.activity || '일정' }));
        main.append(el('span', { cls: 'legend-meta', text: cat.label + ' · ' + it.start + '–' + it.end + ' · ' + fmtDur(mins) }));
        if (it.memo) main.append(el('span', { cls: 'legend-memo', text: it.memo }));
        li.append(dot, main, el('span', { cls: 'legend-pct', text: fmtPct(mins / total * 100) }));
        legend.append(li);
        legendItems.push(li);
      });
    }

    /* 요약 글자 · 호버/탭하면 상세 시간 표시 및 강조 */
    if (clockActiveId && !items.some(function (x) { return x.id === clockActiveId; })) clockActiveId = null;
    if (clockHoverId && !items.some(function (x) { return x.id === clockHoverId; })) clockHoverId = null;
    const summary = $('#clockSummary');
    function paintActive() {
      const id = clockHoverId || clockActiveId;
      const active = id ? items.filter(function (x) { return x.id === id; })[0] : null;
      $$('.clock-sector', svg).forEach(function (p) {
        p.classList.toggle('is-active', !!active && p.getAttribute('data-sched-id') === id);
      });
      svg.classList.toggle('has-active', !!active);
      legendItems.forEach(function (li) {
        li.classList.toggle('is-active', !!active && li.getAttribute('data-sched-id') === id);
      });
      if (active) {
        const mins = scheduleMinutes(active);
        const cat = CAT_MAP[active.cat] || CAT_MAP.daily;
        summary.classList.add('is-detail');
        $('#pieTotal').textContent = active.start + '–' + active.end;
        $('#pieSub').textContent = (active.activity || '일정') + ' · ' + cat.label + ' · ' + fmtDur(mins) + ' (' + fmtPct(mins / total * 100) + ')';
      } else {
        summary.classList.remove('is-detail');
        if (total > 0) {
          $('#pieTotal').textContent = fmtDur(total);
          $('#pieSub').textContent = '일정 ' + items.length + '개';
        } else {
          $('#pieTotal').textContent = '0분';
          $('#pieSub').textContent = '아직 일정이 없어요';
        }
      }
    }
    function bindItem(node) {
      const id = node.getAttribute('data-sched-id');
      function pick() {
        clockActiveId = clockActiveId === id ? null : id;
        clockHoverId = null;
        paintActive();
      }
      node.addEventListener('mouseenter', function () { clockHoverId = id; paintActive(); });
      node.addEventListener('mouseleave', function () { if (clockHoverId === id) clockHoverId = null; paintActive(); });
      node.addEventListener('focus', function () { clockHoverId = id; paintActive(); });
      node.addEventListener('blur', function () { if (clockHoverId === id) clockHoverId = null; paintActive(); });
      node.addEventListener('click', function (ev) { ev.stopPropagation(); pick(); });
      node.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); }
      });
    }
    $$('.clock-sector', svg).forEach(bindItem);
    legendItems.forEach(bindItem);
    paintActive();
  }

  /* ───────── 03 생각 노트 (탭 게시판) ───────── */
  const THOUGHTS_PER_PAGE = 3;
  function thoughtPreview(t) {
    const s = String(t.thought || '').replace(/\s+/g, ' ').trim();
    return s.length > 84 ? s.slice(0, 84) + '…' : s;
  }
  function renderThoughts() {
    const tabs = $('#thoughtTabs');
    tabs.innerHTML = '';
    const counts = {};
    NOTE_TYPES.forEach(function (t) {
      counts[t.key] = state.thoughts.filter(function (x) { return x.type === t.key; }).length;
    });
    if (!NOTE_MAP[state.thoughtTab]) state.thoughtTab = NOTE_TYPES[0].key;
    NOTE_TYPES.forEach(function (t) {
      const active = state.thoughtTab === t.key;
      const b = el('button', {
        cls: 'note-tab' + (active ? ' is-active' : ''),
        attrs: {
          type: 'button', role: 'tab', 'aria-selected': active ? 'true' : 'false',
          'aria-label': t.label + ' 생각 ' + (counts[t.key] || 0) + '개'
        }
      });
      b.append(el('span', { text: t.label }), el('span', { cls: 'chip-n', text: String(counts[t.key] || 0) }));
      b.addEventListener('click', function () {
        if (state.thoughtTab === t.key) return;
        state.thoughtTab = t.key;
        state.thoughtPage = 1;
        renderThoughts();
      });
      tabs.append(b);
    });

    const board = $('#thoughtBoard');
    board.innerHTML = '';
    const items = state.thoughts.filter(function (t) { return t.type === state.thoughtTab; });
    const total = items.length;
    if (!total) {
      const cur = NOTE_MAP[state.thoughtTab] || NOTE_TYPES[0];
      board.append(el('p', { cls: 'empty', text: '‘' + cur.label + '’ 분류에 적어 둔 생각이 아직 없어요.' }));
      return;
    }
    const pages = Math.max(1, Math.ceil(total / THOUGHTS_PER_PAGE));
    if (state.thoughtPage > pages) state.thoughtPage = pages;
    if (state.thoughtPage < 1) state.thoughtPage = 1;
    const curPage = state.thoughtPage;
    const start = (curPage - 1) * THOUGHTS_PER_PAGE;

    const wrap = el('div', { cls: 'thought-board' });
    const head = el('div', { cls: 'board-head', attrs: { 'aria-hidden': 'true' } });
    head.append(el('span', { text: '번호' }), el('span', { text: '제목 · 매체 · 한 줄 미리보기' }), el('span', { cls: 'board-head-side', text: '별점 · 날짜' }));
    wrap.append(head);
    const list = el('ul', { cls: 'board-list' });
    items.slice(start, start + THOUGHTS_PER_PAGE).forEach(function (t, i) {
      const type = NOTE_MAP[t.type] || NOTE_TYPES[0];
      const num = total - (start + i);
      const row = el('li', {
        cls: 'board-row',
        attrs: { tabindex: '0', role: 'button', 'aria-label': type.label + ' 생각 ' + num + '번: ' + (t.title || '제목 없는 생각') + ' — 자세히 보기' }
      });
      row.append(el('span', { cls: 'board-no', text: pad2(num) }));
      const main = el('div', { cls: 'board-main' });
      const top = el('div', { cls: 'board-top' });
      const badge = el('span', { cls: 'badge', text: type.label });
      badge.setAttribute('data-type', type.key);
      top.append(badge, el('h3', { cls: 'board-title', text: t.title || '제목 없는 생각' }));
      main.append(top);
      if (t.source) main.append(el('p', { cls: 'board-meta', text: type.sourceLabel + ' · ' + t.source }));
      const preview = thoughtPreview(t);
      if (preview) main.append(el('p', { cls: 'board-preview', text: preview }));
      row.append(main);
      const side = el('div', { cls: 'board-side' });
      const r = Math.max(1, Math.min(5, Number(t.rating) || 0));
      if (r) side.append(el('span', { cls: 'stars', text: '★'.repeat(r) + '☆'.repeat(5 - r), attrs: { role: 'img', 'aria-label': '별점 5점 만점에 ' + r + '점' } }));
      if (t.date) side.append(el('time', { cls: 'board-date', text: fmtDot(t.date), attrs: { datetime: t.date } }));
      row.append(side);
      const open = function () { openThoughtView(t.id); };
      row.addEventListener('click', open);
      row.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); }
      });
      list.append(row);
    });
    wrap.append(list);

    if (pages > 1) {
      const pager = el('nav', { cls: 'pager', attrs: { 'aria-label': '생각 노트 페이지' } });
      const prev = el('button', { text: '이전', attrs: { type: 'button', 'aria-label': '이전 페이지' } });
      prev.disabled = curPage <= 1;
      prev.addEventListener('click', function () {
        if (curPage > 1) { state.thoughtPage = curPage - 1; renderThoughts(); }
      });
      pager.append(prev);
      for (let pg = 1; pg <= pages; pg++) {
        const pb = el('button', {
          cls: pg === curPage ? 'is-current' : '',
          text: String(pg),
          attrs: { type: 'button', 'aria-label': pg + '페이지', 'aria-current': pg === curPage ? 'page' : null }
        });
        pb.addEventListener('click', function () { state.thoughtPage = pg; renderThoughts(); });
        pager.append(pb);
      }
      const next = el('button', { text: '다음', attrs: { type: 'button', 'aria-label': '다음 페이지' } });
      next.disabled = curPage >= pages;
      next.addEventListener('click', function () {
        if (curPage < pages) { state.thoughtPage = curPage + 1; renderThoughts(); }
      });
      pager.append(next);
      pager.append(el('span', { cls: 'pager-info', text: curPage + ' / ' + pages + ' 페이지 · 전체 ' + total + '개' }));
      wrap.append(pager);
    }
    board.append(wrap);
  }

  function openThoughtView(id) {
    const t = state.thoughts.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    const type = NOTE_MAP[t.type] || NOTE_TYPES[0];
    const body = $('#thoughtViewBody');
    body.innerHTML = '';
    const meta = el('div', { cls: 'thought-detail-meta' });
    const badge = el('span', { cls: 'badge', text: type.label });
    badge.setAttribute('data-type', type.key);
    meta.append(badge);
    if (t.date) meta.append(el('time', { cls: 'thought-date', text: fmtDot(t.date), attrs: { datetime: t.date } }));
    const r = Math.max(1, Math.min(5, Number(t.rating) || 0));
    if (r) {
      meta.append(el('span', { cls: 'stars', text: '★'.repeat(r) + '☆'.repeat(5 - r), attrs: { role: 'img', 'aria-label': '별점 5점 만점에 ' + r + '점' } }));
      meta.append(el('span', { cls: 'star-num', text: r + '점' }));
    }
    body.append(meta);
    body.append(el('h3', { cls: 'thought-detail-title', text: t.title || '제목 없는 생각' }));
    if (t.source) body.append(el('p', { cls: 'thought-detail-source', text: type.sourceLabel + ' · ' + t.source }));
    const kws = parseKeywords(t.keywords);
    if (kws.length) {
      const row = el('div', { cls: 'kw-row' });
      kws.forEach(function (k) { row.append(el('span', { cls: 'kw', text: '#' + k })); });
      body.append(row);
    }
    body.append(el('p', { cls: 'thought-detail-body', text: t.thought || '' }));
    const acts = el('div', { cls: 'thought-detail-acts' });
    acts.append(btn('닫기', 'primary', function () { closeLayer('thoughtViewLayer'); }));
    body.append(acts);
    openLayer('thoughtViewLayer');
  }

  /* ───────── 04 일기 ───────── */
  function renderDiary() {
    const list = $('#diaryList');
    list.innerHTML = '';
    if (!state.diary.length) {
      list.append(el('p', { cls: 'empty', text: '아직 적어 둔 일기가 없어요.' }));
      return;
    }
    state.diary.forEach(function (d) {
      const card = el('article', { cls: 'card diary-card' });
      const head = el('header', { cls: 'diary-head' });
      head.append(el('time', { cls: 'diary-date', text: fmtKo(d.date), attrs: d.date ? { datetime: d.date } : null }));
      if (d.title) head.append(el('h3', { cls: 'diary-title', text: d.title }));
      card.append(head, el('p', { cls: 'diary-text', text: d.text || '' }));
      list.append(card);
    });
  }

  /* ───────── 05 미디어과 대학 소식 (가상 데모 예시 카드) ───────── */
  const NEWS_PAGE = 6;
  function sortNews(a, b) {
    return String(b.date || '').localeCompare(String(a.date || '')) || String(a.title || '').localeCompare(String(b.title || ''));
  }
  function renderNews() {
    const grid = $('#newsGrid');
    grid.innerHTML = '';
    const merged = state.news.slice().sort(sortNews);
    const shown = Math.max(NEWS_PAGE, state.newsShown || NEWS_PAGE);
    merged.slice(0, shown).forEach(function (n, i) {
      const url = safeUrl(n.url);
      const featured = i === 0 ? ' featured' : '';
      const card = url
        ? el('a', { cls: 'news-card' + featured, attrs: { href: url, target: '_blank', rel: 'noopener noreferrer' } })
        : el('div', { cls: 'news-card' + featured });
      const meta = [n.source, n.date ? fmtDot(n.date) : ''].filter(Boolean).join(' · ');
      card.append(el('span', { cls: 'news-meta', text: meta || '대학 소식' }));
      card.append(el('h3', { cls: 'news-title', text: n.title }));
      if (n.summary) card.append(el('p', { cls: 'news-sum', text: n.summary }));
      if (url) {
        const open = el('span', { cls: 'news-open' });
        open.append(document.createTextNode('원문 보기 '), el('span', { text: '→' }));
        card.append(open);
      }
      grid.append(card);
    });
    if (!merged.length) grid.append(el('p', { cls: 'empty', text: '대학 소식이 아직 없어요.' }));
    const moreWrap = $('#newsMoreWrap');
    const moreBtn = $('#newsMoreBtn');
    if (!moreWrap || !moreBtn) return;
    const rest = merged.length - shown;
    if (rest > 0) {
      moreWrap.hidden = false;
      moreBtn.textContent = '더 보기 (' + rest + '건)';
      moreBtn.onclick = function () { state.newsShown = shown + NEWS_PAGE; renderNews(); };
    } else {
      moreWrap.hidden = true;
      moreBtn.textContent = '';
      moreBtn.onclick = null;
    }
  }

  /* ───────── 06 자주 가는 사이트 ───────── */
  function renderLinks() {
    const grid = $('#linkGrid');
    grid.innerHTML = '';
    if (!state.links.length) {
      grid.append(el('p', { cls: 'empty', text: '아직 등록한 사이트가 없어요.' }));
      return;
    }
    state.links.forEach(function (l) {
      const url = safeUrl(l.url);
      const card = url
        ? el('a', { cls: 'card link-card', attrs: { href: url, target: '_blank', rel: 'noopener noreferrer' } })
        : el('div', { cls: 'card link-card' });
      card.append(el('span', { cls: 'link-cat', text: l.cat || '기타' }));
      card.append(el('h3', { cls: 'link-name', text: l.name || '사이트' }));
      if (l.memo) card.append(el('p', { cls: 'link-memo', text: l.memo }));
      card.append(el('span', { cls: 'link-domain', text: domainOf(url) }));
      grid.append(card);
    });
  }

  /* ───────── 07 방명록 ───────── */
  function renderGuests() {
    const list = $('#guestList');
    list.innerHTML = '';
    if (!state.guests.length) {
      list.append(el('li', { cls: 'empty', text: '아직 남겨진 방명록이 없어요.' }));
      return;
    }
    state.guests.forEach(function (g) {
      const item = el('li', { cls: 'guest-item' });
      const top = el('div', { cls: 'guest-top' });
      top.append(el('strong', { cls: 'guest-name', text: g.name || '이름 없음' }));
      top.append(el('time', { cls: 'guest-date', text: fmtDot(g.date), attrs: g.date ? { datetime: g.date } : null }));
      item.append(top, el('p', { cls: 'guest-text', text: g.text || '' }));
      list.append(item);
    });
  }

  /* ───────── 사건 연결 ───────── */
  function bindGlobal() {
    document.addEventListener('click', function (ev) {
      const adminOpener = ev.target.closest ? ev.target.closest('[data-demo-admin]') : null;
      if (adminOpener) { ev.preventDefault(); openLayer('demoLayer'); return; }
      const noteBtn = ev.target.closest ? ev.target.closest('[data-demo-note]') : null;
      if (noteBtn) {
        ev.preventDefault();
        toast(noteBtn.getAttribute('data-demo-note') || '가상 데모입니다. 실제 제작 시 이용할 수 있는 기능이에요.');
        return;
      }
      const closer = ev.target.closest ? ev.target.closest('[data-close]') : null;
      if (closer) { ev.preventDefault(); closeLayer(closer.getAttribute('data-close')); return; }
    });

    document.addEventListener('keydown', function (ev) {
      if (!openLayerId) return;
      if (ev.key === 'Escape') { ev.preventDefault(); closeLayer(openLayerId); return; }
      if (ev.key === 'Tab') trapFocus(ev, $('#' + openLayerId));
    });

    /* 방명록: 실제 전송·저장 없이 안내만 */
    const form = $('#guestForm');
    const nameIn = $('#guestName'), textIn = $('#guestText'), count = $('#guestCount');
    function syncCount() { if (count) count.textContent = textIn.value.length + ' / 300'; }
    textIn.addEventListener('input', syncCount);
    syncCount();
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      toast('가상 데모입니다. 방명록은 실제로 전송·저장되지 않았습니다.');
    });
  }

  /* ───────── 차례 막대 현재 위치 표시 ───────── */
  function initSpy() {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.toc a[href^="#"]');
    const map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    const secs = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!secs.length) return;
    try {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          const a = map[en.target.id];
          if (!a) return;
          links.forEach(function (x) { x.classList.toggle('is-current', x === a); });
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      secs.forEach(function (s) { obs.observe(s); });
    } catch (e) {}
  }

  /* ───────── 시작 ───────── */
  function init() {
    loadAll();
    renderToday();
    renderDday();
    renderProfile();
    renderChron();
    renderDay();
    renderThoughts();
    renderDiary();
    renderLinks();
    renderNews();
    renderGuests();
    bindGlobal();
    initSpy();
    setInterval(updateClockHands, 30000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
