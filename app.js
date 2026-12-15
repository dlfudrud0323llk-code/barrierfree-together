(function () {
  const REG = ['pohang', 'gyeongju', 'yeongdeok', 'andong'];
  const CHIPS = [['all', '전체'], ['p', '🅿️ 장애인주차'], ['t', '🚻 장애인화장실'], ['e', '🛗 엘리베이터'], ['top', '⭐ 9점 이상'], ['yt', '▶ 영상 있음'], ['pohang', '포항'], ['gyeongju', '경주'], ['yeongdeok', '영덕'], ['andong', '안동']];
  const TAG = { p: ['b-pt', '🅿️ 장애인주차'], t: ['b-el', '🚻 장애인화장실'], e: ['b-wc', '🛗 엘리베이터'], w: ['b-wc', '♿ 휠체어'] };
  let F = 'all', Q = '', map, markers = {};
  const $ = id => document.getElementById(id);
  const col = s => s == null ? '#888780' : s >= 9 ? '#0f6e56' : s >= 7 ? '#0d3d8f' : '#ef9f27';
  const ytUrl = id => 'https://www.youtube.com/watch?v=' + id;
  const fmtDate = p => p.date ? p.date.replace(/-/g, '.') + (p.est ? ' (추정)' : '') : '';

  function ok(p) {
    if (Q && !(p.name + p.sub + p.type + (p.addr || '')).toLowerCase().includes(Q)) return false;
    if (F === 'all') return true;
    if (F === 'p' || F === 't' || F === 'e') return p.tags.includes(F);
    if (F === 'top') return p.score != null && p.score >= 9;
    if (F === 'yt') return !!p.yt;
    return p.region === F;
  }

  function card(p) {
    const tg = p.tags.length ? p.tags.map(t => `<span class="badge ${TAG[t][0]}">${TAG[t][1]}</span>`).join('') : '<span class="badge b-no">편의시설 확인 필요</span>';
    const yt = p.yt ? '<span class="badge" style="background:#fde8e8;color:#c4302b">▶ 영상</span>' : '';
    const sc = p.score == null ? '미채점 특별취재' : '배프점수 ' + p.score + '/10';
    return `<div class="pcard" onclick="BAEP.open(${p.id})"><div class="pthumb" style="background:var(--gray1)">${p.emoji}</div><div class="pi"><div style="display:flex;align-items:center;gap:5px"><span class="pname">${p.name}</span><span class="reg-tag">${p.sub}</span></div><div class="paddr">${p.type}</div><div class="badges">${tg}${yt}</div><div class="srow"><span class="sc" style="background:${col(p.score)}">${sc}</span></div></div></div>`;
  }

  function render() {
    const L = PLACES.filter(ok);
    const h = L.length ? L.map(card).join('') : '<div style="padding:24px;text-align:center;color:var(--text3)">해당하는 여행지가 없습니다.</div>';
    $('map-list').innerHTML = h;
    $('list-list').innerHTML = h;
    $('cnt').textContent = L.length + '곳';
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.f === F));
    PLACES.forEach(p => {
      const m = markers[p.id]; if (!m) return;
      const on = ok(p);
      if (on && !map.hasLayer(m)) m.addTo(map);
      if (!on && map.hasLayer(m)) map.removeLayer(m);
    });
  }

  function initMap() {
    map = L.map('map');
    const tl = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 18, referrerPolicy: 'origin' }).addTo(map);
    const mc = $('map'); mc.style.background = '#e4ebf2'; mc.style.position = 'relative';
    const warn = document.createElement('div');
    warn.style.cssText = 'position:absolute;left:8px;right:8px;bottom:26px;z-index:1000;background:rgba(255,255,255,.95);border:1px solid #d3d1c7;border-radius:10px;padding:8px 10px;font-size:11px;line-height:1.5;color:#5f5e5a;display:none';
    warn.innerHTML = '지도 배경을 불러오지 못했어요. 인터넷 연결을 확인하고, 파일을 직접 열지 말고 웹 주소(https)로 접속해 주세요. 핀은 그대로 사용할 수 있어요.';
    mc.appendChild(warn);
    let loaded = false, errs = 0;
    tl.on('tileload', () => { loaded = true; warn.style.display = 'none'; });
    tl.on('tileerror', () => { if (!loaded && ++errs >= 3) warn.style.display = 'block'; });
    if (location.protocol === 'file:') { warn.style.display = 'block'; }
    const pts = [];
    PLACES.forEach(p => {
      if (p.lat == null) return;
      const ic = L.divIcon({ className: '', html: `<div class="pin" style="background:${col(p.score)}"></div>`, iconSize: [22, 22], iconAnchor: [11, 22] });
      const m = L.marker([p.lat, p.lng], { icon: ic }).addTo(map).bindTooltip(p.name);
      m.on('click', () => open(p.id));
      markers[p.id] = m; pts.push([p.lat, p.lng]);
    });
    map.fitBounds(L.latLngBounds(pts).pad(0.1));
  }

  function tab(t) {
    ['map', 'list', 'radio', 'info'].forEach(x => {
      $('scr-' + x).classList.toggle('on', x === t);
      $('nav-' + x).classList.toggle('on', x === t);
    });
    if (t === 'map') setTimeout(() => map.invalidateSize(), 100);
    window.scrollTo(0, 0);
  }

  function renderRadio() {
    const nw = PLACES.filter(p => p.date).sort((a, b) => b.date.localeCompare(a.date));
    const od = PLACES.filter(p => !p.date && p.broadcast);
    $('radio-title').textContent = '방송 다시보기 (총 ' + (nw.length + od.length) + '회)';
    const row = p => `<div class="rcard" onclick="BAEP.open(${p.id})"><div class="rthumb" style="font-size:20px">${p.emoji}</div><div class="ri"><div class="rtitle">${p.name}</div><div class="rdesc">${p.date ? fmtDate(p) + ' · ' : ''}${p.sub}</div></div>${p.yt ? `<a class="rplay-btn" style="background:#fde8e8;text-decoration:none;color:#c4302b;font-size:13px" href="${ytUrl(p.yt)}" target="_blank" rel="noopener" onclick="event.stopPropagation()" aria-label="유튜브에서 보기">▶</a>` : ''}</div>`;
    $('radio-list').innerHTML = nw.map(row).join('') + (od.length ? '<div class="sub-title">이전 방송 (영상 미연결)</div>' + od.map(row).join('') : '');
  }

  function sec(id, html) {
    $('s-' + id).style.display = html ? 'block' : 'none';
    if (html) $('d-' + id).innerHTML = html;
  }

  function open(id) {
    const p = PLACES.find(x => x.id === id); if (!p) return;
    $('d-emoji').textContent = p.emoji;
    $('d-name').textContent = p.name;
    $('d-addr').textContent = p.sub + ' · ' + p.type;
    $('d-score').textContent = p.score == null ? '미채점 특별취재' : '배프 점수 ' + p.score + ' / 10';
    $('d-score').style.background = col(p.score);
    $('d-date').textContent = p.date ? '방송 ' + fmtDate(p) : '';
    $('d-tags').innerHTML = p.tags.map(t => `<span class="badge ${TAG[t][0]}">${TAG[t][1]}</span>`).join('');
    sec('msg', p.msg || '');
    const li = a => a && a.length ? a.map(x => '• ' + x).join('<br>') : '';
    sec('good', li(p.good));
    sec('caution', li(p.caution));
    let tips = (p.tips || []).join('<br>');
    if (p.lat == null) tips += (tips ? '<br>' : '') + '📍 지도 위치는 확인 중입니다. 아래 &#39;지도앱에서 찾기&#39;를 이용하세요.';
    else if (p.approx) tips += (tips ? '<br>' : '') + '📍 지도의 핀은 대략적인 위치입니다.';
    sec('tips', tips);
    let b = '';
    if (p.yt) b += `<a class="sheet-btn btn-yt" href="${ytUrl(p.yt)}" target="_blank" rel="noopener">▶ 유튜브에서 보기</a>`;
    b += `<a class="sheet-btn btn-outline" href="https://map.naver.com/p/search/${encodeURIComponent(p.name)}" target="_blank" rel="noopener">📍 지도앱에서 찾기</a>`;
    b += '<button class="sheet-btn btn-blue" onclick="BAEP.close()" style="flex:1 1 100%">닫기</button>';
    $('d-btns').innerHTML = b;
    $('ov').classList.add('show');
    document.body.style.overflow = 'hidden';
    $('ov').firstElementChild.scrollTop = 0;
  }
  function close() { $('ov').classList.remove('show'); document.body.style.overflow = ''; }

  window.BAEP = { open, close, tab, bg: e => { if (e.target === $('ov')) close(); } };

  window.addEventListener('DOMContentLoaded', () => {
    $('chips-map').innerHTML = $('chips-list').innerHTML = CHIPS.map(c => `<div class="chip" data-f="${c[0]}">${c[1]}</div>`).join('');
    document.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { F = c.dataset.f; render(); } });
    $('q').addEventListener('input', e => { Q = e.target.value.trim().toLowerCase(); if (Q) tab('list'); render(); });
    initMap(); render(); renderRadio();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(() => {});
  });
})();
