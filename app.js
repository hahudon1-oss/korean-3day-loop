/* 국어 1등급 특급비법 · 3일 사고 루프 — app.js (vanilla JS, no build) */
(function () {
  'use strict';

  const PASSAGES = window.K3L_PASSAGES || [];
  const VOCAB = window.K3L_VOCAB || [];
  const META = window.K3L_META || {};
  const STORE = 'k3l.state.v1';

  const CIRC = ['①', '②', '③', '④', '⑤'];
  const MARKLIST = ['?', '△', '×', '○'];
  const MARK_CLASS = { '?': 'q', '△': 't', '×': 'x', '○': 'o' };
  const REASONS = [
    { id: 'r1', label: '근거를 못 찾았어' },
    { id: 'r2', label: '선지 표현이 달라 보였어' },
    { id: 'r3', label: '개념 구분이 헷갈렸어' },
    { id: 'r4', label: '두 선지 사이에서 막혔어' },
    { id: 'r5', label: '시간이 모자랐어' }
  ];
  const EMOJIS = ['💪', '🌱', '🔥', '🐻', '⭐', '🍀'];
  const BUBBLES = [
    '빨리 풀 필요 없어, 이해가 먼저야!',
    '애매한 거 △ 잘 잡았어!',
    '딱 5분만 더 생각하고 오자~!',
    '해설 3일 참았네! 멋지다!',
    '오늘도 한 걸음, 화이팅!',
    '틀려도 괜찮아, 흔적이 남았잖아.'
  ];
  const WEEK_PLAN = [
    { w: '1주차', v: '1지문' },
    { w: '2주차', v: '2지문' },
    { w: '3주차', v: '3지문' },
    { w: '4주차', v: '5지문' }
  ];

  /* ───────────── state ───────────── */
  function defaultState() {
    return {
      v: 1,
      theme: 'auto',
      nickname: '나',
      emoji: '💪',
      startedAt: null,
      lastActive: null,
      streak: { count: 0, last: null },
      loops: {},
      vocab: {},
      rules: [],
      redos: { '독서': { two: 0, three: 0 }, '문학': { two: 0, three: 0 } },
      reminder: { enabled: false, time: '20:00', lastNotified: null },
      family: []
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      const d = defaultState();
      const out = Object.assign(d, s);
      out.streak = Object.assign({ count: 0, last: null }, s.streak || {});
      out.reminder = Object.assign({ enabled: false, time: '20:00', lastNotified: null }, s.reminder || {});
      out.redos = Object.assign({ '독서': { two: 0, three: 0 }, '문학': { two: 0, three: 0 } }, s.redos || {});
      out.loops = s.loops || {};
      out.vocab = s.vocab || {};
      out.rules = s.rules || [];
      out.family = s.family || [];
      if (!Array.isArray(out.family)) out.family = [];
      return out;
    } catch (e) { return defaultState(); }
  }
  let state = loadState();
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* storage off */ } }

  const ui = {
    mode: {},          // "scope-q" -> answer|elim|amb
    timer: null,       // {id, endAt}
    paraOpen: null,    // paragraph number string
    vocabOpen: {},     // idx -> true
    vocabFilter: 'all',
    bubbleIdx: null,
    loopId: null,
    familyInput: ''
  };
  let tickHandle = null;
  let lp = null;
  let lpIgnore = null;

  /* ───────────── utils ───────────── */
  const pad2 = n => String(n).padStart(2, '0');
  const dateStrOf = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayStr = () => dateStrOf(new Date());
  function addDaysStr(s, n) {
    const p = s.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + n);
    return dateStrOf(d);
  }
  function daysBetween(a, b) {
    const pa = a.split('-').map(Number), pb = b.split('-').map(Number);
    const da = new Date(pa[0], pa[1] - 1, pa[2]), db = new Date(pb[0], pb[1] - 1, pb[2]);
    return Math.round((db - da) / 86400000);
  }
  function fmtDateKR(ds) {
    const p = ds.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2]);
    return `${p[1]}/${p[2]} (${'일월화수목금토'[d.getDay()]})`;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function cloneObj(o) { return JSON.parse(JSON.stringify(o || {})); }
  function byId(id) { return PASSAGES.find(p => p.id === id); }
  function rangeLabel(p) { return `${p.range[0]}~${p.range[1]}번`; }
  function qCount(p) { return p.q.length; }

  /* ───────────── stats & scoring ───────────── */
  function areaTotal(area) { return PASSAGES.filter(p => p.area === area).length; }
  function computeStats() {
    let answered = 0, correct = 0, done = 0;
    const perArea = { '독서': 0, '문학': 0 };
    let score = 0;
    PASSAGES.forEach(p => {
      const lp = state.loops[p.id];
      if (!lp) return;
      if (lp.day1) {
        score += 10;
        p.q.forEach(q => {
          const a = lp.day1.answers && lp.day1.answers[q.n];
          if (a) { answered++; if (a === q.ans) correct++; }
        });
      }
      if (lp.day2) score += 15;
      if (lp.stage === 'done') {
        score += 25; done++; if (perArea[p.area] != null) perArea[p.area]++;
        if (lp.day3 && lp.day3.bonus80) score += 10;
      }
    });
    const vocabDone = Object.keys(state.vocab).filter(k => state.vocab[k]).length;
    score += Math.floor(vocabDone / 10) * 10;
    const acc = answered ? Math.round(correct / answered * 100) : 0;
    return { answered, correct, acc, done, perArea, vocabDone, score };
  }
  function touchToday() {
    const t = todayStr();
    if (!state.startedAt) state.startedAt = t;
    const last = state.streak.last;
    if (last !== t) {
      if (last && addDaysStr(last, 1) === t) state.streak.count = (state.streak.count || 0) + 1;
      else state.streak.count = 1;
      state.streak.last = t;
    }
    state.lastActive = t;
    save();
  }

  /* ───────────── loop helpers ───────────── */
  function ensureLoop(id) { if (!state.loops[id]) state.loops[id] = { preview: 0 }; return state.loops[id]; }
  function ensureDay1(id) {
    const lp = ensureLoop(id);
    if (!lp.day1) lp.day1 = { at: null, date: null, answers: {}, marks: {}, elim: {}, amb: {}, manualMark: {}, paras: {}, notes: '', checks: {} };
    return lp.day1;
  }
  function ensureDay2(id) {
    const lp = state.loops[id]; if (!lp || !lp.day1) return null;
    if (!lp.day2) {
      const d1 = lp.day1;
      lp.day2 = {
        at: null, date: null,
        answers: Object.assign({}, d1.answers || {}),
        marks: Object.assign({}, d1.marks || {}),
        elim: cloneObj(d1.elim), amb: cloneObj(d1.amb),
        manualMark: Object.assign({}, d1.manualMark || {}),
        notes: {}
      };
    }
    return lp.day2;
  }
  function ensureDay3(id) {
    const lp = state.loops[id]; if (!lp) return null;
    if (!lp.day3) lp.day3 = { at: null, date: null, reasons: {}, rtext: {}, opened: {}, rule: '', doneAt: null, bonus80: false };
    return lp.day3;
  }
  function day1DateOf(lp) { return lp && lp.day1 ? (lp.day1.date || todayStr()) : todayStr(); }
  function canDay2(id) {
    const lp = state.loops[id]; if (!lp || lp.stage !== 'day1') return false;
    return todayStr() >= addDaysStr(day1DateOf(lp), 1) || (lp.preview || 0) >= 1;
  }
  function canDay3(id) {
    const lp = state.loops[id]; if (!lp || lp.stage !== 'day2') return false;
    return todayStr() >= addDaysStr(day1DateOf(lp), 2) || (lp.preview || 0) >= 2;
  }
  function effMark(st, n) {
    if (!st) return '?';
    if (st.manualMark && st.manualMark[n] && st.marks && st.marks[n]) return st.marks[n];
    const elim = (st.elim && st.elim[n]) || [];
    const amb = (st.amb && st.amb[n]) || [];
    const ans = st.answers && st.answers[n];
    if (ans) {
      if (elim.length >= 1) return (5 - elim.length >= 2) ? '△' : '○';
      if (amb.length >= 1) return '△';
      return '○';
    }
    if (elim.length >= 1 || amb.length >= 1) return '△';
    return '?';
  }
  function isTouched(st, n) {
    const elim = (st.elim && st.elim[n]) || [];
    const amb = (st.amb && st.amb[n]) || [];
    return !!(st.answers && st.answers[n]) || elim.length > 0 || amb.length > 0 || !!(st.manualMark && st.manualMark[n]);
  }
  function lastRuleFor(id) {
    const list = (state.rules || []).filter(r => r.passageId !== id);
    return list.length ? list[list.length - 1] : null;
  }

  /* ───────────── mascot & icons ───────────── */
  const MASCOT_SVG = `
<svg viewBox="0 0 140 140" role="img" aria-label="응원하는 아빠 곰">
  <g class="m-body">
    <circle cx="44" cy="33" r="13" fill="#B9825B"/><circle cx="44" cy="33" r="6.5" fill="#F1DCC2"/>
    <circle cx="96" cy="33" r="13" fill="#B9825B"/><circle cx="96" cy="33" r="6.5" fill="#F1DCC2"/>
    <ellipse cx="70" cy="104" rx="30" ry="28" fill="#C08A60"/>
    <ellipse cx="70" cy="110" rx="18" ry="18" fill="#F6E7D2"/>
    <path d="M45 82 Q70 94 95 82 L95 90 Q70 102 45 90 Z" fill="#C0674C"/>
    <ellipse cx="70" cy="54" rx="38" ry="33" fill="#C68F66"/>
    <ellipse cx="44" cy="66" rx="6" ry="3.6" fill="#E7A38C" opacity=".55"/>
    <ellipse cx="96" cy="66" rx="6" ry="3.6" fill="#E7A38C" opacity=".55"/>
    <ellipse cx="70" cy="68" rx="15" ry="11.5" fill="#F6E7D2"/>
    <ellipse cx="70" cy="63" rx="4" ry="2.8" fill="#3A2A20"/>
    <path d="M63 71 Q70 77.5 77 71" stroke="#3A2A20" stroke-width="2.1" fill="none" stroke-linecap="round"/>
    <g fill="none" stroke="#3A2A20" stroke-width="2.6" stroke-linecap="round">
      <circle cx="55" cy="51" r="10.5" fill="rgba(255,255,255,.28)"/>
      <circle cx="85" cy="51" r="10.5" fill="rgba(255,255,255,.28)"/>
      <path d="M65.5 51 H74.5"/><path d="M44.5 49 L36 45"/><path d="M95.5 49 L104 45"/>
    </g>
    <g class="m-eyes">
      <circle cx="55" cy="51.5" r="2.8" fill="#2B211B"/>
      <circle cx="85" cy="51.5" r="2.8" fill="#2B211B"/>
      <circle cx="56" cy="50.4" r=".9" fill="#fff"/><circle cx="86" cy="50.4" r=".9" fill="#fff"/>
    </g>
    <ellipse cx="40" cy="102" rx="8.5" ry="12" fill="#C08A60" transform="rotate(18 40 102)"/>
    <g class="m-arm">
      <ellipse cx="103" cy="100" rx="8.5" ry="12.5" fill="#C08A60" transform="rotate(-22 103 100)"/>
    </g>
    <g class="m-thumb">
      <circle cx="110" cy="84" r="9" fill="#D9A178"/>
      <rect x="106.5" y="61" width="7" height="18" rx="3.5" fill="#D9A178"/>
    </g>
    <g class="m-book">
      <path d="M44 104 Q58 98 70 104 Q82 98 96 104 L96 122 Q82 116 70 122 Q58 116 44 122 Z" fill="#FFFDF8" stroke="#8A7C6D" stroke-width="1.6"/>
      <path d="M70 104 V122" stroke="#8A7C6D" stroke-width="1.4"/>
    </g>
  </g>
</svg>`;
  function mascot(mood, cls) {
    return `<span class="mascot ${cls || ''}" data-mood="${mood || 'idle'}" aria-hidden="true">${MASCOT_SVG}</span>`;
  }
  const ICON_LOCK = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
  const ICON_SUN = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>`;
  const ICON_MOON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>`;
  function resolvedDark() {
    if (state.theme === 'dark') return true;
    if (state.theme === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function applyTheme() {
    document.documentElement.dataset.theme = state.theme || 'auto';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolvedDark() ? '#1B1715' : '#FCF9F2');
  }

  function topbar(title, back) {
    const left = back
      ? `<button type="button" class="back-btn" data-act="go-home">← 오늘</button>`
      : `<div class="brand"><span class="brand-dot">3</span><span>${esc(title || '3일 사고 루프')}</span></div>`;
    return `<header class="topbar">${left}<button type="button" class="icon-btn" data-act="toggle-theme" aria-label="화면 밝기 바꾸기">${resolvedDark() ? ICON_SUN : ICON_MOON}</button></header>`;
  }

  /* ───────────── timer ───────────── */
  function fmtSec(sec) { sec = Math.max(0, sec); return `${Math.floor(sec / 60)}:${pad2(sec % 60)}`; }
  function timerWidget(id, label) {
    const t = ui.timer && ui.timer.id === id ? ui.timer : null;
    const left = t ? Math.max(0, Math.round((t.endAt - Date.now()) / 1000)) : 0;
    return `<div class="timer" data-timer="${id}">
      <button type="button" class="tchip ${t ? 'on' : ''}" data-act="timer-start" data-id="${id}" data-min="5">5분</button>
      <button type="button" class="tchip" data-act="timer-start" data-id="${id}" data-min="10">10분</button>
      <span class="tdisp" id="tdisp-${id}" aria-live="off"${t ? '' : ' hidden'}>${t ? fmtSec(left) : ''}</span>
      ${t ? '' : `<span class="thint">${label || '타이머로만 고민'}</span>`}
      ${t ? `<button type="button" class="tchip" data-act="timer-stop">멈춤</button>` : ''}
    </div>`;
  }
  function startTicker() {
    if (tickHandle) clearInterval(tickHandle);
    tickHandle = setInterval(() => {
      if (!ui.timer) { clearInterval(tickHandle); tickHandle = null; return; }
      const el = document.getElementById('tdisp-' + ui.timer.id);
      const left = Math.max(0, Math.round((ui.timer.endAt - Date.now()) / 1000));
      if (el) el.textContent = fmtSec(left);
      if (left <= 0) {
        const id = ui.timer.id;
        ui.timer = null;
        clearInterval(tickHandle); tickHandle = null;
        if (el) { el.textContent = '시간 끝! 이제 정리하고 넘어가요'; el.classList.add('done'); }
        toast('타이머 끝! 한 번만 더 보고 넘어가요. 잘 해냈어요.');
        const chip = document.querySelector(`.timer[data-timer="${id}"] .tchip.on`);
        if (chip) chip.classList.remove('on');
      }
    }, 250);
  }

  /* ───────────── question card ───────────── */
  function qCard(p, n, st, scope, opts) {
    opts = opts || {};
    const ans = Number(st.answers && st.answers[n]) || null;
    const elim = (st.elim && st.elim[n]) || [];
    const amb = (st.amb && st.amb[n]) || [];
    const mark = effMark(st, n);
    const manual = !!(st.manualMark && st.manualMark[n]);
    const mode = ui.mode[scope + '-' + n] || 'answer';
    let hint;
    if (manual) hint = '내가 직접 고른 표시예요.';
    else if (ans && elim.length >= 1 && (5 - elim.length) >= 2) hint = '2개 이상 남겨 고민했으니 △가 자동으로 붙었어요.';
    else if (ans && elim.length >= 1) hint = '하나만 남기고 골랐으니 ○ — 자신 있으면 그대로!';
    else if (ans) hint = '답을 골랐어요. 1%라도 애매했다면 △를 눌러 주세요.';
    else if (elim.length >= 1 || amb.length >= 1) hint = '지운 선지·애매 표시가 있어 △로 표시했어요.';
    else hint = '아직 고르지 않았어요 — 모름(?)으로 두어요.';
    const msg = opts.note
      ? `<div class="revline"><input type="text" data-bind="day2.note.${n}" data-scope="day2" data-q="${n}" maxlength="60" placeholder="다시 보니 — 한 줄 (선택)" value="${esc((st.notes && st.notes[n]) || '')}" aria-label="${n}번 다시 본 느낌"></div>`
      : '';
    return `<article class="qcard" data-q="${n}" data-scope="${scope}">
      <div class="qhead">
        <span class="qnum">${n}번</span>
        <div class="marks" role="group" aria-label="${n}번 표시 고르기">
          ${MARKLIST.map(m => `<button type="button" class="mark m-${MARK_CLASS[m]} ${mark === m ? 'on' : ''}" data-act="set-mark" data-scope="${scope}" data-q="${n}" data-m="${m}" aria-pressed="${mark === m}" aria-label="${n}번 ${m}">${m}</button>`).join('')}
        </div>
      </div>
      <div class="qsub" data-hint="${n}">${hint}</div>
      <div class="modes" role="group" aria-label="${n}번 선지 도구">
        <button type="button" class="mode ${mode === 'answer' ? 'on' : ''}" data-act="set-mode" data-scope="${scope}" data-q="${n}" data-mode="answer">답 고르기</button>
        <button type="button" class="mode ${mode === 'elim' ? 'on' : ''}" data-act="set-mode" data-scope="${scope}" data-q="${n}" data-mode="elim">소거 ✕</button>
        <button type="button" class="mode ${mode === 'amb' ? 'on' : ''}" data-act="set-mode" data-scope="${scope}" data-q="${n}" data-mode="amb">애매 ?</button>
      </div>
      <div class="choices">
        ${[1, 2, 3, 4, 5].map(i => `<button type="button" class="choice ${ans === i ? 'picked' : ''} ${elim.indexOf(i) >= 0 ? 'struck' : ''} ${amb.indexOf(i) >= 0 ? 'amb' : ''}" data-act="choice" data-scope="${scope}" data-q="${n}" data-i="${i}" aria-pressed="${ans === i}" aria-label="${n}번 ${CIRC[i - 1]}">${CIRC[i - 1]}</button>`).join('')}
      </div>
      <p class="qmsg">${msg ? '' : ''}${mode === 'elim' ? '지울 선지를 탭하세요 — 취소선. (다시 탭하면 되돌아와요)' : mode === 'amb' ? '애매한 선지에 물음표를 붙여 보세요.' : '잠정 답을 하나 고르세요. 선지를 길게 눌러도 소거!'}</p>
      ${msg}
    </article>`;
  }

  /* ───────────── paragraph pins (독서) ───────────── */
  function paragraphPins(p, d1) {
    if (!p.paragraphs) return '';
    const paras = d1.paras || {};
    const cells = [];
    for (let i = 1; i <= p.paragraphs; i++) {
      const k = String(i), st = paras[k] || {};
      cells.push(`<div class="para-cell ${st.pin ? 'pinned' : ''}">
        <button type="button" class="para-btn" data-act="para-toggle" data-k="${k}" aria-expanded="${ui.paraOpen === k}" aria-label="${i}문단 핀 꽂기">
          <span class="para-n">${i}문단</span>
          <span class="para-plus">${st.pin ? st.pin : '+'}</span>
        </button>
        ${st.memo ? `<div class="para-memo">${esc(st.memo)}</div>` : ''}
      </div>`);
    }
    let editor = '';
    if (ui.paraOpen) {
      const k = ui.paraOpen, st = paras[k] || {};
      editor = `<div class="para-editor">
        <h3>${k}문단 · 내 말로 한 줄</h3>
        <div class="row">
          <button type="button" class="tchip pin-q ${st.pin === '?' ? 'on' : ''}" data-act="para-pin" data-k="${k}" data-pin="?">? 막혔어요</button>
          <button type="button" class="tchip pin-t ${st.pin === '△' ? 'on' : ''}" data-act="para-pin" data-k="${k}" data-pin="△">△ 조금 애매</button>
        </div>
        <input type="text" data-bind="para.memo" data-k="${k}" maxlength="15" placeholder="15자 안에 내 말로 (예: 보험료 1만 원)" value="${esc(st.memo || '')}" aria-label="${k}문단 내 말로 한 줄">
        <div class="counter"><span id="para-count">${(st.memo || '').length}</span>/15</div>
        <button type="button" class="btn ghost small" style="margin-top:6px" data-act="para-toggle" data-k="${k}">닫기</button>
      </div>`;
    }
    return `<section class="paras">
      <div class="panel-head"><h2>막힌 문단만 핀 꽂기</h2><span class="chip ochre">${p.paragraphs}문단</span></div>
      <p class="fine">문제지 문단 번호와 같아요. 막힌 문단만 골라 ?·△를 꽂고, 15자 안에 내 말로 한 줄 적어 보세요.</p>
      <div class="para-grid">${cells.join('')}</div>
      ${editor}
    </section>`;
  }

  /* ───────────── DAY views ───────────── */
  function passageHead(p) {
    return `<section class="passage-head">
      <div class="ph-top"><span class="badge">${esc(p.dayLabel)}</span><span class="ph-area">${esc(p.area)} · ${esc(p.genre)}</span><span class="ph-area">${esc(p.level)}</span></div>
      <h1>${esc(p.topic)}</h1>
      <div class="ph-meta">${esc(p.examName)} · ${rangeLabel(p)} · 문제지 PDF ${p.pdfPage}쪽</div>
      ${p.works ? `<div class="ph-works">${p.works.map(esc).join(' · ')}</div>` : ''}
      <div class="ph-links">
        <a class="btn primary" href="${p.paper}" target="_blank" rel="noopener noreferrer">공식 문제지 PDF 열기</a>
        <a class="btn ghost" href="${p.board}" target="_blank" rel="noopener noreferrer">평가원 게시판</a>
      </div>
      <p class="fine">원문(지문·문항)은 평가원 공식 PDF에서 펴 놓고, 여기서는 표시·기록만 해요. PDF ${p.pdfPage}쪽을 열어 보세요.</p>
    </section>`;
  }

  function day1View(p, lp) {
    const d1 = ensureDay1(p.id);
    const promise = lastRuleFor(p.id);
    const promiseHTML = promise
      ? `<section class="promise"><div class="promise-label">지난 지문에서 내가 정한 행동 규칙</div><blockquote>${esc(promise.text)}</blockquote><div class="promise-from">${esc(promise.label)}</div></section>`
      : `<section class="promise"><div class="promise-label">지난 약속 자리</div><p class="promise-empty">첫 지문이에요. DAY 3에 적는 "다음 지문 행동 규칙"이 다음 지문 시작 화면 위에 자동으로 다시 떠요.</p></section>`;
    return `${promiseHTML}
    <section class="panel">
      <div class="panel-head"><h2>DAY 1 · 풀기 + 표시</h2><span class="chip blue">5~10분</span></div>
      ${timerWidget('day1-timer')}
      <div class="nudges">
        <button type="button" class="nudge ${d1.checks.amb ? 'on' : ''}" data-act="nudge" data-k="amb" aria-pressed="${!!d1.checks.amb}">1%라도 애매한 문제에 △를 찍었나요?</button>
        <button type="button" class="nudge ${d1.checks.ex ? 'on' : ''}" data-act="nudge" data-k="ex" aria-pressed="${!!d1.checks.ex}">어려운 문장을 내 말이나 작은 숫자 예시로 풀어 봤나요?</button>
      </div>
      <p class="fine" style="margin-top:8px"><b>답 고르기</b> 탭 = 잠정 답 · <b>소거 ✕</b> 탭(또는 길게 누르기) = 취소선 · <b>애매 ?</b> = 물음표. 지우고 <b>2개 이상 남긴 채</b> 고르면 △가 저절로 붙어요.</p>
      ${p.q.map(q => qCard(p, q.n, d1, 'day1')).join('')}
      ${p.paragraphs ? paragraphPins(p, d1) : ''}
      <label class="field"><span>작은 숫자 예시 · 내 생각 메모</span>
        <textarea data-bind="day1.notes" rows="3" placeholder="예: 보험금 100만 원 × 1/100 → 보험료 1만 원처럼 바꿔 보기">${esc(d1.notes || '')}</textarea></label>
      <button type="button" class="btn primary big" data-act="submit-day1">DAY 1 제출 — 해설은 3일 뒤에!</button>
      <p class="fine" style="text-align:center;margin-top:8px">제출해도 공식 정답·해설은 열리지 않아요. 딱 3일 뒤 DAY 3에 열려요.</p>
    </section>`;
  }

  function day2View(p, lp) {
    const d1 = lp.day1, d2 = ensureDay2(p.id);
    const weak = p.q.filter(q => effMark(d1, q.n) !== '○');
    const list = weak.length ? weak : p.q;
    return `<section class="panel sage-tint">
      <div class="panel-head"><h2>DAY 2 · 표시한 문제만 다시</h2><span class="chip sage">재고민</span></div>
      <div class="coach">
        ${mascot('focus', 'sm')}
        <div style="min-width:0">
          <p class="coach-line">해설 보기 전, 딱 한 번만 내 힘으로!</p>
          ${timerWidget('day2-timer', '5분/10분 타이머')}
        </div>
      </div>
      <p class="fine">${weak.length ? `DAY 1에 ?·△·×로 표시한 ${weak.length}문제만 모았어요. 해결되면 바뀐 답을, 안 풀리면 패스해도 괜찮아요.` : 'DAY 1에 ○만 찍었지만, 한 번 전체를 훑어보고 지나가요.'}</p>
      ${list.map(q => qCard(p, q.n, d2, 'day2', { note: true })).join('')}
      <button type="button" class="btn primary big" data-act="submit-day2">DAY 2 저장 — 내일 해설이 열려요</button>
    </section>`;
  }

  function reasonLabel(id) {
    const r = REASONS.find(x => x.id === id);
    return r ? r.label : '';
  }

  function compareCard(p, q, d1, d2, d3) {
    const open = !!d3.opened[q.n];
    const reason = d3.reasons[q.n] || '';
    const rtext = (d3.rtext[q.n] || '').trim();
    const my1 = d1.answers[q.n] ? CIRC[Number(d1.answers[q.n]) - 1] : '—';
    const mark1 = effMark(d1, q.n);
    const my2 = d2 && d2.answers && d2.answers[q.n] ? CIRC[Number(d2.answers[q.n]) - 1] : null;
    if (open) {
      const ok = d1.answers[q.n] === q.ans;
      return `<article class="qcard flip-in" data-q="${q.n}">
        <div class="qhead"><span class="qnum">${q.n}번</span><span class="rl-ans ${ok ? 'ok' : 'no'}">${ok ? '내 답이 정답!' : '정답과 달랐어요'}</span></div>
        <div class="compare">
          <div class="cbox mine">
            <h3>내 생각</h3>
            <p class="ansline">${my1} ${mark1}</p>
            ${my2 ? `<p class="note">다시 본 답: ${my2}</p>` : ''}
            <p class="note">헷갈린 이유: ${esc(reasonLabel(reason) || '—')}</p>
            ${rtext ? `<p class="note">"${esc(rtext)}"</p>` : ''}
            ${d2 && d2.notes && d2.notes[q.n] ? `<p class="note">메모: ${esc(d2.notes[q.n])}</p>` : ''}
          </div>
          <div class="cbox official">
            <h3>공식 핵심 포인트</h3>
            <p class="ansline">정답 ${CIRC[Number(q.ans) - 1]}</p>
            <p class="note">${esc(q.note)}</p>
          </div>
        </div>
        <button type="button" class="btn ghost small open-btn" data-act="d3-hide" data-q="${q.n}">카드 다시 덮기</button>
      </article>`;
    }
    return `<article class="qcard" data-q="${q.n}">
      <div class="qhead"><span class="qnum">${q.n}번</span><span class="qsub" style="margin-top:0">내 답 ${my1} ${mark1}${my2 && my2 !== my1 ? ' → 다시 본 답 ' + my2 : ''}</span></div>
      <p class="qsub">해설이 열리기 전에, 왜 헷갈렸는지 하나만 골라 보세요.</p>
      <div class="reason-chips">
        ${REASONS.map(r => `<button type="button" class="rchip ${reason === r.id ? 'on' : ''}" data-act="d3-reason" data-q="${q.n}" data-r="${r.id}" aria-pressed="${reason === r.id}">${r.label}</button>`).join('')}
      </div>
      <div class="revline"><input type="text" data-bind="day3.rtext.${q.n}" data-q="${q.n}" maxlength="60" placeholder="한 줄로 적어도 좋아요 (선택)" value="${esc(d3.rtext[q.n] || '')}" aria-label="${q.n}번 헷갈린 이유 한 줄"></div>
      <button type="button" class="btn primary open-btn" data-act="d3-open" data-q="${q.n}" ${(reason || rtext) ? '' : 'disabled'}>공식 포인트 열기</button>
    </article>`;
  }

  function day3View(p, lp) {
    const d1 = lp.day1, d2 = lp.day2, d3 = ensureDay3(p.id);
    return `<section class="panel terra-tint">
      <div class="panel-head"><h2>DAY 3 · 해설 확인</h2><span class="chip">타이머 5~10분</span></div>
      ${timerWidget('day3-timer', '타이머로 한 번 더 고민')}
      <p class="fine" style="margin-top:8px">그래도 한 번 더 내 힘으로 고민한 뒤, 카드마다 <b>"왜 헷갈렸는지"</b>를 고르면 공식 핵심 포인트가 카드 뒤집히듯 열려요.</p>
      ${p.q.map(q => compareCard(p, q, d1, d2, d3)).join('')}
      <div class="rule-box">
        <label for="rule-input">다음 지문 행동 규칙 1줄 <span>꼭 적어야 스탬프!</span></label>
        <textarea id="rule-input" data-bind="day3.rule" maxlength="70" rows="2" placeholder="예: 보기 문제는 선지부터 읽고, 근거 문장에 번호 붙이기">${esc(d3.rule || '')}</textarea>
        <button type="button" class="btn primary big" data-act="complete-loop">루프 완료 — 스탬프 찍기</button>
      </div>
    </section>`;
  }

  function lockView(p, lp, next) {
    const d1d = day1DateOf(lp);
    const d2 = addDaysStr(d1d, 1), d3 = addDaysStr(d1d, 2);
    const today = todayStr();
    const isNext2 = next === 'day2';
    const d2open = !isNext2 || today >= d2;
    const d3open = !isNext2 && today >= d3;
    return `<section class="lock-card">
      <div style="display:flex;justify-content:center">${mascot('nod', 'sm')}</div>
      <div class="lock-ico">${ICON_LOCK}</div>
      <h2>해설지, 딱 3일만 덮어둬!</h2>
      <p>${isNext2 ? 'DAY 1 기록을 저장했어요. 내일 다시 고민하는 날이에요.' : 'DAY 2 기록을 저장했어요. 이제 해설이 열리는 날이에요!'}</p>
      <div class="lock-dates">
        <div class="lock-date ${d2open ? 'open' : ''}"><span>DAY 2 · 표시한 문제만 다시</span><b>${fmtDateKR(d2)}</b></div>
        <div class="lock-date ${d3open ? 'open' : ''}"><span>DAY 3 · 해설 확인 + 행동 1줄</span><b>${fmtDateKR(d3)}</b></div>
      </div>
      <p class="fine">날짜가 되면 이 화면이 저절로 열려요. 아래는 시험·복습용 미리보기예요.</p>
      <button type="button" class="btn ghost small" style="margin-top:12px" data-act="preview-open" data-id="${p.id}">👀 미리보기: 다음 DAY 열기</button>
    </section>`;
  }

  function confettiHTML() {
    const colors = ['#C0674C', '#B98A3C', '#5F8268', '#557693', '#E4A856'];
    let h = '<div class="confetti" aria-hidden="true">';
    for (let i = 0; i < 28; i++) {
      const left = Math.round(Math.random() * 100);
      const delay = (Math.random() * 0.5).toFixed(2);
      const dur = (1.3 + Math.random() * 0.8).toFixed(2);
      h += `<i style="left:${left}%;background:${colors[i % colors.length]};animation-delay:${delay}s;animation-duration:${dur}s"></i>`;
    }
    return h + '</div>';
  }

  function doneView(p, lp) {
    const d1 = lp.day1, d3 = lp.day3 || {};
    let correct = 0;
    p.q.forEach(q => { if (d1.answers[q.n] === q.ans) correct++; });
    const total = p.q.length, acc = Math.round(correct / total * 100);
    const gained = 25 + (d3.bonus80 ? 10 : 0);
    const rows = p.q.map(q => {
      const my = d1.answers[q.n], ok = my === q.ans;
      return `<li><div class="rl-n">${q.n}</div><div>
        <div class="rl-top"><span class="rl-ans ${ok ? 'ok' : 'no'}">${ok ? '정답' : '아쉬움'}</span><span>내 답 ${my ? CIRC[Number(my) - 1] : '—'} ${effMark(d1, q.n)}</span><span>· 정답 ${CIRC[Number(q.ans) - 1]}</span></div>
        <div class="rl-note">${esc(q.note)}</div></div></li>`;
    }).join('');
    return `<section class="done-card">
      ${confettiHTML()}
      <div class="done-mascot">${mascot('cheer')}</div>
      <div class="stamp">루프 완료!</div>
      <h2>해설 3일 참았네! 멋지다!</h2>
      <div class="done-stats">
        <div><b>${acc}%</b><span>푼 문제 정답률</span></div>
        <div><b>${correct}/${total}</b><span>맞힌 문제</span></div>
        <div><b>+${gained}점</b><span>오늘 얻은 점수</span></div>
      </div>
      <div class="done-rule"><small>다음 지문에서 지킬 행동 규칙</small>${esc(d3.rule || '')}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>핵심 사고 포인트</h2></div>
      <p style="font-size:13.5px;line-height:1.55;color:var(--ink-2);font-weight:600">${esc(p.point)}</p>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>내 기록 vs 공식 정답</h2></div>
      <ul class="result-list">${rows}</ul>
    </section>
    <div class="ph-links" style="margin-top:12px">
      <a class="btn ghost" href="${p.paper}" target="_blank" rel="noopener noreferrer">공식 문제지 PDF</a>
      <a class="btn ghost" href="${p.answerPdf}" target="_blank" rel="noopener noreferrer">공식 정답표 PDF</a>
    </div>
    <button type="button" class="btn primary big" data-act="go-home">오늘의 루프로 →</button>`;
  }

  /* ───────────── loop view ───────────── */
  function viewLoop(id) {
    const p = byId(id);
    if (!p) return `${topbar('', true)}<section class="panel"><h2>지문을 찾을 수 없어요</h2><p class="fine">오늘 화면에서 다시 골라 주세요.</p></section>`;
    ui.loopId = id;
    const lp = ensureLoop(id);
    const stage = lp.stage || 'todo';
    let body = '';
    if (stage === 'todo') {
      body = day1View(p, lp);
    } else if (stage === 'day1') {
      if (canDay2(id)) { ensureDay2(id); body = day2View(p, lp); }
      else body = lockView(p, lp, 'day2');
    } else if (stage === 'day2') {
      if (canDay3(id)) { ensureDay3(id); body = day3View(p, lp); }
      else body = lockView(p, lp, 'day3');
    } else {
      body = doneView(p, lp);
    }
    return `${topbar('', true)}${passageHead(p)}${body}`;
  }

  /* ───────────── home ───────────── */
  function homeBubble() {
    const t = todayStr(), last = state.lastActive;
    if (!last) return '처음 만났네! 1일차부터 천천히 가 보자~';
    if (last !== t) {
      if (addDaysStr(last, 1) === t) return '어제 하루 쉬고 왔네! 오늘 딱 1지문만 가볍게 가 볼까?';
      return '다시 만나서 반가워! 오늘 한 지문만 가볍게 시작해 보자~';
    }
    return BUBBLES[0];
  }
  function bubbleText() {
    if (ui.bubbleIdx === null || ui.bubbleIdx === undefined) return homeBubble();
    return BUBBLES[ui.bubbleIdx % BUBBLES.length];
  }

  function viewHome() {
    const today = todayStr();
    const st = computeStats();
    const nextNew = PASSAGES.find(p => !state.loops[p.id] || !state.loops[p.id].day1);
    const day2List = PASSAGES.filter(p => state.loops[p.id] && state.loops[p.id].stage === 'day1');
    const day3List = PASSAGES.filter(p => state.loops[p.id] && state.loops[p.id].stage === 'day2');
    const week = state.startedAt ? Math.min(4, Math.max(1, Math.floor(daysBetween(state.startedAt, today) / 7) + 1)) : 1;
    const noStudyToday = state.lastActive !== today;
    const rem = state.reminder;

    const laneD1 = nextNew
      ? `<a class="tcard" href="#/loop/${nextNew.id}"><div class="tcard-main"><div class="tcard-t">${esc(nextNew.dayLabel)} · ${esc(nextNew.topic)}</div><div class="tcard-s">${esc(nextNew.examName)} · ${esc(nextNew.area)} ${esc(nextNew.genre)} · ${rangeLabel(nextNew)}</div></div><span class="tcard-go">시작 →</span></a>`
      : `<p class="lane-empty">7지문 모두 시작했어요!${st.done === PASSAGES.length ? ' 전부 완주했어요 — 정말 멋져요.' : ' 남은 DAY를 이어서 가요.'}</p>`;

    const laneD2 = day2List.length ? day2List.map(p => {
      const lp = state.loops[p.id];
      if (canDay2(p.id)) return `<a class="tcard" href="#/loop/${p.id}"><div class="tcard-main"><div class="tcard-t">${esc(p.topic)}</div><div class="tcard-s">오늘 재고민할 수 있어요 · ${rangeLabel(p)}</div></div><span class="tcard-go">재고민 →</span></a>`;
      return `<a class="tcard locked" href="#/loop/${p.id}"><div class="tcard-main"><div class="tcard-t">${esc(p.topic)}</div><div class="tcard-s">${esc(p.examName)}</div></div><span class="lock-mini">${fmtDateKR(addDaysStr(day1DateOf(lp), 1))} 열림</span></a>`;
    }).join('') : `<p class="lane-empty">DAY 1을 마치면 여기로 올라와요.</p>`;

    const laneD3 = day3List.length ? day3List.map(p => {
      const lp = state.loops[p.id];
      if (canDay3(p.id)) return `<a class="tcard" href="#/loop/${p.id}"><div class="tcard-main"><div class="tcard-t">${esc(p.topic)}</div><div class="tcard-s">해설 확인 + 행동 규칙 1줄 · ${rangeLabel(p)}</div></div><span class="tcard-go">해설 →</span></a>`;
      return `<a class="tcard locked" href="#/loop/${p.id}"><div class="tcard-main"><div class="tcard-t">${esc(p.topic)}</div><div class="tcard-s">${esc(p.examName)}</div></div><span class="lock-mini">${fmtDateKR(addDaysStr(day1DateOf(lp), 2))} 열림</span></a>`;
    }).join('') : `<p class="lane-empty">DAY 2를 마치면 여기서 해설이 열려요.</p>`;

    const road = PASSAGES.map(p => {
      const lp = state.loops[p.id];
      const stage = lp ? (lp.stage || 'todo') : 'todo';
      const cls = stage === 'done' ? 'done' : (p.id === (nextNew && nextNew.id) ? 'now' : '');
      const label = stage === 'done' ? '완주' : stage === 'todo' ? (p.id === (nextNew && nextNew.id) ? '다음' : '대기') : (stage === 'day1' ? 'DAY 2 대기' : 'DAY 3 대기');
      return `<li><span class="rm-day">${esc(p.dayLabel)}</span><div class="rm-main"><div class="rm-t">${esc(p.topic)}</div><div class="rm-s">${esc(p.examName)} · ${esc(p.area)} ${esc(p.genre)} · ${rangeLabel(p)}</div></div><span class="rm-st ${cls}">${label}</span></li>`;
    }).join('');

    const ladder = WEEK_PLAN.map((w, i) => `<div class="lstep ${week >= i + 1 ? 'on' : ''}"><div class="lw">${w.w}</div><div class="lbar"></div><div class="lv">${w.v}</div></div>`).join('');

    const redo = ['독서', '문학'].map(area => {
      const r = state.redos[area] || { two: 0, three: 0 };
      const cap = areaTotal(area);
      return `<tr><td>${area}</td><td><b>${st.perArea[area]}</b>/${cap}</td>
        <td><b>${r.two}</b> <button type="button" class="plus" data-act="redo-plus" data-area="${area}" data-k="two" aria-label="${area} 2회독 추가" ${r.two >= cap ? 'disabled' : ''}>+</button></td>
        <td><b>${r.three}</b> <button type="button" class="plus" data-act="redo-plus" data-area="${area}" data-k="three" aria-label="${area} 3회독 추가" ${r.three >= cap ? 'disabled' : ''}>+</button></td></tr>`;
    }).join('');

    const notifyOn = rem.enabled && ('Notification' in window) && Notification.permission === 'granted';

    return `${topbar('3일 사고 루프', false)}
    <section class="hero">
      <div class="hook"><svg viewBox="0 0 24 24" fill="none" stroke="#FFFDF8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 4-3 5-3 9a3 3 0 006 0c0-2-1-3-1-5 3 2 5 4.5 5 8a7 7 0 11-14 0c0-5 4-7 7-12z"/></svg>해설지, 딱 3일만 덮어둬!</div>
      <h1>국어 <span class="hl">1등급</span> 특급비법</h1>
      <p class="hero-sub">정리 말고 이해 · 속도 말고 정답률 — <b>3일 사고 루프</b></p>
      <div class="starter-pill">입소 전 첫 1주일 마스터 · 7지문 스타터 <b>${st.done}/${PASSAGES.length}</b></div>
      <div class="hero-buddy">
        <button type="button" class="mascot" data-act="mascot-tap" data-mood="idle" aria-label="아빠 곰 응원 한마디 바꾸기">${MASCOT_SVG}</button>
        <div class="bubble" id="bubble">${esc(bubbleText())}</div>
      </div>
    </section>
    <p class="tap-hint">아빠 곰을 톡 누르면 응원 한마디가 바뀌어요</p>

    <section class="stats-grid" aria-label="습관 대시보드">
      <div class="stat stat-acc">
        <div class="stat-label">푼 문제 정답률</div>
        <div class="stat-big">${st.answered ? st.acc + '%' : '—'}</div>
        <div class="stat-sub">${st.answered ? `${st.correct}/${st.answered}문제 · 빨리 많이 말고, 천천히 정확히!` : 'DAY 1을 제출하면 여기부터 보여요'}</div>
      </div>
      <div class="stat">
        <div class="stat-label">연속 루프</div>
        <div class="stat-big"><span>${state.streak.count || 0}</span><small>일째</small></div>
        <div class="stat-sub">오늘 한 걸음이면 이어져요</div>
      </div>
      <div class="stat">
        <div class="stat-label">완주한 루프</div>
        <div class="stat-big"><span>${st.done}</span><small>/${PASSAGES.length} 지문</small></div>
        <div class="stat-sub">3일 사고 루프 완료</div>
      </div>
    </section>

    <h2 class="sec-title">오늘의 루프</h2>
    <div class="today-cols">
      <div class="lane lane-d1">
        <div class="lane-head"><span class="lane-day">DAY 1</span><span class="lane-title">신규 · 풀기 + 표시</span></div>
        ${laneD1}
      </div>
      <div class="lane lane-d2">
        <div class="lane-head"><span class="lane-day">DAY 2</span><span class="lane-title">재고민 · 표시한 문제만</span></div>
        ${laneD2}
      </div>
      <div class="lane lane-d3">
        <div class="lane-head"><span class="lane-day">DAY 3</span><span class="lane-title">해설 · 확정 + 행동 1줄</span></div>
        ${laneD3}
      </div>
    </div>

    <section class="panel">
      <div class="panel-head"><h2>주간 점진 성장</h2><span class="chip ochre">개수 말고 시간 기준</span></div>
      <div class="ladder">${ladder}</div>
      <p class="panel-note">하루 3시간 — 1지문이라도 끝까지 뚫기. 익숙해지면 저절로 늘어나요.</p>
    </section>

    <section class="panel">
      <div class="panel-head"><h2>6월 모평 전 기출 3회독</h2></div>
      <table class="rota">
        <thead><tr><th></th><th>1회독</th><th>2회독</th><th>3회독</th></tr></thead>
        <tbody>${redo}</tbody>
      </table>
      <p class="panel-note">1회독은 루프 완주로 자동으로 쌓여요. 같은 지문을 다시 풀 때마다 2·3회독을 +1 해 보세요.</p>
    </section>

    <section class="panel">
      <div class="panel-head"><h2>7일 스타터 로드맵</h2><span class="chip">옛날 쉬운 기출 → 최신</span></div>
      <ol class="roadmap">${road}</ol>
    </section>

    <section class="panel">
      <div class="panel-head"><h2>알림으로 챙기기</h2></div>
      <div class="rem-row">
        <label for="rem-time">알림 시각 <input type="time" id="rem-time" value="${esc(rem.time)}" data-bind="rem.time"></label>
        <button type="button" class="btn ${notifyOn ? 'ghost' : 'primary'} small" data-act="notify-toggle">${notifyOn ? '브라우저 알림 끄기' : '브라우저 알림 켜기'}</button>
      </div>
      <p class="fine" style="margin-top:8px"><span class="status-dot ${notifyOn ? 'on' : ''}"></span>${notifyOn ? `켜짐 · 매일 ${esc(rem.time)} (앱이 열려 있을 때)` : '꺼짐 · 앱(탭)이 열려 있거나 다시 열었을 때 오늘 기록이 없으면 부드럽게 알려줘요.'}</p>
      <p class="fine" style="margin-top:6px">브라우저 알림은 이 앱(탭)이 열려 있을 때만 울려요. 카카오톡·인스타 인앱 브라우저나 아이폰에서는 백그라운드 알림이 제한될 수 있어요.</p>
      <button type="button" class="btn ghost small" style="width:100%;margin-top:10px" data-act="ics">📅 1주일 캘린더 알림(.ics) 받기 — 매일 ${esc(rem.time)}</button>
      <p class="fine" style="margin-top:6px">폰 캘린더에 넣으면 앱을 안 열어도 매일 그 시각에 울려요. 파일을 열어 저장하면 끝!</p>
    </section>

    <p class="fine" style="margin:16px 2px 0">${esc(META.sourceNote || '')}</p>
    <p class="fine" style="margin:4px 2px 0"><a href="${META.boardMain}" target="_blank" rel="noopener noreferrer">평가원 대학수학능력시험 홈페이지 기출문제</a></p>`;
  }

  /* ───────────── vocab ───────────── */
  function viewVocab() {
    const total = VOCAB.length;
    const done = Object.keys(state.vocab).filter(k => state.vocab[k]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    const filter = ui.vocabFilter || 'all';
    const items = VOCAB.map((v, i) => ({ v, i })).filter(x => filter === 'all' || x.v.kind === filter);
    const cards = items.map(({ v, i }) => {
      const open = !!ui.vocabOpen[i];
      const isDone = !!state.vocab[i];
      return `<div class="vcard ${isDone ? 'done' : ''} ${open ? 'open' : ''}">
        <button type="button" class="vface" data-act="vopen" data-i="${i}" aria-expanded="${open}">
          <span class="vword">${esc(v.w)}</span>
          <span class="vcount">${isDone ? '익힘 ✓' : (open ? '뜻 보는 중' : '탭해서 뜻 보기')}</span>
        </button>
        ${open ? `<div class="vback">
          <p class="vmean">${esc(v.mean)}</p>
          <p class="vtip">${esc(v.tip)}</p>
          <button type="button" class="vtoggle" data-act="vtoggle" data-i="${i}" aria-pressed="${isDone}">${isDone ? '익혔어요 ✓ (취소하려면 탭)' : '익혔어요 — 카드 접기'}</button>
        </div>` : ''}
      </div>`;
    }).join('');
    return `${topbar('고전 필수 어휘', true)}
    <h1 style="font-size:24px;font-weight:900;padding:2px">고전 필수 어휘</h1>
    <p class="fine" style="padding:0 2px 6px">고전시가·고전소설에 자주 나오는 36개 낱말. 하루 5개씩, 10개를 익히면 가족 보드 점수 +10!</p>
    <section class="panel">
      <div class="vprog"><div class="vbar"><i style="width:${pct}%"></i></div><span>${done}/${total}</span></div>
      <div class="filters" role="group" aria-label="어휘 종류">
        ${[['all', '전체'], ['시가', '시가'], ['소설', '소설']].map(([k, label]) => `<button type="button" class="fchip ${filter === k ? 'on' : ''}" data-act="vfilter" data-k="${k}">${label}</button>`).join('')}
      </div>
      <div class="vgrid">${cards}</div>
    </section>`;
  }

  /* ───────────── rules ───────────── */
  function viewRules() {
    const st = computeStats();
    const list = state.rules.slice().reverse();
    const items = list.length ? list.map(r => `<div class="rule-item">
        <blockquote>${esc(r.text)}</blockquote>
        <div class="rmeta"><span>${esc(r.label)} · ${esc(r.date || '')}</span><button type="button" class="del" data-act="rule-del" data-id="${esc(r.id)}">지우기</button></div>
      </div>`).join('') : `<div class="empty"><p>아직 행동 규칙이 없어요.<br>DAY 3에서 "다음 지문 행동 규칙"을 한 줄 적으면 여기에 차곡차곡 쌓여요.</p></div>`;
    return `${topbar('행동 규칙 노트', true)}
    <h1 style="font-size:24px;font-weight:900;padding:2px">행동 규칙 노트</h1>
    <p class="fine" style="padding:0 2px 6px">내가 직접 적은 한 줄이 다음 지문 DAY 1 맨 위에 자동으로 다시 떠요.</p>
    <section class="panel">
      <div class="summary-line"><span>완주 ${st.done}/${PASSAGES.length} 루프</span><span>정답률 ${st.answered ? st.acc + '%' : '—'}</span><span>규칙 ${state.rules.length}개</span></div>
      ${items}
    </section>
    <section class="panel">
      <div class="panel-head"><h2>기록 백업</h2></div>
      <div class="backup-row">
        <button type="button" class="btn ghost" data-act="export">JSON 내보내기 (백업 파일)</button>
        <button type="button" class="btn ghost" data-act="import">JSON 가져오기 (백업 복원)</button>
        <button type="button" class="btn danger" data-act="reset">처음부터 다시 (기록 지우기)</button>
      </div>
      <p class="panel-note">기록은 이 기기의 브라우저에만 저장돼요. 기기를 바꾸면 백업 파일로 옮겨요.</p>
    </section>`;
  }

  /* ───────────── family scoreboard ───────────── */
  function b64urlEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(t) {
    let s = t.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  function scorePayload() {
    const st = computeStats();
    const now = new Date();
    const d = dateStrOf(now).slice(2).replace(/-/g, '');
    return { v: 1, n: (state.nickname || '나').slice(0, 10), s: st.score, l: st.done, a: st.answered ? st.acc : 0, d: state.streak.count || 0, e: state.emoji || '💪', t: d };
  }
  function shareCode() { return 'KLOOP:' + b64urlEncode(JSON.stringify(scorePayload())); }
  function shareText() {
    const p = scorePayload();
    return `${p.e} ${p.n} · 3일 사고 루프 기록\n총점 ${p.s}점 · 완주 ${p.l}/${PASSAGES.length}루프 · 정답률 ${p.a}% · 연속 ${p.d}일\n가족 보드에 아래 코드를 붙여넣으면 랭킹이 합쳐져요!\n${shareCode()}`;
  }

  function viewFamily() {
    const st = computeStats();
    const me = { id: 'me', n: state.nickname || '나', s: st.score, l: st.done, a: st.answered ? st.acc : 0, d: state.streak.count || 0, e: state.emoji || '💪', me: true };
    const all = [me].concat(state.family.map(f => Object.assign({}, f))).sort((a, b) => b.s - a.s || a.n.localeCompare(b.n));
    const ranks = all.map((r, i) => `<li class="rank-item ${i === 0 ? 'top1' : ''}">
        <span class="rank-no">${i + 1}</span><span class="rank-emoji" aria-hidden="true">${esc(r.e || '💪')}</span>
        <div class="rank-main"><div class="rank-n">${esc(r.n || '이름 없음')}${r.me ? '<span class="me-tag">나</span>' : ''}</div>
        <div class="rank-s">총점 ${r.s}점 · 완주 ${r.l}/${PASSAGES.length} · 정답률 ${r.a}% · 연속 ${r.d}일</div></div>
        <span class="rank-score">${r.s}</span>
        ${r.me ? '' : `<button type="button" class="rank-x" data-act="fam-del" data-id="${esc(r.id)}" aria-label="${esc(r.n)} 보드에서 빼기">✕</button>`}
      </li>`).join('');
    return `${topbar('가족 스코어보드', true)}
    <h1 style="font-size:24px;font-weight:900;padding:2px">가족 스코어보드</h1>
    <p class="fine" style="padding:0 2px 6px">개수·속도보다 <b>정확도·사고 습관</b>에 점수가 쌓여요! 점수는 앱 안에서 저절로 계산돼요.</p>
    <section class="panel fam-me">
      <div class="me-top">
        <div class="me-name">
          <span class="me-emoji" aria-hidden="true">${esc(state.emoji || '💪')}</span>
          <input type="text" data-bind="nickname" maxlength="10" value="${esc(state.nickname || '나')}" aria-label="내 플레이어 닉네임" placeholder="닉네임">
        </div>
        <div class="me-score">${st.score}<small>점</small></div>
      </div>
      <div class="emoji-row" role="group" aria-label="응원 이모지 고르기">
        ${EMOJIS.map(e => `<button type="button" class="emo ${state.emoji === e ? 'on' : ''}" data-act="set-emoji" data-e="${e}" aria-pressed="${state.emoji === e}" aria-label="응원 이모지 ${e}">${e}</button>`).join('')}
      </div>
      <div class="score-grid">
        <div><b>완주 루프</b><span>${st.done}/${PASSAGES.length}</span></div>
        <div><b>정답률</b><span>${st.answered ? st.acc + '%' : '—'}</span></div>
        <div><b>연속</b><span>${state.streak.count || 0}일</span></div>
        <div><b>고전 어휘</b><span>${st.vocabDone}/${VOCAB.length}</span></div>
      </div>
      <p class="score-rule">점수 규칙 — DAY 1 소거·마킹 완료 +10 · DAY 2 타이머 재고민 완료 +15 · DAY 3 해설 비교 + 행동 규칙 1줄 +25 · 푼 문제 정답률 80%↑ 보너스 +10 · 고전 필수 어휘 10개마다 +10</p>
      <button type="button" class="btn primary" style="width:100%;margin-top:12px" data-act="copy-score">내 스코어 카드 복사 (카톡에 붙여넣기)</button>
      <textarea readonly class="share-code" id="share-code" rows="3" aria-label="내 공유 코드">${esc(shareText())}</textarea>
    </section>

    <section class="panel">
      <div class="panel-head"><h2>가족 코드 등록하기</h2></div>
      <textarea id="family-input" rows="2" placeholder="가족이 보낸 KLOOP:... 코드를 붙여넣으세요 (여러 개도 OK)" aria-label="가족 공유 코드 붙여넣기">${esc(ui.familyInput || '')}</textarea>
      <button type="button" class="btn primary" style="width:100%;margin-top:8px" data-act="add-family">가족 보드에 등록</button>
      <p class="fine" style="margin-top:8px">서버 없는 정적 웹앱이라 자동 동기화는 안 되고, 카톡에 코드만 주고받으면 가족 랭킹이 바로 합쳐져요!</p>
    </section>

    <section class="panel">
      <div class="panel-head"><h2>가족 랭킹</h2><span class="chip">${all.length}명</span></div>
      <ol class="rank-list">${ranks}</ol>
    </section>`;
  }

  /* ───────────── routes & render ───────────── */
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    if (h.indexOf('loop/') === 0) return { name: 'loop', id: h.slice(5) };
    if (h.indexOf('vocab') === 0) return { name: 'vocab' };
    if (h.indexOf('rules') === 0) return { name: 'rules' };
    if (h.indexOf('family') === 0) return { name: 'family' };
    return { name: 'home' };
  }
  function render() {
    const r = parseHash();
    const app = document.getElementById('app');
    let html = '';
    if (r.name === 'loop') html = viewLoop(r.id);
    else if (r.name === 'vocab') html = viewVocab();
    else if (r.name === 'rules') html = viewRules();
    else if (r.name === 'family') html = viewFamily();
    else html = viewHome();
    app.innerHTML = html;
    syncTabs(r.name);
    if (ui.timer) startTicker();
    checkReminder();
  }
  function rerender() {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }
  function syncTabs(active) {
    const map = { home: 'home', loop: 'home', vocab: 'vocab', rules: 'rules', family: 'family' };
    document.querySelectorAll('.tabbar .tab').forEach(btn => {
      const on = btn.dataset.tab === map[active];
      btn.classList.toggle('on', on);
      if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
  }

  /* ───────────── toast & modal ───────────── */
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function modalOpen(html) {
    const root = document.getElementById('modal-root');
    root.innerHTML = html;
    root.classList.add('open');
  }
  function closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.remove('open');
    root.innerHTML = '';
  }
  function confirmModal(title, body, actions) {
    modalOpen(`<div class="modal-back" data-act="modal-close"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <h3>${esc(title)}</h3><p>${body}</p>
        <div class="modal-actions" style="${actions.length === 1 ? 'grid-template-columns:1fr' : ''}">
          ${actions.map(a => `<button type="button" class="btn ${a.cls || 'ghost'}" data-act="${a.act}" ${a.arg ? `data-arg="${esc(a.arg)}"` : ''}>${esc(a.label)}</button>`).join('')}
        </div>
      </div>`);
  }

  /* ───────────── actions ───────────── */
  function setMode(scope, q, mode) { ui.mode[scope + '-' + q] = mode; rerender(); }
  function toggleElim(scope, q, i) {
    const st = scope === 'day2' ? state.loops[ui.loopId].day2 : state.loops[ui.loopId].day1;
    const arr = (st.elim[q] || []).slice();
    const idx = arr.indexOf(i);
    if (idx >= 0) arr.splice(idx, 1); else arr.push(i);
    st.elim[q] = arr;
    const amb = (st.amb[q] || []).filter(x => x !== i);
    st.amb[q] = amb;
    if (arr.indexOf(i) >= 0 && Number(st.answers[q]) === i) delete st.answers[q];
    delete (st.manualMark || {})[q];
    save();
  }
  function toggleAmb(scope, q, i) {
    const st = scope === 'day2' ? state.loops[ui.loopId].day2 : state.loops[ui.loopId].day1;
    const arr = (st.amb[q] || []).slice();
    const idx = arr.indexOf(i);
    if (idx >= 0) arr.splice(idx, 1); else arr.push(i);
    st.amb[q] = arr;
    const elim = (st.elim[q] || []).filter(x => x !== i);
    st.elim[q] = elim;
    delete (st.manualMark || {})[q];
    save();
  }
  function pickAnswer(scope, q, i) {
    const st = scope === 'day2' ? state.loops[ui.loopId].day2 : state.loops[ui.loopId].day1;
    const elim = st.elim[q] || [];
    if (elim.indexOf(i) >= 0) { st.elim[q] = elim.filter(x => x !== i); }
    st.answers[q] = String(i);
    delete (st.manualMark || {})[q];
    save();
  }
  function submitDay1() {
    const id = ui.loopId, p = byId(id), lp = state.loops[id], d1 = lp.day1;
    const untouched = p.q.filter(q => !isTouched(d1, q.n)).length;
    const allSure = p.q.every(q => effMark(d1, q.n) === '○');
    const proceed = () => {
      const now = new Date();
      d1.at = now.toISOString(); d1.date = todayStr();
      lp.stage = 'day1';
      touchToday();
      save();
      window.scrollTo(0, 0);
      render();
      toast('DAY 1 저장 완료! 해설은 딱 3일 뒤에 열려요.');
    };
    if (untouched > 0) {
      confirmModal('아직 표시하지 않은 문제가 있어요', `${untouched}문제는 아직 아무 표시가 없어요. 그래도 제출할까요? (나중에 돌아와도 되지만, 지금 한 번 더 훑어보면 더 좋아요!)`, [
        { label: '한 번 더 볼게요', act: 'modal-close', cls: 'primary' },
        { label: '그대로 제출', act: 'force-submit-day1', cls: 'ghost' }
      ]);
      return;
    }
    if (allSure) {
      confirmModal('모두 ○로 표시했어요', '1%라도 애매했던 문제가 있었다면 △로 바꿔 보세요. 정말 모두 확신한다면 그대로 제출할게요.', [
        { label: '△ 다시 보기', act: 'modal-close', cls: 'primary' },
        { label: '그대로 제출', act: 'force-submit-day1', cls: 'ghost' }
      ]);
      return;
    }
    proceed();
  }
  function submitDay2() {
    const id = ui.loopId, lp = state.loops[id], d2 = lp.day2;
    const now = new Date();
    d2.at = now.toISOString(); d2.date = todayStr();
    lp.stage = 'day2';
    touchToday(); save();
    window.scrollTo(0, 0);
    render();
    toast('DAY 2 저장 완료! 이제 해설이 열려요.');
  }
  function completeLoop() {
    const id = ui.loopId, p = byId(id), lp = state.loops[id], d1 = lp.day1, d3 = lp.day3 || ensureDay3(id);
    const rule = (d3.rule || '').trim();
    if (rule.length < 4) {
      const ta = document.getElementById('rule-input');
      if (ta) ta.focus();
      toast('다음 지문 행동 규칙을 한 줄(4자 이상) 적어야 스탬프가 찍혀요!');
      return;
    }
    const now = new Date();
    d3.at = now.toISOString(); d3.date = todayStr();
    d3.doneAt = d3.at;
    let correct = 0;
    p.q.forEach(q => { if (d1.answers[q.n] === q.ans) correct++; });
    d3.bonus80 = (correct / p.q.length) >= 0.8;
    lp.stage = 'done';
    const label = `${p.examName} · ${p.area} ${p.genre} · ${rangeLabel(p)}`;
    const existing = state.rules.find(r => r.passageId === id);
    if (existing) { existing.text = rule; existing.date = todayStr(); existing.label = label; }
    else state.rules.push({ id: 'r' + Date.now(), passageId: id, text: rule, label, date: todayStr() });
    if (!state.startedAt) state.startedAt = todayStr();
    touchToday();
    save();
    window.scrollTo(0, 0);
    render();
    toast('루프 완료! 스탬프 찍었어요 🎉');
  }
  function previewOpen(id) {
    const lp = state.loops[id]; if (!lp) return;
    const stage = lp.stage;
    if (stage === 'day1') lp.preview = Math.max(lp.preview || 0, 1);
    else if (stage === 'day2') lp.preview = Math.max(lp.preview || 0, 2);
    save();
    window.scrollTo(0, 0);
    render();
    toast('미리보기로 다음 DAY를 열었어요.');
  }
  function toggleTheme() {
    state.theme = resolvedDark() ? 'light' : 'dark';
    save(); applyTheme(); rerender();
  }
  function copyScore() {
    const text = shareText();
    const ta = document.getElementById('share-code');
    if (ta) ta.value = text;
    const done = () => toast('스코어 카드를 복사했어요! 가족 단톡방에 붙여넣어 보세요.');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('복사가 안 됐어요. 아래 코드 상자를 길게 눌러 직접 복사해 주세요.'); }
    document.body.removeChild(t);
  }
  function addFamily() {
    const ta = document.getElementById('family-input');
    const raw = ta ? ta.value : '';
    ui.familyInput = raw;
    const matches = raw.match(/KLOOP:([A-Za-z0-9_-]+)/g) || [];
    if (!matches.length) { toast('KLOOP: 로 시작하는 가족 코드를 붙여넣어 주세요.'); return; }
    let added = 0;
    matches.forEach(m => {
      const code = m.slice(6);
      try {
        const obj = JSON.parse(b64urlDecode(code));
        if (!obj || typeof obj !== 'object' || typeof obj.s !== 'number') return;
        const entry = {
          id: 'f' + Date.now() + Math.floor(Math.random() * 1000),
          n: String(obj.n || '가족').slice(0, 12), s: Math.max(0, Math.round(obj.s)), l: Math.max(0, Math.round(obj.l || 0)),
          a: Math.max(0, Math.min(100, Math.round(obj.a || 0))), d: Math.max(0, Math.round(obj.d || 0)), e: String(obj.e || '💪').slice(0, 4), t: String(obj.t || '')
        };
        const prev = state.family.find(f => f.n === entry.n);
        if (prev) { prev.s = entry.s; prev.l = entry.l; prev.a = entry.a; prev.d = entry.d; prev.e = entry.e; prev.t = entry.t; }
        else state.family.push(entry);
        added++;
      } catch (e) { /* skip bad code */ }
    });
    if (!added) { toast('코드를 읽지 못했어요. KLOOP: 부분부터 끝까지 그대로 붙여넣어 주세요.'); return; }
    ui.familyInput = '';
    save(); rerender();
    toast(`가족 ${added}명의 기록을 보드에 올렸어요!`);
  }

  /* ───────────── reminder & ics ───────────── */
  function checkReminder() {
    const r = state.reminder; if (!r || !r.enabled) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date(); const t = todayStr();
    const parts = (r.time || '20:00').split(':').map(Number);
    const mins = now.getHours() * 60 + now.getMinutes();
    if (mins < parts[0] * 60 + (parts[1] || 0)) return;
    if (state.lastActive === t) return;
    if (r.lastNotified === t) return;
    try {
      new Notification('국어 3일 사고 루프', { body: '오늘 3일 사고 루프, 아직 1지문 시작 전이야! 딱 5분만~', tag: 'k3l-' + t });
      r.lastNotified = t; save();
    } catch (e) { /* notification blocked */ }
  }
  function toggleNotify() {
    const r = state.reminder;
    if (r.enabled) { r.enabled = false; save(); rerender(); toast('브라우저 알림을 껐어요.'); return; }
    if (!('Notification' in window)) { toast('이 브라우저는 알림을 지원하지 않아요. 아래 캘린더(.ics) 등록을 써 주세요!'); return; }
    const grant = (perm) => {
      if (perm === 'granted') { r.enabled = true; save(); rerender(); toast('좋아요! 앱이 열려 있을 때 그 시각에 알려 드릴게요.'); checkReminder(); }
      else toast('알림 권한이 꺼져 있어요. 브라우저 설정에서 허용하거나 캘린더(.ics)를 등록해 주세요.');
    };
    if (Notification.permission === 'granted') { grant('granted'); return; }
    if (Notification.permission === 'denied') { grant('denied'); return; }
    try {
      const p = Notification.requestPermission(grant);
      if (p && p.then) p.then(grant).catch(() => {});
    } catch (e) { grant('denied'); }
  }
  function icsUtc(d) {
    return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
  }
  function downloadFile(name, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 400);
  }
  function downloadICS() {
    const time = state.reminder.time || '20:00';
    const hm = time.split(':').map(Number);
    const hh = hm[0], mm = hm[1] || 0;
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
    if (start.getTime() <= now.getTime()) start.setDate(start.getDate() + 1);
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//korean-3day-loop//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:3일 사고 루프 알림'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, hh, mm, 0);
      const e = new Date(d.getTime() + 15 * 60000);
      const ds = `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
      const de = `${e.getFullYear()}${pad2(e.getMonth() + 1)}${pad2(e.getDate())}`;
      lines.push('BEGIN:VEVENT',
        `UID:k3l-${ds}-${i}@korean-3day-loop`,
        `DTSTAMP:${icsUtc(now)}`,
        `DTSTART:${ds}T${pad2(hh)}${pad2(mm)}00`,
        `DTEND:${de}T${pad2(e.getHours())}${pad2(e.getMinutes())}00`,
        'SUMMARY:국어 3일 사고 루프 · 딱 1지문',
        `DESCRIPTION:해설지\\, 딱 3일만 덮어둬! 오늘 딱 1지문만 가볍게 — ${i + 1}일차`,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:3일 사고 루프 1지문 할 시간!', 'TRIGGER:PT0M', 'END:VALARM',
        'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    downloadFile('korean-3day-loop-reminder.ics', lines.join('\r\n') + '\r\n', 'text/calendar;charset=utf-8');
    toast('7일 캘린더 알림 파일을 받았어요. 열어서 캘린더에 저장하면 매일 울려요!');
  }

  /* ───────────── backup ───────────── */
  function exportJSON() {
    const name = 'korean-3day-loop-backup-' + todayStr().replace(/-/g, '') + '.json';
    downloadFile(name, JSON.stringify(state, null, 2), 'application/json');
    toast('백업 파일을 받았어요.');
  }
  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result));
        if (!obj || typeof obj !== 'object' || !obj.loops) throw new Error('bad');
        const d = defaultState();
        state = Object.assign(d, obj);
        state.streak = Object.assign({ count: 0, last: null }, obj.streak || {});
        state.reminder = Object.assign({ enabled: false, time: '20:00', lastNotified: null }, obj.reminder || {});
        state.redos = Object.assign({ '독서': { two: 0, three: 0 }, '문학': { two: 0, three: 0 } }, obj.redos || {});
        save(); applyTheme(); render();
        toast('백업을 가져왔어요. 기록이 복원됐어요!');
      } catch (e) { toast('백업 파일을 읽지 못했어요. 이 앱에서 내보낸 JSON인지 확인해 주세요.'); }
    };
    reader.readAsText(file);
  }

  /* ───────────── event handling ───────────── */
  function onInput(e) {
    const el = e.target;
    const bind = el.dataset && el.dataset.bind;
    if (!bind) return;
    const id = ui.loopId;
    if (bind === 'day1.notes') { const d1 = ensureDay1(id); d1.notes = el.value; save(); }
    else if (bind === 'day3.rule') { const d3 = ensureDay3(id); d3.rule = el.value; save(); }
    else if (bind === 'day2.note') { const lp = state.loops[id]; const d2 = ensureDay2(id); d2.notes[el.dataset.q] = el.value; save(); }
    else if (bind.indexOf('day3.rtext.') === 0) {
      const d3 = ensureDay3(id); const q = bind.split('.')[2]; d3.rtext[q] = el.value; save();
      const card = el.closest('.qcard'); const btn = card && card.querySelector('.open-btn');
      if (btn) btn.disabled = !(el.value.trim() || d3.reasons[q]);
    }
    else if (bind === 'para.memo') {
      const d1 = ensureDay1(id); const k = el.dataset.k;
      d1.paras[k] = Object.assign({ pin: '', memo: '' }, d1.paras[k] || {});
      d1.paras[k].memo = el.value.slice(0, 15); save();
      const c = document.getElementById('para-count'); if (c) c.textContent = String(el.value.length);
    }
    else if (bind === 'nickname') { state.nickname = el.value.slice(0, 10) || '나'; save(); }
    else if (bind === 'rem.time') { state.reminder.time = el.value || '20:00'; save(); }
  }
  function onChange(e) {
    const el = e.target;
    if (el.id === 'rem-time') { state.reminder.time = el.value || '20:00'; save(); rerender(); }
    if (el.id === 'import-file' && el.files && el.files[0]) { importJSON(el.files[0]); el.value = ''; }
  }

  function onClick(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const q = el.dataset.q ? Number(el.dataset.q) : null;
    const scope = el.dataset.scope || null;
    switch (act) {
      case 'go-home': location.hash = '#/home'; break;
      case 'toggle-theme': toggleTheme(); break;
      case 'mascot-tap': {
        ui.bubbleIdx = ui.bubbleIdx === null || ui.bubbleIdx === undefined ? 0 : (ui.bubbleIdx + 1) % BUBBLES.length;
        const b = document.getElementById('bubble'); if (b) b.textContent = BUBBLES[ui.bubbleIdx];
        break;
      }
      case 'nudge': {
        const d1 = ensureDay1(ui.loopId); const k = el.dataset.k;
        d1.checks[k] = !d1.checks[k]; save(); rerender();
        break;
      }
      case 'set-mode': setMode(scope, q, el.dataset.mode); break;
      case 'choice': {
        const i = Number(el.dataset.i);
        if (lpIgnore && lpIgnore.scope === scope && lpIgnore.q === q && lpIgnore.i === i && Date.now() < lpIgnore.until) { lpIgnore = null; break; }
        const mode = ui.mode[scope + '-' + q] || 'answer';
        if (mode === 'elim') toggleElim(scope, q, i);
        else if (mode === 'amb') toggleAmb(scope, q, i);
        else pickAnswer(scope, q, i);
        rerender();
        break;
      }
      case 'set-mark': {
        const st = scope === 'day2' ? ensureDay2(ui.loopId) : ensureDay1(ui.loopId);
        st.manualMark = st.manualMark || {};
        st.marks = st.marks || {};
        st.manualMark[q] = true; st.marks[q] = el.dataset.m; save(); rerender();
        break;
      }
      case 'para-toggle': {
        const k = el.dataset.k;
        ui.paraOpen = (ui.paraOpen === k) ? null : k;
        rerender();
        break;
      }
      case 'para-pin': {
        const d1 = ensureDay1(ui.loopId); const k = el.dataset.k;
        d1.paras[k] = Object.assign({ pin: '', memo: '' }, d1.paras[k] || {});
        d1.paras[k].pin = d1.paras[k].pin === el.dataset.pin ? '' : el.dataset.pin;
        save(); rerender();
        break;
      }
      case 'timer-start': {
        if (!el.dataset.min) break;
        ui.timer = { id: el.dataset.id, endAt: Date.now() + Number(el.dataset.min) * 60000 };
        rerender(); startTicker();
        break;
      }
      case 'timer-stop': ui.timer = null; if (tickHandle) { clearInterval(tickHandle); tickHandle = null; } rerender(); break;
      case 'submit-day1': submitDay1(); break;
      case 'force-submit-day1': {
        closeModal();
        const id = ui.loopId, lp = state.loops[id], d1 = lp.day1;
        const now = new Date(); d1.at = now.toISOString(); d1.date = todayStr();
        lp.stage = 'day1'; touchToday(); save();
        window.scrollTo(0, 0); render(); toast('DAY 1 저장 완료! 해설은 딱 3일 뒤에 열려요.');
        break;
      }
      case 'submit-day2': submitDay2(); break;
      case 'preview-open': previewOpen(el.dataset.id || ui.loopId); break;
      case 'd3-reason': {
        const d3 = ensureDay3(ui.loopId);
        d3.reasons[q] = d3.reasons[q] === el.dataset.r ? '' : el.dataset.r;
        save(); rerender();
        break;
      }
      case 'd3-open': {
        const d3 = ensureDay3(ui.loopId);
        if (!(d3.reasons[q] || (d3.rtext[q] || '').trim())) { toast('먼저 왜 헷갈렸는지 하나 골라 보세요.'); break; }
        d3.opened[q] = true; save(); rerender();
        break;
      }
      case 'd3-hide': {
        const d3 = ensureDay3(ui.loopId); delete d3.opened[q]; save(); rerender(); break;
      }
      case 'complete-loop': completeLoop(); break;
      case 'redo-plus': {
        const area = el.dataset.area, k = el.dataset.k, cap = areaTotal(area);
        state.redos[area] = state.redos[area] || { two: 0, three: 0 };
        if (state.redos[area][k] < cap) state.redos[area][k]++;
        save(); rerender();
        break;
      }
      case 'notify-toggle': toggleNotify(); break;
      case 'ics': downloadICS(); break;
      case 'vfilter': ui.vocabFilter = el.dataset.k; rerender(); break;
      case 'vopen': { const i = el.dataset.i; ui.vocabOpen[i] = !ui.vocabOpen[i]; rerender(); break; }
      case 'vtoggle': {
        const i = el.dataset.i;
        if (state.vocab[i]) delete state.vocab[i]; else state.vocab[i] = true;
        ui.vocabOpen[i] = false;
        save(); rerender();
        const n = Object.keys(state.vocab).filter(k => state.vocab[k]).length;
        if (state.vocab[i] && n % 10 === 0) toast(`고전 어휘 ${n}개 익힘! 가족 보드 점수 +10 🎉`);
        break;
      }
      case 'rule-del': {
        const rid = el.dataset.id;
        state.rules = state.rules.filter(r => r.id !== rid);
        save(); rerender(); toast('행동 규칙을 지웠어요.');
        break;
      }
      case 'export': exportJSON(); break;
      case 'import': { const f = document.getElementById('import-file'); if (f) f.click(); break; }
      case 'reset':
        confirmModal('처음부터 다시 시작할까요?', '이 기기에 저장된 루프 기록·어휘·행동 규칙·가족 보드가 모두 지워져요. 되돌릴 수 없어요.', [
          { label: '취소', act: 'modal-close' },
          { label: '모두 지우기', act: 'confirm-reset', cls: 'danger' }
        ]);
        break;
      case 'confirm-reset': {
        closeModal();
        const theme = state.theme;
        state = defaultState(); state.theme = theme;
        try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
        save(); render(); toast('처음 상태로 돌아왔어요.');
        break;
      }
      case 'set-emoji': state.emoji = el.dataset.e; save(); rerender(); break;
      case 'copy-score': copyScore(); break;
      case 'add-family': addFamily(); break;
      case 'fam-del': state.family = state.family.filter(f => f.id !== el.dataset.id); save(); rerender(); break;
      case 'modal-close': closeModal(); break;
      default: break;
    }
  }

  /* pointer long-press on choices → 소거 */
  function onPointerDown(e) {
    const btn = e.target.closest && e.target.closest('[data-act="choice"]');
    if (!btn) return;
    const scope = btn.dataset.scope, q = Number(btn.dataset.q), i = Number(btn.dataset.i);
    if ((ui.mode[scope + '-' + q] || 'answer') !== 'answer') return;
    if (lp) clearTimeout(lp.timer);
    lp = { scope: scope, q: q, i: i, fired: false };
    lp.timer = setTimeout(() => {
      lp.fired = true;
      lpIgnore = { scope: scope, q: q, i: i, until: Date.now() + 700 };
      toggleElim(scope, q, i);
      rerender();
      toast('길게 눌러 소거! (취소선)');
    }, 520);
  }
  function onPointerEnd() {
    if (!lp) return;
    clearTimeout(lp.timer);
    lp = null;
  }

  /* ───────────── boot ───────────── */
  function boot() {
    applyTheme();
    document.querySelectorAll('.tabbar .tab').forEach(btn => {
      btn.addEventListener('click', () => { location.hash = '#/' + btn.dataset.tab; });
    });
    const app = document.getElementById('app');
    app.addEventListener('click', onClick);
    app.addEventListener('input', onInput);
    app.addEventListener('change', onChange);
    app.addEventListener('pointerdown', onPointerDown);
    ['pointerup', 'pointercancel'].forEach(ev => app.addEventListener(ev, onPointerEnd));
    document.getElementById('modal-root').addEventListener('click', onClick);
    document.getElementById('import-file').addEventListener('change', onChange);
    window.addEventListener('hashchange', () => {
      ui.bubbleIdx = null; ui.paraOpen = null; ui.timer = null;
      if (tickHandle) { clearInterval(tickHandle); tickHandle = null; }
      closeModal();
      window.scrollTo(0, 0);
      render();
    });
    if (!location.hash) location.hash = '#/home';
    render();
    setInterval(checkReminder, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminder(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
