/* ==========================================================================
   MGWorks — 메인 사이트 v3 (가상 데모 5종)
   - CDN(GSAP / ScrollTrigger / Lenis)이 없거나, 모션 최소화 설정이거나, 좁은 화면이면
     자동으로 일반 스크롤 + 카드 목록으로 동작합니다.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ----------------------------------------------------------------------
     1. 헤더 스크롤 상태 · 모바일 메뉴
     ---------------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  function closeMenu() {
    if (!header || !navToggle) return;
    header.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '메뉴 열기');
  }

  if (header) {
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('nav-open')) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  /* ----------------------------------------------------------------------
     2. 모션 라이브러리 확인 (CDN 실패 시 조용히 폴백)
     ---------------------------------------------------------------------- */
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var lenis = null;

  if (hasGsap && !reduceMotion) {
    try {
      window.gsap.registerPlugin(window.ScrollTrigger);
      html.classList.add('gsap-ok');
    } catch (err) {
      hasGsap = false;
    }
  }

  if (hasGsap && !reduceMotion && typeof window.Lenis === 'function') {
    try {
      lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } catch (err) {
      lenis = null;
    }
  }

  /* ----------------------------------------------------------------------
     3. 내부 앵커 이동 (Lenis가 있으면 부드럽게, 없으면 기본 스크롤)
     ---------------------------------------------------------------------- */
  var HEADER_OFFSET = 72;

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var hash = link.getAttribute('href');
    if (!hash || hash === '#') return;

    e.preventDefault();

    // 맨 위로 (헤더가 fixed라 좌표 계산 대신 0으로 이동)
    if (hash === '#top') {
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      try { history.replaceState(null, '', hash); } catch (err) { /* file:// 등에서는 생략 */ }
      return;
    }

    var target = document.querySelector(hash);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { offset: -HEADER_OFFSET });
    } else {
      var top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    try { history.replaceState(null, '', hash); } catch (err) { /* file:// 등에서는 생략 */ }
  });

  /* ----------------------------------------------------------------------
     4. 스크롤 등장 모션 (GSAP + ScrollTrigger)
     ---------------------------------------------------------------------- */
  if (hasGsap && !reduceMotion) {
    var reveals = document.querySelectorAll('.reveal');
    for (var r = 0; r < reveals.length; r++) {
      window.gsap.fromTo(
        reveals[r],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: reveals[r], start: 'top 88%', once: true }
        }
      );
    }

    var heroBits = document.querySelectorAll('.hero-copy > *');
    if (heroBits.length) {
      window.gsap.from(heroBits, {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power3.out',
        delay: 0.1,
        clearProps: 'opacity,transform'
      });
    }
  }

  /* ----------------------------------------------------------------------
     5. 데모 쇼케이스 (데스크톱 + 모션 허용 + GSAP 로드 시에만 고정 스크롤)
        그 외에는 HTML에 항상 있는 카드 목록이 그대로 보임
     ---------------------------------------------------------------------- */
  var showcaseTrack = document.querySelector('.showcase-track');
  var showcaseItems = Array.prototype.slice.call(document.querySelectorAll('.showcase-item'));
  var showcaseSlides = Array.prototype.slice.call(document.querySelectorAll('.showcase-slide'));
  var progressBars = Array.prototype.slice.call(document.querySelectorAll('.showcase-progress span'));
  var wideQuery = window.matchMedia ? window.matchMedia('(min-width: 960px)') : null;
  var activeIndex = -1;

  function setActive(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    showcaseItems.forEach(function (el, i) {
      var on = i === index;
      el.classList.toggle('is-active', on);
      if (on) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
    showcaseSlides.forEach(function (el, i) {
      var on = i === index;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    progressBars.forEach(function (el, i) {
      el.classList.toggle('is-on', i === index);
    });
  }

  function updateShowcase() {
    if (!showcaseTrack || !html.classList.contains('showcase-ok')) return;
    var rect = showcaseTrack.getBoundingClientRect();
    var total = showcaseTrack.offsetHeight - window.innerHeight;
    if (total <= 0) { setActive(0); return; }
    var progress = Math.min(Math.max(-rect.top, 0), total) / total;
    var index = Math.min(showcaseItems.length - 1, Math.floor(progress * showcaseItems.length));
    setActive(index);
  }

  function enableShowcase() {
    var can = hasGsap && !reduceMotion && (!wideQuery || wideQuery.matches) && showcaseItems.length > 0;
    html.classList.toggle('showcase-ok', can);
    if (can) updateShowcase();
  }

  if (showcaseTrack && showcaseItems.length) {
    enableShowcase();

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!html.classList.contains('showcase-ok') || ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        updateShowcase();
      });
    }, { passive: true });

    window.addEventListener('resize', function () {
      enableShowcase();
      updateShowcase();
    });

    if (wideQuery) {
      if (typeof wideQuery.addEventListener === 'function') {
        wideQuery.addEventListener('change', enableShowcase);
      } else if (typeof wideQuery.addListener === 'function') {
        wideQuery.addListener(enableShowcase);
      }
    }

    showcaseItems.forEach(function (item, i) {
      item.addEventListener('click', function () {
        if (!html.classList.contains('showcase-ok')) return;
        var trackTop = showcaseTrack.getBoundingClientRect().top + window.scrollY;
        var scrollable = showcaseTrack.offsetHeight - window.innerHeight;
        var target = trackTop + scrollable * ((i + 0.5) / showcaseItems.length);
        if (lenis) lenis.scrollTo(target);
        else window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
  }

  /* ----------------------------------------------------------------------
     6. 이메일 주소 복사
     ---------------------------------------------------------------------- */
  var copyBtn = document.getElementById('copy-email');
  var copyStatus = document.getElementById('copy-status');
  var EMAIL = 'anmungyo@gmail.com';
  var statusTimer = null;

  function setCopyStatus(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    if (statusTimer) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () { copyStatus.textContent = ''; }, 3200);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || EMAIL;

      function finish(ok) {
        copyBtn.classList.toggle('is-copied', !!ok);
        if (ok) {
          copyBtn.textContent = '복사됨 ✓';
          setCopyStatus('이메일 주소를 클립보드에 복사했습니다.');
        } else {
          setCopyStatus('복사가 되지 않았습니다. 주소를 직접 선택해 복사해 주세요: ' + email);
        }
        window.setTimeout(function () {
          copyBtn.textContent = '이메일 주소 복사';
          copyBtn.classList.remove('is-copied');
        }, 2200);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () { finish(true); },
          function () { finish(legacyCopy(email)); }
        );
      } else {
        finish(legacyCopy(email));
      }
    });
  }

  /* ----------------------------------------------------------------------
     7. 문의 폼 → mailto 초안 만들기 (사이트에서 전송·저장하지 않음)
     ---------------------------------------------------------------------- */
  var TOPIC_LABELS = {
    pension: '펜션·풀빌라 (여울재 데모)',
    cafe: '카페 (소로 로스터리 데모)',
    clinic: '한의원 (바른결 한의원 데모)',
    '개인·포트폴리오': '개인 · 포트폴리오 (열여덟의 미디어 노트 데모)',
    store: '브랜드 스토어 · 쇼핑몰 쇼케이스 (토운 스튜디오 데모)',
    other: '기타 업종'
  };

  var topicSelect = document.getElementById('inquiry-topic');

  // "이 업종으로 만들기" 링크(?topic=...)로 들어오면 관심 업종을 미리 선택
  try {
    var params = new URLSearchParams(window.location.search);
    var topicParam = params.get('topic');
    if (topicParam && topicSelect && TOPIC_LABELS[topicParam]) {
      topicSelect.value = topicParam;
    }
  } catch (err) { /* 구형 브라우저는 그냥 넘어감 */ }

  var inquiryForm = document.getElementById('inquiry-form');
  var formStatus = document.getElementById('form-status');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (typeof inquiryForm.reportValidity === 'function' && !inquiryForm.checkValidity()) {
        inquiryForm.reportValidity();
        return;
      }

      var name = (document.getElementById('inq-name').value || '').trim();
      var contact = (document.getElementById('inq-contact').value || '').trim();
      var message = (document.getElementById('inq-message').value || '').trim();
      var topicValue = topicSelect ? topicSelect.value : '';
      var topicLabel = TOPIC_LABELS[topicValue] || '선택 안 함';

      var subject = '[MGWorks 문의] ' + (TOPIC_LABELS[topicValue] || '일반 문의') + ' — ' + name;
      var bodyLines = [
        '안녕하세요, MGWorks에 문의드립니다.',
        '',
        '이름: ' + name,
        '연락처: ' + (contact || '미입력'),
        '관심 업종: ' + topicLabel,
        '',
        '문의 내용:',
        message,
        ''
      ];

      var href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(bodyLines.join('\r\n'));

      if (formStatus) {
        formStatus.textContent = '메일 앱을 여는 중입니다. 열리지 않으면 ' + EMAIL + ' 으로 직접 보내 주세요.';
      }
      window.location.href = href;
    });
  }

  /* ----------------------------------------------------------------------
     8. 푸터 연도
     ---------------------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
