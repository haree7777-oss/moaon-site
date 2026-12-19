// PC(960px 이상)는 메뉴를 누르면 섹션이 좌우로 넘어가고, 폰은 세로 스크롤(대표 2026-12-12). 섹션 주소(#moaon·#about·#business·#doodoo·#contact)로 들어오면 그 섹션이 바로 열린다.
(function () {
  var pc = window.matchMedia('(min-width:960px)');
  var main = document.getElementById('main'), track = main && main.querySelector('.track'), foot = document.querySelector('footer.foot');
  if (!track) return;
  var secs = Array.prototype.slice.call(track.children).filter(function (s) { return s.tagName === 'SECTION' && s.id; });
  var alias = { about: 'moaon' };   // #about 으로 들어와도 모아온
  // 지금 위치 표시를 붙일 곳: PC 메뉴 · 폰 메뉴판 · 폰 머리의 연락하기 단추
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a[href^="#"], .m-menu a[href^="#"], header a.btn[href^="#"]'));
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
      cur = -1; onScroll();
    }
  }

  // 폰(세로): 스크롤 위치로 지금 화면의 섹션을 표시 — 머리 아래 40% 선을 지난 마지막 섹션, 맨 아래면 마지막 섹션
  function spy() {
    if (document.documentElement.classList.contains('pager-on')) return;
    var line = window.innerHeight * 0.4, i = 0;
    for (var k = 0; k < secs.length; k++) if (secs[k].getBoundingClientRect().top <= line) i = k;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) i = secs.length - 1;
    if (i !== cur || !links.some(function (a) { return a.hasAttribute('aria-current'); })) { cur = i; mark(i); }
  }
  function onScroll() { spy(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  // 섹션 주소로 옮기거나 뒤로 가기를 해도 표시가 맞게(폰)
  window.addEventListener('hashchange', function () { setTimeout(onScroll, 60); });
  window.addEventListener('popstate', function () { setTimeout(onScroll, 60); });


  // 폰: 연락하기로 가면 단추(전화·문자·이메일)가 화면 아래로 잘리지 않게 — 단추가 보일 만큼만 더 올린다(작은 화면이면 제목보다 단추 먼저)
  function fitContact(smooth) {
    if (document.documentElement.classList.contains('pager-on')) return;
    var c = document.getElementById('contact'); if (!c) return;
    var bs = Array.prototype.filter.call(c.querySelectorAll('.reach .btn'), function (b) { return b.offsetParent; });
    var keep = c.querySelector('.lead') || c.querySelector('h2'); if (!bs.length || !keep) return;   // 아주 작은 화면이면 제목은 넘기고 소개 문장부터
    var head = (document.querySelector('header') || {}).offsetHeight || 60;
    var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;   // 브라우저 막대를 뺀, 실제로 보이는 높이
    var need = bs[bs.length - 1].getBoundingClientRect().bottom + 28 - vh;   // 더 올려야 하는 만큼
    var room = keep.getBoundingClientRect().top - head - 8;                                   // 소개 문장이 머리 밑에 숨지 않는 한도
    var by = Math.min(need, room);
    if (by > 1) window.scrollBy({ top: by, behavior: smooth ? 'smooth' : 'auto' });
  }
  function afterScroll(fn) {   // 부드러운 이동이 멈춘 뒤에 한 번
    var done = false, t;
    function go() { if (done) return; done = true; window.removeEventListener('scroll', wait); fn(); }
    function wait() { clearTimeout(t); t = setTimeout(go, 160); }
    window.addEventListener('scroll', wait, { passive: true });
    t = setTimeout(go, 400);
  }
  function toContactSoon() { if (location.hash === '#contact') afterScroll(function () { fitContact(false); }); }
  window.addEventListener('hashchange', toContactSoon);
  window.addEventListener('load', function () { setTimeout(toContactSoon, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(toContactSoon, 150); });
  // 이미 #contact 인 채로 연락하기를 또 누르면 hashchange 가 없으니 직접
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#contact"]');
    if (a && location.hash === '#contact' && !document.documentElement.classList.contains('pager-on')) afterScroll(function () { fitContact(false); });
  });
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
