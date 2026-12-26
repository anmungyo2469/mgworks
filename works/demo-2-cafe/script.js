/* ==========================================================================
   MGWorks 데모 공통 스크립트 (v1)
   - 모바일 메뉴, 헤더 그림자, 스크롤 등장(IntersectionObserver),
     데모 폼 안내(실제 전송 없음)
   - JS가 없거나 모션 최소화 설정이면 모든 내용이 그대로 보입니다.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 1. 헤더 · 모바일 메뉴 ---------- */
  var header = document.querySelector('.demo-header');
  var toggle = document.querySelector('.demo-toggle');
  var nav = document.getElementById('demo-nav');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  function closeMenu() {
    if (!header || !toggle) return;
    header.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '메뉴 열기');
  }

  if (header) {
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  if (header && toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('nav-open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ---------- 2. 스크롤 등장 (IntersectionObserver) ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (revealEls.length && !reduceMotion && 'IntersectionObserver' in window) {
    html.classList.add('js-reveal');

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- 3. 데모 폼 — 실제 전송되지 않음을 안내 ---------- */
  var demoForms = Array.prototype.slice.call(document.querySelectorAll('form.demo-form'));

  demoForms.forEach(function (form) {
    var status = form.querySelector('.demo-form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (typeof form.reportValidity === 'function' && !form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (status) {
        status.textContent = '데모 폼입니다. 입력하신 내용은 실제로 전송되거나 저장되지 않았습니다.';
      }

      if (typeof form.reset === 'function') form.reset();
    });
  });
})();
