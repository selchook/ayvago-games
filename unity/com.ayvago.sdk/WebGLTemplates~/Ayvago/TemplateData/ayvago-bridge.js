// The Ayvago bridge of the Unity WebGL template (com.ayvago.sdk). It owns the platform adapter
// (ayvago-adapter.js, the official GHA protocol), loads the Unity build and passes messages:
//   page → Unity   unityInstance.SendMessage('AyvagoSDK', 'OnPlatform…', json)   (AyvagoSDK.cs)
//   Unity → page   Ayvago.jslib → window.AyvagoBridge.call(method, json)
// and exposes the test hooks (window.__ayvago, docs/unity/AYVAGO_UNITY_SDK.md §8).
// Unity preprocesses this file when it builds: no triple braces and no lines starting with "#".
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var adapter = null; // the PlatformAdapter once the handshake finished
  var unity = null; // the Unity instance once it runs
  var toUnityQueue = []; // messages for Unity before it runs
  var callQueue = []; // calls from Unity before the handshake finished
  var progress = 0;
  var state = null; // the last state the game published (AyvagoTestHooks.Publish)
  var gameId = '';
  var adIds = 0;

  function urlLang() {
    var v = params.get('lang');
    return v === 'tr' || v === 'en' ? v : '';
  }

  function urlOrient() {
    var v = params.get('orient');
    return v === 'portrait' || v === 'landscape' ? v : '';
  }

  function normalizeLang(l) {
    return String(l || 'en').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';
  }

  // the device rule shared with the studio (src/core/registry.ts isPhone) and ayvago.com
  function isPhone() {
    try {
      return matchMedia('(hover: none) and (pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
    } catch (e) {
      return false;
    }
  }

  // a touch screen (the same test as Phaser's device.input.touch in the studio's games)
  function isTouch() {
    return 'ontouchstart' in document.documentElement || (navigator.maxTouchPoints || 0) >= 1;
  }

  function gameIdOf(id, productName) {
    if (/^[a-z0-9]{3,32}$/.test(id || '')) return id;
    var m = location.pathname.match(/\/games\/([a-z0-9-]+)\/?/);
    if (m) return m[1].replace(/-/g, '');
    return String(productName || 'game').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 32) || 'game';
  }

  function locale() {
    return normalizeLang(urlLang() || (adapter ? adapter.locale : navigator.language));
  }

  function toUnity(method, data) {
    var json = JSON.stringify(data || {});
    if (!unity) {
      toUnityQueue.push([method, json]);
      return;
    }
    try {
      unity.SendMessage('AyvagoSDK', method, json);
    } catch (e) {
      console.warn('[ayvago] SendMessage ' + method + ' failed', e);
    }
  }

  function configForUnity() {
    var c = adapter && adapter.config;
    var best = c && 'best' in c ? c.best : undefined;
    return {
      handshake: !!adapter,
      embedded: !!c,
      locale: locale(),
      langForced: !!urlLang(),
      adsEnabled: !!(c && c.adsEnabled),
      hasBest: best !== undefined,
      best: typeof best === 'number' ? best : -1,
      character: (c && c.character) || '',
      theme: (c && c.theme) || '',
      colorMode: (c && c.colorMode) || '',
      touch: isTouch(),
      phone: isPhone(),
      orient: urlOrient(),
      nointro: params.has('nointro'),
      keyhelp: params.has('keyhelp'),
      webdriver: !!navigator.webdriver,
      gameId: gameId,
    };
  }

  function json(arg) {
    if (!arg) return {};
    try {
      return JSON.parse(arg);
    } catch (e) {
      return {};
    }
  }

  function run(method, arg) {
    var a = json(arg);
    switch (method) {
      case 'sessionStart':
        adapter.gameplayStart();
        break;
      case 'gameplayStop':
        adapter.gameplayStop();
        break;
      case 'score':
        adapter.submitScore(a.score);
        break;
      case 'end': {
        var result = { won: !!a.won, difficulty: a.difficulty === 'easy' ? 'easy' : 'normal' };
        if (typeof a.score === 'number') result.score = a.score;
        if (a.continues === 1) result.continues = 1;
        adapter.endGame(result);
        break;
      }
      case 'celebrate':
        adapter.celebrate();
        break;
      case 'mute':
        adapter.reportMute(!!a.muted);
        break;
      case 'leaderboard':
        adapter.openLeaderboard();
        break;
      case 'rewarded':
        adapter.requestRewarded(String(a.placement || '')).then(function (ok) {
          toUnity('OnAdResult', { id: a.id, rewarded: !!ok });
        });
        break;
      case 'interstitial':
        adapter.requestInterstitial(String(a.placement || '')).then(function () {
          toUnity('OnAdResult', { id: a.id, rewarded: false });
        });
        break;
      default:
        console.warn('[ayvago] unknown call ' + method);
    }
  }

  // ---- the loader: logo, progress bar, percentage, in the player's language
  var TEXT = {
    en: {
      loading: 'Loading',
      starting: 'Starting',
      slow: 'The first load can take a moment; the next ones are quicker.',
      failed: 'The game could not load.',
      retry: 'Try again',
      lost: 'The picture was lost. Tap to reload.',
    },
    tr: {
      loading: 'Yükleniyor',
      starting: 'Başlatılıyor',
      slow: 'İlk açılış biraz sürebilir; sonrakiler daha hızlı.',
      failed: 'Oyun yüklenemedi.',
      retry: 'Tekrar dene',
      lost: 'Görüntü kayboldu. Yeniden yüklemek için dokun.',
    },
  };
  var shown = 0; // the percentage on screen eases towards the real one
  var loaderDone = false;
  var logoFailed = {};
  var productName = '';

  function text(key) {
    return TEXT[locale()][key];
  }

  function el(cls) {
    return document.querySelector('#ayvago-loader .' + cls);
  }

  function percent(p) {
    var n = Math.floor(p * 100);
    return locale() === 'tr' ? '%' + n : n + '%';
  }

  function titleFor(lang) {
    var loader = document.getElementById('ayvago-loader');
    var t = loader ? loader.getAttribute('data-title-' + lang) || '' : '';
    // an unset template variable comes through empty (or untouched outside Unity)
    return t && t.indexOf('{') < 0 ? t : productName;
  }

  /** Puts the loader's words, title and logo in the player's language. */
  function localizeLoader() {
    var loader = document.getElementById('ayvago-loader');
    if (!loader) return;
    var lang = locale();
    var name = el('ayvago-name');
    if (name) name.textContent = titleFor(lang);
    var logo = el('ayvago-logo');
    if (logo) {
      logo.alt = titleFor(lang);
      if (logoFailed[lang]) loader.classList.remove('ayvago-has-logo');
      else if (logo.getAttribute('data-lang') !== lang) {
        logo.setAttribute('data-lang', lang);
        logo.onload = function () {
          loader.classList.add('ayvago-has-logo');
        };
        logo.onerror = function () {
          logoFailed[lang] = true;
          loader.classList.remove('ayvago-has-logo');
        };
        logo.src = 'ayvago/logo-' + lang + '.png';
      }
    }
    var hint = el('ayvago-hint');
    if (hint) hint.textContent = text('slow');
    var retry = el('ayvago-retry');
    if (retry) retry.textContent = text('retry');
    renderProgress();
  }

  function renderProgress() {
    var fill = el('ayvago-fill');
    if (fill) fill.style.width = (shown * 100).toFixed(1) + '%';
    var label = el('ayvago-label');
    if (label) label.textContent = text(progress >= 0.9 ? 'starting' : 'loading');
    var pct = el('ayvago-pct');
    if (pct) pct.textContent = percent(shown);
  }

  function tick() {
    if (loaderDone) return;
    shown += (progress - shown) * 0.18;
    if (progress - shown < 0.002) shown = progress;
    renderProgress();
    requestAnimationFrame(tick);
  }

  function setProgress(p) {
    progress = Math.max(progress, Math.min(1, Math.max(0, p || 0)));
    if (adapter) adapter.loadingProgress(progress);
  }

  function showError(message) {
    console.error('[ayvago] ' + message);
    var loader = document.getElementById('ayvago-loader');
    if (!loader || loaderDone) return;
    loader.classList.add('ayvago-failed');
    var t = el('ayvago-error-text');
    if (t) t.textContent = text('failed') + '\n' + message;
  }

  // ---- the canvas's drawing buffer
  // Unity sizes the buffer to the canvas's CSS size times the device pixel ratio. On a large or
  // high-DPI desktop screen (a maximised window, fullscreen) that asked the GPU for tens of
  // megapixels: render targets failed, the WebGL context was lost and the game froze on a black
  // frame. So the ratio Unity reads is worked out from the canvas's size at that moment, capped
  // so the buffer stays within MAX_PIXELS (Unity reads Module.devicePixelRatio whenever it
  // sizes the buffer).
  var MAX_PIXELS = 1920 * 1200;
  var maxRatio = 2;

  function ratioFor(canvas) {
    var r = Math.min(window.devicePixelRatio || 1, maxRatio);
    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    if (w > 0 && h > 0 && w * h * r * r > MAX_PIXELS) r *= Math.sqrt(MAX_PIXELS / (w * h * r * r));
    return r;
  }

  function capRatio(target, canvas) {
    try {
      Object.defineProperty(target, 'devicePixelRatio', {
        configurable: true,
        enumerable: true,
        get: function () {
          return ratioFor(canvas);
        },
        set: function () {},
      });
    } catch (e) {
      target.devicePixelRatio = ratioFor(canvas);
    }
  }

  // If the GPU drops the context anyway (a driver reset, a sleeping laptop), Unity cannot bring it
  // back: say so and reload on a tap rather than leave a frozen black frame.
  function watchContext(canvas) {
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      console.error('[ayvago] WebGL context lost');
      var tr = locale() === 'tr';
      var box = document.createElement('div');
      box.id = 'ayvago-lost';
      box.textContent = TEXT[tr ? 'tr' : 'en'].lost;
      box.addEventListener('pointerdown', function () {
        location.reload();
      });
      document.body.appendChild(box);
    });
  }

  function onHandshake(a) {
    adapter = a;
    document.documentElement.lang = locale();
    localizeLoader();
    a.onPause(function () {
      toUnity('OnPlatformPause', { reason: 'platform' });
    });
    a.onResume(function () {
      toUnity('OnPlatformResume');
    });
    a.onMute(function (muted) {
      toUnity('OnPlatformMute', { muted: !!muted });
    });
    a.onLocaleChange(function (l) {
      document.documentElement.lang = locale();
      localizeLoader();
      toUnity('OnPlatformLocale', { locale: normalizeLang(l) });
    });
    a.onThemeChange(function (t) {
      toUnity('OnPlatformTheme', { theme: t.theme, colorMode: t.colorMode });
    });
    // GHA_LOADING: the progress so far (the build may have loaded during the handshake)
    a.loadingProgress(progress);
    toUnity('OnPlatformConfig', configForUnity());
    var calls = callQueue;
    callQueue = [];
    calls.forEach(function (c) {
      run(c[0], c[1]);
    });
  }

  window.AyvagoBridge = {
    /** Called by the template's index.html. */
    boot: function (opts) {
      gameId = gameIdOf(opts.gameId, opts.productName);
      productName = opts.productName || '';
      document.documentElement.lang = locale();
      localizeLoader();
      requestAnimationFrame(tick);
      setTimeout(function () {
        var hint = el('ayvago-hint');
        if (hint && !loaderDone && progress < 0.9) hint.classList.add('ayvago-show');
      }, 7000);
      var retry = el('ayvago-retry');
      if (retry)
        retry.addEventListener('click', function () {
          location.reload();
        });
      window.AyvagoAdapter.createPlatformAdapter({ gameId: gameId }).then(onHandshake, function (e) {
        showError('Platform adapter failed: ' + e);
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) toUnity('OnPlatformPause', { reason: 'hidden' });
      });
      var canvas = document.getElementById('unity-canvas');
      // keys reach the game inside the platform's iframe once it was clicked or tapped
      canvas.addEventListener('pointerdown', function () {
        window.focus();
      });
      var config = opts.config;
      maxRatio = opts.maxDevicePixelRatio || 2;
      if (opts.maxPixels) MAX_PIXELS = opts.maxPixels;
      capRatio(config, canvas);
      watchContext(canvas);
      config.showBanner = function (message, type) {
        if (type === 'error') showError(message);
        else console.warn('[unity] ' + message);
      };
      var script = document.createElement('script');
      script.src = opts.loaderUrl;
      script.onerror = function () {
        showError(opts.loaderUrl);
      };
      script.onload = function () {
        window
          .createUnityInstance(canvas, config, setProgress)
          .then(function (instance) {
            unity = instance;
            if (instance.Module) capRatio(instance.Module, canvas);
            setProgress(1);
            var queued = toUnityQueue;
            toUnityQueue = [];
            queued.forEach(function (m) {
              toUnity(m[0], JSON.parse(m[1]));
            });
            // let the bar reach 100 % before the loader fades
            shown = 1;
            renderProgress();
            loaderDone = true;
            var loader = document.getElementById('ayvago-loader');
            if (loader) loader.classList.add('ayvago-done');
          })
          .catch(function (e) {
            showError(String((e && e.message) || e));
          });
      };
      document.body.appendChild(script);
    },

    /** Ayvago.jslib AyvagoConfigJson: what AyvagoConfig.cs reads. */
    configForUnity: configForUnity,

    /** Ayvago.jslib AyvagoCall: a platform call from C#. Held until the handshake finished. */
    call: function (method, arg) {
      if (adapter) run(method, arg);
      else callQueue.push([method, arg]);
    },

    /** Ayvago.jslib AyvagoPublishState: the game's test-hook state. */
    publish: function (s) {
      state = json(s);
    },
  };

  // The test hooks (docs/unity/AYVAGO_UNITY_SDK.md §8): smoke tests, the platform harness and the
  // store-art capture drive the game through these.
  window.__ayvago = {
    engine: 'unity',
    /** Unity runs and the game has published a state. */
    get ready() {
      return !!unity && state !== null;
    },
    /** The last state the game published: { screen, score, level, orientation, locale, ... }. */
    state: function () {
      return state;
    },
    /** Sends a command to the game: play, pause, resume, retry, menu, end [score], continue, stage <name>, sound, difficulty <easy|normal>, locale <en|tr>. */
    command: function (name, arg) {
      if (!unity) return false;
      toUnity('OnTestCommand', { name: String(name), arg: arg === undefined || arg === null ? '' : String(arg) });
      return true;
    },
    get orientation() {
      return state ? state.orientation : null;
    },
    get locale() {
      return state ? state.locale : locale();
    },
    get embedded() {
      return !!(adapter && adapter.config);
    },
    get progress() {
      return progress;
    },
    get gameId() {
      return gameId;
    },
  };
})();
