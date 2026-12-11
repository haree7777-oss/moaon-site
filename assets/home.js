// 모아온 홈페이지 — 폰 메뉴 · 지금 보는 섹션 표시 · 연락 양식 · 지난 공고. 쿠키·브라우저 저장을 쓰지 않는다(처리방침 7번).
// 연락 양식 받는 곳(기획 3장): 규칙 일꾼(Apps Script) — 「두두 고객장부」 접수에 한 줄 + 대표 메일. 자동 답장 문자 없음.
var HOME = {
  endpoint: '',   // 실제 일꾼 웹 앱 주소(…/exec). 비어 있으면 보내기 단추가 메일 앱을 연다(내용을 채운 메일).
  mail: 'haree7777@gmail.com',
  // 시험판: 대표 브라우저에서만(시험판 켜기 = localStorage 'doodoo-test' = 'on'). 시험 장부에만 기록된다.
  testEndpoint: 'https://script.google.com/macros/s/AKfycbz5Sm1TehfImaOoUlQ3KWHIRz77kMbYZwN1n8Zsz_eo0W_Tznn5ROqgrm7wJfw72aKc/exec'
};
(function () {
  var test = false;
  try { test = localStorage.getItem('doodoo-test') === 'on'; } catch (e) {}   // 읽기만 — 손님 브라우저에는 아무것도 쓰지 않는다
  var endpoint = test ? HOME.testEndpoint : HOME.endpoint;

  // ── 폰 메뉴
  var btn = document.querySelector('.menu-btn'), panel = document.getElementById('m-menu');
  function setMenu(open) { if (!btn || !panel) return; panel.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (btn && panel) {
    btn.addEventListener('click', function () { setMenu(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // ── 주소에 #섹션이 붙어 들어오면(옛 주소 /moaon/ 등에서 넘어옴) 글꼴·이미지가 다 불러진 뒤 그 자리로 다시 맞춘다
  if (location.hash.length > 1) {
    var fix = function () { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    window.addEventListener('load', function () { fix(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fix); });
  }

  // ── 지금 보는 섹션을 메뉴에 표시(첫 화면만)
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="/#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute('href') === '/#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(2)); if (s) io.observe(s); });
  }

  // ── 지난 공고: 공고기간 끝난 공고를 아래로
  var past = document.getElementById('past-notices');
  if (past) {
    var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    document.querySelectorAll('#notices .notice-item').forEach(function (el) {
      if (el.dataset.end && el.dataset.end < today) { past.querySelector('.notice-items').appendChild(el); past.hidden = false; }
    });
  }

  // ── 연락 양식
  var form = document.getElementById('contact-form');
  if (!form) return;
  var err = form.querySelector('.err'), send = form.querySelector('button[type=submit]'), done = document.getElementById('contact-sent');
  send.disabled = false;   // 스크립트가 붙은 뒤에만 보낼 수 있다(그 전에 누르면 내용이 주소에 실릴 수 있음)
  function v(name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; }
  function fail(msg, el) { err.textContent = msg; err.hidden = false; if (el && el.focus) el.focus(); }
  function sent() { form.hidden = true; done.hidden = false; done.focus(); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    if (v('website')) return;   // 자동 등록 막기(사람 눈에 안 보이는 칸)
    var type = form.querySelector('input[name="type"]:checked');
    var o = { '이름': v('name'), '업체': v('org'), '연락처': v('reach'), '종류': type ? type.value : '', '내용': v('body') };
    if (!o['이름']) return fail('이름을 적어 주세요.', form.elements.name);
    if (!o['연락처']) return fail('연락받으실 휴대폰 번호나 이메일을 적어 주세요.', form.elements.reach);
    if (!/@/.test(o['연락처']) && o['연락처'].replace(/\D/g, '').length < 9) return fail('연락처를 다시 확인해 주세요.', form.elements.reach);
    if (!o['종류']) return fail('문의 종류를 골라 주세요.', form.querySelector('input[name="type"]'));
    if (!o['내용']) return fail('문의 내용을 적어 주세요.', form.elements.body);

    if (!endpoint) {   // 일꾼 주소가 없을 때: 같은 내용으로 메일 쓰기 창을 연다
      var lines = ['문의 종류: ' + o['종류'], '이름: ' + o['이름'], o['업체'] ? '업체명: ' + o['업체'] : '', '연락처: ' + o['연락처'], '', o['내용']].filter(function (x, i) { return x !== '' || i === 4; });
      location.href = 'mailto:' + HOME.mail + '?subject=' + encodeURIComponent('[모아온 홈페이지] ' + o['종류'] + ' — ' + o['이름']) + '&body=' + encodeURIComponent(lines.join('\n'));
      return;
    }
    o.kind = 'contact';
    if (test) o.test = true;
    send.disabled = true;
    fetch(endpoint, { method: 'POST', body: JSON.stringify(o) })   // 글자(text/plain)로 보내 미리 묻기 요청을 만들지 않는다
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.ok) sent(); else throw new Error(r && r.msg || ''); })
      .catch(function () { send.disabled = false; fail('보내지 못했습니다. 잠시 뒤 다시 보내시거나 010-4689-8106으로 전화 주세요.'); });
  });
})();
