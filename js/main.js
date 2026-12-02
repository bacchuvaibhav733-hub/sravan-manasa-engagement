(function () {
  'use strict';

  var TOTAL_PAGES = 6;
  var FULL_ADDRESS =
    'Minerva Grand, National Highway 205, Renigunta Road, Near Railway Flyover, Tirupati, Andhra Pradesh, India.';

  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  var lang = 'te';
  var currentPage = 1;
  var isTurning = false;
  var turnTimer = null;
  var hintDismissed = false;
  var hintTimer = null;

  var PAGE_NAMES = {
    te: [
      'పేజీ 1: ముఖచిత్రం',
      'పేజీ 2: వధూవరులు మరియు కుటుంబం',
      'పేజీ 3: ఆహ్వాన సందేశం',
      'పేజీ 4: తేదీ మరియు సమయం',
      'పేజీ 5: వేదిక',
      'పేజీ 6: ముగింపు'
    ],
    en: [
      'Page 1: Cover',
      'Page 2: Couple and Family',
      'Page 3: Invitation Message',
      'Page 4: Date and Timings',
      'Page 5: Venue',
      'Page 6: Closing'
    ]
  };

  var COPY = {
    title: {
      te: 'వెంకట శ్రవణ్ ♥ వెంకట మానస | నిశ్చితార్థ ఆహ్వానం',
      en: 'Venkata Sravan ♥ Venkata Manasa | Engagement Invitation'
    },
    shareTitle: {
      te: 'వెంకట శ్రవణ్ ♥ వెంకట మానస — శుభ నిశ్చితార్థ ఆహ్వానం',
      en: 'Venkata Sravan ♥ Venkata Manasa — Engagement Invitation'
    },
    shareText: {
      te: 'బుధవారం, 16 డిసెంబర్ 2026 • మినర్వా గ్రాండ్, తిరుపతి. మా నిశ్చితార్థ వేడుకకు మీ అందరికీ ఆత్మీయ ఆహ్వానం!',
      en: 'Wednesday, 16 December 2026 at Minerva Grand, Tirupati. You are warmly invited to our engagement ceremony!'
    },
    musicPlay: { te: 'సంగీతం', en: 'Music' },
    musicPause: { te: 'ఆపు', en: 'Pause' },
    musicPlayAria: { te: 'సంగీతం ప్లే చేయండి', en: 'Play celebratory instrumental music' },
    musicPauseAria: { te: 'సంగీతం ఆపండి', en: 'Pause celebratory instrumental music' },
    musicError: {
      te: 'సంగీతం ఫైల్ లోడ్ కాలేదు. దయచేసి పేజీని రిఫ్రెష్ చేసి ప్రయత్నించండి.',
      en: 'Could not load the music track. Please refresh and try again.'
    },
    musicBlocked: {
      te: 'సంగీతం ప్రారంభించడానికి ప్లే బటన్‌ను మరోసారి నొక్కండి.',
      en: 'Please tap the Music button once more to start playback.'
    },
    copied: { te: 'వేదిక చిరునామా కాపీ చేయబడింది.', en: 'Venue address copied to clipboard.' },
    copyFail: { te: 'చిరునామా కాపీ కాలేదు.', en: 'Could not copy address automatically.' },
    linkCopied: { te: 'ఆహ్వాన లింక్ కాపీ చేయబడింది!', en: 'Invitation link copied!' },
    calendarSaved: { te: 'క్యాలెండర్ రిమైండర్ డౌన్‌లోడ్ అయింది.', en: 'Calendar invite downloaded.' }
  };

  // ---- Toast Status ----
  var statusToast = $('statusToast');
  var toastTimer = null;
  function showToast(msg) {
    statusToast.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      statusToast.textContent = '';
    }, 4500);
  }

  // ---- Language Switch (Telugu default, English toggle) ----
  function setLang(nextLang) {
    lang = nextLang === 'en' ? 'en' : 'te';
    root.lang = lang;
    document.title = COPY.title[lang];

    document.querySelectorAll('[data-te]').forEach(function (el) {
      var val = el.getAttribute('data-' + lang);
      if (val === null) return;
      if (el.tagName === 'IMG') {
        el.alt = val;
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-te-aria]').forEach(function (el) {
      var val = el.getAttribute('data-' + lang + '-aria');
      if (val !== null) el.setAttribute('aria-label', val);
    });

    $('teBtn').setAttribute('aria-pressed', String(lang === 'te'));
    $('enBtn').setAttribute('aria-pressed', String(lang === 'en'));

    renderMusicButton();
    try { localStorage.setItem('sm-invite-lang', lang); } catch (e) {}
  }

  $('teBtn').addEventListener('click', function () { setLang('te'); });
  $('enBtn').addEventListener('click', function () { setLang('en'); });

  // ---- Swipe Hint Lifecycle on First Content Page (Page 2) ----
  var swipeHint = $('swipeHint');
  function dismissSwipeHint() {
    if (hintDismissed || !swipeHint) return;
    hintDismissed = true;
    clearTimeout(hintTimer);
    swipeHint.classList.add('is-dismissed');
  }

  function armSwipeHintTimer() {
    if (hintDismissed || !swipeHint) return;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(dismissSwipeHint, 5500);
  }

  // ---- Interactive 6-Page Slideshow Book ----
  var progressFill = $('progressFill');
  var pageAnnouncer = $('pageAnnouncer');
  var edgeWhisperLeft = $('edgeWhisperLeft');
  var edgeWhisperRight = $('edgeWhisperRight');
  var pages = [];
  for (var p = 1; p <= TOTAL_PAGES; p++) {
    pages.push($('page-' + p));
  }

  function updateProgressUI() {
    progressFill.style.width = ((currentPage / TOTAL_PAGES) * 100).toFixed(4) + '%';
    edgeWhisperLeft.hidden = currentPage <= 1;
    edgeWhisperRight.hidden = currentPage <= 1 || currentPage >= TOTAL_PAGES;
  }

  function finishTransition(leavingEl, enteringEl) {
    clearTimeout(turnTimer);
    if (leavingEl) {
      leavingEl.classList.remove('is-leaving', 'turn-out-forward', 'turn-out-backward', 'is-active');
      leavingEl.hidden = true;
      leavingEl.removeAttribute('inert');
    }
    if (enteringEl) {
      enteringEl.classList.remove('is-entering', 'turn-in-forward', 'turn-in-backward');
      enteringEl.classList.add('is-active');
      enteringEl.hidden = false;
      enteringEl.removeAttribute('inert');
    }
    isTurning = false;
    pageAnnouncer.textContent = PAGE_NAMES[lang][currentPage - 1];
    if (currentPage === 2) {
      armSwipeHintTimer();
    }
  }

  function goToPage(targetPage) {
    if (targetPage < 1 || targetPage > TOTAL_PAGES || targetPage === currentPage || isTurning) {
      return;
    }

    if (currentPage >= 2) {
      dismissSwipeHint();
    }

    var direction = targetPage > currentPage ? 'forward' : 'backward';
    var leavingEl = pages[currentPage - 1];
    var enteringEl = pages[targetPage - 1];

    currentPage = targetPage;
    updateProgressUI();

    if (reduceMq.matches) {
      pages.forEach(function (pg) {
        if (pg !== enteringEl) {
          pg.classList.remove(
            'is-active', 'is-leaving', 'is-entering',
            'turn-out-forward', 'turn-out-backward', 'turn-in-forward', 'turn-in-backward'
          );
          pg.hidden = true;
        }
      });
      enteringEl.hidden = false;
      enteringEl.classList.add('is-active');
      pageAnnouncer.textContent = PAGE_NAMES[lang][currentPage - 1];
      if (currentPage === 2) armSwipeHintTimer();
      return;
    }

    isTurning = true;
    leavingEl.setAttribute('inert', '');
    enteringEl.hidden = false;
    enteringEl.setAttribute('inert', '');

    leavingEl.classList.remove('is-active');
    leavingEl.classList.add('is-leaving', direction === 'forward' ? 'turn-out-forward' : 'turn-out-backward');
    enteringEl.classList.add('is-entering', direction === 'forward' ? 'turn-in-forward' : 'turn-in-backward');

    var stageTop = $('bookStage').getBoundingClientRect().top;
    if (stageTop < 0) {
      window.scrollTo({ top: Math.max(0, window.scrollY + stageTop - 64), behavior: 'smooth' });
    }

    var hasRunningAnims = typeof enteringEl.getAnimations === 'function' && enteringEl.getAnimations().length > 0;
    var durationMs = hasRunningAnims ? 1220 : 60;
    turnTimer = setTimeout(function () {
      finishTransition(leavingEl, enteringEl);
    }, durationMs);
  }

  $('openBookBtn').addEventListener('click', function () {
    goToPage(2);
  });

  $('backToCoverBtn').addEventListener('click', function () {
    goToPage(1);
  });

  // Keyboard Navigation (Desktop Arrow Keys, Home, End)
  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight') {
      if (currentPage < TOTAL_PAGES) goToPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft') {
      if (currentPage > 1) goToPage(currentPage - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToPage(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToPage(TOTAL_PAGES);
    }
  });

  // ---- Unified Pointer Events: Mobile Touch Swipe, Desktop Mouse Drag & Edge Tap ----
  var bookStage = $('bookStage');
  var bookViewport = $('bookViewport');
  var activePointerId = null;
  var startX = 0;
  var startY = 0;
  var startTime = 0;
  var isVerticalScroll = false;

  function isInteractiveTarget(el) {
    return Boolean(el && el.closest('a, button, input, select, textarea, label, [role="button"], .audio-float, .topbar'));
  }

  bookStage.addEventListener('pointerdown', function (e) {
    if (!e.isPrimary || e.button > 0) return;
    if (isTurning || isInteractiveTarget(e.target)) return;

    activePointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    startTime = performance.now();
    isVerticalScroll = false;
  });

  document.addEventListener('pointermove', function (e) {
    if (activePointerId !== e.pointerId) return;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      isVerticalScroll = true;
    }
  });

  document.addEventListener('pointercancel', function (e) {
    if (activePointerId === e.pointerId) {
      activePointerId = null;
    }
  });

  document.addEventListener('pointerup', function (e) {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;

    if (isTurning || isVerticalScroll) return;
    if (isInteractiveTarget(e.target)) return;

    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    var elapsed = performance.now() - startTime;

    // 1. Horizontal swipe (touch or mouse drag)
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0 && currentPage < TOTAL_PAGES) {
        goToPage(currentPage + 1);
      } else if (dx > 0 && currentPage > 1) {
        goToPage(currentPage - 1);
      }
      return;
    }

    var selection = window.getSelection ? window.getSelection().toString().trim() : '';
    if (selection.length > 0) return;

    // 2. Deliberate tap on left/right edge zone (central 44% remains safe reading area)
    if (Math.abs(dx) < 14 && Math.abs(dy) < 14 && elapsed < 700 && currentPage >= 2) {
      var rect = bookViewport.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / rect.width;
      if (relX >= 0.72 && currentPage < TOTAL_PAGES) {
        goToPage(currentPage + 1);
      } else if (relX <= 0.28 && currentPage > 1) {
        goToPage(currentPage - 1);
      }
    }
  });

  // ---- Native <audio> Playback (Manual Only, Persistent Across Pages) ----
  var bgMusic = $('bgMusic');
  var musicBtn = $('musicBtn');
  var isPlaying = false;
  var audioHasError = false;

  bgMusic.volume = 1.0;
  bgMusic.muted = false;

  function renderMusicButton() {
    $('musicLabel').textContent = isPlaying ? COPY.musicPause[lang] : COPY.musicPlay[lang];
    musicBtn.setAttribute('aria-label', isPlaying ? COPY.musicPauseAria[lang] : COPY.musicPlayAria[lang]);
    musicBtn.classList.toggle('is-playing', isPlaying);
  }

  bgMusic.addEventListener('play', function () {
    isPlaying = true;
    audioHasError = false;
    renderMusicButton();
  });

  bgMusic.addEventListener('pause', function () {
    isPlaying = false;
    renderMusicButton();
  });

  bgMusic.addEventListener('error', function () {
    audioHasError = true;
    isPlaying = false;
    renderMusicButton();
    showToast(COPY.musicError[lang]);
  });

  musicBtn.addEventListener('click', function () {
    if (!bgMusic.paused) {
      bgMusic.pause();
      return;
    }

    bgMusic.muted = false;
    bgMusic.volume = 1.0;

    if (audioHasError) {
      audioHasError = false;
      bgMusic.load();
    }

    var playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(function () {
        isPlaying = true;
        renderMusicButton();
      }).catch(function (err) {
        isPlaying = false;
        renderMusicButton();
        if (err && err.name === 'NotAllowedError') {
          showToast(COPY.musicBlocked[lang]);
        } else {
          showToast(COPY.musicError[lang]);
        }
      });
    }
  });

  // ---- Live Countdown to 16 December 2026, 10:00 AM Asia/Kolkata ----
  var EVENT_UTC_EPOCH = Date.UTC(2026, 11, 16, 4, 30, 0);
  var cdDays = $('cdDays');
  var cdHours = $('cdHours');
  var cdMins = $('cdMins');
  var cdSecs = $('cdSecs');
  var cdGrid = $('countdownGrid');
  var cdDone = $('countdownDone');

  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function getRemainingPartsIST() {
    if (typeof Temporal !== 'undefined' && Temporal.Now && Temporal.ZonedDateTime) {
      try {
        var now = Temporal.Now.zonedDateTimeISO('Asia/Kolkata');
        var target = Temporal.PlainDate.from('2026-12-16')
          .toPlainDateTime('10:00:00')
          .toZonedDateTime('Asia/Kolkata');
        var diff = now.until(target, { largestUnit: 'day', smallestUnit: 'second' });
        if (diff.sign <= 0) return null;
        return {
          days: diff.days,
          hours: diff.hours,
          minutes: diff.minutes,
          seconds: diff.seconds
        };
      } catch (err) {
        // Fallback below
      }
    }

    var diffSec = Math.floor((EVENT_UTC_EPOCH - Date.now()) / 1000);
    if (diffSec <= 0) return null;
    return {
      days: Math.floor(diffSec / 86400),
      hours: Math.floor((diffSec % 86400) / 3600),
      minutes: Math.floor((diffSec % 3600) / 60),
      seconds: diffSec % 60
    };
  }

  function updateCountdown() {
    var parts = getRemainingPartsIST();
    if (!parts) {
      cdGrid.hidden = true;
      cdDone.hidden = false;
      return;
    }
    cdGrid.hidden = false;
    cdDone.hidden = true;
    cdDays.textContent = pad2(parts.days);
    cdHours.textContent = pad2(parts.hours);
    cdMins.textContent = pad2(parts.minutes);
    cdSecs.textContent = pad2(parts.seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---- Add to Calendar (.ics download) ----
  $('calendarBtn').addEventListener('click', function () {
    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SravanManasa//EngagementInvitation//EN',
      'BEGIN:VEVENT',
      'UID:sravan-manasa-engagement-20261216@tirupati',
      'DTSTAMP:20261201T120000Z',
      'DTSTART:20261216T023000Z',
      'DTEND:20261216T070000Z',
      'SUMMARY:Venkata Sravan & Venkata Manasa - Engagement Ceremony',
      'DESCRIPTION:Guest welcome at 8:00 AM IST. Engagement ceremony at 10:00 AM IST. With love, from all our family members.',
      'LOCATION:' + FULL_ADDRESS.replace(/,/g, '\\,'),
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Sravan-Manasa-Engagement-16Dec2026.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast(COPY.calendarSaved[lang]);
  });

  // ---- Clipboard Helper ----
  function copyText(text, successMsg, failMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        function () { showToast(successMsg); },
        function () { fallbackCopy(text, successMsg, failMsg); }
      );
    } else {
      fallbackCopy(text, successMsg, failMsg);
    }
  }

  function fallbackCopy(text, successMsg, failMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(ok ? successMsg : failMsg);
    } catch (e) {
      showToast(failMsg);
    }
  }

  // ---- Copy Venue Address ----
  $('copyAddrBtn').addEventListener('click', function () {
    copyText(FULL_ADDRESS, COPY.copied[lang], COPY.copyFail[lang]);
  });

  // ---- Share Invitation (Native Web Share with Copy-Link Fallback) ----
  $('shareBtn').addEventListener('click', function () {
    var shareUrl = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: COPY.shareTitle[lang],
        text: COPY.shareText[lang],
        url: shareUrl
      }).catch(function (err) {
        if (!err || err.name !== 'AbortError') {
          copyText(shareUrl, COPY.linkCopied[lang], COPY.copyFail[lang]);
        }
      });
    } else {
      copyText(shareUrl, COPY.linkCopied[lang], COPY.copyFail[lang]);
    }
  });

  // ---- Floating Petals ----
  function renderPetals() {
    var box = $('petals');
    box.textContent = '';
    if (reduceMq.matches) return;

    var colors = ['#efc3cf', '#f7d8e1', '#cbb6eb', '#e2d4f5'];
    for (var i = 0; i < 10; i++) {
      var span = document.createElement('span');
      span.className = 'petal';
      span.style.cssText =
        '--x:' + (6 + i * 9.2).toFixed(1) + '%;' +
        '--s:' + (9 + (i % 4) * 2) + 'px;' +
        '--c:' + colors[i % colors.length] + ';' +
        '--d:' + (18 + (i % 5) * 3) + 's;' +
        '--w:-' + (i * 2.3).toFixed(1) + 's;' +
        '--dx:' + ((i % 2 === 0 ? 1 : -1) * (35 + (i % 4) * 20)) + 'px;';
      box.appendChild(span);
    }
  }

  if (typeof reduceMq.addEventListener === 'function') {
    reduceMq.addEventListener('change', renderPetals);
  }

  // ---- Initialize ----
  var savedLang = null;
  try { savedLang = localStorage.getItem('sm-invite-lang'); } catch (e) {}
  setLang(savedLang === 'en' ? 'en' : 'te');
  updateProgressUI();
  renderPetals();
})();
