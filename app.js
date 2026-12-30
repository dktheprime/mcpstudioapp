(() => {
  'use strict';

  const I18N = {
    en: {
      navHome: 'Home', navVault: 'Vault', navStats: 'Stats', navSettings: 'Settings',
      today: 'TODAY', streakSuffix: 'd streak', within: 'Within limit', near: 'Nearing limit', hit: 'Limit reached',
      minFmt: (m) => `~${m} min spent`, igReels: 'IG Reels', ytShorts: 'YT Shorts',
      bubble: 'Floating Bubble', bubbleOn: 'Active · Tap to launch live preview', bubbleOff: 'Tap toggle to launch live preview',
      recent: 'Recent Video Notes', viewAll: 'View all', search: 'Search notes or tags...',
      addNote: 'Add Note', avg: 'DAILY AVERAGE', last7: 'Last 7 Days vs Limit',
      todayLbl: 'TODAY', bestStreak: 'BEST STREAK', savedNotes: 'SAVED NOTES',
      shareReport: 'Download Report Card PNG', history: 'Scroll History',
      dailyLim: 'DAILY SCROLL LIMIT', prefs: 'PREFERENCES', legal: 'LEGAL & SUPPORT',
      bubbleStyle: 'Bubble Style (Auto Dark/Light)', autoHide: 'Auto-hide outside Reels',
      lang: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light',
      privacy: 'Privacy Policy', dev: 'Developer & Grievance Officer', clear: 'Clear History',
      emptyVault: 'Your Vault is empty. Save a note from the bubble or tap + Add Note.'
    },
    hi: {
      navHome: 'होम', navVault: 'वॉल्ट', navStats: 'रिपोर्ट', navSettings: 'सेटिंग्स',
      today: 'आज', streakSuffix: ' दिन स्ट्रीक', within: 'लिमिट के अंदर', near: 'लिमिट के क़रीब', hit: 'लिमिट पूरी हुई',
      minFmt: (m) => `~${m} मि. बिताए`, igReels: 'IG रील्स', ytShorts: 'YT शॉर्ट्स',
      bubble: 'फ़्लोटिंग बबल', bubbleOn: 'चालू · लाइव प्रीव्यू के लिए टैप करें', bubbleOff: 'लाइव प्रीव्यू के लिए स्विच ऑन करें',
      recent: 'हाल के वीडियो नोट्स', viewAll: 'सभी देखें', search: 'वीडियो नोट्स या टैग खोजें...',
      addNote: 'नोट जोड़ें', avg: 'रोज़ाना औसत', last7: 'पिछले 7 दिन बनाम लिमिट',
      todayLbl: 'आज कुल', bestStreak: 'सर्वश्रेष्ठ स्ट्रीक', savedNotes: 'सेव नोट्स',
      shareReport: 'रिपोर्ट कार्ड PNG डाउनलोड करें', history: 'पुरानी स्क्रॉल हिस्ट्री',
      dailyLim: 'दैनिक स्क्रॉल लिमिट', prefs: 'सेटिंग्स', legal: 'कानूनी व सहायता',
      bubbleStyle: 'बबल स्टाइल (ऑटो डार्क/लाइट)', autoHide: 'Reels के बाहर ऑटो-हाइड',
      lang: 'भाषा', theme: 'थीम', dark: 'डार्क', light: 'लाइट',
      privacy: 'गोपनीयता नीति', dev: 'डेवलपर और शिकायत अधिकारी', clear: 'हिस्ट्री साफ़ करें',
      emptyVault: 'आपका वॉल्ट खाली है। बबल से नोट सेव करें या + नोट जोड़ें।'
    }
  };

  const SAMPLE_REELS = {
    Instagram: [
      { handle: '@minimal.desks', caption: 'Clean dual-monitor OLED desk setup for Android devs', tag: '#idea' },
      { handle: '@compose.tips', caption: '3 Jetpack Compose modifiers that fix laggy lists instantly', tag: '#trick' },
      { handle: '@espresso.lab', caption: 'Dialing in a crisp 18g morning shot in 28 seconds', tag: '#later' },
      { handle: '@focus.habit', caption: 'Why a 5-second pause cuts doom-scrolling in half', tag: '#study' }
    ],
    YouTube: [
      { handle: '@android_craft', caption: 'Custom Canvas progress rings with zero Compose jank', tag: '#study' },
      { handle: '@ui.breakdown', caption: 'Why Apple Screen Time feels calm (whitespace & type scale)', tag: '#idea' },
      { handle: '@dev.shortcuts', caption: 'R8 shrink rules that cut APK size from 21 MB to 2.25 MB', tag: '#trick' },
      { handle: '@chai.breaks', caption: 'Quick 2-minute stretch after long coding sessions', tag: '#later' }
    ]
  };

  const initialState = () => ({
    tab: 'home',
    appTheme: 'dark',
    lang: 'en',
    igCount: 15,
    ytCount: 9,
    igLimit: 60,
    ytLimit: 60,
    bubbleEnabled: true,
    bubbleStyle: 'MINDFUL_RING',
    autoHide: true,
    editingLimitApp: 'Instagram',
    vaultFilter: 'All',
    vaultQuery: '',
    weekHistory: [18, 32, 24, 65, 19, 28, 24],
    dayLabels: ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue'],
    reelsOpen: false,
    reelPlat: 'Instagram',
    reelIdx: 0,
    notes: [
      {
        id: 1, platform: 'Instagram', handle: '@compose.tips',
        title: 'Jetpack Compose Canvas Ring Guide',
        note: 'Use StrokeCap.ROUND & keep pip outside track radius',
        tag: '#trick', url: 'https://instagram.com/reel/reelnote-demo', fav: true, ts: '2m ago'
      },
      {
        id: 2, platform: 'YouTube', handle: '@ui.breakdown',
        title: 'Minimal Human UI Design System',
        note: 'Matte obsidian #0B0B0D, borderless cards, crisp white CTAs',
        tag: '#idea', url: 'https://youtube.com/shorts/reelnote-ui', fav: false, ts: '18m ago'
      }
    ]
  });

  let state = initialState();
  let lastDeleted = null;
  let toastTimer = null;
  let dwellInterval = null;
  let dwellElapsed = 0;
  let dwellCountedForCurrent = false;
  let modalTag = '#idea';
  let qsTag = '#idea';

  const $ = (id) => document.getElementById(id);

  function t() { return I18N[state.lang]; }
  function totalCount() { return state.igCount + state.ytCount; }
  function totalLimit() { return Math.max(1, state.igLimit + state.ytLimit); }
  function estMin(n) { return Math.round(n * 0.65); }

  function showToast(msg, undoFn) {
    const el = $('phoneToast');
    el.innerHTML = '';
    el.appendChild(document.createTextNode(msg));
    if (undoFn) {
      const b = document.createElement('button');
      b.textContent = '  Undo';
      b.style.cssText = 'border:0;background:transparent;color:#30d158;font-weight:700;cursor:pointer;font-size:11px;padding:0 0 0 6px;';
      b.onclick = () => { undoFn(); el.classList.add('hidden'); };
      el.appendChild(b);
    }
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), undoFn ? 4000 : 2100);
  }

  function statusColor(count, limit, isDark) {
    const r = count / Math.max(1, limit);
    if (r >= 1) return isDark ? '#FF453A' : '#E11D2E';
    if (r >= 0.7) return isDark ? '#FFD60A' : '#D97706';
    return isDark ? '#30D158' : '#16A34A';
  }

  // Exact Mindful Ring & Chrono Dial Canvas renderer matching BubbleArtRenderer.kt!
  function drawAdaptiveBubble(canvas, style, isDark, count, limit) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
    const sc = w / 72;
    const bodyR = r - 6.5 * sc;
    const safeLim = Math.max(1, limit);
    const ratio = Math.min(1, count / safeLim);
    const isOver = count >= safeLim;
    const sCol = statusColor(count, safeLim, isDark);
    const ink = isDark ? '#F5F5F7' : '#0B0B0D';
    const mut = isDark ? '#8E8E96' : '#6E6E77';
    const bg = isDark ? 'rgba(17,17,20,0.97)' : 'rgba(247,247,249,0.98)';
    const border = isDark ? '#2C2C34' : '#DCDCE2';

    // Soft elevation halo
    ctx.beginPath(); ctx.arc(cx, cy + 1.5 * sc, bodyR + 3.2 * sc, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.09)'; ctx.fill();

    // Disc
    ctx.beginPath(); ctx.arc(cx, cy, bodyR, 0, Math.PI * 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 1.2 * sc; ctx.strokeStyle = border; ctx.stroke();

    if (style === 'MINDFUL_RING') {
      const sw = 3.2 * sc, arcR = bodyR - 5.2 * sc;
      ctx.beginPath(); ctx.arc(cx, cy, arcR, 0, Math.PI * 2);
      ctx.lineWidth = sw; ctx.strokeStyle = isDark ? '#26262E' : '#E2E2E8'; ctx.stroke();
      if (ratio > 0) {
        ctx.beginPath(); ctx.arc(cx, cy, arcR, -Math.PI / 2, -Math.PI / 2 + Math.max(0.2, ratio * Math.PI * 2));
        ctx.lineCap = 'round'; ctx.lineWidth = sw;
        ctx.strokeStyle = (isOver || ratio >= 0.7) ? sCol : ink; ctx.stroke();
      }
      const pa = -42 * Math.PI / 180;
      const px = cx + (bodyR - 0.3 * sc) * Math.cos(pa), py = cy + (bodyR - 0.3 * sc) * Math.sin(pa);
      ctx.beginPath(); ctx.arc(px, py, 3.8 * sc, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#0B0B0D' : '#F7F7F9'; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, 2.5 * sc, 0, Math.PI * 2);
      ctx.fillStyle = sCol; ctx.fill();
    } else {
      const total = 24, lit = Math.min(total, Math.max(ratio > 0 ? 1 : 0, Math.round(ratio * total)));
      const outer = bodyR - 3.6 * sc;
      const activeC = (isOver || ratio >= 0.7) ? sCol : ink;
      const dimC = isDark ? '#2B2B34' : '#DCDCE3';
      for (let i = 0; i < total; i++) {
        const maj = i % 6 === 0;
        const inner = outer - (maj ? 5.2 : 3.3) * sc;
        const a = (-90 + i * 15) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(cx + inner * Math.cos(a), cy + inner * Math.sin(a));
        ctx.lineTo(cx + outer * Math.cos(a), cy + outer * Math.sin(a));
        ctx.lineWidth = (maj ? 2 : 1.35) * sc; ctx.lineCap = 'round';
        ctx.strokeStyle = i < lit ? activeC : dimC; ctx.stroke();
      }
    }

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `700 ${(count >= 100 ? 15 : 17.5) * sc}px Inter, sans-serif`;
    ctx.fillText(String(count), cx, cy - 3.2 * sc);

    ctx.fillStyle = isOver ? sCol : mut;
    ctx.font = `${isOver ? 700 : 500} ${(isOver ? 7.8 : 9.2) * sc}px Inter, sans-serif`;
    ctx.fillText(isOver ? (style === 'CHRONO_DIAL' ? 'MAX' : 'LIMIT') : `/${safeLim}`, cx, cy + 10.5 * sc);
  }

  function platIcon(plat) {
    if (plat === 'Instagram') return `<span class="p-ig-dot">IG</span>`;
    if (plat === 'YouTube') return `<span class="p-yt-dot">▶</span>`;
    if (plat === 'Facebook') return `<span class="p-fb-dot">f</span>`;
    return `<span class="p-fb-dot" style="background:#3a3a44">•</span>`;
  }

  function detectPlatform(url, text) {
    const hay = `${url} ${text}`.toLowerCase();
    if (hay.includes('youtube.com') || hay.includes('youtu.be') || hay.includes('shorts')) return 'YouTube';
    if (hay.includes('instagram.com') || hay.includes('instagr.am') || hay.includes('reel')) return 'Instagram';
    if (hay.includes('facebook.com') || hay.includes('fb.watch')) return 'Facebook';
    return 'Other';
  }

  // ---- Screen Renderers ----
  function renderHome() {
    const isDark = state.appTheme === 'dark';
    const tot = totalCount(), lim = totalLimit(), ratio = Math.min(1, tot / lim);
    const stCol = statusColor(tot, lim, isDark);
    const arcCol = tot >= lim ? (isDark ? '#FF453A' : '#E11D2E') : (ratio >= 0.7 ? (isDark ? '#FFD60A' : '#D97706') : (isDark ? '#F5F5F7' : '#0B0B0D'));
    const stTxt = tot >= lim ? t().hit : (ratio >= 0.7 ? t().near : t().within);
    const r = 74, circ = 2 * Math.PI * r, dash = Math.max(tot > 0 ? 10 : 0, ratio * circ);
    const pipAng = -42 * Math.PI / 180;
    const pipX = 96 + (r + 8) * Math.cos(pipAng), pipY = 96 + (r + 8) * Math.sin(pipAng);
    const igPct = Math.min(100, (state.igCount / Math.max(1, state.igLimit)) * 100);
    const ytPct = Math.min(100, (state.ytCount / Math.max(1, state.ytLimit)) * 100);
    const trackC = isDark ? '#1E1E22' : '#E5E5EA';
    const bgC = isDark ? '#0B0B0D' : '#F7F7F8';

    $('appBody').innerHTML = `
      <div class="p-eyebrow-row">
        <span>${t().today} · 30 DEC</span>
        <span class="streak-inline"><i></i>1${t().streakSuffix}</span>
      </div>

      <div class="hero-ring-wrap">
        <div class="ring-box">
          <svg viewBox="0 0 192 192">
            <circle cx="96" cy="96" r="${r}" fill="none" stroke="${trackC}" stroke-width="9"/>
            ${tot > 0 ? `<circle cx="96" cy="96" r="${r}" fill="none" stroke="${arcCol}" stroke-width="9" stroke-linecap="round"
              stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 96 96)"/>` : ''}
            <circle cx="${pipX.toFixed(1)}" cy="${pipY.toFixed(1)}" r="6.5" fill="${bgC}"/>
            <circle cx="${pipX.toFixed(1)}" cy="${pipY.toFixed(1)}" r="4.2" fill="${stCol}"/>
          </svg>
          <div class="ring-center">
            <strong>${tot}</strong>
            <span class="ring-of">of ${lim}</span>
            <span class="ring-st" style="color:${stCol}">${stTxt}</span>
          </div>
        </div>
        <span class="ring-time">${t().minFmt(estMin(tot))}</span>
      </div>

      <div class="p-card">
        <div class="p-plat-row">
          <div class="p-plat-top">
            ${platIcon('Instagram')}
            <span class="p-plat-lbl">${t().igReels}</span>
            <strong style="color:${state.igCount >= state.igLimit ? 'var(--p-danger)' : 'var(--p-text)'}">${state.igCount}</strong>
            <small>/ ${state.igLimit}</small>
          </div>
          <div class="p-bar"><i style="width:${igPct}%;background:${state.igCount >= state.igLimit ? '#ff453a' : '#e1306c'}"></i></div>
        </div>
        <div class="p-div"></div>
        <div class="p-plat-row">
          <div class="p-plat-top">
            ${platIcon('YouTube')}
            <span class="p-plat-lbl">${t().ytShorts}</span>
            <strong style="color:${state.ytCount >= state.ytLimit ? 'var(--p-danger)' : 'var(--p-text)'}">${state.ytCount}</strong>
            <small>/ ${state.ytLimit}</small>
          </div>
          <div class="p-bar"><i style="width:${ytPct}%;background:${state.ytCount >= state.ytLimit ? '#ff453a' : '#ff3b30'}"></i></div>
        </div>
      </div>

      <div class="p-card">
        <div class="p-bubble-row" id="homeBubbleCard">
          <div class="p-bubble-ico">◎</div>
          <div class="p-bubble-meta">
            <strong>${t().bubble}</strong>
            <span>${state.bubbleEnabled ? t().bubbleOn : t().bubbleOff}</span>
          </div>
          <button type="button" class="ios-switch ${state.bubbleEnabled ? 'on' : ''}" id="homeBubbleSw" aria-label="Toggle floating bubble"><i></i></button>
        </div>
      </div>

      <div class="p-sec-head">
        <span>${t().recent}</span>
        <button type="button" id="homeViewAll">${t().viewAll} (${state.notes.length}) ›</button>
      </div>
      <div class="p-card">
        ${state.notes.length === 0 ? `<div style="padding:18px;text-align:center;font-size:11.5px;color:var(--p-muted)">${t().emptyVault}</div>` :
          state.notes.slice(0, 2).map((n, i) => `
            ${i > 0 ? '<div class="p-div"></div>' : ''}
            <div class="p-note-row" data-open-vault="1">
              ${platIcon(n.platform)}
              <div class="p-note-txt">
                <strong>${esc(n.title)}</strong>
                <span>${esc(n.handle || n.platform)} · ${esc(n.tag)}</span>
              </div>
              <span style="color:var(--p-muted);font-size:14px">›</span>
            </div>
          `).join('')}
      </div>
    `;

    $('homeBubbleSw').onclick = (e) => {
      e.stopPropagation();
      state.bubbleEnabled = !state.bubbleEnabled;
      renderAll();
      showToast(state.bubbleEnabled ? 'Bubble ON' : 'Bubble OFF');
    };
    $('homeBubbleCard').onclick = () => openReelsSim();
    $('homeViewAll').onclick = () => switchTab('vault');
    $('appBody').querySelectorAll('[data-open-vault]').forEach((el) => el.onclick = () => switchTab('vault'));
  }

  function renderVault() {
    const filters = ['All', 'Favorites', 'Instagram', 'YouTube', 'Facebook'];
    const q = state.vaultQuery.trim().toLowerCase();
    const list = state.notes.filter((n) => {
      const mf = state.vaultFilter === 'All' ? true : (state.vaultFilter === 'Favorites' ? n.fav : n.platform === state.vaultFilter);
      const mq = !q || `${n.title} ${n.note} ${n.tag} ${n.handle} ${n.url}`.toLowerCase().includes(q);
      return mf && mq;
    });

    $('appBody').innerHTML = `
      <input class="v-search" id="vSearch" placeholder="${t().search}" value="${esc(state.vaultQuery)}" />
      <div class="v-chips">
        ${filters.map((f) => `<button type="button" data-f="${f}" class="${state.vaultFilter === f ? 'active' : ''}">${f}</button>`).join('')}
      </div>
      ${list.length === 0 ? `<div style="padding:36px 12px;text-align:center;font-size:12px;color:var(--p-muted)">${t().emptyVault}</div>` :
        list.map((n) => `
          <div class="v-item">
            <div class="v-item-top">
              ${platIcon(n.platform)}
              <div style="flex:1;min-width:0">
                <div class="v-item-meta"><span>${n.platform} · ${n.ts}</span><span class="v-tag">${esc(n.tag)}</span></div>
                <h4>${esc(n.title)}</h4>
                ${n.note ? `<p>${esc(n.note)}</p>` : ''}
              </div>
              <button type="button" class="v-star ${n.fav ? 'on' : ''}" data-fav="${n.id}">${n.fav ? '★' : '☆'}</button>
            </div>
            <div class="v-acts">
              <button type="button" data-copy="${n.id}">Copy</button>
              <button type="button" class="del" data-del="${n.id}">Delete</button>
            </div>
          </div>
        `).join('')}
      <button type="button" class="v-fab" id="vAddBtn">+ ${t().addNote}</button>
    `;

    $('vSearch').oninput = (e) => {
      state.vaultQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderVault();
      const inp = $('vSearch'); inp.focus(); inp.setSelectionRange(pos, pos);
    };
    $('appBody').querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { state.vaultFilter = b.dataset.f; renderVault(); });
    $('appBody').querySelectorAll('[data-fav]').forEach((b) => b.onclick = () => {
      const item = state.notes.find((x) => x.id === Number(b.dataset.fav));
      if (item) { item.fav = !item.fav; renderVault(); }
    });
    $('appBody').querySelectorAll('[data-copy]').forEach((b) => b.onclick = () => {
      const item = state.notes.find((x) => x.id === Number(b.dataset.copy));
      if (item) {
        navigator.clipboard?.writeText(`${item.title}\n${item.note}\n${item.url}`).catch(() => {});
        showToast('Copied to clipboard');
      }
    });
    $('appBody').querySelectorAll('[data-del]').forEach((b) => b.onclick = () => {
      const id = Number(b.dataset.del);
      const idx = state.notes.findIndex((x) => x.id === id);
      if (idx >= 0) {
        lastDeleted = { item: state.notes[idx], idx };
        state.notes.splice(idx, 1);
        renderAll();
        showToast('Note deleted', () => {
          if (lastDeleted) { state.notes.splice(lastDeleted.idx, 0, lastDeleted.item); lastDeleted = null; renderAll(); }
        });
      }
    });
    $('vAddBtn').onclick = () => $('addNoteModal').classList.remove('hidden');
  }

  function renderStats() {
    state.weekHistory[6] = totalCount();
    const avg = Math.round(state.weekHistory.reduce((a, b) => a + b, 0) / 7);
    const lim = totalLimit();
    const maxV = Math.max(lim, ...state.weekHistory, 10);

    $('appBody').innerHTML = `
      <div class="s-avg-lbl">${t().avg}</div>
      <div class="s-avg-row"><strong>${avg}</strong><span>scrolls / day</span></div>

      <div class="p-card s-chart">
        <div class="s-chart-head"><strong>${t().last7}</strong><span>Limit: ${lim}</span></div>
        <div class="s-bars">
          ${state.weekHistory.map((val, i) => {
            const pct = Math.max(val > 0 ? 8 : 3, Math.round((val / maxV) * 100));
            const cls = i === 6 ? (val > lim ? 'over' : 'today') : (val > lim ? 'over' : '');
            return `<div class="s-bar-col ${cls}"><i style="height:${pct * 0.72}px"></i><small>${state.dayLabels[i]}</small></div>`;
          }).join('')}
        </div>
      </div>

      <div class="p-card s-strip">
        <div><strong>${totalCount()}</strong><span>${t().todayLbl}</span></div>
        <div class="vd"></div>
        <div><strong style="color:var(--p-safe)">1 day</strong><span>${t().bestStreak}</span></div>
        <div class="vd"></div>
        <div><strong>${state.notes.length}</strong><span>${t().savedNotes}</span></div>
      </div>

      <button type="button" class="s-report-btn" id="downloadReportBtn">↗ ${t().shareReport}</button>

      <div class="p-sec-head"><span>${t().history}</span><span style="font-size:10px;color:var(--p-muted)">7D · 30D · All</span></div>
      <div class="p-card" style="padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px">
          <strong>Today · 30 Dec</strong>
          <span><strong style="color:${statusColor(totalCount(), lim, state.appTheme === 'dark')}">${totalCount()}</strong> <small style="color:var(--p-muted)">/ ${lim}</small></span>
        </div>
        <div style="font-size:10.5px;color:var(--p-muted);margin-bottom:7px">IG ${state.igCount} · YT ${state.ytCount} · ~${estMin(totalCount())}m</div>
        <div class="p-bar"><i style="width:${Math.min(100, (totalCount() / lim) * 100)}%;background:${statusColor(totalCount(), lim, state.appTheme === 'dark')}"></i></div>
      </div>
    `;

    $('downloadReportBtn').onclick = downloadReportCardPng;
  }

  function renderSettings() {
    const activeLim = state.editingLimitApp === 'Instagram' ? state.igLimit : state.ytLimit;
    const styleLabel = state.bubbleStyle === 'MINDFUL_RING' ? 'Mindful Ring' : 'Chrono Dial';

    $('appBody').innerHTML = `
      <div class="set-kicker">${t().dailyLim}</div>
      <div class="p-card" style="padding:12px 14px">
        <div class="seg-pill">
          <button type="button" data-lapp="Instagram" class="${state.editingLimitApp === 'Instagram' ? 'active' : ''}">IG Reels · ${state.igLimit}</button>
          <button type="button" data-lapp="YouTube" class="${state.editingLimitApp === 'YouTube' ? 'active' : ''}">YT Shorts · ${state.ytLimit}</button>
        </div>
        <div class="set-lim-val">${activeLim} <small style="font-size:11px;color:var(--p-muted);font-weight:500">/ day</small></div>
        <input type="range" class="set-slider" id="setLimSlider" min="10" max="200" step="5" value="${activeLim}" />
        <div class="set-presets">
          <span>Quick set:</span>
          <div>
            ${[30, 60, 120].map((v) => `<button type="button" data-preset="${v}" class="${activeLim === v ? 'active' : ''}">${v}</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="set-kicker">${t().prefs}</div>
      <div class="p-card">
        <div class="set-row" id="openStylePickerRow"><span>${t().bubbleStyle}</span><small>${styleLabel} ›</small></div>
        <div class="p-div"></div>
        <div class="set-row">
          <span>${t().autoHide}</span>
          <button type="button" class="ios-switch ${state.autoHide ? 'on' : ''}" id="autoHideSw"><i></i></button>
        </div>
        <div class="p-div"></div>
        <div class="set-row" id="setLangRow"><span>${t().lang}</span><small>${state.lang === 'hi' ? 'हिंदी' : 'English'}</small></div>
        <div class="p-div"></div>
        <div class="set-row" id="setThemeRow"><span>${t().theme}</span><small>${state.appTheme === 'dark' ? t().dark : t().light}</small></div>
      </div>

      <div class="set-kicker">${t().legal}</div>
      <div class="p-card">
        <div class="set-row" id="setPrivacyRow"><span>${t().privacy}</span><small>›</small></div>
        <div class="p-div"></div>
        <div class="set-row" style="flex-direction:column;align-items:flex-start;gap:2px">
          <span>${t().dev}</span>
          <small>mcpstudioapp · mcpstudio.business@gmail.com</small>
        </div>
        <div class="p-div"></div>
        <div class="set-row danger" id="setResetRow"><span>${t().clear}</span><small>›</small></div>
      </div>
      <div style="text-align:center;font-size:10px;color:var(--p-muted);padding:4px 0 8px">ReelNote v1.0.0 · 5s dwell timer active</div>
    `;

    $('appBody').querySelectorAll('[data-lapp]').forEach((b) => b.onclick = () => { state.editingLimitApp = b.dataset.lapp; renderSettings(); });
    $('setLimSlider').oninput = (e) => {
      const v = Number(e.target.value);
      if (state.editingLimitApp === 'Instagram') state.igLimit = v; else state.ytLimit = v;
      renderAll();
    };
    $('appBody').querySelectorAll('[data-preset]').forEach((b) => b.onclick = () => {
      const v = Number(b.dataset.preset);
      if (state.editingLimitApp === 'Instagram') state.igLimit = v; else state.ytLimit = v;
      renderAll();
    });
    $('openStylePickerRow').onclick = openBubblePicker;
    $('autoHideSw').onclick = (e) => { e.stopPropagation(); state.autoHide = !state.autoHide; renderSettings(); };
    $('setLangRow').onclick = () => { state.lang = state.lang === 'en' ? 'hi' : 'en'; renderAll(); };
    $('setThemeRow').onclick = () => { state.appTheme = state.appTheme === 'dark' ? 'light' : 'dark'; renderAll(); };
    $('setPrivacyRow').onclick = () => showToast('Privacy policy opens on device');
    $('setResetRow').onclick = () => { state = initialState(); renderAll(); showToast('Demo data reset'); };
  }

  let widgetSizeMode = 'square';

  function renderWidget() {
    const cv = $('liveWidgetCanvas');
    if (!cv) return;
    const isDark = state.appTheme === 'dark';
    const tot = totalCount(), lim = totalLimit();
    const ig = state.igCount, igL = state.igLimit, yt = state.ytCount, ytL = state.ytLimit;
    const ratio = Math.min(1, tot / Math.max(1, lim));
    const stCol = statusColor(tot, lim, isDark);
    const ink = isDark ? '#F5F5F7' : '#0B0B0D';
    const mut = isDark ? '#8E8E96' : '#6E6E77';
    const bg = isDark ? '#0B0B0D' : '#FFFFFF';
    const bd = isDark ? '#24242A' : '#E0E0E6';
    const trk = isDark ? '#222228' : '#E4E4EA';
    const arc = (tot >= lim || ratio >= 0.7) ? stCol : ink;
    const stLbl = tot >= lim ? 'Limit hit' : (ratio >= 0.7 ? 'Nearing limit' : 'Within limit');

    const dims = widgetSizeMode === 'strip' ? [680, 160] : widgetSizeMode === 'square' ? [380, 380] : [640, 360];
    cv.width = dims[0]; cv.height = dims[1];
    cv.style.width = `${dims[0] / 2}px`;
    const ctx = cv.getContext('2d');
    const w = dims[0], h = dims[1];
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bg; roundRect(ctx, 2, 2, w - 4, h - 4, 48); ctx.fill();
    ctx.strokeStyle = bd; ctx.lineWidth = 3; ctx.stroke();

    if (widgetSizeMode === 'strip') {
      const cy = h / 2, r = 44, cx = 76;
      ctx.strokeStyle = trk; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      if (ratio > 0) {
        ctx.strokeStyle = arc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.2, ratio * Math.PI * 2)); ctx.stroke();
      }
      ctx.fillStyle = stCol; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
      const tx = 152, avail = w - tx - 44;
      ctx.textAlign = 'left'; ctx.fillStyle = ink; ctx.font = '700 54px Inter, sans-serif'; ctx.fillText(String(tot), tx, cy - 4);
      const cw = ctx.measureText(String(tot)).width;
      ctx.fillStyle = mut; ctx.font = '500 28px Inter, sans-serif'; ctx.fillText(` / ${lim}`, tx + cw, cy - 4);
      ctx.textAlign = 'right'; ctx.fillStyle = stCol; ctx.font = '700 20px Inter, sans-serif'; ctx.fillText(stLbl, tx + avail, cy - 6);
      ctx.fillStyle = trk; roundRect(ctx, tx, cy + 16, avail, 10, 5); ctx.fill();
      if (ratio > 0) { ctx.fillStyle = arc; roundRect(ctx, tx, cy + 16, Math.max(10, avail * ratio), 10, 5); ctx.fill(); }
    } else {
      const cx = w / 2, wide = widgetSizeMode === 'wide';
      const cy = wide ? h / 2 + 2 : h / 2 + 2;
      const r = wide ? 96 : 112;
      const sw = wide ? 16 : 18;
      ctx.textAlign = 'center'; ctx.fillStyle = mut; ctx.font = '700 18px Inter, sans-serif';
      ctx.fillText('REELNOTE', cx, 42);
      ctx.strokeStyle = trk; ctx.lineWidth = sw; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      if (ratio > 0) {
        ctx.strokeStyle = arc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.2, ratio * Math.PI * 2)); ctx.stroke();
      }
      const pa = -42 * Math.PI / 180;
      const px = cx + (r + sw * 0.92) * Math.cos(pa), py = cy + (r + sw * 0.92) * Math.sin(pa);
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = stCol; ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink; ctx.font = `700 ${wide ? 62 : 74}px Inter, sans-serif`; ctx.textBaseline = 'middle';
      ctx.fillText(String(tot), cx, cy - 12);
      ctx.fillStyle = mut; ctx.font = `500 ${wide ? 24 : 28}px Inter, sans-serif`;
      ctx.fillText(`of ${lim}`, cx, cy + (wide ? 32 : 38));
      ctx.textBaseline = 'alphabetic'; ctx.fillStyle = stCol; ctx.font = '700 19px Inter, sans-serif';
      ctx.fillText(wide ? `${stLbl}  ·  IG ${ig}/${igL}  ·  YT ${yt}/${ytL}` : stLbl, cx, h - 26);
    }
  }

  function renderReelsBubble() {
    const c = state.reelPlat === 'Instagram' ? state.igCount : state.ytCount;
    const l = state.reelPlat === 'Instagram' ? state.igLimit : state.ytLimit;
    // High-contrast inverted bubble theme: App Dark -> Light bubble, App Light -> Dark bubble
    drawAdaptiveBubble($('liveBubbleCanvas'), state.bubbleStyle, state.appTheme !== 'dark', c, l);
  }

  function renderAll() {
    $('phoneFrame').dataset.appTheme = state.appTheme;
    $('phoneThemeIcon').textContent = state.appTheme === 'dark' ? '☀' : '☾';
    $('phoneLangPill').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    $('floatingNav').querySelectorAll('.fnav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
    $('floatingNav').querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t()[el.dataset.i18n]; });

    if (state.tab === 'home') renderHome();
    else if (state.tab === 'vault') renderVault();
    else if (state.tab === 'stats') renderStats();
    else renderSettings();

    renderWidget();
    if (state.reelsOpen) renderReelsBubble();
  }

  function switchTab(tab) {
    state.tab = tab;
    renderAll();
  }

  // ---- Simulated Reels / Shorts with REAL 5-Second Dwell Timer ----
  function startDwellTimer() {
    clearInterval(dwellInterval);
    dwellElapsed = 0;
    dwellCountedForCurrent = false;
    updateDwellUi();

    dwellInterval = setInterval(() => {
      if (!state.reelsOpen || dwellCountedForCurrent) return;
      const curCount = state.reelPlat === 'Instagram' ? state.igCount : state.ytCount;
      const curLimit = state.reelPlat === 'Instagram' ? state.igLimit : state.ytLimit;
      if (curCount >= curLimit) {
        $('dwellText').textContent = 'Limit reached · paused';
        $('dwellRing').classList.add('done');
        showLimitPopup();
        clearInterval(dwellInterval);
        return;
      }
      dwellElapsed = Math.min(5.0, +(dwellElapsed + 0.1).toFixed(1));
      updateDwellUi();
      if (dwellElapsed >= 5.0) {
        dwellCountedForCurrent = true;
        if (state.reelPlat === 'Instagram') state.igCount++; else state.ytCount++;
        renderAll();
        updateDwellUi();
        showToast(`+1 ${state.reelPlat} (watched 5s)`);
        const nc = state.reelPlat === 'Instagram' ? state.igCount : state.ytCount;
        if (nc >= curLimit) showLimitPopup();
      }
    }, 100);
  }

  function updateDwellUi() {
    if (dwellCountedForCurrent) {
      $('dwellText').textContent = 'Counted +1 ✓ (5.0s)';
      $('dwellRing').classList.add('done');
    } else {
      $('dwellText').textContent = `Watching ${dwellElapsed.toFixed(1)} / 5.0s`;
      $('dwellRing').classList.remove('done');
    }
  }

  function loadCurrentReelCard() {
    const items = SAMPLE_REELS[state.reelPlat];
    const item = items[state.reelIdx % items.length];
    $('reelHandle').textContent = item.handle;
    $('reelCaption').textContent = item.caption;
    $('qsTitle').textContent = `Quick Save · ${item.handle}`;
    qsTag = item.tag;
    $('qsTags').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.tag === qsTag));
  }

  function openReelsSim() {
    state.reelsOpen = true;
    $('reelsSim').classList.remove('hidden');
    $('qsPopup').classList.add('hidden');
    $('limitPopup').classList.add('hidden');
    loadCurrentReelCard();
    renderReelsBubble();
    startDwellTimer();
  }

  function closeReelsSim() {
    state.reelsOpen = false;
    clearInterval(dwellInterval);
    $('reelsSim').classList.add('hidden');
    $('qsPopup').classList.add('hidden');
    $('limitPopup').classList.add('hidden');
    renderAll();
  }

  function showLimitPopup() {
    const isIg = state.reelPlat === 'Instagram';
    const c = isIg ? state.igCount : state.ytCount;
    const l = isIg ? state.igLimit : state.ytLimit;
    $('limitPopupTitle').textContent = `${isIg ? 'Instagram Reels' : 'YouTube Shorts'} Limit Reached`;
    $('limitPopupSub').innerHTML = `${c} / ${l} · Counting stopped<br/>Ready to close?`;
    $('qsPopup').classList.add('hidden');
    $('limitPopup').classList.remove('hidden');
  }

  function openBubblePicker() {
    $('bubblePickerModal').classList.remove('hidden');
    const bubbleIsDark = state.appTheme !== 'dark';
    drawAdaptiveBubble($('bpRing'), 'MINDFUL_RING', bubbleIsDark, 24, 60);
    drawAdaptiveBubble($('bpChrono'), 'CHRONO_DIAL', bubbleIsDark, 24, 60);
    $('bubblePickerModal').querySelectorAll('.bp-opt').forEach((b) => b.classList.toggle('active', b.dataset.style === state.bubbleStyle));
  }

  // Real downloadable 1080x1350 Report Card PNG!
  function downloadReportCardPng() {
    const cv = document.createElement('canvas');
    cv.width = 1080; cv.height = 1350;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#0B0B0D'; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = '#151518'; roundRect(ctx, 72, 96, 936, 1158, 54); ctx.fill();
    ctx.strokeStyle = '#24242A'; ctx.lineWidth = 2; ctx.stroke();

    ctx.fillStyle = '#F5F5F7'; roundRect(ctx, 132, 166, 86, 86, 22); ctx.fill();
    ctx.strokeStyle = '#0B0B0D'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(175, 209, 24, -Math.PI / 2, Math.PI * 1.05); ctx.stroke();
    ctx.fillStyle = '#30D158'; ctx.beginPath(); ctx.arc(193, 191, 6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#F5F5F7'; ctx.font = '700 42px Inter, sans-serif'; ctx.fillText('ReelNote', 246, 223);
    ctx.fillStyle = '#8E8E96'; ctx.font = '500 28px Inter, sans-serif'; ctx.fillText('30 DEC 2026', 132, 330);

    const tot = totalCount(), lim = totalLimit(), r = Math.min(1, tot / lim);
    const sc = statusColor(tot, lim, true);
    ctx.strokeStyle = '#24242A'; ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(540, 620, 198, 0, Math.PI * 2); ctx.stroke();
    if (r > 0) {
      ctx.strokeStyle = sc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 620, 198, -Math.PI / 2, -Math.PI / 2 + r * Math.PI * 2); ctx.stroke();
    }
    ctx.textAlign = 'center'; ctx.fillStyle = '#F5F5F7'; ctx.font = '700 112px Inter, sans-serif'; ctx.fillText(String(tot), 540, 632);
    ctx.fillStyle = '#8E8E96'; ctx.font = '500 36px Inter, sans-serif'; ctx.fillText(`of ${lim} scrolls`, 540, 692);
    ctx.fillStyle = sc; ctx.font = '700 30px Inter, sans-serif'; ctx.fillText(tot >= lim ? '● Limit reached' : '● Within daily limit', 540, 892);

    ctx.fillStyle = '#1E1E22'; roundRect(ctx, 132, 952, 816, 136, 28); ctx.fill();
    [['IG REELS', state.igCount, '#E1306C'], ['YT SHORTS', state.ytCount, '#FF3B30'], ['EST. TIME', `${estMin(tot)}m`, '#F5F5F7']].forEach(([l, v, c], i) => {
      const cx = 132 + 272 * i + 136;
      ctx.fillStyle = c; ctx.font = '700 42px Inter, sans-serif'; ctx.fillText(String(v), cx, 1018);
      ctx.fillStyle = '#8E8E96'; ctx.font = '700 22px Inter, sans-serif'; ctx.fillText(l, cx, 1058);
    });
    ctx.textAlign = 'left'; ctx.fillStyle = '#6E6E77'; ctx.font = '500 26px Inter, sans-serif';
    ctx.fillText('mcpstudioapp · ReelNote · 100% offline & private', 132, 1188);

    const a = document.createElement('a');
    a.download = 'reelnote-daily-report.png';
    a.href = cv.toDataURL('image/png');
    a.click();
    showToast('Report PNG downloaded');
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---- Wire Events ----
  $('siteThemeBtn').onclick = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    state.appTheme = next;
    renderAll();
  };
  $('phoneThemeBtn').onclick = () => { state.appTheme = state.appTheme === 'dark' ? 'light' : 'dark'; renderAll(); };
  $('phoneLangPill').querySelectorAll('button').forEach((b) => b.onclick = () => { state.lang = b.dataset.lang; renderAll(); });
  $('floatingNav').querySelectorAll('.fnav-btn').forEach((b) => b.onclick = () => switchTab(b.dataset.tab));

  $('launchReelsBtn').onclick = openReelsSim;
  $('jumpLimitBtn').onclick = () => {
    state.igCount = state.igLimit;
    openReelsSim();
    state.reelPlat = 'Instagram';
    $('reelsSim').querySelectorAll('.plat-switcher button').forEach((b) => b.classList.toggle('active', b.dataset.plat === 'Instagram'));
    renderReelsBubble();
    showLimitPopup();
  };
  document.querySelectorAll('.qc-chip').forEach((b) => b.onclick = () => {
    const act = b.dataset.action;
    if (act === 'theme') { state.appTheme = state.appTheme === 'dark' ? 'light' : 'dark'; renderAll(); }
    else if (act === 'lang') { state.lang = state.lang === 'en' ? 'hi' : 'en'; renderAll(); }
    else if (act === 'bubble') { state.bubbleStyle = state.bubbleStyle === 'MINDFUL_RING' ? 'CHRONO_DIAL' : 'MINDFUL_RING'; renderAll(); showToast(`Bubble: ${state.bubbleStyle === 'MINDFUL_RING' ? 'Mindful Ring' : 'Chrono Dial'}`); }
    else { closeReelsSim(); state = initialState(); renderAll(); showToast('Demo reset'); }
  });

  // Reels Simulator Controls
  $('exitReelsBtn').onclick = closeReelsSim;
  $('reelsSim').querySelectorAll('.plat-switcher button').forEach((b) => b.onclick = () => {
    state.reelPlat = b.dataset.plat;
    state.reelIdx = 0;
    $('reelsSim').querySelectorAll('.plat-switcher button').forEach((x) => x.classList.toggle('active', x === b));
    $('limitPopup').classList.add('hidden');
    loadCurrentReelCard();
    renderReelsBubble();
    startDwellTimer();
  });
  $('nextReelBtn').onclick = () => {
    if (!dwellCountedForCurrent && dwellElapsed < 5.0) {
      showToast(`Skipped at ${dwellElapsed.toFixed(1)}s — not counted`);
    }
    const card = $('reelCard');
    card.style.transform = 'translateY(-18px)'; card.style.opacity = '0.35';
    setTimeout(() => {
      state.reelIdx++;
      loadCurrentReelCard();
      card.style.transform = 'translateY(0)'; card.style.opacity = '1';
      startDwellTimer();
    }, 150);
  };

  // Draggable + Tappable Bubble
  let dragStart = null, dragged = false;
  const bub = $('liveBubble');
  bub.addEventListener('pointerdown', (e) => {
    const rect = bub.getBoundingClientRect();
    const pRect = $('reelsSim').getBoundingClientRect();
    dragStart = { x: e.clientX, y: e.clientY, left: rect.left - pRect.left, top: rect.top - pRect.top, pw: pRect.width, ph: pRect.height };
    dragged = false;
    bub.setPointerCapture(e.pointerId);
  });
  bub.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragged = true;
    if (dragged) {
      const nl = Math.min(dragStart.pw - 80, Math.max(8, dragStart.left + dx));
      const nt = Math.min(dragStart.ph - 88, Math.max(52, dragStart.top + dy));
      bub.style.right = 'auto'; bub.style.left = `${nl}px`; bub.style.top = `${nt}px`;
    }
  });
  bub.addEventListener('pointerup', () => {
    if (dragStart && !dragged) $('qsPopup').classList.toggle('hidden');
    dragStart = null;
  });

  // Quick Save Popup
  $('qsTags').querySelectorAll('button').forEach((b) => b.onclick = () => {
    qsTag = b.dataset.tag;
    $('qsTags').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
  });
  $('qsCloseBtn').onclick = () => $('qsPopup').classList.add('hidden');
  $('qsSaveBtn').onclick = () => {
    const item = SAMPLE_REELS[state.reelPlat][state.reelIdx % SAMPLE_REELS[state.reelPlat].length];
    const txt = $('qsNoteInput').value.trim();
    state.notes.unshift({
      id: Date.now(), platform: state.reelPlat, handle: item.handle,
      title: txt || item.caption.slice(0, 44),
      note: txt ? item.caption : 'Saved from live floating bubble',
      tag: qsTag, url: state.reelPlat === 'Instagram' ? `https://instagram.com/${item.handle.slice(1)}` : `https://youtube.com/results?search_query=${encodeURIComponent(item.handle)}`,
      fav: false, ts: 'Just now'
    });
    $('qsNoteInput').value = '';
    $('qsPopup').classList.add('hidden');
    renderWidget();
    showToast('Saved to Vault ✓');
  };

  // Limit Popup
  $('limitCloseAppBtn').onclick = () => { closeReelsSim(); showToast('App closed (no PiP!)'); };
  $('limitPlus10Btn').onclick = () => {
    if (state.reelPlat === 'Instagram') state.igLimit += 10; else state.ytLimit += 10;
    $('limitPopup').classList.add('hidden');
    renderAll();
    startDwellTimer();
    showToast(`Limit raised by +10`);
  };
  $('limitKeepBtn').onclick = () => $('limitPopup').classList.add('hidden');

  // Widget Size Switcher (2x1 Strip | 2x2 Ring | 4x2 Card)
  document.querySelectorAll('.widget-size-bar [data-wsize]').forEach((b) => b.onclick = () => {
    widgetSizeMode = b.dataset.wsize;
    document.querySelectorAll('.widget-size-bar [data-wsize]').forEach((x) => x.classList.toggle('active', x === b));
    renderWidget();
  });

  // Add Note Modal
  $('mTags').querySelectorAll('button').forEach((b) => b.onclick = () => {
    modalTag = b.dataset.tag;
    $('mTags').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
  });
  $('mCancelBtn').onclick = () => $('addNoteModal').classList.add('hidden');
  $('mSaveBtn').onclick = () => {
    const url = $('mUrl').value.trim(), title = $('mTitle').value.trim(), note = $('mNote').value.trim();
    if (!url && !title && !note) return;
    const plat = detectPlatform(url, `${title} ${note}`);
    state.notes.unshift({
      id: Date.now(), platform: plat, handle: '', title: title || note.slice(0, 40) || `${plat} Note`,
      note, tag: modalTag, url, fav: false, ts: 'Just now'
    });
    $('mUrl').value = ''; $('mTitle').value = ''; $('mNote').value = '';
    $('addNoteModal').classList.add('hidden');
    renderAll();
    showToast('Saved to Vault ✓');
  };

  // Bubble Picker Modal
  $('bubblePickerModal').querySelectorAll('.bp-opt').forEach((b) => b.onclick = () => {
    state.bubbleStyle = b.dataset.style;
    openBubblePicker();
    renderAll();
  });
  $('bpDoneBtn').onclick = () => $('bubblePickerModal').classList.add('hidden');

  // Copy Email
  $('copyEmailBtn').onclick = () => {
    navigator.clipboard?.writeText('mcpstudio.business@gmail.com').catch(() => {});
    $('copyEmailBtn').textContent = 'Copied ✓';
    setTimeout(() => $('copyEmailBtn').textContent = 'Copy Email', 1800);
  };

  // Close modals on backdrop click
  [$('addNoteModal'), $('bubblePickerModal')].forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); }));

  renderAll();
})();
