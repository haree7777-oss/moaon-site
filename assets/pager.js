// PC(960px 이상)는 메뉴를 누르면 섹션이 좌우로 넘어가고, 폰은 세로 스크롤(대표 2026-12-12). 섹션 주소(#moaon·#about·#business·#doodoo·#contact)로 들어오면 그 섹션이 바로 열린다.
(function () {
  var pc = window.matchMedia('(min-width:960px)');
  var main = document.getElementById('main'), track = main && main.querySelector('.track'), foot = document.querySelector('footer.foot');
  if (!track) return;
  var secs = Array.prototype.slice.call(track.children).filter(function (s) { return s.tagName === 'SECTION' && s.id; });
  var alias = { about: 'moaon' };   // #about 으로 들어와도 모아온
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="#"]'));
  var cur = 0;

  function idx(hash) {
    var id = String(hash || '').replace(/^#/, ''); id = alias[id] || id;
    for (var i = 0; i < secs.length; i++) if (secs[i].id === id) return i;
    return -1;
  }
  function mark(i) {
    links.forEach(function (a) { if (idx(a.getAttribute('href')) === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  function show(i, still) {
    if (i < 0) i = 0;
    cur = i;
    if (!document.documentElement.classList.contains('pager-on')) { mark(i); return; }
    track.classList.toggle('still', !!still);
    track.style.transform = 'translateX(' + (-100 * i) + '%)';
    secs.forEach(function (s, k) { if (k === i) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
    secs[i].appendChild(foot);          // 바닥글은 지금 섹션 끝에
    secs[i].scrollTop = 0;
    main.scrollLeft = 0;
    mark(i);
    if (!still) { secs[i].setAttribute('tabindex', '-1'); secs[i].focus({ preventScroll: true }); }
    if (still) requestAnimationFrame(function () { track.classList.remove('still'); });
  }
  function mode() {
    var on = pc.matches;
    document.documentElement.classList.toggle('pager-on', on);
    // 옛 스타일 파일이 남아 넘김 규칙이 없으면 켜지 않는다(세로 그대로)
    if (on && getComputedStyle(track).display !== 'flex') { on = false; document.documentElement.classList.remove('pager-on'); }
    if (on) show(Math.max(0, idx(location.hash)), true);
    else {   // 폰: 세로 원래대로
      track.style.transform = '';
      secs.forEach(function (s) { s.removeAttribute('inert'); });
      main.parentNode.insertBefore(foot, main.nextSibling);
    }
  }

  // 섹션 링크(메뉴·단추·바닥글): PC는 넘기고 주소만 바꾼다. 폰은 보통 링크(세로 이동)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !document.documentElement.classList.contains('pager-on')) return;
    var i = idx(a.getAttribute('href'));
    if (i < 0) return;
    e.preventDefault();
    if (location.hash !== '#' + secs[i].id) history.pushState(null, '', '#' + secs[i].id);
    show(i, false);
  });
  window.addEventListener('popstate', function () { if (document.documentElement.classList.contains('pager-on')) show(Math.max(0, idx(location.hash)), false); });
  window.addEventListener('hashchange', function () { if (document.documentElement.classList.contains('pager-on')) show(Math.max(0, idx(location.hash)), false); });
  (pc.addEventListener ? pc.addEventListener('change', mode) : pc.addListener(mode));
  mode();
})();
