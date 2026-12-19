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

  // ── 연락하기 [번호 복사]·[주소 복사](PC·마우스 화면) — 복사하면 「복사했습니다」 잠깐 표시
  var said = document.querySelector('#contact .copied'), sayT;
  function copyOld(t) {
    return new Promise(function (ok, no) {
      var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); }
      document.body.removeChild(ta);
    });
  }
  function copyText(t) {   // 새 방식이 막히면 예전 방식으로 한 번 더
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(function () { return copyOld(t); });
    return copyOld(t);
  }
  document.querySelectorAll('#contact button.copy').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      copyText(b.getAttribute('data-copy')).then(function () {
        b.textContent = '복사했습니다';
        if (said) said.textContent = b.getAttribute('data-copy') + ' — 복사했습니다';
        clearTimeout(sayT);
        sayT = setTimeout(function () { b.textContent = label; if (said) said.textContent = ''; }, 1800);
      }, function () { if (said) said.textContent = '복사가 되지 않았습니다. 글자를 선택해 복사해 주세요.'; });
    });
  });
})();
