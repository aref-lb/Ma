// Stage 7: "OUR LITTLE MEMORIES" Interactive Memory Book, Keepsake Export, Performance Controls & Mobile Polish
(function () {
  const STORAGE_KEY = 'arif_madiha_paris_memories_v1';
  const QUALITY_KEY = 'arif_madiha_quality_v1';

  const TABS = [
    { id: 'overview', label: 'Overview', icon: '🗺️' },
    { id: 'photos', label: 'Photos', icon: '📸' },
    { id: 'letters', label: 'Letters', icon: '💌' },
    { id: 'donuts', label: 'Donuts', icon: '🍩' },
    { id: 'gifts', label: 'Gifts', icon: '🎁' },
    { id: 'concert', label: 'Concert', icon: '🎶' },
    { id: 'special', label: 'Special', icon: '✨' }
  ];

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getMem() {
    if (!window.MemoryState) {
      window.MemoryState = {
        photos: [],
        letters: [],
        donuts: [],
        stationery: [],
        coffeeMoments: [],
        concertMemories: [],
        specialMoments: []
      };
    }
    const m = window.MemoryState;
    return {
      photos: Array.isArray(m.photos) ? m.photos : [],
      letters: Array.isArray(m.letters) ? m.letters : [],
      donuts: Array.isArray(m.donuts) ? m.donuts : [],
      stationery: Array.isArray(m.stationery) ? m.stationery : [],
      coffeeMoments: Array.isArray(m.coffeeMoments) ? m.coffeeMoments : [],
      concertMemories: Array.isArray(m.concertMemories) ? m.concertMemories : [],
      specialMoments: Array.isArray(m.specialMoments) ? m.specialMoments : []
    };
  }

  function countAll(m) {
    return (
      m.photos.length +
      m.letters.length +
      m.donuts.length +
      m.stationery.length +
      m.coffeeMoments.length +
      m.concertMemories.length +
      m.specialMoments.length
    );
  }

  function getCombinedSpecial(m) {
    const coffee = m.coffeeMoments.map((c) => ({
      name: c.name || 'Coffee Break',
      icon: c.icon || '☕',
      place: c.place || 'Paris Coffee Shop',
      note: 'Shared a warm cup together inside Paris Coffee Shop.',
      savedAt: c.savedAt || ''
    }));
    const specials = m.specialMoments.map((s) => ({
      name: s.name || 'Special Moment',
      icon: s.icon || '✨',
      place: s.place || 'Paris',
      note: s.note || (s.place === 'Paris Restaurant' ? 'Candlelit evening meal together at Paris Restaurant.' : ''),
      savedAt: s.savedAt || ''
    }));
    return [...coffee, ...specials];
  }

  function getMilestones(m) {
    const hasBistro = m.specialMoments.some((s) => s.place === 'Paris Restaurant');
    const hasNight = m.specialMoments.some(
      (s) => s.id === 'night_walk_paris' || s.id === 'under_the_stars'
    );
    const hasGift = m.specialMoments.some(
      (s) => s.id === 'final_earrings_accepted' || s.id === 'final_earrings_shared_day'
    );
    return [
      { label: 'Paris Coffee Shop Break', done: m.coffeeMoments.length > 0, tab: 'special', icon: '☕' },
      { label: 'Paris Restaurant Dinner', done: hasBistro, tab: 'special', icon: '🕯️' },
      { label: 'Donuts Chosen', done: m.donuts.length > 0, tab: 'donuts', icon: '🍩' },
      { label: 'Stationery Gift', done: m.stationery.length > 0, tab: 'gifts', icon: '📓' },
      { label: 'Photo Booth Snap', done: m.photos.length > 0, tab: 'photos', icon: '📸' },
      { label: `Letters Read (${m.letters.length}/4)`, done: m.letters.length > 0, tab: 'letters', icon: '💌' },
      { label: 'Karan Aujla Concert Concert', done: m.concertMemories.length > 0, tab: 'concert', icon: '🎶' },
      { label: 'Night Walk & Stars', done: hasNight, tab: 'special', icon: '🌌' },
      { label: 'Final Gift Scene', done: hasGift, tab: 'special', icon: '💎' }
    ];
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('s4-toast');
    if (el) {
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2700);
    }
  }

  function injectStylesAndDOM() {
    if (document.getElementById('s7-styles')) return;
    const style = document.createElement('style');
    style.id = 's7-styles';
    style.textContent = `
      #dialogue-box { z-index: 32; }
      #s4-mem-badge.s7-clickable {
        cursor: pointer;
        border-color: rgba(255, 218, 168, 0.62);
        background: linear-gradient(135deg, rgba(46, 22, 56, 0.88), rgba(28, 18, 46, 0.88));
        transition: transform 0.14s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      }
      #s4-mem-badge.s7-clickable:hover {
        border-color: #ffe09e;
        box-shadow: 0 0 14px rgba(255, 200, 140, 0.42);
      }
      #s4-mem-badge.s7-clickable:active { transform: scale(0.95); }
      @keyframes s7Pop {
        0% { transform: scale(1); }
        45% { transform: scale(1.16); box-shadow: 0 0 18px rgba(255, 166, 208, 0.85); }
        100% { transform: scale(1); }
      }
      #s4-mem-badge.s7-pop { animation: s7Pop 0.55s ease; }

      @media (max-width: 560px) {
        #location-pill {
          max-width: 44vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
          font-size: 0.78rem; padding: 6px 11px; left: 10px; top: 12px;
        }
        #exit-btn { top: 48px; left: 10px; padding: 6px 11px; font-size: 0.74rem; }
        #s4-hud-wrap { top: 12px; right: 10px; gap: 5px; }
        .s4-pill-btn { padding: 6px 10px; font-size: 0.72rem; }
        #dialogue-box { bottom: 14px; padding: 14px 16px; }
      }
      @media (max-width: 420px) {
        .s7-hide-xs { display: none; }
      }

      #s7-backdrop {
        position: fixed; inset: 0; z-index: 62; display: none;
        align-items: center; justify-content: center; padding: 14px;
        background: rgba(12, 7, 20, 0.8); backdrop-filter: blur(10px);
      }
      #s7-backdrop.show { display: flex; }

      #s7-book {
        width: min(96vw, 720px); max-height: 88vh;
        display: flex; flex-direction: column; overflow: hidden;
        border-radius: 22px; color: #fff5f8;
        background: linear-gradient(165deg, rgba(42, 22, 54, 0.98), rgba(20, 13, 30, 0.98));
        border: 1px solid rgba(255, 214, 186, 0.42);
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.65);
      }

      .s7-header {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
        padding: 18px 20px 12px; border-bottom: 1px solid rgba(255, 208, 226, 0.16);
      }
      .s7-header h2 {
        font-family: Georgia, serif; font-size: 1.28rem; letter-spacing: 0.1em;
        color: #ffe3ee; line-height: 1.25;
      }
      .s7-header p {
        font-family: Georgia, serif; font-style: italic; font-size: 0.82rem;
        color: #dfc8d8; margin-top: 3px;
      }
      .s7-close-x {
        width: 34px; height: 34px; flex-shrink: 0; border-radius: 50%;
        border: 1px solid rgba(255, 200, 224, 0.4); background: rgba(255,255,255,0.08);
        color: #ffe8f2; cursor: pointer; font-size: 1.1rem; line-height: 1;
      }

      .s7-tabs {
        display: flex; gap: 6px; padding: 10px 16px;
        overflow-x: auto; -webkit-overflow-scrolling: touch; touch-action: pan-x;
        border-bottom: 1px solid rgba(255, 208, 226, 0.12);
        scrollbar-width: none;
      }
      .s7-tabs::-webkit-scrollbar { display: none; }
      .s7-tab {
        flex: 0 0 auto; padding: 7px 13px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(255, 198, 222, 0.25); background: rgba(255,255,255,0.06);
        color: #ead8e4; font-family: system-ui, sans-serif; font-size: 0.78rem; font-weight: 600;
        transition: background 0.18s, border-color 0.18s;
      }
      .s7-tab.active {
        background: linear-gradient(135deg, rgba(255, 126, 179, 0.42), rgba(168, 92, 214, 0.42));
        border-color: #ffadd1; color: #fff;
      }

      #s7-body {
        flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y;
        padding: 16px 20px;
      }

      .s7-progress-wrap {
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255, 216, 186, 0.22);
        border-radius: 14px; padding: 14px 16px; margin-bottom: 14px;
      }
      .s7-progress-top {
        display: flex; justify-content: space-between; align-items: baseline;
        font-family: system-ui, sans-serif; font-size: 0.82rem; color: #ffe6d0; margin-bottom: 8px;
      }
      .s7-bar-track {
        height: 9px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden;
      }
      .s7-bar-fill {
        height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #ff7eb3, #ffd17d);
        transition: width 0.35s ease;
      }
      .s7-stat-grid {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px;
      }
      @media (max-width: 480px) { .s7-stat-grid { grid-template-columns: repeat(2, 1fr); } }
      .s7-stat {
        padding: 11px 12px; border-radius: 12px; cursor: pointer; text-align: left;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255, 200, 224, 0.2);
        color: #fff; font-family: system-ui, sans-serif;
      }
      .s7-stat:hover { border-color: #ff9ec7; background: rgba(255, 126, 179, 0.14); }
      .s7-stat .n { font-size: 1.25rem; font-weight: 800; color: #ffe0ec; }
      .s7-stat .l { font-size: 0.74rem; color: #d8c2d2; margin-top: 2px; }

      .s7-milestone-grid {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px;
      }
      @media (max-width: 520px) { .s7-milestone-grid { grid-template-columns: 1fr 1fr; } }
      .s7-chip {
        padding: 8px 10px; border-radius: 10px; cursor: pointer; text-align: left;
        font-family: system-ui, sans-serif; font-size: 0.75rem;
        border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.04); color: #b8a3b3;
      }
      .s7-chip.done {
        border-color: rgba(255, 220, 148, 0.5); background: rgba(255, 180, 140, 0.14); color: #fff2e0;
      }

      .s7-photo-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px;
      }
      .s7-polaroid-card {
        background: #fffdfb; padding: 8px 8px 14px; border-radius: 5px;
        color: #3a2630; text-align: center; cursor: pointer;
        box-shadow: 0 8px 20px rgba(0,0,0,0.4); transition: transform 0.15s ease;
      }
      .s7-polaroid-card:hover { transform: translateY(-2px) rotate(-0.6deg); }
      .s7-polaroid-card img { width: 100%; aspect-ratio: 6 / 5; object-fit: cover; border-radius: 2px; display: block; }
      .s7-polaroid-card .cap { font-family: Georgia, serif; font-style: italic; font-size: 0.8rem; margin-top: 6px; }
      .s7-polaroid-card .dt { font-family: system-ui, sans-serif; font-size: 0.66rem; color: #8c6a78; }

      .s7-card-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px;
      }
      .s7-entry {
        padding: 13px 14px; border-radius: 14px; text-align: left;
        background: rgba(255,255,255,0.065); border: 1px solid rgba(255, 200, 224, 0.24);
        color: #fff; font-family: system-ui, sans-serif;
      }
      .s7-entry.clickable { cursor: pointer; }
      .s7-entry.clickable:hover { border-color: #ffadd1; background: rgba(255, 126, 179, 0.16); }
      .s7-entry-title { font-weight: 700; font-size: 0.9rem; color: #ffe5ef; margin-bottom: 4px; display: flex; align-items: center; gap: 7px; }
      .s7-entry-sub { font-size: 0.78rem; color: #e2d0dc; line-height: 1.45; }
      .s7-entry-meta { font-size: 0.68rem; color: #b9a1b2; margin-top: 6px; }
      .s7-dot { width: 13px; height: 13px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.7); }

      .s7-parchment {
        background: linear-gradient(160deg, #fff8ec, #f7e6cf); color: #3d272e;
        padding: 20px 18px; border-radius: 14px; border: 1.5px solid #d4af7a;
        font-family: Georgia, serif; font-size: 1.02rem; line-height: 1.65; font-style: italic;
        box-shadow: inset 0 0 22px rgba(180, 130, 80, 0.14);
      }

      .s7-empty {
        text-align: center; padding: 34px 16px; color: #d8c2d2;
        font-family: Georgia, serif; font-style: italic; font-size: 0.95rem; line-height: 1.6;
      }

      .s7-footer {
        display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;
        padding: 12px 18px; border-top: 1px solid rgba(255, 208, 226, 0.14);
        background: rgba(16, 10, 26, 0.65);
      }
      .s7-foot-group { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }
      .s7-fbtn {
        padding: 7px 12px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(255, 200, 224, 0.34); background: rgba(255,255,255,0.08);
        color: #ffeaf3; font-family: system-ui, sans-serif; font-size: 0.74rem; font-weight: 600;
      }
      .s7-fbtn-gold {
        border-color: rgba(255, 220, 148, 0.65);
        background: linear-gradient(135deg, rgba(255, 198, 122, 0.25), rgba(255, 126, 179, 0.28));
        color: #fff2d6;
      }
      .s7-fbtn-danger {
        border-color: rgba(255, 120, 140, 0.55); background: rgba(210, 50, 82, 0.25); color: #ffd4dc;
      }

      #s7-lightbox {
        position: fixed; inset: 0; z-index: 68; display: none;
        align-items: center; justify-content: center; padding: 18px;
        background: rgba(8, 5, 14, 0.9); backdrop-filter: blur(8px);
      }
      #s7-lightbox.show { display: flex; }
      .s7-lb-inner {
        background: #fffdfb; padding: 14px 14px 20px; border-radius: 8px;
        max-width: min(92vw, 420px); width: 100%; text-align: center; color: #3a2630;
        box-shadow: 0 24px 64px rgba(0,0,0,0.7);
      }
      .s7-lb-inner img { width: 100%; border-radius: 4px; display: block; }
      .s7-lb-cap { font-family: Georgia, serif; font-style: italic; font-size: 1rem; margin-top: 10px; }
      .s7-lb-dt { font-family: system-ui, sans-serif; font-size: 0.74rem; color: #8c6a78; margin-bottom: 12px; }
      .s7-lb-actions { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
      .s7-lb-btn {
        padding: 8px 14px; border-radius: 999px; cursor: pointer; text-decoration: none;
        font-family: system-ui, sans-serif; font-size: 0.78rem; font-weight: 700;
        border: 1px solid #d4b8c4; background: #f8eff2; color: #3a2630;
      }
      .s7-lb-btn.primary { border: none; background: #d94c82; color: #fff; }
      .s7-lb-btn.danger { border-color: #d94c63; background: #ffe8ec; color: #9c2038; }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.innerHTML = `
      <div id="s7-backdrop" role="dialog" aria-modal="true" aria-label="Our Little Memories">
        <div id="s7-book">
          <div class="s7-header">
            <div>
              <h2>OUR LITTLE MEMORIES</h2>
              <p id="s7-subtitle">Arif &amp; Madiha — Paris Keepsake Book</p>
            </div>
            <button class="s7-close-x" id="s7-close-x" aria-label="Close Memory Book">×</button>
          </div>
          <div class="s7-tabs" id="s7-tabs"></div>
          <div id="s7-body"></div>
          <div class="s7-footer">
            <div class="s7-foot-group">
              <button class="s7-fbtn" id="s7-quality-btn">Quality: Auto</button>
              <button class="s7-fbtn s7-fbtn-gold" id="s7-export-btn">Export Keepsake</button>
            </div>
            <div class="s7-foot-group">
              <button class="s7-fbtn" id="s7-reset-btn">Reset</button>
              <button class="s7-fbtn" id="s7-close-btn">Close</button>
            </div>
          </div>
        </div>
      </div>

      <div id="s7-lightbox">
        <div class="s7-lb-inner">
          <img id="s7-lb-img" alt="Saved Paris Polaroid" />
          <div class="s7-lb-cap" id="s7-lb-cap"></div>
          <div class="s7-lb-dt" id="s7-lb-dt"></div>
          <div class="s7-lb-actions">
            <a class="s7-lb-btn primary" id="s7-lb-dl" download="arif-madiha-paris-photo.jpg">Save Photo</a>
            <button class="s7-lb-btn danger" id="s7-lb-del">Remove</button>
            <button class="s7-lb-btn" id="s7-lb-close">Back</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);
  }

  function buildExportHtml(m) {
    const special = getCombinedSpecial(m);
    const photosHtml = m.photos.length
      ? `<div class="grid">${m.photos
          .map(
            (p) =>
              `<div class="polaroid"><img src="${p.dataUrl}" alt="${escapeHtml(p.pose)}" /><div class="cap">${escapeHtml(p.pose)}</div><div class="dt">${escapeHtml(p.savedAt || '')}</div></div>`
          )
          .join('')}</div>`
      : '<p class="empty">No photo booth snapshots saved yet.</p>';

    const lettersHtml = m.letters.length
      ? m.letters
          .map(
            (l) =>
              `<div class="letter"><h4>${escapeHtml(l.title)}</h4><p>"${escapeHtml(l.text)}"</p><div class="sig">— Arif</div></div>`
          )
          .join('')
      : '<p class="empty">No letters saved yet.</p>';

    const simpleList = (items, renderLine, emptyMsg) =>
      items.length
        ? `<ul>${items.map((it) => `<li>${renderLine(it)}</li>`).join('')}</ul>`
        : `<p class="empty">${emptyMsg}</p>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Our Little Memories — Arif &amp; Madiha</title>
<style>
  body { font-family: Georgia, serif; background: #1d1229; color: #fff5f8; margin: 0; padding: 28px 18px; }
  .wrap { max-width: 780px; margin: 0 auto; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,210,226,0.3); border-radius: 20px; padding: 28px; }
  h1 { text-align: center; color: #ffe0ec; letter-spacing: 0.12em; margin: 0 0 6px; }
  .sub { text-align: center; font-style: italic; color: #e2cbda; margin-bottom: 26px; }
  h2 { color: #ffd9a0; font-size: 1.15rem; border-bottom: 1px solid rgba(255,255,255,0.16); padding-bottom: 6px; margin-top: 26px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 14px; }
  .polaroid { background: #fffdfb; padding: 10px 10px 16px; border-radius: 5px; color: #3a2630; text-align: center; }
  .polaroid img { width: 100%; border-radius: 2px; }
  .cap { font-style: italic; margin-top: 8px; font-size: 0.9rem; }
  .dt { font-family: system-ui, sans-serif; font-size: 0.72rem; color: #8c6a78; }
  .letter { background: #fff6e6; color: #3d272e; border: 1.5px solid #d4af7a; border-radius: 12px; padding: 16px 18px; margin: 12px 0; }
  .letter h4 { margin: 0 0 6px; font-family: system-ui, sans-serif; color: #8f3a52; font-size: 0.86rem; }
  .letter p { margin: 0; font-style: italic; line-height: 1.6; }
  .sig { text-align: right; margin-top: 8px; color: #6b3b4b; }
  ul { padding-left: 20px; line-height: 1.75; }
  .empty { font-style: italic; color: #c4adc0; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>OUR LITTLE MEMORIES</h1>
    <div class="sub">Arif &amp; Madiha — Our Little Paris Adventure • Saved ${escapeHtml(new Date().toLocaleDateString())}</div>
    <h2>Photo Booth Snapshots</h2>${photosHtml}
    <h2>Handwritten Letters</h2>${lettersHtml}
    <h2>Donut Memories</h2>${simpleList(m.donuts, (d) => `${escapeHtml(d.name)} <small>(${escapeHtml(d.savedAt || '')})</small>`, 'No donuts saved yet.')}
    <h2>Stationery Gifts</h2>${simpleList(m.stationery, (g) => `${escapeHtml(g.icon || '')} ${escapeHtml(g.name)} <small>(${escapeHtml(g.savedAt || '')})</small>`, 'No stationery gifts saved yet.')}
    <h2>Concert Memories</h2>${simpleList(m.concertMemories, (c) => `<strong>${escapeHtml(c.title)}</strong> — ${escapeHtml(c.note || '')}`, 'No concert memories saved yet.')}
    <h2>Special Moments</h2>${simpleList(special, (s) => `${escapeHtml(s.icon || '')} <strong>${escapeHtml(s.name)}</strong> (${escapeHtml(s.place)}) — ${escapeHtml(s.note || '')}`, 'No special moments saved yet.')}
  </div>
</body>
</html>`;
  }

  function init(ctx) {
    const { renderer, sunLight, openLetters } = ctx;
    injectStylesAndDOM();

    const backdrop = document.getElementById('s7-backdrop');
    const tabsEl = document.getElementById('s7-tabs');
    const bodyEl = document.getElementById('s7-body');
    const subtitleEl = document.getElementById('s7-subtitle');
    const qualityBtn = document.getElementById('s7-quality-btn');
    const exportBtn = document.getElementById('s7-export-btn');
    const resetBtn = document.getElementById('s7-reset-btn');
    const lightbox = document.getElementById('s7-lightbox');
    const lbImg = document.getElementById('s7-lb-img');
    const lbCap = document.getElementById('s7-lb-cap');
    const lbDt = document.getElementById('s7-lb-dt');
    const lbDl = document.getElementById('s7-lb-dl');
    const lbDel = document.getElementById('s7-lb-del');

    let activeTab = 'overview';
    let readingLetter = null;
    let openPhotoIdx = -1;
    let delArmed = false;
    let resetArmed = false;
    let resetTimer = null;
    let hudWired = false;

    const isTouchDevice = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const qualityModes = ['auto', 'smooth', 'high'];
    let quality = 'auto';
    try {
      const savedQ = localStorage.getItem(QUALITY_KEY);
      if (savedQ && qualityModes.includes(savedQ)) quality = savedQ;
    } catch (e) {}

    function applyQuality() {
      const dpr = window.devicePixelRatio || 1;
      if (quality === 'smooth') {
        renderer.setPixelRatio(Math.min(dpr, 1.0));
        renderer.shadowMap.enabled = false;
        if (sunLight) sunLight.castShadow = false;
        qualityBtn.textContent = 'Quality: Smooth';
      } else if (quality === 'high') {
        renderer.setPixelRatio(Math.min(dpr, 2.0));
        renderer.shadowMap.enabled = true;
        if (sunLight) sunLight.castShadow = true;
        renderer.shadowMap.needsUpdate = true;
        qualityBtn.textContent = 'Quality: High';
      } else {
        renderer.setPixelRatio(Math.min(dpr, isTouchDevice ? 1.5 : 2.0));
        renderer.shadowMap.enabled = true;
        if (sunLight) sunLight.castShadow = true;
        renderer.shadowMap.needsUpdate = true;
        qualityBtn.textContent = 'Quality: Auto';
      }
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    applyQuality();

    qualityBtn.onclick = () => {
      const next = qualityModes[(qualityModes.indexOf(quality) + 1) % qualityModes.length];
      quality = next;
      try { localStorage.setItem(QUALITY_KEY, quality); } catch (e) {}
      applyQuality();
      showToast(
        quality === 'smooth'
          ? '⚡ Smooth mode ON (best for mobile FPS)'
          : quality === 'high'
          ? '✨ High quality mode ON'
          : 'Auto graphics mode ON'
      );
    };

    function closeLightbox() {
      lightbox.classList.remove('show');
      openPhotoIdx = -1;
      delArmed = false;
      lbDel.textContent = 'Remove';
    }

    function openLightbox(idx) {
      const m = getMem();
      const photo = m.photos[idx];
      if (!photo) return;
      openPhotoIdx = idx;
      delArmed = false;
      lbDel.textContent = 'Remove';
      lbImg.src = photo.dataUrl;
      lbCap.textContent = photo.pose || 'Paris Photo';
      lbDt.textContent = `Arif & Madiha • ${photo.savedAt || ''}`;
      lbDl.href = photo.dataUrl;
      lbDl.download = `arif-madiha-${(photo.pose || 'paris').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
      lightbox.classList.add('show');
    }

    document.getElementById('s7-lb-close').onclick = closeLightbox;
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    lbDel.onclick = () => {
      if (!delArmed) {
        delArmed = true;
        lbDel.textContent = 'Confirm Remove?';
        return;
      }
      if (openPhotoIdx >= 0 && Array.isArray(window.MemoryState?.photos)) {
        window.MemoryState.photos.splice(openPhotoIdx, 1);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(window.MemoryState)); } catch (e) {}
        syncHudCounts();
        showToast('Photo removed.');
      }
      closeLightbox();
      render();
    };

    function syncHudCounts() {
      const m = getMem();
      const memEl = document.getElementById('s4-mem-count');
      if (memEl) memEl.textContent = String(countAll(m));
      const letterEl = document.getElementById('s4-letter-count');
      if (letterEl) letterEl.textContent = String(m.letters.length);
    }

    function attachHUD() {
      if (hudWired) return;
      const badge = document.getElementById('s4-mem-badge');
      if (!badge) return;
      hudWired = true;
      const countSpan = document.getElementById('s4-mem-count');
      const currentVal = countSpan ? countSpan.textContent : '0';

      badge.classList.add('s7-clickable');
      badge.setAttribute('role', 'button');
      badge.setAttribute('tabindex', '0');
      badge.setAttribute('aria-label', 'Open Our Little Memories book');
      badge.innerHTML = `📖 <span class="s7-hide-xs">Memories </span>(<span id="s4-mem-count">${escapeHtml(currentVal)}</span>)`;
      badge.addEventListener('click', () => open('overview'));
      badge.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open('overview');
        }
      });

      const liveSpan = document.getElementById('s4-mem-count');
      if (liveSpan && typeof MutationObserver !== 'undefined') {
        const obs = new MutationObserver(() => {
          badge.classList.remove('s7-pop');
          void badge.offsetWidth;
          badge.classList.add('s7-pop');
        });
        obs.observe(liveSpan, { childList: true, characterData: true, subtree: true });
      }
      syncHudCounts();
    }

    function renderTabs(m) {
      tabsEl.innerHTML = '';
      const specialCount = getCombinedSpecial(m).length;
      const counts = {
        photos: m.photos.length,
        letters: m.letters.length,
        donuts: m.donuts.length,
        gifts: m.stationery.length,
        concert: m.concertMemories.length,
        special: specialCount
      };
      TABS.forEach((t) => {
        const btn = document.createElement('button');
        btn.className = 's7-tab' + (activeTab === t.id ? ' active' : '');
        const c = counts[t.id];
        btn.textContent = c !== undefined ? `${t.icon} ${t.label} (${c})` : `${t.icon} ${t.label}`;
        btn.onclick = () => {
          activeTab = t.id;
          readingLetter = null;
          render();
        };
        tabsEl.appendChild(btn);
      });
    }

    function addEmpty(text) {
      const d = document.createElement('div');
      d.className = 's7-empty';
      d.textContent = text;
      bodyEl.appendChild(d);
    }

    function render() {
      const m = getMem();
      const total = countAll(m);
      const special = getCombinedSpecial(m);
      subtitleEl.textContent = `Arif & Madiha — ${total} ${total === 1 ? 'memory' : 'memories'} saved`;
      renderTabs(m);
      bodyEl.innerHTML = '';

      if (activeTab === 'overview') {
        const milestones = getMilestones(m);
        const doneCount = milestones.filter((x) => x.done).length;
        const pct = Math.round((doneCount / milestones.length) * 100);

        const prog = document.createElement('div');
        prog.className = 's7-progress-wrap';
        prog.innerHTML = `
          <div class="s7-progress-top">
            <strong>Adventure Scrapbook</strong>
            <span>${doneCount} / ${milestones.length} highlights (${pct}%)</span>
          </div>
          <div class="s7-bar-track"><div class="s7-bar-fill" style="width:${pct}%"></div></div>
        `;
        bodyEl.appendChild(prog);

        const statGrid = document.createElement('div');
        statGrid.className = 's7-stat-grid';
        [
          { n: m.photos.length, l: '📸 Photo Booth', tab: 'photos' },
          { n: `${m.letters.length}/4`, l: '💌 Handwritten Letters', tab: 'letters' },
          { n: m.donuts.length, l: '🍩 Donut Memories', tab: 'donuts' },
          { n: m.stationery.length, l: '🎁 Stationery Gifts', tab: 'gifts' },
          { n: m.concertMemories.length, l: '🎶 Concert Moments', tab: 'concert' },
          { n: special.length, l: '✨ Special Moments', tab: 'special' }
        ].forEach((s) => {
          const card = document.createElement('button');
          card.className = 's7-stat';
          card.innerHTML = `<div class="n">${escapeHtml(s.n)}</div><div class="l">${escapeHtml(s.l)}</div>`;
          card.onclick = () => { activeTab = s.tab; render(); };
          statGrid.appendChild(card);
        });
        bodyEl.appendChild(statGrid);

        const msGrid = document.createElement('div');
        msGrid.className = 's7-milestone-grid';
        milestones.forEach((ms) => {
          const chip = document.createElement('button');
          chip.className = 's7-chip' + (ms.done ? ' done' : '');
          chip.textContent = `${ms.done ? '✓ ' : ''}${ms.icon} ${ms.label}`;
          chip.onclick = () => { activeTab = ms.tab; render(); };
          msGrid.appendChild(chip);
        });
        bodyEl.appendChild(msGrid);
        return;
      }

      if (activeTab === 'photos') {
        if (!m.photos.length) {
          addEmpty('No photo booth snapshots yet. Visit Photo Booth Studio on the Paris boulevard to pose and snap your first Polaroid!');
          return;
        }
        const grid = document.createElement('div');
        grid.className = 's7-photo-grid';
        m.photos.forEach((p, idx) => {
          const card = document.createElement('div');
          card.className = 's7-polaroid-card';
          const img = document.createElement('img');
          img.src = p.dataUrl;
          img.alt = p.pose || 'Paris Photo';
          const cap = document.createElement('div');
          cap.className = 'cap';
          cap.textContent = p.pose || 'Paris Photo';
          const dt = document.createElement('div');
          dt.className = 'dt';
          dt.textContent = p.savedAt || '';
          card.append(img, cap, dt);
          card.onclick = () => openLightbox(idx);
          grid.appendChild(card);
        });
        bodyEl.appendChild(grid);
        return;
      }

      if (activeTab === 'letters') {
        if (readingLetter) {
          const box = document.createElement('div');
          box.className = 's7-parchment';
          const heading = document.createElement('div');
          heading.style.cssText = 'font-family:system-ui,sans-serif;font-style:normal;font-size:0.8rem;font-weight:700;color:#8f3a52;margin-bottom:8px;';
          heading.textContent = `💌 ${readingLetter.title}`;
          const text = document.createElement('div');
          text.textContent = `"${readingLetter.text}"`;
          const sig = document.createElement('div');
          sig.style.cssText = 'text-align:right;margin-top:12px;color:#6b3b4b;font-size:0.9rem;';
          sig.textContent = '— Arif';
          box.append(heading, text, sig);
          bodyEl.appendChild(box);

          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:flex-end;margin-top:12px;';
          const back = document.createElement('button');
          back.className = 's7-fbtn';
          back.textContent = '← Back to Saved Letters';
          back.onclick = () => { readingLetter = null; render(); };
          row.appendChild(back);
          bodyEl.appendChild(row);
          return;
        }

        if (!m.letters.length) {
          addEmpty('No letters saved yet. Tap "💌 Letters" anytime to open the handwritten notes Arif wrote for you.');
        } else {
          const grid = document.createElement('div');
          grid.className = 's7-card-grid';
          m.letters.forEach((lt) => {
            const card = document.createElement('button');
            card.className = 's7-entry clickable';
            const t = document.createElement('div');
            t.className = 's7-entry-title';
            t.textContent = `✉️ ${lt.title}`;
            const sub = document.createElement('div');
            sub.className = 's7-entry-sub';
            sub.textContent = 'Tap to unfold & re-read';
            const meta = document.createElement('div');
            meta.className = 's7-entry-meta';
            meta.textContent = lt.savedAt || '';
            card.append(t, sub, meta);
            card.onclick = () => { readingLetter = lt; render(); };
            grid.appendChild(card);
          });
          bodyEl.appendChild(grid);
        }

        if (typeof openLetters === 'function' && m.letters.length < 4) {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:center;margin-top:16px;';
          const btn = document.createElement('button');
          btn.className = 's7-fbtn s7-fbtn-gold';
          btn.textContent = '💌 Open Arif’s Envelope Menu';
          btn.onclick = () => { close(); openLetters(); };
          row.appendChild(btn);
          bodyEl.appendChild(row);
        }
        return;
      }

      if (activeTab === 'donuts') {
        if (!m.donuts.length) {
          addEmpty('No donut memories yet. Step into Sweet Donut Shop to pick your favourite flavour!');
          return;
        }
        const grid = document.createElement('div');
        grid.className = 's7-card-grid';
        m.donuts.forEach((d) => {
          const card = document.createElement('div');
          card.className = 's7-entry';
          const t = document.createElement('div');
          t.className = 's7-entry-title';
          const dot = document.createElement('span');
          dot.className = 's7-dot';
          dot.style.background = d.color || '#ff9ec7';
          const name = document.createElement('span');
          name.textContent = d.name || 'Donut';
          t.append(dot, name);
          const sub = document.createElement('div');
          sub.className = 's7-entry-sub';
          sub.textContent = 'Sweet Donut Shop — picked together in Paris.';
          const meta = document.createElement('div');
          meta.className = 's7-entry-meta';
          meta.textContent = d.savedAt || '';
          card.append(t, sub, meta);
          grid.appendChild(card);
        });
        bodyEl.appendChild(grid);
        return;
      }

      if (activeTab === 'gifts') {
        if (!m.stationery.length) {
          addEmpty('No stationery gifts yet. Explore Stationery & Gifts to choose a keepsake from Arif!');
          return;
        }
        const grid = document.createElement('div');
        grid.className = 's7-card-grid';
        m.stationery.forEach((g) => {
          const card = document.createElement('div');
          card.className = 's7-entry';
          const t = document.createElement('div');
          t.className = 's7-entry-title';
          t.textContent = `${g.icon || '🎁'} ${g.name || 'Gift'}`;
          const sub = document.createElement('div');
          sub.className = 's7-entry-sub';
          sub.textContent = 'Stationery & Gifts — wrapped up as a memory from today.';
          const meta = document.createElement('div');
          meta.className = 's7-entry-meta';
          meta.textContent = g.savedAt || '';
          card.append(t, sub, meta);
          grid.appendChild(card);
        });
        bodyEl.appendChild(grid);
        return;
      }

      if (activeTab === 'concert') {
        if (!m.concertMemories.length) {
          addEmpty('No concert memories yet. Enter Karan Aujla Concert on the boulevard to dance under the neon lights!');
          return;
        }
        const grid = document.createElement('div');
        grid.className = 's7-card-grid';
        m.concertMemories.forEach((c) => {
          const card = document.createElement('div');
          card.className = 's7-entry';
          const t = document.createElement('div');
          t.className = 's7-entry-title';
          t.textContent = `🎶 ${c.title || 'Karan Aujla Concert'}`;
          const sub = document.createElement('div');
          sub.className = 's7-entry-sub';
          sub.textContent = c.note || '';
          const meta = document.createElement('div');
          meta.className = 's7-entry-meta';
          meta.textContent = c.savedAt || '';
          card.append(t, sub, meta);
          grid.appendChild(card);
        });
        bodyEl.appendChild(grid);
        return;
      }

      if (activeTab === 'special') {
        if (!special.length) {
          addEmpty('No special moments recorded yet. Visit Paris Coffee Shop, Paris Restaurant, Night Walk, or Under the Stars!');
          return;
        }
        const grid = document.createElement('div');
        grid.className = 's7-card-grid';
        special.forEach((s) => {
          const card = document.createElement('div');
          card.className = 's7-entry';
          const t = document.createElement('div');
          t.className = 's7-entry-title';
          t.textContent = `${s.icon} ${s.name}`;
          const sub = document.createElement('div');
          sub.className = 's7-entry-sub';
          sub.textContent = s.note || s.place;
          const meta = document.createElement('div');
          meta.className = 's7-entry-meta';
          meta.textContent = [s.place, s.savedAt].filter(Boolean).join(' • ');
          card.append(t, sub, meta);
          grid.appendChild(card);
        });
        bodyEl.appendChild(grid);
      }
    }

    function open(tab = 'overview') {
      activeTab = tab;
      readingLetter = null;
      render();
      backdrop.classList.add('show');
    }

    function close() {
      closeLightbox();
      backdrop.classList.remove('show');
      resetArmed = false;
      resetBtn.textContent = 'Reset';
      resetBtn.classList.remove('s7-fbtn-danger');
    }

    function toggle() {
      if (backdrop.classList.contains('show')) close();
      else open('overview');
    }

    document.getElementById('s7-close-x').onclick = close;
    document.getElementById('s7-close-btn').onclick = close;
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

    exportBtn.onclick = () => {
      const m = getMem();
      if (countAll(m) === 0) {
        showToast('Save at least one memory before exporting!');
        return;
      }
      const html = buildExportHtml(m);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'arif-madiha-paris-memories.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('📖 Keepsake scrapbook downloaded!');
    };

    resetBtn.onclick = () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'Confirm Reset?';
        resetBtn.classList.add('s7-fbtn-danger');
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          resetArmed = false;
          resetBtn.textContent = 'Reset';
          resetBtn.classList.remove('s7-fbtn-danger');
        }, 4000);
        return;
      }
      window.MemoryState = {
        photos: [],
        letters: [],
        donuts: [],
        stationery: [],
        coffeeMoments: [],
        concertMemories: [],
        specialMoments: []
      };
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      resetArmed = false;
      resetBtn.textContent = 'Reset';
      resetBtn.classList.remove('s7-fbtn-danger');
      readingLetter = null;
      syncHudCounts();
      render();
      showToast('Memories cleared.');
    };

    return {
      attachHUD,
      open,
      close,
      toggle,
      applyQuality,
      isOverlayOpen: () => backdrop.classList.contains('show') || lightbox.classList.contains('show'),
      handleEscape: () => {
        if (lightbox.classList.contains('show')) { closeLightbox(); return true; }
        if (backdrop.classList.contains('show')) { close(); return true; }
        return false;
      }
    };
  }

  window.Stage7MemoryBook = { init };
})();
