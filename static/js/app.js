(function () {
  var $ = function (id) { return document.getElementById(id); };

  /* Theme picker (the starting theme is set by the inline script in <head>) */
  var root = document.documentElement, themeBtn = $('themeBtn'), panel = $('themePanel');

  function paintTheme() {
    document.querySelectorAll('[data-set-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.setMode === root.dataset.mode);
    });
    document.querySelectorAll('[data-set-accent]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.setAccent === root.dataset.accent);
    });
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  function openPanel(open) {
    panel.hidden = !open;
    themeBtn.setAttribute('aria-expanded', open);
  }
  function choose(key, value) {
    root.dataset[key] = value;
    try { localStorage.setItem(key, value); } catch (e) {}
    paintTheme();
  }

  themeBtn.addEventListener('click', function () { openPanel(panel.hidden); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) { return; }
    if (b.dataset.setMode) { choose('mode', b.dataset.setMode); }
    if (b.dataset.setAccent) { choose('accent', b.dataset.setAccent); }
  });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && !e.target.closest('.theme')) { openPanel(false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { openPanel(false); themeBtn.focus(); }
  });
  paintTheme();
  var lit = { 3: 'f', 10: 'h', 16: 'h', 25: 'h', 31: 'h', 37: 'h', 43: 's', 45: 's' };

  function board(tappable) {
    var out = '<div class="board">';
    for (var i = 0; i < 49; i++) {
      var cls = 'hold ' + (lit[i] || '');
      out += tappable ? '<button class="' + cls + '" aria-label="Hold ' + (i + 1) + '"></button>' : '<i class="' + cls + '"></i>';
    }
    return out + '</div>';
  }

  var doc = '<div class="doc"><i></i><i></i><i class="r" style="width:60%"></i><i></i><i style="width:75%"></i><i class="r"></i><i></i><i style="width:50%"></i></div>';

  var posts = [
    { title: 'betabud.cloud', art: board(false), play: 'board', url: 'https://betabud.cloud',
      text: 'Search 47,000+ Kilter Board climbs, see them on a to-scale board, then light them up on the wall over Bluetooth. Plus a logbook and climb groups.' },
    { title: 'typeflow.cloud', art: '<div><span class="big">91</span><span class="small">words per minute</span></div>', play: 'type', url: 'https://typeflow.cloud',
      text: 'A typing-speed platform with real-time scoring, leaderboards, daily challenges and unlockable rewards.' },
    { title: 'eDiscovery-Lite', art: doc, url: 'https://ediscoverylite.solutions',
      text: 'Ingest, redact, code, produce and audit documents, with a hash-chained audit trail.' },
    { title: 'Automations', art: '<span class="emoji">⚙️</span>',
      text: 'If a task is slow to do by hand, I would rather script it once. Python, VBA, Power Automate.' },
    { title: 'AI-assisted', art: '<span class="emoji">🤖</span>',
      text: 'AI for the groundwork, hands-on for the parts that decide whether something is actually good.' },
    { title: 'This profile', art: '<span class="emoji">🪞</span>',
      text: 'A portfolio dressed up as a profile. Tap around.' }
  ];

  var stories = {
    apps: { name: 'Apps', slides: [
      ['🧗', 'betabud.cloud', 'A search engine and logbook for Kilter Board climbs.'],
      ['⌨️', 'typeflow.cloud', 'How fast can you type? Leaderboards included.'],
      ['⚖️', 'eDiscovery-Lite', 'Document review, redaction and audit trails.']] },
    kilter: { name: 'Kilter', slides: [
      ['💡', 'I climb on the Kilter board', 'So I built something for it.'],
      ['📱', '47,000+ climbs', 'Searchable, loggable and sent to the wall over Bluetooth with betabud.']] },
    tension: { name: 'Tension', slides: [
      ['🪵', 'Tension board too', 'More of it over on @con.climbs.']] },
    toolkit: { name: 'Toolkit', slides: [
      ['🧰', 'Any language', 'AI-assisted building: pick the right tool, not the familiar one.'],
      ['⚙️', 'Automate it', 'Python, VBA and Power Automate for the repetitive stuff.']] },
    work: { name: 'Day job', slides: [
      ['🖥️', 'Microsoft 365', 'Teams, SharePoint, Exchange, Azure AD and Intune.'],
      ['📋', 'Keeping things running', 'ITIL, incident and change management.']] }
  };

  /* Grid */
  posts.forEach(function (p) {
    var b = document.createElement('button');
    b.className = 'tile';
    b.setAttribute('aria-label', p.title);
    b.innerHTML = '<span class="art">' + p.art + '</span><span class="label">' + p.title + '</span>';
    b.addEventListener('click', function () { openPost(p); });
    $('builds').appendChild(b);
  });
  /* Tabs */
  var tabs = document.querySelectorAll('[data-tab]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (o) {
        o.setAttribute('aria-selected', o === t);
        $(o.dataset.tab).hidden = o !== t;
      });
    });
  });

  /* Posts */
  var like = $('like');
  function setLike(on) { like.setAttribute('aria-pressed', on); like.textContent = on ? '❤️' : '🤍'; }

  function openPost(p) {
    $('pTitle').textContent = p.title;
    $('pText').textContent = p.text;
    $('pLink').hidden = !p.url;
    if (p.url) { $('pLink').href = p.url; $('pLink').textContent = 'Visit ' + p.title + ' →'; }
    setLike(false);
    var m = $('pMedia');
    if (p.play === 'board') { boardGame(m); }
    else if (p.play === 'type') { typeGame(m); }
    else { m.innerHTML = '<div class="art" style="width:100%;height:100%">' + p.art + '</div>'; }
    $('post').showModal();
  }

  function boardGame(m) {
    m.innerHTML = '<div class="play">' + board(true) + '<span class="hint">Tap holds to set your own climb</span></div>';
    var order = ['', 's', 'h', 'f'];
    m.querySelectorAll('.hold').forEach(function (h) {
      h.addEventListener('click', function () {
        var now = order.filter(function (c) { return c && h.classList.contains(c); })[0] || '';
        var next = order[(order.indexOf(now) + 1) % order.length];
        h.className = 'hold ' + next;
      });
    });
  }

  function typeGame(m) {
    var phrase = 'send the climb then ship the code';
    m.innerHTML = '<div class="play"><span class="hint">How fast are you?</span><div class="phrase" id="phrase"></div>' +
      '<input id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="start typing" aria-label="Type the phrase">' +
      '<div class="big" style="font-size:3rem" id="wpm">0</div><span class="hint">words per minute</span></div>';
    var input = $('typed'), start = 0, done = false;
    function paint() {
      var v = input.value, html = '';
      for (var i = 0; i < phrase.length; i++) {
        var tag = i >= v.length ? '' : (v[i] === phrase[i] ? 'em' : 'u');
        var ch = phrase[i] === ' ' ? ' ' : phrase[i];
        html += tag ? '<' + tag + '>' + ch + '</' + tag + '>' : ch;
      }
      $('phrase').innerHTML = html;
    }
    input.addEventListener('paste', function (e) { e.preventDefault(); });
    input.addEventListener('input', function () {
      if (done) { return; }
      if (!start) { start = Date.now(); }
      paint();
      /* count at least 2s, so the first keystrokes can't show an absurd speed */
      var mins = Math.max(Date.now() - start, 2000) / 60000;
      $('wpm').textContent = Math.round(input.value.length / 5 / mins);
      if (input.value === phrase) { done = true; input.value = 'nice. now beat it on typeflow'; input.disabled = true; }
    });
    paint();
  }

  $('pMedia').addEventListener('dblclick', function () {
    setLike(true);
    var h = document.createElement('span');
    h.className = 'burst';
    h.textContent = '❤️';
    $('pMedia').appendChild(h);
    setTimeout(function () { h.remove(); }, 800);
  });
  like.addEventListener('click', function () { setLike(like.getAttribute('aria-pressed') !== 'true'); });
  $('pClose').addEventListener('click', function () { $('post').close(); });
  $('post').addEventListener('click', function (e) { if (e.target === this) { this.close(); } });

  /* Stories */
  var current, index, timer;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show() {
    clearTimeout(timer);
    var s = current.slides[index];
    $('bars').innerHTML = current.slides.map(function (_, i) {
      return '<i class="' + (i < index ? 'done' : (i === index ? (calm ? 'done' : 'on') : '')) + '"></i>';
    }).join('');
    $('sBody').innerHTML = '<span class="e">' + s[0] + '</span><h2>' + s[1] + '</h2><p>' + s[2] + '</p>';
    if (!calm) { timer = setTimeout(function () { step(1); }, 5000); }
  }
  function step(d) {
    index = Math.max(0, index + d);
    if (index >= current.slides.length) { $('story').close(); return; }
    show();
  }
  document.querySelectorAll('[data-story]').forEach(function (b) {
    b.addEventListener('click', function () {
      current = stories[b.dataset.story];
      index = 0;
      $('sName').textContent = current.name;
      b.classList.add('seen');
      $('story').showModal();
      show();
    });
  });
  $('sBody').addEventListener('click', function (e) {
    var r = this.getBoundingClientRect();
    step(e.clientX - r.left < r.width / 3 ? -1 : 1);
  });
  $('story').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { step(1); }
    if (e.key === 'ArrowLeft') { step(-1); }
  });
  $('sClose').addEventListener('click', function () { $('story').close(); });
  $('story').addEventListener('close', function () { clearTimeout(timer); });
})();
