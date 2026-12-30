/* YouTube IFrame API Manager with Auto-Play Arming & Graceful Fallbacks */
(function () {
  'use strict';

  function parseStartTime(rawTime) {
    if (!rawTime) return 0;
    const str = String(rawTime).trim().toLowerCase();
    if (/^\d+$/.test(str)) return Number(str);
    let total = 0;
    const h = str.match(/(\d+)h/);
    const m = str.match(/(\d+)m/);
    const s = str.match(/(\d+)s/);
    if (h) total += Number(h[1]) * 3600;
    if (m) total += Number(m[1]) * 60;
    if (s) total += Number(s[1]);
    return total;
  }

  function parseYouTubeInput(input) {
    const raw = String(input || '').trim();
    if (!raw) return null;

    // Direct 11-character video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
      return { videoId: raw, startSec: 0 };
    }

    try {
      const normalized = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
      const url = new URL(normalized);
      const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
      const startSec = parseStartTime(url.searchParams.get('t') || url.searchParams.get('start'));

      if (host === 'youtu.be') {
        const id = url.pathname.split('/').filter(Boolean)[0];
        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return { videoId: id, startSec };
      }

      if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
        const vParam = url.searchParams.get('v');
        if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return { videoId: vParam, startSec };

        const segments = url.pathname.split('/').filter(Boolean);
        const markerIndex = segments.findIndex((seg) => ['embed', 'shorts', 'live', 'v'].includes(seg));
        if (markerIndex >= 0 && segments[markerIndex + 1]) {
          const id = segments[markerIndex + 1];
          if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return { videoId: id, startSec };
        }
      }
    } catch (_) {
      return null;
    }

    return null;
  }

  let apiPromise = null;

  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve(window.YT);
    }
    if (apiPromise) return apiPromise;

    apiPromise = new Promise((resolve, reject) => {
      const prevCallback = window.onYouTubeIframeAPIReady;
      const timer = setTimeout(() => {
        reject(new Error('YouTube API timed out. Check your internet connection.'));
      }, 15000);

      window.onYouTubeIframeAPIReady = () => {
        clearTimeout(timer);
        if (typeof prevCallback === 'function') prevCallback();
        resolve(window.YT);
      };

      const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          clearTimeout(timer);
          reject(new Error('Could not load YouTube player script.'));
        };
        document.head.appendChild(script);
      }
    });

    return apiPromise;
  }

  class YouTubeSongController {
    constructor(mountId, callbacks = {}) {
      this.mountId = mountId;
      this.cb = callbacks;
      this.player = null;
      this.ready = false;
      this.videoId = '';
      this.videoTitle = '';
      this.startSec = 0;
      this.volume = 85;
      this.loop = true;
      this.muted = false;
      this.armed = false;
      this.playing = false;
      this.previewTimer = null;
      this.autoplayCheckTimer = null;
      this.armingInProgress = false;
    }

    async loadVideo(videoId, startSec = 0) {
      this.videoId = videoId;
      this.startSec = Math.max(0, Number(startSec) || 0);
      this.armed = false;
      this.playing = false;
      this.clearTimers();

      if (location.protocol === 'file:') {
        this.emit('notice', 'Tip: Run "npm start" (localhost:3000) for the most reliable YouTube auto-play.');
      }

      this.emit('state', { state: 'loading', message: 'Loading YouTube player…' });

      try {
        await loadYouTubeAPI();
      } catch (err) {
        this.emit('error', err.message || 'Unable to load YouTube.');
        return false;
      }

      if (this.player && this.ready) {
        try {
          this.player.cueVideoById({ videoId: this.videoId, startSeconds: this.startSec });
          this.videoTitle = '';
          this.emit('state', { state: 'ready', message: 'Song loaded' });
          return true;
        } catch (_) {}
      }

      return new Promise((resolve) => {
        const playerVars = {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
          start: this.startSec,
        };
        if (location.protocol === 'http:' || location.protocol === 'https:') {
          playerVars.origin = location.origin;
        }

        const mountEl = document.getElementById(this.mountId);
        if (!mountEl) {
          resolve(false);
          return;
        }

        this.player = new window.YT.Player(this.mountId, {
          videoId: this.videoId,
          playerVars,
          events: {
            onReady: () => {
              this.ready = true;
              this.player.setVolume(this.volume);
              this.updateTitle();
              this.emit('state', { state: 'ready', message: 'Song loaded — ready to arm' });
              resolve(true);
            },
            onStateChange: (ev) => this.handleStateChange(ev),
            onError: (ev) => this.handleError(ev),
          },
        });
      });
    }

    updateTitle() {
      if (!this.player || !this.ready) return;
      try {
        const data = this.player.getVideoData();
        if (data && data.title) {
          this.videoTitle = data.title;
          this.emit('title', data.title);
        }
      } catch (_) {}
    }

    handleStateChange(ev) {
      const YTState = window.YT && window.YT.PlayerState;
      if (!YTState) return;

      if (ev.data === YTState.PLAYING) {
        this.updateTitle();
        clearTimeout(this.autoplayCheckTimer);

        if (this.armingInProgress) {
          // Immediately pause after browser registers user gesture activation
          this.armingInProgress = false;
          try {
            this.player.pauseVideo();
            this.player.seekTo(this.startSec, true);
            this.player.unMute();
            this.player.setVolume(this.volume);
          } catch (_) {}
          this.armed = true;
          this.playing = false;
          this.emit('state', { state: 'armed', message: 'Armed for midnight auto-play!' });
          return;
        }

        this.playing = true;
        this.muted = this.isPlayerMuted();
        this.emit('state', { state: 'playing', message: 'Playing now' });
        this.emit('playback', { playing: true, muted: this.muted });
        return;
      }

      if (ev.data === YTState.PAUSED) {
        this.playing = false;
        this.emit('playback', { playing: false, muted: this.isPlayerMuted() });
        if (!this.armingInProgress) {
          this.emit('state', {
            state: this.armed ? 'armed' : 'ready',
            message: this.armed ? 'Armed & ready' : 'Paused',
          });
        }
        return;
      }

      if (ev.data === YTState.ENDED) {
        if (this.loop && !this.previewTimer) {
          try {
            this.player.seekTo(this.startSec, true);
            this.player.playVideo();
          } catch (_) {}
        } else {
          this.playing = false;
          this.emit('playback', { playing: false, muted: this.isPlayerMuted() });
          this.emit('state', { state: 'ready', message: 'Song ended' });
        }
      }
    }

    handleError(ev) {
      this.armingInProgress = false;
      const code = ev && ev.data;
      const messages = {
        2: 'Invalid YouTube video ID. Double-check your link.',
        5: 'HTML5 player error. Try a different video.',
        100: 'Video not found or set to private.',
        101: 'This video blocks embedding on other sites. Please pick a different song video.',
        150: 'This video blocks embedding on other sites. Please pick a different song video.',
      };
      const msg = messages[code] || `YouTube playback error (code ${code}).`;
      this.emit('error', msg);
    }

    /* User-gesture activation so midnight unmuted autoplay is permitted by browsers */
    armAudio() {
      if (!this.player || !this.ready || !this.videoId) return false;
      this.clearTimers();
      this.armingInProgress = true;
      try {
        this.player.mute();
        this.player.seekTo(this.startSec, true);
        this.player.playVideo();
        // Safety fallback in case player transitions fast or buffers
        setTimeout(() => {
          if (this.armingInProgress) {
            this.armingInProgress = false;
            try {
              this.player.pauseVideo();
              this.player.seekTo(this.startSec, true);
              this.player.unMute();
              this.player.setVolume(this.volume);
            } catch (_) {}
            this.armed = true;
            this.emit('state', { state: 'armed', message: 'Armed for midnight auto-play!' });
          }
        }, 1200);
        return true;
      } catch (err) {
        this.armingInProgress = false;
        this.emit('error', 'Could not arm audio. Try pressing Play in the mini player once.');
        return false;
      }
    }

    playForCelebration() {
      if (!this.player || !this.ready || !this.videoId) return false;
      this.clearTimers();
      this.armingInProgress = false;

      try {
        this.player.seekTo(this.startSec, true);
        this.player.unMute();
        this.player.setVolume(this.volume);
        this.player.playVideo();
        this.muted = false;
      } catch (_) {}

      // Detect if browser blocked unmuted autoplay
      this.autoplayCheckTimer = setTimeout(() => {
        if (!this.player || !this.ready) return;
        const YTState = window.YT && window.YT.PlayerState;
        const st = this.player.getPlayerState ? this.player.getPlayerState() : -1;
        const isGoing = YTState && (st === YTState.PLAYING || st === YTState.BUFFERING);

        if (!isGoing) {
          // Retry muted so video still starts moving & show loud one-tap unmute banner
          try {
            this.player.mute();
            this.player.playVideo();
            this.muted = true;
          } catch (_) {}
          this.emit('autoplayBlocked', true);
        } else {
          this.emit('autoplayBlocked', false);
        }
      }, 1700);

      return true;
    }

    previewFiveSeconds() {
      if (!this.player || !this.ready || !this.videoId) return;
      this.clearTimers();
      this.armingInProgress = false;
      this.armed = true; // Clicking Preview also counts as user gesture arming!
      try {
        this.player.seekTo(this.startSec, true);
        this.player.unMute();
        this.player.setVolume(this.volume);
        this.player.playVideo();
        this.emit('autoplayBlocked', false);
      } catch (_) {}

      this.previewTimer = setTimeout(() => {
        this.previewTimer = null;
        try {
          this.player.pauseVideo();
          this.player.seekTo(this.startSec, true);
        } catch (_) {}
        this.emit('state', { state: 'armed', message: 'Preview done — armed for midnight!' });
      }, 5200);
    }

    unmuteAndPlay() {
      if (!this.player || !this.ready) return;
      try {
        this.player.unMute();
        this.player.setVolume(this.volume);
        this.player.playVideo();
        this.muted = false;
        this.armed = true;
        this.emit('autoplayBlocked', false);
        this.emit('playback', { playing: true, muted: false });
      } catch (_) {}
    }

    togglePlayPause() {
      if (!this.player || !this.ready) return;
      this.clearTimers();
      try {
        const YTState = window.YT && window.YT.PlayerState;
        const st = this.player.getPlayerState();
        if (YTState && st === YTState.PLAYING) {
          this.player.pauseVideo();
        } else {
          this.player.unMute();
          this.player.setVolume(this.volume);
          this.player.playVideo();
          this.armed = true;
          this.emit('autoplayBlocked', false);
        }
      } catch (_) {}
    }

    toggleMute() {
      if (!this.player || !this.ready) return;
      try {
        if (this.isPlayerMuted()) {
          this.player.unMute();
          this.player.setVolume(this.volume);
          this.muted = false;
          this.emit('autoplayBlocked', false);
        } else {
          this.player.mute();
          this.muted = true;
        }
        this.emit('playback', { playing: this.playing, muted: this.muted });
      } catch (_) {}
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(100, Number(val) || 0));
      if (this.player && this.ready) {
        try {
          this.player.setVolume(this.volume);
        } catch (_) {}
      }
    }

    setStartSec(val) {
      this.startSec = Math.max(0, Number(val) || 0);
    }

    setLoop(val) {
      this.loop = Boolean(val);
    }

    isPlayerMuted() {
      try {
        return this.player && this.player.isMuted ? this.player.isMuted() : this.muted;
      } catch (_) {
        return this.muted;
      }
    }

    cueForCountdown() {
      if (!this.player || !this.ready || !this.videoId) return;
      this.clearTimers();
      this.armingInProgress = false;
      try {
        this.player.pauseVideo();
        this.player.seekTo(this.startSec, true);
      } catch (_) {}
      this.playing = false;
      this.emit('autoplayBlocked', false);
      this.emit('playback', { playing: false, muted: this.isPlayerMuted() });
      this.emit('state', {
        state: this.armed ? 'armed' : 'ready',
        message: this.armed ? 'Armed for midnight auto-play!' : 'Loaded — ready to arm',
      });
    }

    clear() {
      this.clearTimers();
      this.videoId = '';
      this.videoTitle = '';
      this.armed = false;
      this.playing = false;
      if (this.player && this.ready) {
        try {
          this.player.stopVideo();
        } catch (_) {}
      }
      this.emit('autoplayBlocked', false);
      this.emit('title', 'YouTube Song Ready');
      this.emit('state', { state: 'idle', message: 'No song' });
    }

    clearTimers() {
      clearTimeout(this.previewTimer);
      clearTimeout(this.autoplayCheckTimer);
      this.previewTimer = null;
      this.autoplayCheckTimer = null;
    }

    emit(name, payload) {
      if (typeof this.cb[name] === 'function') {
        this.cb[name](payload);
      }
    }
  }

  window.parseYouTubeInput = parseYouTubeInput;
  window.YouTubeSongController = YouTubeSongController;
})();
