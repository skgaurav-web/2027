/* Main New Year 2027 Celebration App Orchestrator */
(function () {
  'use strict';

  const STORAGE_KEY = 'nye2027_celebration_settings_v1';
  const WISHES_KEY = 'nye2027_custom_wishes_v1';
  const DEFAULT_YT_URL = 'https://www.youtube.com/watch?v=1DM0EKCqIl8&list=RD1DM0EKCqIl8&start_radio=1';

  const CELEB_THEMES = [
    { id: 'gold', label: 'Champagne Gold' },
    { id: 'rose', label: 'Aurora Rose' },
    { id: 'emerald', label: 'Emerald Gala' },
    { id: 'violet', label: 'Cosmic Violet' },
    { id: 'sunrise', label: 'First Dawn' },
  ];

  const DEFAULT_WISHES = [
    { tag: 'Beginnings', theme: 'gold', text: 'May every sunrise of 2027 bring you peace, courage, and quiet magic.', author: '2027 Wishes' },
    { tag: 'Love', theme: 'rose', text: 'Here’s to louder laughs, deeper friendships, and hearts that feel right at home.', author: '2027 Wishes' },
    { tag: 'Peace', theme: 'emerald', text: 'Leave every heavy weight behind in 2026 — walk into 2027 lighter, calmer, and proud.', author: '2027 Wishes' },
    { tag: 'Dreams', theme: 'violet', text: 'May the goals you whispered to yourself become the milestones you celebrate this year.', author: '2027 Wishes' },
    { tag: 'Joy', theme: 'sunrise', text: 'Wishing you 365 days of fresh energy, unexpected blessings, and unforgettable mornings.', author: '2027 Wishes' },
    { tag: 'Success', theme: 'gold', text: 'May your hard work bloom, your curiosity grow, and your best chapters begin right now.', author: '2027 Wishes' },
    { tag: 'Adventure', theme: 'emerald', text: 'Say yes to new roads, brave leaps, and stories you’ll smile about for decades.', author: '2027 Wishes' },
    { tag: 'Family', theme: 'rose', text: 'Warm tables, good health, and endless gratitude for everyone you hold dear in 2027.', author: '2027 Wishes' },
  ];

  const els = {
    body: document.body,
    brandYear: document.getElementById('brand-year'),
    liveDate: document.getElementById('live-date-label'),
    liveTime: document.getElementById('live-time-label'),
    btnSnow: document.getElementById('btn-snow'),
    snowLabel: document.getElementById('snow-label'),
    btnInteract: document.getElementById('btn-interact'),
    btnPop: document.getElementById('btn-pop'),
    btnSfx: document.getElementById('btn-sfx'),
    sfxIcon: document.getElementById('sfx-icon'),
    sfxLabel: document.getElementById('sfx-label'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    btnControls: document.getElementById('btn-controls'),

    modelStage: document.getElementById('model-stage'),
    modelCanvas: document.getElementById('model-canvas'),
    modelHint: document.getElementById('model-hint'),

    viewCountdown: document.getElementById('view-countdown'),
    eyebrow: document.getElementById('countdown-eyebrow'),
    heroYear: document.getElementById('hero-year'),
    targetSubtitle: document.getElementById('target-subtitle'),
    valDays: document.getElementById('val-days'),
    valHours: document.getElementById('val-hours'),
    valMinutes: document.getElementById('val-minutes'),
    valSeconds: document.getElementById('val-seconds'),
    progressFill: document.getElementById('progress-fill'),
    btnQuickSong: document.getElementById('btn-quick-song'),
    quickSongDot: document.getElementById('quick-song-dot'),
    quickSongText: document.getElementById('quick-song-text'),
    btnTest10s: document.getElementById('btn-test-10s'),

    viewCelebration: document.getElementById('view-celebration'),
    celebBadge: document.getElementById('celeb-badge'),
    celebYear: document.getElementById('celeb-year'),
    celebSub: document.getElementById('celeb-sub'),
    celebElapsed: document.getElementById('celeb-elapsed'),
    wishThemeBadge: document.getElementById('wish-theme-badge'),
    wishSpotlightText: document.getElementById('wish-spotlight-text'),
    wishSpotlightAuthor: document.getElementById('wish-spotlight-author'),
    btnNextWish: document.getElementById('btn-next-wish'),
    themeDots: Array.from(document.querySelectorAll('.theme-dot')),
    themePills: Array.from(document.querySelectorAll('.theme-pill')),
    optAutoTheme: document.getElementById('opt-auto-theme'),
    wishesGrid: document.getElementById('wishes-grid'),
    wishesYear: document.getElementById('wishes-year'),
    wishForm: document.getElementById('wish-form'),
    wishAuthorInput: document.getElementById('wish-author-input'),
    wishThemeSelect: document.getElementById('wish-theme-select'),
    wishMessageInput: document.getElementById('wish-message-input'),
    btnCelebPop: document.getElementById('btn-celeb-pop'),
    btnCelebReplay: document.getElementById('btn-celeb-replay'),
    btnCelebBack: document.getElementById('btn-celeb-back'),

    finalTenOverlay: document.getElementById('final-ten-overlay'),
    finalTenNum: document.getElementById('final-ten-num'),

    ytShell: document.getElementById('yt-shell'),
    ytEq: document.getElementById('yt-eq'),
    ytTitle: document.getElementById('yt-title'),
    ytBtnPlayPause: document.getElementById('yt-btn-playpause'),
    ytBtnMute: document.getElementById('yt-btn-mute'),
    ytBtnSize: document.getElementById('yt-btn-size'),

    unmuteBanner: document.getElementById('unmute-banner'),
    btnUnmuteNow: document.getElementById('btn-unmute-now'),

    toast: document.getElementById('toast'),

    drawerBackdrop: document.getElementById('drawer-backdrop'),
    drawer: document.getElementById('controls-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),

    ytStatusPill: document.getElementById('yt-status-pill'),
    ytUrlInput: document.getElementById('yt-url-input'),
    btnYtLoad: document.getElementById('btn-yt-load'),
    ytErrorMsg: document.getElementById('yt-error-msg'),
    ytStartSec: document.getElementById('yt-start-sec'),
    ytDisplayMode: document.getElementById('yt-display-mode'),
    ytVolume: document.getElementById('yt-volume'),
    ytVolumeLabel: document.getElementById('yt-volume-label'),
    ytLoop: document.getElementById('yt-loop'),
    ytAutoplayOnChange: document.getElementById('yt-autoplay-on-change'),
    btnYtArm: document.getElementById('btn-yt-arm'),
    btnYtPreview: document.getElementById('btn-yt-preview'),
    btnYtClear: document.getElementById('btn-yt-clear'),

    dateWatchPill: document.getElementById('date-watch-pill'),
    btnDrawerTest10: document.getElementById('btn-drawer-test10'),
    btnDrawerCelebrate: document.getElementById('btn-drawer-celebrate'),
    btnDrawerReset2027: document.getElementById('btn-drawer-reset2027'),
    customTargetInput: document.getElementById('custom-target-input'),
    btnApplyTarget: document.getElementById('btn-apply-target'),
    optDateRollover: document.getElementById('opt-date-rollover'),

    snowStatusPill: document.getElementById('snow-status-pill'),
    snowButtons: Array.from(document.querySelectorAll('.snow-btn')),
    modelButtons: Array.from(document.querySelectorAll('.model-btn')),
    btnDrawerShake: document.getElementById('btn-drawer-shake'),
    btnDrawerGust: document.getElementById('btn-drawer-gust'),
    optInteractive: document.getElementById('opt-interactive'),

    segButtons: Array.from(document.querySelectorAll('.seg-btn[data-intensity]')),
    optSfx: document.getElementById('opt-sfx'),
    optAmbientSparks: document.getElementById('opt-ambient-sparks'),
  };

  function getDefaultNewYearTarget() {
    const now = new Date();
    const targetYear = now.getMonth() === 0 && now.getDate() === 1 ? now.getFullYear() : now.getFullYear() + 1;
    // Ensure we always showcase 2027 during Dec 2026
    return new Date(Math.max(targetYear, 2027), 0, 1, 0, 0, 0, 0);
  }

  function loadSettings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function loadCustomWishes() {
    try {
      const list = JSON.parse(localStorage.getItem(WISHES_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function saveCustomWishes(list) {
    try {
      localStorage.setItem(WISHES_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ytUrl: state.ytUrl,
        ytCleared: state.ytCleared,
        ytStartSec: state.ytStartSec,
        ytDisplayMode: state.ytDisplayMode,
        ytVolume: state.ytVolume,
        ytLoop: state.ytLoop,
        ytAutoplayOnChange: state.ytAutoplayOnChange,
        autoDateRollover: state.autoDateRollover,
        intensity: state.intensity,
        snowLevel: state.snowLevel,
        modelStyle: state.modelStyle,
        interactiveMode: state.interactiveMode,
        autoThemeCycle: state.autoThemeCycle,
        sfxEnabled: state.sfxEnabled,
        ambientSparks: state.ambientSparks,
      }));
    } catch (_) {}
  }

  const saved = loadSettings();
  const initialTarget = getDefaultNewYearTarget();

  const state = {
    targetDate: initialTarget,
    targetStartMs: Date.now(),
    targetLabelYear: String(initialTarget.getFullYear()),
    isTestCountdown: false,
    celebrationMode: false,
    celebrationStartedAt: 0,
    lastCalendarDate: new Date().toDateString(),
    lastFinalSecond: null,
    lastRenderedDigits: { days: '', hours: '', minutes: '', seconds: '' },

    ytUrl: saved.ytCleared ? '' : (saved.ytUrl || DEFAULT_YT_URL),
    ytCleared: Boolean(saved.ytCleared),
    ytVideoId: '',
    ytStartSec: Number(saved.ytStartSec) || 0,
    ytDisplayMode: saved.ytDisplayMode || 'dock',
    ytVolume: saved.ytVolume != null ? Number(saved.ytVolume) : 85,
    ytLoop: saved.ytLoop !== undefined ? Boolean(saved.ytLoop) : true,
    ytAutoplayOnChange: saved.ytAutoplayOnChange !== undefined ? Boolean(saved.ytAutoplayOnChange) : true,
    ytState: 'idle',

    autoDateRollover: saved.autoDateRollover !== undefined ? Boolean(saved.autoDateRollover) : true,
    intensity: saved.intensity || 'party',
    snowLevel: saved.snowLevel || 'cozy',
    modelStyle: saved.modelStyle || 'snowglobe',
    interactiveMode: saved.interactiveMode !== undefined ? Boolean(saved.interactiveMode) : true,
    autoThemeCycle: saved.autoThemeCycle !== undefined ? Boolean(saved.autoThemeCycle) : true,
    celebTheme: 'gold',
    wishIndex: 0,
    customWishes: loadCustomWishes(),
    sfxEnabled: saved.sfxEnabled !== undefined ? Boolean(saved.sfxEnabled) : true,
    ambientSparks: saved.ambientSparks !== undefined ? Boolean(saved.ambientSparks) : true,
  };

  const fx = new window.CelebrationFX(
    document.getElementById('ambient-canvas'),
    document.getElementById('fx-canvas')
  );
  fx.setIntensity(state.intensity);
  fx.setSnowLevel(state.snowLevel);
  fx.setInteractiveMode(state.interactiveMode);
  fx.setAmbientSparks(state.ambientSparks);
  fx.sfx.setEnabled(state.sfxEnabled);

  const model3d = new window.Interactive3DModel(els.modelCanvas, {
    onShake: (cx, cy) => {
      fx.sfx.unlock();
      if (state.celebrationMode) {
        fx.popBurst(cx, cy);
      } else {
        fx.sfx.playChime();
        fx.spawnSnowBurst(cx, cy, 48);
      }
      fx.triggerSnowGust();
    },
  });
  model3d.setStyle(state.modelStyle);
  model3d.setInteractive(state.interactiveMode);

  let toastTimer = null;
  function showToast(msg, duration = 3200) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, duration);
  }

  const yt = new window.YouTubeSongController('yt-player-mount', {
    state: ({ state: st, message }) => {
      state.ytState = st;
      updateYouTubeUI(message);
    },
    title: (title) => {
      els.ytTitle.textContent = title || 'YouTube Song';
    },
    playback: ({ playing, muted }) => {
      els.ytEq.classList.toggle('playing', Boolean(playing));
      els.ytBtnPlayPause.textContent = playing ? '⏸' : '▶';
      els.ytBtnMute.textContent = muted ? '🔇' : '🔊';
      if (playing) {
        els.quickSongDot.className = 'mini-dot playing';
      }
    },
    autoplayBlocked: (blocked) => {
      els.unmuteBanner.hidden = !blocked;
      if (blocked) {
        showToast('Tap the banner at the top to turn on your song sound!', 4500);
      }
    },
    notice: (msg) => showToast(msg, 4500),
    error: (msg) => {
      state.ytState = 'error';
      els.ytErrorMsg.textContent = msg;
      els.ytErrorMsg.hidden = false;
      updateYouTubeUI('Error');
      showToast(msg, 4500);
    },
  });

  yt.setVolume(state.ytVolume);
  yt.setLoop(state.ytLoop);

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function toDatetimeLocalValue(date) {
    const y = date.getFullYear();
    const m = pad2(date.getMonth() + 1);
    const d = pad2(date.getDate());
    const hh = pad2(date.getHours());
    const mm = pad2(date.getMinutes());
    const ss = pad2(date.getSeconds());
    return `${y}-${m}-${d}T${hh}:${mm}:${ss}`;
  }

  function formatTargetSubtitle(date) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
    const datePart = date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    const timePart = date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    return `${datePart} · ${timePart} (${tz})`;
  }

  function applyDisplayMode(mode) {
    state.ytDisplayMode = mode;
    els.ytShell.setAttribute('data-mode', mode);
    els.body.classList.toggle('yt-mode-background', mode === 'background' && Boolean(state.ytVideoId));
    els.ytDisplayMode.value = mode;
    saveSettings();
  }

  function updateYouTubeUI(statusMessage) {
    const hasVideo = Boolean(state.ytVideoId);
    els.ytShell.hidden = !hasVideo;
    els.btnYtArm.disabled = !hasVideo;
    els.btnYtPreview.disabled = !hasVideo;
    els.btnYtClear.disabled = !hasVideo;
    els.body.classList.toggle('yt-mode-background', state.ytDisplayMode === 'background' && hasVideo);

    const pill = els.ytStatusPill;
    pill.setAttribute('data-state', state.ytState === 'loading' ? 'ready' : state.ytState);
    if (statusMessage) {
      pill.textContent = statusMessage;
    } else if (!hasVideo) {
      pill.textContent = 'No song';
    } else if (state.ytState === 'armed') {
      pill.textContent = 'Armed ✓';
    } else if (state.ytState === 'playing') {
      pill.textContent = 'Playing';
    } else {
      pill.textContent = 'Loaded';
    }

    if (!hasVideo) {
      els.quickSongDot.className = 'mini-dot';
      els.quickSongText.textContent = 'Add YouTube Song for Auto-Play';
    } else if (state.ytState === 'playing') {
      els.quickSongDot.className = 'mini-dot playing';
      els.quickSongText.textContent = 'Song Playing · Open Controls';
    } else if (state.ytState === 'armed') {
      els.quickSongDot.className = 'mini-dot armed';
      els.quickSongText.textContent = 'Song Armed for Auto-Play ✓';
    } else {
      els.quickSongDot.className = 'mini-dot ready';
      els.quickSongText.textContent = 'Song Loaded · Tap to Arm Audio';
    }
  }

  function updateDigit(el, unit, valueStr) {
    if (state.lastRenderedDigits[unit] === valueStr) return;
    state.lastRenderedDigits[unit] = valueStr;
    el.textContent = valueStr;
    const card = el.closest('.time-card');
    if (card) {
      card.classList.remove('tick');
      // Reflow to replay subtle pop animation
      void card.offsetWidth;
      card.classList.add('tick');
    }
  }

  function setTarget(dateObj, options = {}) {
    state.targetDate = new Date(dateObj.getTime());
    state.targetStartMs = Date.now();
    state.targetLabelYear = String(state.targetDate.getFullYear());
    state.isTestCountdown = Boolean(options.isTest);
    state.lastFinalSecond = null;

    els.brandYear.textContent = state.targetLabelYear;
    els.heroYear.textContent = state.targetLabelYear;
    els.celebYear.textContent = state.targetLabelYear;
    els.wishesYear.textContent = state.targetLabelYear;
    els.eyebrow.textContent = options.eyebrow || 'Counting down to midnight';
    els.targetSubtitle.textContent = options.subtitle || formatTargetSubtitle(state.targetDate);
    els.customTargetInput.value = toDatetimeLocalValue(state.targetDate);

    if (state.targetDate.getTime() > Date.now() && state.celebrationMode) {
      exitCelebrationMode(false);
    }
  }

  function enterCelebrationMode(reason = 'midnight') {
    if (state.celebrationMode) return;
    state.celebrationMode = true;
    state.celebrationStartedAt = Date.now();
    state.lastFinalSecond = null;

    els.body.classList.remove('mode-countdown');
    els.body.classList.add('mode-celebration');
    els.viewCountdown.hidden = true;
    els.viewCelebration.hidden = false;
    els.finalTenOverlay.hidden = true;

    const yearText = String(new Date().getFullYear());
    const displayYear = state.isTestCountdown ? state.targetLabelYear : (Number(yearText) >= 2027 ? yearText : state.targetLabelYear);
    els.celebYear.textContent = displayYear;

    if (reason === 'date-rollover') {
      els.celebBadge.textContent = '✨ DATE CHANGED · CELEBRATION ON ✨';
      els.celebSub.textContent = `A brand new day has arrived — welcome to ${displayYear}! Pop the confetti!`;
      showToast('Date changed! Popping & Celebration Mode ON 🎉', 4500);
    } else if (reason === 'manual') {
      els.celebBadge.textContent = '✨ CELEBRATION MODE ON ✨';
      els.celebSub.textContent = 'Party mode is live — pop, dance, and celebrate!';
    } else {
      els.celebBadge.textContent = `✨ WELCOME TO ${displayYear} ✨`;
      els.celebSub.textContent = 'Here’s to bright beginnings, bold dreams, and unforgettable moments.';
      showToast(`Happy New Year ${displayYear}! 🎉`, 5000);
    }

    fx.startCelebration();
    model3d.setCelebrating(true);
    applyCelebTheme(state.celebTheme || 'gold');
    showWishAt(state.wishIndex, false);
    startThemeCycle();

    if (state.ytVideoId && state.ytAutoplayOnChange) {
      yt.playForCelebration();
    }
  }

  function exitCelebrationMode(resetTo2027 = false) {
    state.celebrationMode = false;
    stopThemeCycle();
    clearCelebTheme();
    fx.stopCelebration();
    model3d.setCelebrating(false);
    els.body.classList.remove('mode-celebration');
    els.body.classList.add('mode-countdown');
    els.viewCelebration.hidden = true;
    els.viewCountdown.hidden = false;
    els.finalTenOverlay.hidden = true;
    els.unmuteBanner.hidden = true;

    if (resetTo2027) {
      setTarget(getDefaultNewYearTarget());
      if (state.ytVideoId) {
        yt.cueForCountdown();
      }
    }
  }

  function startTest10s() {
    fx.sfx.unlock();
    closeDrawer();
    if (state.ytVideoId && state.ytAutoplayOnChange) {
      yt.cueForCountdown();
    }
    const soon = new Date(Date.now() + 10800);
    setTarget(soon, {
      isTest: true,
      eyebrow: 'Preview finale countdown',
      subtitle: 'Watch the auto-pop & song trigger in 10 seconds!',
    });
    showToast('10-second celebration test started!');
  }

  function tick() {
    const now = new Date();
    const nowMs = now.getTime();

    // Update top live clock pill
    els.liveDate.textContent = now.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    els.liveTime.textContent = now.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    // Real calendar date rollover detection ("on date change start popping & celebration mode on")
    const todayStr = now.toDateString();
    if (todayStr !== state.lastCalendarDate) {
      state.lastCalendarDate = todayStr;
      if (state.autoDateRollover && !state.celebrationMode) {
        enterCelebrationMode('date-rollover');
        return;
      }
    }

    if (state.celebrationMode) {
      const elapsedSec = Math.max(0, Math.floor((nowMs - state.celebrationStartedAt) / 1000));
      const eh = pad2(Math.floor(elapsedSec / 3600));
      const em = pad2(Math.floor((elapsedSec % 3600) / 60));
      const es = pad2(elapsedSec % 60);
      els.celebElapsed.textContent = `Celebrating for ${eh}:${em}:${es}`;
      return;
    }

    const diffMs = state.targetDate.getTime() - nowMs;
    if (diffMs <= 0) {
      updateDigit(els.valDays, 'days', '00');
      updateDigit(els.valHours, 'hours', '00');
      updateDigit(els.valMinutes, 'minutes', '00');
      updateDigit(els.valSeconds, 'seconds', '00');
      els.progressFill.style.width = '100%';
      enterCelebrationMode(state.isTestCountdown ? 'test' : 'midnight');
      return;
    }

    const totalSec = Math.ceil(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    updateDigit(els.valDays, 'days', String(days).padStart(2, '0'));
    updateDigit(els.valHours, 'hours', pad2(hours));
    updateDigit(els.valMinutes, 'minutes', pad2(minutes));
    updateDigit(els.valSeconds, 'seconds', pad2(seconds));

    // Progress bar (based on remaining portion of the current day or test duration)
    const span = state.isTestCountdown ? 10800 : 86400000;
    const pct = state.isTestCountdown
      ? Math.max(0, Math.min(100, ((span - diffMs) / span) * 100))
      : Math.max(0, Math.min(100, ((span - Math.min(diffMs, span)) / span) * 100));
    els.progressFill.style.width = `${pct.toFixed(1)}%`;

    // Final 10-second dramatic overlay
    if (totalSec <= 10 && totalSec >= 1) {
      els.finalTenOverlay.hidden = false;
      if (state.lastFinalSecond !== totalSec) {
        state.lastFinalSecond = totalSec;
        els.finalTenNum.textContent = String(totalSec);
        els.finalTenNum.classList.remove('slam');
        void els.finalTenNum.offsetWidth;
        els.finalTenNum.classList.add('slam');
        fx.sfx.playTick(totalSec <= 3);
        // Gentle anticipation pop spark during final 3s
        if (totalSec <= 3) {
          fx.launchRocket();
        }
      }
    } else {
      els.finalTenOverlay.hidden = true;
      state.lastFinalSecond = null;
    }
  }

  /* Drawer Controls */
  function openDrawer() {
    els.drawer.hidden = false;
    els.drawerBackdrop.hidden = false;
    els.btnControls.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    els.drawer.hidden = true;
    els.drawerBackdrop.hidden = true;
    els.btnControls.setAttribute('aria-expanded', 'false');
  }

  function getAllWishes() {
    return [...state.customWishes, ...DEFAULT_WISHES];
  }

  let themeCycleTimer = null;

  function applyCelebTheme(themeId) {
    const theme = CELEB_THEMES.find((t) => t.id === themeId) || CELEB_THEMES[0];
    state.celebTheme = theme.id;
    els.body.setAttribute('data-celeb-theme', theme.id);
    els.wishThemeBadge.textContent = theme.label;
    els.themeDots.forEach((d) => d.classList.toggle('active', d.getAttribute('data-theme') === theme.id));
    els.themePills.forEach((p) => p.classList.toggle('active', p.getAttribute('data-theme') === theme.id));
  }

  function clearCelebTheme() {
    els.body.removeAttribute('data-celeb-theme');
    els.themeDots.forEach((d) => d.classList.toggle('active', d.getAttribute('data-theme') === 'gold'));
    els.themePills.forEach((p) => p.classList.remove('active'));
  }

  function showWishAt(index, animate = true) {
    const all = getAllWishes();
    if (!all.length) return;
    state.wishIndex = ((index % all.length) + all.length) % all.length;
    const wish = all[state.wishIndex];

    const render = () => {
      els.wishSpotlightText.textContent = `“${wish.text}”`;
      els.wishSpotlightAuthor.textContent = `— ${wish.author || '2027 Wishes'}`;
      applyCelebTheme(wish.theme || CELEB_THEMES[state.wishIndex % CELEB_THEMES.length].id);
      els.wishSpotlightText.classList.remove('swap');
    };

    if (animate) {
      els.wishSpotlightText.classList.add('swap');
      setTimeout(render, 220);
    } else {
      render();
    }
  }

  function startThemeCycle() {
    stopThemeCycle();
    if (!state.autoThemeCycle) return;
    themeCycleTimer = setInterval(() => {
      if (state.celebrationMode && state.autoThemeCycle) {
        showWishAt(state.wishIndex + 1, true);
      }
    }, 10000);
  }

  function stopThemeCycle() {
    clearInterval(themeCycleTimer);
    themeCycleTimer = null;
  }

  function renderWishesGrid() {
    const all = getAllWishes();
    els.wishesGrid.innerHTML = '';
    all.forEach((w) => {
      const card = document.createElement('article');
      card.className = 'wish-card';
      card.setAttribute('data-theme', w.theme || 'gold');

      const top = document.createElement('div');
      const tag = document.createElement('span');
      tag.className = 'wish-card-tag';
      tag.textContent = w.tag || 'Wish';
      const p = document.createElement('p');
      p.className = 'wish-card-text';
      p.style.marginTop = '10px';
      p.textContent = `“${w.text}”`;
      top.appendChild(tag);
      top.appendChild(p);

      const foot = document.createElement('div');
      foot.className = 'wish-card-foot';
      const author = document.createElement('span');
      author.className = 'wish-card-author';
      author.textContent = `— ${w.author || '2027 Wishes'}`;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'wish-copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', async () => {
        const shareText = `${w.text} — Happy New Year 2027! ✨`;
        try {
          await navigator.clipboard.writeText(shareText);
          copyBtn.textContent = 'Copied ✓';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
        } catch (_) {
          showToast('Select the wish text to copy!');
        }
      });
      foot.appendChild(author);
      foot.appendChild(copyBtn);

      card.appendChild(top);
      card.appendChild(foot);
      els.wishesGrid.appendChild(card);
    });
  }

  function syncSfxUI() {
    fx.sfx.setEnabled(state.sfxEnabled);
    els.optSfx.checked = state.sfxEnabled;
    els.btnSfx.setAttribute('aria-pressed', String(state.sfxEnabled));
    els.sfxIcon.textContent = state.sfxEnabled ? '🔊' : '🔇';
    els.sfxLabel.textContent = state.sfxEnabled ? 'SFX' : 'Muted';
  }

  function syncSnowUI() {
    const names = { off: 'Off', light: 'Light', cozy: 'Cozy', blizzard: 'Heavy' };
    fx.setSnowLevel(state.snowLevel);
    els.snowButtons.forEach((b) => b.classList.toggle('active', b.getAttribute('data-snow') === state.snowLevel));
    els.snowStatusPill.textContent = names[state.snowLevel] || 'Cozy';
    els.snowStatusPill.setAttribute('data-state', state.snowLevel === 'off' ? 'idle' : 'armed');
    els.btnSnow.classList.toggle('is-active', state.snowLevel !== 'off');
    els.btnSnow.setAttribute('aria-pressed', String(state.snowLevel !== 'off'));
    els.snowLabel.textContent = state.snowLevel === 'off' ? 'Snow Off' : `Snow: ${names[state.snowLevel]}`;
  }

  function syncModelAndInteractUI() {
    model3d.setStyle(state.modelStyle);
    model3d.setInteractive(state.interactiveMode);
    fx.setInteractiveMode(state.interactiveMode);

    els.modelStage.hidden = state.modelStyle === 'off';
    if (state.modelStyle !== 'off') {
      requestAnimationFrame(() => model3d.resize());
    }
    els.modelButtons.forEach((b) => b.classList.toggle('active', b.getAttribute('data-model') === state.modelStyle));
    els.optInteractive.checked = state.interactiveMode;
    els.btnInteract.classList.toggle('is-active', state.interactiveMode);
    els.btnInteract.setAttribute('aria-pressed', String(state.interactiveMode));
    els.body.classList.toggle('interact-off', !state.interactiveMode);

    const hints = {
      snowglobe: 'Drag to spin · Click to shake',
      disco: 'Drag to spin · Click to pulse',
      rings: 'Drag to orbit · Click to chime',
    };
    els.modelHint.textContent = hints[state.modelStyle] || 'Drag to spin';
  }

  function cycleSnow() {
    const order = ['cozy', 'blizzard', 'light', 'off'];
    const next = order[(order.indexOf(state.snowLevel) + 1) % order.length];
    state.snowLevel = next;
    syncSnowUI();
    saveSettings();
    showToast(`Snowfall: ${next === 'blizzard' ? 'Heavy' : next.charAt(0).toUpperCase() + next.slice(1)}`);
  }

  async function handleLoadYouTube() {
    fx.sfx.unlock();
    const raw = els.ytUrlInput.value.trim();
    els.ytErrorMsg.hidden = true;

    const parsed = window.parseYouTubeInput(raw);
    if (!parsed) {
      els.ytErrorMsg.textContent = 'Please paste a valid YouTube link (youtube.com/watch?v=..., youtu.be/..., shorts/...) or 11-character video ID.';
      els.ytErrorMsg.hidden = false;
      return;
    }

    const startOverride = Number(els.ytStartSec.value) || 0;
    const isNewUrl = raw !== state.ytUrl;
    const startSec = isNewUrl && parsed.startSec > 0 ? parsed.startSec : (startOverride > 0 ? startOverride : parsed.startSec);
    els.ytStartSec.value = String(startSec);

    state.ytUrl = raw;
    state.ytCleared = false;
    state.ytVideoId = parsed.videoId;
    state.ytStartSec = startSec;
    saveSettings();
    updateYouTubeUI('Loading…');

    const ok = await yt.loadVideo(parsed.videoId, startSec);
    if (ok) {
      showToast('Song loaded! Click "Arm Audio for Midnight" so it auto-plays with sound.', 4200);
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /* Wire Up Events */
  function bindEvents() {
    // Unlock Web Audio on first user interaction
    const unlockOnce = () => {
      fx.sfx.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    // Interactive cursor wind & stardust trails across the whole stage
    let skyDrag = false;
    let lastTrailAt = 0;
    window.addEventListener('pointermove', (e) => {
      fx.setPointer(e.clientX, e.clientY, true);
      if (!state.interactiveMode) return;
      const now = performance.now();
      if (skyDrag || now - lastTrailAt > 42) {
        fx.emitTrail(e.clientX, e.clientY, skyDrag);
        lastTrailAt = now;
      }
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      fx.setPointer(-9999, -9999, false);
    });
    document.addEventListener('pointerup', () => {
      skyDrag = false;
    });

    // Click sky for interactive sparkle pops (before midnight) or full fireworks (celebration mode)
    document.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, textarea, select, form, aside, .yt-shell, .unmute-banner, .hud-top, .wish-card, .wish-spotlight, #model-canvas')) return;
      if (state.interactiveMode) {
        skyDrag = true;
      }
      if (state.celebrationMode) {
        fx.popBurst(e.clientX, e.clientY);
      } else if (state.interactiveMode) {
        fx.sfx.unlock();
        fx.popMiniSpark(e.clientX, e.clientY);
      }
    });

    // Top HUD
    els.btnSnow.addEventListener('click', cycleSnow);
    els.btnInteract.addEventListener('click', () => {
      state.interactiveMode = !state.interactiveMode;
      syncModelAndInteractUI();
      saveSettings();
      showToast(state.interactiveMode ? 'Interactive mode ON — drag, shake & swirl!' : 'Interactive mode paused');
    });

    els.btnPop.addEventListener('click', () => {
      fx.sfx.unlock();
      fx.popBurst();
      fx.launchCannonSalvo();
    });

    els.btnSfx.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      syncSfxUI();
      saveSettings();
      if (state.sfxEnabled) fx.sfx.playTick(false);
    });

    els.btnFullscreen.addEventListener('click', toggleFullscreen);
    els.btnControls.addEventListener('click', () => {
      if (els.drawer.hidden) openDrawer();
      else closeDrawer();
    });

    // Quick row
    els.btnQuickSong.addEventListener('click', () => {
      openDrawer();
      setTimeout(() => els.ytUrlInput.focus(), 120);
    });
    els.btnTest10s.addEventListener('click', startTest10s);

    // Celebration buttons & Wishes theme switcher
    els.btnNextWish.addEventListener('click', () => {
      fx.sfx.unlock();
      showWishAt(state.wishIndex + 1, true);
      fx.popMiniSpark(window.innerWidth / 2, window.innerHeight * 0.45);
      startThemeCycle();
    });

    const handleThemeClick = (themeId) => {
      fx.sfx.unlock();
      applyCelebTheme(themeId);
      const matchIdx = getAllWishes().findIndex((w) => w.theme === themeId);
      if (matchIdx >= 0) {
        state.wishIndex = matchIdx;
        els.wishSpotlightText.textContent = `“${getAllWishes()[matchIdx].text}”`;
        els.wishSpotlightAuthor.textContent = `— ${getAllWishes()[matchIdx].author || '2027 Wishes'}`;
      }
      const themeObj = CELEB_THEMES.find((t) => t.id === themeId);
      showToast(`Theme: ${themeObj ? themeObj.label : themeId} ✨`);
    };

    els.themeDots.forEach((dot) => {
      dot.addEventListener('click', () => handleThemeClick(dot.getAttribute('data-theme')));
    });
    els.themePills.forEach((pill) => {
      pill.addEventListener('click', () => handleThemeClick(pill.getAttribute('data-theme')));
    });

    els.optAutoTheme.addEventListener('change', () => {
      state.autoThemeCycle = els.optAutoTheme.checked;
      saveSettings();
      if (state.celebrationMode && state.autoThemeCycle) startThemeCycle();
      else stopThemeCycle();
    });

    els.wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = els.wishMessageInput.value.trim();
      if (!message) return;
      const author = els.wishAuthorInput.value.trim() || 'Guest';
      const theme = els.wishThemeSelect.value || 'gold';
      const newWish = { tag: 'Your Wish', theme, text: message, author };
      state.customWishes.unshift(newWish);
      saveCustomWishes(state.customWishes);
      renderWishesGrid();
      els.wishMessageInput.value = '';
      fx.sfx.unlock();
      fx.popBurst();
      applyCelebTheme(theme);
      showWishAt(0, true);
      showToast('Your 2027 wish is live! 🎉');
    });

    els.btnCelebPop.addEventListener('click', () => {
      fx.sfx.unlock();
      fx.grandOpening();
    });
    els.btnCelebReplay.addEventListener('click', startTest10s);
    els.btnCelebBack.addEventListener('click', () => {
      exitCelebrationMode(true);
      showToast('Reset to New Year 2027 countdown');
    });

    // Unmute banner
    els.btnUnmuteNow.addEventListener('click', () => {
      yt.unmuteAndPlay();
    });

    // Drawer open/close
    els.btnCloseDrawer.addEventListener('click', closeDrawer);
    els.drawerBackdrop.addEventListener('click', closeDrawer);

    // YouTube mini player controls
    els.ytBtnPlayPause.addEventListener('click', () => yt.togglePlayPause());
    els.ytBtnMute.addEventListener('click', () => yt.toggleMute());
    els.ytBtnSize.addEventListener('click', () => {
      const order = ['dock', 'stage', 'background'];
      const next = order[(order.indexOf(state.ytDisplayMode) + 1) % order.length];
      applyDisplayMode(next);
      showToast(`Video view: ${next}`);
    });

    // YouTube setup inputs
    els.btnYtLoad.addEventListener('click', handleLoadYouTube);
    els.ytUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLoadYouTube();
    });

    els.ytStartSec.addEventListener('change', () => {
      state.ytStartSec = Math.max(0, Number(els.ytStartSec.value) || 0);
      yt.setStartSec(state.ytStartSec);
      saveSettings();
    });

    els.ytDisplayMode.addEventListener('change', () => {
      applyDisplayMode(els.ytDisplayMode.value);
    });

    els.ytVolume.addEventListener('input', () => {
      state.ytVolume = Number(els.ytVolume.value);
      els.ytVolumeLabel.textContent = `${state.ytVolume}%`;
      yt.setVolume(state.ytVolume);
      saveSettings();
    });

    els.ytLoop.addEventListener('change', () => {
      state.ytLoop = els.ytLoop.checked;
      yt.setLoop(state.ytLoop);
      saveSettings();
    });

    els.ytAutoplayOnChange.addEventListener('change', () => {
      state.ytAutoplayOnChange = els.ytAutoplayOnChange.checked;
      saveSettings();
    });

    els.btnYtArm.addEventListener('click', () => {
      fx.sfx.unlock();
      if (yt.armAudio()) {
        showToast('Audio armed! Your song will auto-play with sound on date change.', 3600);
      }
    });

    els.btnYtPreview.addEventListener('click', () => {
      fx.sfx.unlock();
      yt.previewFiveSeconds();
      showToast('Previewing 5 seconds… (this also arms auto-play!)');
    });

    els.btnYtClear.addEventListener('click', () => {
      state.ytUrl = '';
      state.ytCleared = true;
      state.ytVideoId = '';
      els.ytUrlInput.value = '';
      els.ytErrorMsg.hidden = true;
      yt.clear();
      saveSettings();
      updateYouTubeUI('No song');
    });

    // Countdown & date-change controls
    els.btnDrawerTest10.addEventListener('click', startTest10s);
    els.btnDrawerCelebrate.addEventListener('click', () => {
      fx.sfx.unlock();
      closeDrawer();
      enterCelebrationMode('manual');
    });
    els.btnDrawerReset2027.addEventListener('click', () => {
      exitCelebrationMode(true);
      showToast('Countdown reset to January 1, 2027');
    });

    els.btnApplyTarget.addEventListener('click', () => {
      const val = els.customTargetInput.value;
      if (!val) return;
      const picked = new Date(val);
      if (Number.isNaN(picked.getTime())) {
        showToast('Please choose a valid date and time.');
        return;
      }
      fx.sfx.unlock();
      closeDrawer();
      setTarget(picked, { isTest: false });
      if (picked.getTime() <= Date.now()) {
        enterCelebrationMode('date-rollover');
      } else {
        showToast(`Countdown set to ${picked.toLocaleString()}`);
      }
    });

    els.optDateRollover.addEventListener('change', () => {
      state.autoDateRollover = els.optDateRollover.checked;
      els.dateWatchPill.textContent = state.autoDateRollover ? 'Watching' : 'Timer Only';
      els.dateWatchPill.setAttribute('data-state', state.autoDateRollover ? 'armed' : 'ready');
      saveSettings();
    });

    // Snowfall & Interactive 3D Model controls
    els.snowButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.snowLevel = btn.getAttribute('data-snow');
        syncSnowUI();
        saveSettings();
      });
    });

    els.modelButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modelStyle = btn.getAttribute('data-model');
        syncModelAndInteractUI();
        saveSettings();
      });
    });

    els.btnDrawerShake.addEventListener('click', () => {
      fx.sfx.unlock();
      if (state.modelStyle === 'off') {
        state.modelStyle = 'snowglobe';
        syncModelAndInteractUI();
        saveSettings();
      }
      model3d.shake(true);
      showToast('Shook the 3D model! ✨');
    });

    els.btnDrawerGust.addEventListener('click', () => {
      fx.sfx.unlock();
      if (state.snowLevel === 'off') {
        state.snowLevel = 'cozy';
        syncSnowUI();
        saveSettings();
      }
      fx.triggerSnowGust();
      showToast('Whoosh! Winter snow gust ❄');
    });

    els.optInteractive.addEventListener('change', () => {
      state.interactiveMode = els.optInteractive.checked;
      syncModelAndInteractUI();
      saveSettings();
    });

    // Effects controls
    els.segButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lvl = btn.getAttribute('data-intensity');
        state.intensity = lvl;
        fx.setIntensity(lvl);
        els.segButtons.forEach((b) => b.classList.toggle('active', b === btn));
        saveSettings();
      });
    });

    els.optSfx.addEventListener('change', () => {
      state.sfxEnabled = els.optSfx.checked;
      syncSfxUI();
      saveSettings();
    });

    els.optAmbientSparks.addEventListener('change', () => {
      state.ambientSparks = els.optAmbientSparks.checked;
      fx.setAmbientSparks(state.ambientSparks);
      saveSettings();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        fx.sfx.unlock();
        fx.popBurst();
        fx.launchCannonSalvo();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 's' || e.key === 'S') {
        cycleSnow();
      } else if (e.key === 'i' || e.key === 'I') {
        state.interactiveMode = !state.interactiveMode;
        syncModelAndInteractUI();
        saveSettings();
        showToast(state.interactiveMode ? 'Interactive mode ON' : 'Interactive mode OFF');
      } else if (e.key === 'm' || e.key === 'M') {
        state.sfxEnabled = !state.sfxEnabled;
        syncSfxUI();
        saveSettings();
      } else if (e.key === 'c' || e.key === 'C') {
        if (els.drawer.hidden) openDrawer();
        else closeDrawer();
      } else if (e.key === 'Escape' && !els.drawer.hidden) {
        closeDrawer();
      }
    });

    // Catch midnight immediately when a background tab wakes up
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) tick();
    });

    // Subtle idle HUD dimming during fullscreen Celebration Mode
    let idleTimer = null;
    const wakeHud = () => {
      els.body.classList.remove('hud-idle');
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (state.celebrationMode && els.drawer.hidden && els.unmuteBanner.hidden) {
          els.body.classList.add('hud-idle');
        }
      }, 4500);
    };
    window.addEventListener('pointermove', wakeHud, { passive: true });
    window.addEventListener('pointerdown', wakeHud, { passive: true });
    window.addEventListener('keydown', wakeHud, { passive: true });
  }

  /* Restore UI & boot */
  function init() {
    setTarget(initialTarget);
    syncSfxUI();
    syncSnowUI();
    syncModelAndInteractUI();

    els.ytUrlInput.value = state.ytUrl;
    els.ytStartSec.value = String(state.ytStartSec);
    els.ytDisplayMode.value = state.ytDisplayMode;
    els.ytVolume.value = String(state.ytVolume);
    els.ytVolumeLabel.textContent = `${state.ytVolume}%`;
    els.ytLoop.checked = state.ytLoop;
    els.ytAutoplayOnChange.checked = state.ytAutoplayOnChange;
    els.optDateRollover.checked = state.autoDateRollover;
    els.dateWatchPill.textContent = state.autoDateRollover ? 'Watching' : 'Timer Only';
    els.dateWatchPill.setAttribute('data-state', state.autoDateRollover ? 'armed' : 'ready');
    els.optAmbientSparks.checked = state.ambientSparks;
    els.optAutoTheme.checked = state.autoThemeCycle;
    els.segButtons.forEach((b) => b.classList.toggle('active', b.getAttribute('data-intensity') === state.intensity));

    renderWishesGrid();
    applyDisplayMode(state.ytDisplayMode);
    bindEvents();
    updateYouTubeUI();

    // Auto-restore saved YouTube song if user previously entered one
    if (state.ytUrl) {
      const parsed = window.parseYouTubeInput(state.ytUrl);
      if (parsed) {
        state.ytVideoId = parsed.videoId;
        yt.loadVideo(parsed.videoId, state.ytStartSec || parsed.startSec);
      }
    }

    tick();
    setInterval(tick, 200);
  }

  init();
})();
