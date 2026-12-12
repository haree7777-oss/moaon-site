// 모아온 홈페이지 — 폰 메뉴 · 지난 공고(섹션 넘김·메뉴 표시는 pager.js). 쿠키·브라우저 저장을 쓰지 않는다(처리방침 7번). 연락은 전화·이메일만(대표 2026-12-12 — 양식 없앰).
(function () {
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
    var fix = function () { if (document.documentElement.classList.contains('pager-on')) return; var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    window.addEventListener('load', function () { fix(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fix); });
  }

  // ── 지난 공고: 공고기간 끝난 공고를 아래로
  var past = document.getElementById('past-notices');
  if (past) {
    var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    document.querySelectorAll('#notices .notice-item').forEach(function (el) {
      if (el.dataset.end && el.dataset.end < today) { past.querySelector('.notice-items').appendChild(el); past.hidden = false; }
    });
  }
})();
