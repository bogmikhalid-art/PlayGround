(() => {
  'use strict';

  // ─────────────────────────────────────────────────────────────
  //  BIG TOP — Circus of Wonders
  //  Dependency-free Canvas 2D arcade game
  // ─────────────────────────────────────────────────────────────

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];

  const shell = $('.game-shell');
  const menu = $('#menuScreen');
  const select = $('#selectScreen');
  const intro = $('#introScreen');
  const pause = $('#pauseScreen');
  const result = $('#resultScreen');

  const WORLD_W = 1000;
  const WORLD_H = 600;
  const GRAVITY = 360;
  const BOW = { x: 175, y: 403 };
  const APPLE_OFFSET = -67;
  const TARGET = { baseX: 750, baseY: 347, rangeX: 78, rangeY: 14 };
  const STAGE1_DURATION = 48;

  let lang = 'en';
  let screen = 'menu';
  let selectedStage = 1;
  let game = null;
  let last = 0;
  let clock = 0;
  let audioCtx = null;
  let muted = false;
  let particles = [];
  let toastAnimation = null;
  const pointer = { x: 500, y: 350, down: false };

  // ─────────────────────────────────────────────────────────────
  //  Localization
  // ─────────────────────────────────────────────────────────────

  const strings = {
    en: {
      play: 'PLAY',
      stageSelect: 'STAGE SELECT',
      score: 'SCORE',
      coins: 'COINS',
      jump: 'JUMP',
      jumpHint: 'SPACE / TAP TO LEAP',
      lionTitle: 'Flaming ring',
      lionTitle2: 'lion ride',
      lionDesc: 'Time your leap through the fiery hoops. Clean center jumps light up the crowd and stack huge combos.',
      howOne: 'JUMP TO FLY',
      howOne2: 'Tap anywhere, hit SPACE, or press the jump button.',
      archerTitle: 'Apple of my eye',
      challenge: 'challenge',
      archerDesc: 'A steady hand and a little courage. Aim for the apple — and nowhere else. Three hearts, three chances.',
      howTwo: 'DRAG TO AIM & SHOOT',
      howTwo2: 'Drag anywhere on the arena to set your aim and power. Release to loose the arrow.',
      start: 'LET’S GO',
      startShow: 'START THE SHOW',
      waiting: 'THE CROWD IS WAITING',
      resume: 'BACK TO THE SHOW',
      intermission: 'Intermission.',
      breather: 'TAKE A BREATHER',
      leave: 'LEAVE THE ARENA',
      encore: 'Encore!',
      loseTitle: 'Show’s over!',
      finalScore: 'FINAL SCORE',
      again: 'PLAY AGAIN',
      menu: 'MAIN MENU',
      aim: 'AIM & POWER',
      aimHelp: 'DRAG TO AIM · RELEASE TO SHOOT',
      shoot: 'SHOOT',
      perfect: 'PERFECT!',
      miss: 'SO CLOSE!',
      hit: 'BULLSEYE!',
      winText: 'What a show. You made the impossible look easy.',
      loseText: 'The show must go on. Fancy one more try?',
      stage1: 'STAGE 01',
      stage2: 'STAGE 02',
      crowd: 'THE CROWD GOES WILD',
      loseEyebrow: 'THE SHOW MUST GO ON',
      shot: 'ACT TWO • THE SIDE SHOW',
      opening: 'ACT ONE • THE GRAND ARENA',
      grandOpening: 'THE GRAND OPENING',
      tagline: 'THE GREATEST SHOW IS HERE',
      hero: 'Step right up<br>to the <em>extraordinary.</em>',
      heroDesc: 'A dazzling little circus adventure.<br>Big thrills. Tiny danger. Lots of sparkle.',
      madeFor: 'MADE FOR THE BRAVE',
      toJump: 'TO JUMP',
      stamp: 'ONE<br>MORE<br>SHOW!',
      back: 'BACK TO MENU',
      choose: 'CHOOSE YOUR ACT',
      selectHeading: 'Pick a little',
      magic: 'magic.',
      cardOne: 'Lion’s leap',
      cardOneDesc: 'Dodge the flames. Fly through the impossible.',
      cardTwo: 'Apple of my eye',
      cardTwoDesc: 'Steady your aim. This one’s a little delicate.',
      cardOneNumber: '01 / THE BIG TOP',
      cardTwoNumber: '02 / THE SIDE SHOW',
      playAct: 'PLAY ACT',
      footer: 'A CIRCUS ARCADE ADVENTURE',
      est: 'EST. 1924',
      built: 'BUILT FOR',
      wonder: 'WONDER',
      pauseDesc: 'Your audience is holding its breath.',
      titleStage1: 'FLAMING RING<br><i>LION RIDE</i>',
      hearts: 'hearts',
      slowDown: 'Slow down',
      speedUp: 'Speed up',
      home: 'Home',
      soundToggle: 'Toggle sound',
      pauseLabel: 'Pause',
      close: 'Close'
    },
    ar: {
      play: 'العب',
      stageSelect: 'اختر المرحلة',
      score: 'النقاط',
      coins: 'العملات',
      jump: 'اقفز',
      jumpHint: 'المس الشاشة أو اضغط مسافة للقفز',
      lionTitle: 'حلقة اللهب',
      lionTitle2: 'ورحلة الأسد',
      lionDesc: 'اقفز عبر الحلقات النارية في اللحظة المناسبة. القفزات الدقيقة تُبهر الجمهور وتمنحك نقاطاً مضاعفة.',
      howOne: 'اقفز عالياً',
      howOne2: 'المس أي مكان أو اضغط مسافة أو زر القفز.',
      archerTitle: 'تفاحة على الرأس',
      challenge: 'تحدّي الدقة',
      archerDesc: 'يد ثابتة وقليل من الشجاعة. صوّب نحو التفاحة — وليس أي مكان آخر. ثلاثة قلوب وثلاث فرص.',
      howTwo: 'اسحب وصوّب',
      howTwo2: 'اسحب على الساحة لضبط التصويب والقوة، ثم أفلت لإطلاق السهم.',
      start: 'هيا بنا',
      startShow: 'ابدأ العرض',
      waiting: 'الجمهور في انتظارك',
      resume: 'عد إلى العرض',
      intermission: 'استراحة.',
      breather: 'خذ استراحة',
      leave: 'غادر الساحة',
      encore: 'رائع!',
      loseTitle: 'انتهى العرض!',
      finalScore: 'النتيجة النهائية',
      again: 'العب مجدداً',
      menu: 'القائمة الرئيسية',
      aim: 'التصويب والقوة',
      aimHelp: 'اسحب للتصويب · أفلت للإطلاق',
      shoot: 'أطلق',
      perfect: 'مثالي!',
      miss: 'قريب جداً!',
      hit: 'إصابة رائعة!',
      winText: 'يا له من عرض! جعلت المستحيل يبدو سهلاً.',
      loseText: 'العرض مستمر. هل ترغب بمحاولة أخرى؟',
      stage1: 'المرحلة ٠١',
      stage2: 'المرحلة ٠٢',
      crowd: 'الجمهور يصفق بحماس',
      loseEyebrow: 'العرض مستمر',
      shot: 'الفصل الثاني • العرض الجانبي',
      opening: 'الفصل الأول • الساحة الكبرى',
      grandOpening: 'الافتتاح الكبير',
      tagline: 'أعظم عرض في المدينة',
      hero: 'تفضلوا إلى<br><em>عالم العجائب.</em>',
      heroDesc: 'مغامرة سيرك ساحرة ومبهرة.<br>إثارة كبيرة، وخطر صغير، وبريق كثير.',
      madeFor: 'صُنع للشجعان',
      toJump: 'للقفز',
      stamp: 'عرض<br>آخر<br>رائع!',
      back: 'العودة للقائمة',
      choose: 'اختر فقرتك',
      selectHeading: 'اختر بعض',
      magic: 'السحر.',
      cardOne: 'قفزة الأسد',
      cardOneDesc: 'تفادَ اللهب وحلّق عبر المستحيل.',
      cardTwo: 'تفاحة على الرأس',
      cardTwoDesc: 'صوّب بثبات. هذه الفقرة تحتاج إلى دقة.',
      cardOneNumber: '٠١ / الخيمة الكبرى',
      cardTwoNumber: '٠٢ / العرض الجانبي',
      playAct: 'ابدأ الفقرة',
      footer: 'مغامرة سيرك وألعاب',
      est: 'تأسس عام ١٩٢٤',
      built: 'صُنع من أجل',
      wonder: 'الدهشة',
      pauseDesc: 'الجمهور يحبس أنفاسه.',
      titleStage1: 'حلقة اللهب<br><i>ورحلة الأسد</i>',
      hearts: 'قلوب',
      slowDown: 'أبطئ',
      speedUp: 'أسرع',
      home: 'الرئيسية',
      soundToggle: 'تشغيل الصوت أو إيقافه',
      pauseLabel: 'إيقاف مؤقت',
      close: 'إغلاق'
    }
  };

  const tr = key => (strings[lang] && strings[lang][key]) || strings.en[key] || key;

  function syncIntro() {
    const s1 = selectedStage === 1;
    $('#introTitle').innerHTML = s1
      ? `${tr('lionTitle')}<br><em>${tr('lionTitle2')}</em>`
      : `${tr('archerTitle')}<br><em>${tr('challenge')}</em>`;
    $('#introText').textContent = s1 ? tr('lionDesc') : tr('archerDesc');
    $('#howTitle').textContent = s1 ? tr('howOne') : tr('howTwo');
    $('#howText').textContent = s1 ? tr('howOne2') : tr('howTwo2');
    $('.how-to .how-icon').textContent = s1 ? '↑' : '➶';
    $('#introEyebrow').textContent = s1 ? tr('opening') : tr('shot');
    $('#introIcon').textContent = s1 ? '♌' : '➶';
    $('#beginBtn b').textContent = tr('start');
    $('#beginBtn i').textContent = tr('waiting');
    $('#stageLabel').textContent = tr(selectedStage === 1 ? 'stage1' : 'stage2');
  }

  function applyResultText(win) {
    if (!game) return;
    $('#resultTitle').textContent = win ? (game.stage === 2 ? tr('hit') : tr('encore')) : tr('loseTitle');
    $('#resultText').textContent = win ? tr('winText') : tr('loseText');
    $('#resultEyebrow').textContent = win ? tr('crowd') : tr('loseEyebrow');
    $('#finalScore').textContent = String(game.score).padStart(6, '0');
  }

  function setLanguage() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    shell.dir = lang === 'ar' ? 'rtl' : 'ltr';

    $('#langBtn').innerHTML = lang === 'en' ? 'EN <span>⌄</span>' : 'ع <span>⌄</span>';
    $('#langBtn').setAttribute('aria-label', lang === 'en' ? 'Switch language to Arabic' : 'تغيير اللغة إلى الإنجليزية');
    $('#homeBtn').setAttribute('aria-label', tr('home'));
    $('#soundBtn').textContent = muted ? '♫̸' : '♫';
    $('#soundBtn').setAttribute('aria-label', tr('soundToggle'));
    $('#pauseBtn').setAttribute('aria-label', tr('pauseLabel'));
    $('#closeIntro').setAttribute('aria-label', tr('close'));
    $('#slower').setAttribute('aria-label', tr('slowDown'));
    $('#faster').setAttribute('aria-label', tr('speedUp'));

    $('#playBtn b').textContent = tr('play');
    $('#playBtn i').textContent = tr('startShow');
    $('#stageSelectBtn').innerHTML = `${tr('stageSelect')} <span>↗</span>`;
    $('.menu-copy .eyebrow').innerHTML = `<span class="starburst">✳</span> ${tr('tagline')}`;
    $('.menu-copy h1').innerHTML = tr('hero');
    $('.menu-copy p').innerHTML = tr('heroDesc');
    $('.menu-stamp span').innerHTML = tr('stamp');
    $('.menu-foot').innerHTML = `<span><i class="keycap">${lang === 'en' ? 'SPACE' : 'مسافة'}</i> ${tr('toJump')}</span><span class="foot-star">✦</span><span>${tr('madeFor')}</span>`;
    $('.game-footer').innerHTML = `<span>© <b>BIG TOP</b> • ${tr('est')}</span><span class="footer-center">${tr('footer')}</span><span>${tr('built')} <b>${tr('wonder')}</b> <i>✦</i></span>`;
    $('#backMenu span').textContent = tr('back');
    $('.select-heading .eyebrow').textContent = tr('choose');
    $('.select-heading h2').innerHTML = `${tr('selectHeading')} <em>${tr('magic')}</em>`;

    const cards = $$('.stage-card');
    if (cards.length >= 2) {
      cards[0].querySelector('.card-number').textContent = tr('cardOneNumber');
      cards[0].querySelector('.card-title').textContent = tr('cardOne');
      cards[0].querySelector('.card-desc').textContent = tr('cardOneDesc');
      cards[1].querySelector('.card-number').textContent = tr('cardTwoNumber');
      cards[1].querySelector('.card-title').textContent = tr('cardTwo');
      cards[1].querySelector('.card-desc').textContent = tr('cardTwoDesc');
      cards.forEach(card => { card.querySelector('.card-play').innerHTML = `${tr('playAct')} <b>↗</b>`; });
    }

    $('.stage-caption .eyebrow').textContent = tr('grandOpening');
    $('.stage-caption strong').innerHTML = tr('titleStage1');
    $('#pauseScreen .modal-card .eyebrow').textContent = tr('breather');
    $('#pauseScreen .modal-card h2').textContent = tr('intermission');
    $('#pauseScreen .modal-card > p').textContent = tr('pauseDesc');

    $('#score').previousElementSibling.textContent = tr('score');
    $('#coins').previousElementSibling.textContent = tr('coins');
    $('#jumpBtn b').textContent = tr('jump');
    $('#controlHint').textContent = tr('jumpHint');
    $('#resumeBtn b').textContent = tr('resume');
    $('#quitBtn').textContent = tr('leave');
    $('.result-score small').textContent = tr('finalScore');
    $('#againBtn b').textContent = tr('again');
    $('#resultMenuBtn').innerHTML = `${tr('menu')} <span>⌂</span>`;
    $('#aimPanel .aim-label').textContent = tr('aim');
    $('#aimPanel .aim-help').textContent = tr('aimHelp');
    $('#fireBtn b').textContent = tr('shoot');

    syncIntro();
    if (game) updateHud();
    if (screen === 'result' && game) applyResultText(game.won);
  }

  // ─────────────────────────────────────────────────────────────
  //  Screens, HUD, audio
  // ─────────────────────────────────────────────────────────────

  function show(which) {
    [menu, select, intro, pause, result].forEach(el => el.classList.add('hidden'));
    screen = which;
    ({ menu, select, intro, pause, result })[which]?.classList.remove('hidden');
    if (which === 'intro') syncIntro();
    updateHudVisibility();
  }

  function updateHudVisibility() {
    const active = screen === 'play';
    const stage = game ? game.stage : 0;
    $('#hud').classList.toggle('hidden', !active);
    $('#controls').classList.toggle('hidden', !active || stage !== 1);
    $('#stageCaption').classList.toggle('hidden', !active || stage !== 1);
    $('#aimPanel').classList.toggle('hidden', !active || stage !== 2);
    $('#mobileActions').classList.toggle('hidden', !active || stage !== 2);
  }

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(canvas.width / WORLD_W, 0, 0, canvas.height / WORLD_H, 0, 0);
  }
  window.addEventListener('resize', size);
  window.addEventListener('orientationchange', () => requestAnimationFrame(size));
  size();

  function updatePowerBar() {
    const power = game ? game.power : 0;
    $('#powerBar').style.width = `${Math.round(Math.max(0, Math.min(1, power)) * 100)}%`;
  }

  function updateHud() {
    if (!game) return;
    $('#score').textContent = String(game.score).padStart(6, '0');
    $('#coins').textContent = String(game.coins).padStart(2, '0');
    $('#health').innerHTML = [0, 1, 2]
      .map(i => `<span class="${i >= game.hearts ? 'lost' : ''}">♥</span>`)
      .join('');
    $('#health').setAttribute('aria-label', `${game.hearts} ${tr('hearts')}`);
    $('#stageLabel').textContent = tr(game.stage === 1 ? 'stage1' : 'stage2');
    updatePowerBar();
  }

  function audio() {
    try {
      if (!audioCtx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return null;
        audioCtx = new Audio();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (error) {
      return null;
    }
  }

  function tone(freq, dur = 0.12, type = 'sine', vol = 0.04, delay = 0) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function playSound(kind) {
    if (kind === 'coin') {
      tone(880, 0.11, 'sine', 0.045);
      tone(1320, 0.15, 'sine', 0.025, 0.07);
    } else if (kind === 'jump') {
      tone(280, 0.16, 'triangle', 0.035);
      tone(510, 0.17, 'triangle', 0.025, 0.07);
    } else if (kind === 'perfect') {
      [523, 659, 784, 1047].forEach((note, i) => tone(note, 0.38, 'sine', 0.035, i * 0.065));
    } else if (kind === 'hit') {
      tone(740, 0.2, 'triangle', 0.05);
      tone(980, 0.34, 'sine', 0.04, 0.12);
    } else if (kind === 'hurt') {
      tone(180, 0.24, 'sawtooth', 0.035);
      tone(110, 0.35, 'sine', 0.035, 0.1);
    } else if (kind === 'shoot') {
      tone(380, 0.12, 'triangle', 0.045);
      tone(240, 0.16, 'sawtooth', 0.018, 0.04);
    } else if (kind === 'start') {
      tone(392, 0.16, 'sine', 0.025);
      tone(523, 0.22, 'sine', 0.025, 0.11);
    } else if (kind === 'win') {
      [523, 659, 784, 1047, 1319].forEach((note, i) => tone(note, 0.34, 'sine', 0.035, i * 0.1));
    } else if (kind === 'lose') {
      [392, 330, 262].forEach((note, i) => tone(note, 0.3, 'triangle', 0.035, i * 0.14));
    }
  }

  // ─────────────────────────────────────────────────────────────
  //  Helpers, game state, trajectory
  // ─────────────────────────────────────────────────────────────

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function emit(x, y, color, n = 8) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 190;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.35 + Math.random() * 0.55,
        max: 0.9,
        color,
        r: 2 + Math.random() * 3
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function addFloater(x, y, text, color = '#ffe28a') {
    if (!game) return;
    game.floaters.push({ x, y, text, color, life: 0.95, max: 0.95 });
  }

  function updateFloaters(dt) {
    if (!game) return;
    for (let i = game.floaters.length - 1; i >= 0; i--) {
      const f = game.floaters[i];
      f.life -= dt;
      f.y -= 38 * dt;
      if (f.life <= 0) game.floaters.splice(i, 1);
    }
  }

  function targetAt(time) {
    return {
      x: TARGET.baseX + Math.sin(time * 0.74) * TARGET.rangeX,
      y: TARGET.baseY + Math.sin(time * 1.27) * TARGET.rangeY
    };
  }

  // Exact ballistic solver: returns a launch velocity that passes through the
  // requested aim point on a direct arc, using a speed based on drag distance.
  function computeTrajectory(aimX, aimY) {
    const ax = Math.max(BOW.x + 35, aimX);
    const dx = ax - BOW.x;
    const dy = aimY - BOW.y;
    const power = clamp(Math.hypot(ax - BOW.x, aimY - BOW.y) / 800, 0.2, 1);
    const speed = 380 + power * 340;
    const g = GRAVITY;
    const b = dy * g + speed * speed;
    const disc = b * b - g * g * (dx * dx + dy * dy);

    let reachable = disc >= 0;
    let t = 0;
    let vx = 0;
    let vy = 0;

    if (reachable) {
      const u = (b - Math.sqrt(disc)) / (g * g / 2);
      if (u > 1e-5) {
        t = Math.sqrt(u);
        vx = dx / t;
        vy = (dy - 0.5 * g * u) / t;
      } else {
        reachable = false;
      }
    }

    if (!reachable) {
      // Out of range (or too close to the bow): show the true fallback shot
      // instead of pretending the arc will pass through the pointer.
      const angle = Math.PI / 4;
      vx = Math.cos(angle) * speed;
      vy = -Math.sin(angle) * speed;
      t = dx / vx;
    }

    return { x: BOW.x, y: BOW.y, vx, vy, t, power, speed, reachable, aimX: ax, aimY };
  }

  function resetSuggestedAim() {
    if (!game || game.stage !== 2) return;
    const base = targetAt(game.time);
    game.targetX = base.x;
    game.targetY = base.y;
    let ax = base.x;
    let ay = base.y + APPLE_OFFSET;
    for (let i = 0; i < 6; i++) {
      const trajectory = computeTrajectory(ax, ay);
      const flight = trajectory.reachable ? trajectory.t : 0.9;
      const future = targetAt(game.time + flight);
      ax = future.x;
      ay = future.y + APPLE_OFFSET;
    }
    game.aimX = ax;
    game.aimY = ay;
    game.power = computeTrajectory(ax, ay).power;
  }

  function updateAim(x, y) {
    if (!game || game.stage !== 2) return;
    game.aimX = clamp(x, BOW.x + 40, WORLD_W);
    game.aimY = clamp(y, 0, WORLD_H - 10);
    game.power = computeTrajectory(game.aimX, game.aimY).power;
    updatePowerBar();
  }

  function start(stage) {
    selectedStage = stage;
    game = {
      stage,
      score: 0,
      coins: 0,
      hearts: 3,
      time: 0,
      speed: stage === 1 ? 1 : 0,
      hitCooldown: 0,
      combo: 0,
      perfects: 0,
      finished: false,
      won: false,
      floaters: [],
      playerY: 0,
      vy: 0,
      jumping: false,
      obstacles: [],
      coinItems: [],
      spawn: 0.9,
      coinSpawn: 0.2,
      shots: 0,
      arrows: [],
      targetX: TARGET.baseX,
      targetY: TARGET.baseY,
      aimX: TARGET.baseX,
      aimY: TARGET.baseY + APPLE_OFFSET,
      power: 0.7,
      aiming: false,
      winAt: null
    };
    particles = [];
    if (stage === 2) resetSuggestedAim();
    updateHud();
    show('play');
    playSound('start');
  }

  // ─────────────────────────────────────────────────────────────
  //  Actions & input
  // ─────────────────────────────────────────────────────────────

  function jump() {
    if (screen !== 'play' || !game || game.stage !== 1 || game.finished || game.jumping) return;
    game.jumping = true;
    game.vy = -555;
    playSound('jump');
    emit(218, 420, '#ffce75', 5);
  }

  function loseHeart(showMiss) {
    if (!game || game.finished || game.hitCooldown > 0 || screen !== 'play') return false;
    game.hitCooldown = 1.35;
    game.hearts = Math.max(0, game.hearts - 1);
    game.combo = 0;
    playSound('hurt');
    emit(218, 400, '#ff557e', 15);
    if (showMiss) toast(tr('miss'));
    updateHud();
    if (game.hearts <= 0) finish(false);
    return true;
  }

  function score(points) {
    if (!game) return;
    game.score += points;
    updateHud();
  }

  function finish(win) {
    if (!game || game.finished || screen === 'result') return;
    game.finished = true;
    game.won = win;
    game.aiming = false;
    pointer.down = false;
    applyResultText(win);
    playSound(win ? 'win' : 'lose');
    show('result');
  }

  function shoot() {
    if (screen !== 'play' || !game || game.stage !== 2 || game.finished || game.winAt !== null) return;
    if (game.arrows.some(arrow => arrow.alive)) return;
    const vector = computeTrajectory(game.aimX, game.aimY);
    game.power = vector.power;
    game.arrows.push({
      x: vector.x,
      y: vector.y,
      vx: vector.vx,
      vy: vector.vy,
      t: vector.t,
      alive: true,
      trail: []
    });
    game.shots++;
    playSound('shoot');
    game.aiming = false;
    pointer.down = false;
  }

  function pointerPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * WORLD_W,
      y: (event.clientY - rect.top) / rect.height * WORLD_H
    };
  }

  canvas.addEventListener('pointerdown', event => {
    if (screen !== 'play' || !game || game.finished) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const p = pointerPos(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;

    if (game.stage === 1) {
      jump();
      return;
    }
    if (game.stage === 2 && game.winAt === null) {
      event.preventDefault();
      game.aiming = true;
      updateAim(p.x, p.y);
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
      }
    }
  });

  canvas.addEventListener('pointermove', event => {
    if (screen !== 'play' || !game || game.stage !== 2 || !game.aiming) return;
    event.preventDefault();
    const p = pointerPos(event);
    pointer.x = p.x;
    pointer.y = p.y;
    updateAim(p.x, p.y);
  });

  function releaseAim(event, shouldShoot) {
    if (!game || game.stage !== 2 || !game.aiming) return;
    if (shouldShoot && screen === 'play' && !game.finished) {
      const p = pointerPos(event);
      updateAim(p.x, p.y);
      shoot();
    } else {
      game.aiming = false;
      pointer.down = false;
    }
  }

  canvas.addEventListener('pointerup', event => releaseAim(event, true));
  canvas.addEventListener('pointercancel', () => {
    if (game) game.aiming = false;
    pointer.down = false;
  });

  window.addEventListener('keydown', event => {
    if (event.code === 'Space') {
      if (screen === 'play' && game) {
        event.preventDefault();
        if (event.repeat) return;
        if (game.stage === 1) jump();
        else shoot();
      } else if (screen === 'intro') {
        event.preventDefault();
        if (!event.repeat) start(selectedStage);
      }
    } else if (event.code === 'Escape') {
      if (screen === 'play') {
        event.preventDefault();
        togglePause();
      } else if (screen === 'pause') {
        event.preventDefault();
        show('play');
      }
    }
  });

  function togglePause() {
    if (!game) return;
    if (screen === 'play' && !game.finished) {
      game.aiming = false;
      pointer.down = false;
      show('pause');
    } else if (screen === 'pause') {
      show('play');
    }
  }

  $('#jumpBtn').addEventListener('pointerdown', event => {
    event.preventDefault();
    jump();
  });

  $('#slower').addEventListener('click', () => {
    if (game && game.stage === 1) game.speed = Math.max(0.65, game.speed - 0.25);
  });

  $('#faster').addEventListener('click', () => {
    if (game && game.stage === 1) game.speed = Math.min(1.55, game.speed + 0.25);
  });

  $('#fireBtn').addEventListener('pointerdown', event => {
    event.preventDefault();
    shoot();
  });

  $('#playBtn').addEventListener('click', () => {
    selectedStage = 1;
    setLanguage();
    show('intro');
  });

  $('#stageSelectBtn').addEventListener('click', () => show('select'));
  $('#backMenu').addEventListener('click', () => show('menu'));

  $('#homeBtn').addEventListener('click', () => {
    if (game) game.aiming = false;
    pointer.down = false;
    if (screen !== 'menu') show('menu');
  });

  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'en' ? 'ar' : 'en';
    setLanguage();
  });

  $('#soundBtn').addEventListener('click', () => {
    muted = !muted;
    $('#soundBtn').textContent = muted ? '♫̸' : '♫';
    if (!muted) playSound('start');
  });

  $('#closeIntro').addEventListener('click', () => show('select'));

  $$('.stage-card').forEach(card => {
    card.addEventListener('click', () => {
      selectedStage = Number(card.dataset.stage);
      $$('.stage-card').forEach(item => item.classList.toggle('active', item === card));
      setLanguage();
      show('intro');
    });
  });

  $('#beginBtn').addEventListener('click', () => start(selectedStage));
  $('#pauseBtn').addEventListener('click', togglePause);
  $('#resumeBtn').addEventListener('click', () => show('play'));
  $('#quitBtn').addEventListener('click', () => show('menu'));
  $('#againBtn').addEventListener('click', () => {
    if (game) start(game.stage);
  });
  $('#resultMenuBtn').addEventListener('click', () => show('menu'));

  function toast(text) {
    const el = $('#toast');
    if (!el) return;
    if (toastAnimation) {
      toastAnimation.cancel();
      toastAnimation = null;
    }
    el.textContent = text;
    if (typeof el.animate !== 'function') return;
    toastAnimation = el.animate([
      { opacity: 0, transform: 'translate(-50%, -30%) scale(.75)' },
      { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.3 },
      { opacity: 0, transform: 'translate(-50%, -70%) scale(1.1)' }
    ], { duration: 950, easing: 'ease-out', fill: 'both' });
    toastAnimation.onfinish = () => {
      el.style.opacity = '0';
      toastAnimation = null;
    };
  }

  // ─────────────────────────────────────────────────────────────
  //  Update loop
  // ─────────────────────────────────────────────────────────────

  function updateStage1(dt) {
    game.time += dt;
    updateFloaters(dt);

    const speed = 245 * game.speed;
    game.spawn -= dt;
    game.coinSpawn -= dt;

    if (game.spawn <= 0) {
      const isRing = Math.random() > 0.24;
      const large = Math.random() > 0.6;
      game.obstacles.push({
        type: isRing ? 'ring' : 'pit',
        x: 1060,
        y: isRing ? 355 : 456,
        r: isRing ? (large ? 53 : 39) : 0,
        size: isRing ? (large ? 'large' : 'small') : 'pit',
        passed: false
      });
      game.spawn = isRing ? 2.05 + Math.random() * 1.15 : 2.35 + Math.random() * 1.2;
    }

    if (game.coinSpawn <= 0) {
      game.coinItems.push({
        x: 1040,
        y: 305 - Math.random() * 80,
        phase: Math.random() * 7,
        got: false
      });
      game.coinSpawn = 1.1 + Math.random() * 1.1;
    }

    for (const obstacle of game.obstacles) {
      obstacle.x -= speed * dt;
      if (obstacle.passed || obstacle.x > 218) continue;
      obstacle.passed = true;

      if (obstacle.type === 'ring') {
        const playerCenter = 421 + game.playerY;
        const dist = Math.abs(playerCenter - obstacle.y);
        if (game.jumping && dist < 33) {
          game.perfects++;
          game.combo++;
          const gain = 500 + game.combo * 100;
          score(gain);
          emit(obstacle.x, obstacle.y, '#ffe48c', 24);
          addFloater(obstacle.x, obstacle.y - 36, `+${gain}`, '#ffe48c');
          playSound('perfect');
          toast(tr('perfect'));
        } else if (game.jumping && dist < obstacle.r - 10) {
          game.combo++;
          const gain = 160 + game.combo * 10;
          score(gain);
          emit(obstacle.x, obstacle.y, '#ffaf6a', 10);
          addFloater(obstacle.x, obstacle.y - 30, `+${gain}`, '#ffc98a');
        } else if (!game.jumping) {
          loseHeart(false);
          if (game.finished) return;
        }
      } else if (obstacle.type === 'pit' && !game.jumping) {
        loseHeart(false);
        if (game.finished) return;
      }
    }

    game.obstacles = game.obstacles.filter(obstacle => obstacle.x > -140);

    for (const coin of game.coinItems) {
      coin.x -= speed * dt;
      coin.phase += dt * 4;
      if (coin.got) continue;
      const coinY = coin.y + Math.sin(coin.phase) * 8;
      if (Math.abs(coin.x - 220) < 36 && Math.abs(coinY - (397 + game.playerY)) < 60) {
        coin.got = true;
        game.coins++;
        game.combo++;
        const gain = 100 + game.combo * 20;
        score(gain);
        playSound('coin');
        emit(coin.x, coinY, '#ffd75f', 8);
        addFloater(coin.x, coinY - 20, `+${gain}`, '#ffd75f');
      }
    }
    game.coinItems = game.coinItems.filter(coin => coin.x > -40 && !coin.got);

    if (game.jumping) {
      game.playerY += game.vy * dt;
      game.vy += 1420 * dt;
      if (game.playerY >= 0) {
        game.playerY = 0;
        game.jumping = false;
        game.vy = 0;
      }
    }

    if (game.time >= STAGE1_DURATION && !game.finished) finish(true);
  }

  // Shortest distance between a point and a line segment — prevents fast
  // arrows from tunnelling through the (small) apple between frames.
  function segmentDistance(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSq = dx * dx + dy * dy;
    let t = lengthSq > 0 ? ((px - x1) * dx + (py - y1) * dy) / lengthSq : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  function hitApple(arrow, appleX, appleY) {
    return segmentDistance(appleX, appleY, arrow.prevX, arrow.prevY, arrow.x, arrow.y) < 24;
  }

  function updateStage2(dt) {
    game.time += dt;
    updateFloaters(dt);

    const target = targetAt(game.time);
    game.targetX = target.x;
    game.targetY = target.y;

    if (game.winAt !== null) {
      if (game.time >= game.winAt) finish(true);
      // Let the arrow trails and celebration particles play out while the
      // winning arrow is already gone; no more input is accepted.
    }

    for (const arrow of game.arrows) {
      if (!arrow.alive) continue;
      arrow.trail.push({ x: arrow.x, y: arrow.y });
      if (arrow.trail.length > 9) arrow.trail.shift();
      arrow.prevX = arrow.x;
      arrow.prevY = arrow.y;
      arrow.x += arrow.vx * dt;
      arrow.y += arrow.vy * dt + 0.5 * GRAVITY * dt * dt;
      arrow.vy += GRAVITY * dt;

      const appleX = game.targetX;
      const appleY = game.targetY + APPLE_OFFSET;

      if (game.winAt === null && hitApple(arrow, appleX, appleY)) {
        arrow.alive = false;
        game.coins += 6;
        score(1600 + Math.max(0, 5 - game.shots) * 350);
        playSound('hit');
        emit(appleX, appleY, '#ff596e', 24);
        emit(appleX, appleY, '#ffdb70', 18);
        addFloater(appleX, appleY - 34, `+${1600 + Math.max(0, 5 - game.shots) * 350}`, '#ffe28a');
        toast(tr('hit'));
        game.aiming = false;
        pointer.down = false;
        game.winAt = game.time + 0.9;
        continue;
      }

      // A shot that brushes the performer is a miss (and ends the arrow).
      const bodyHit = segmentDistance(game.targetX, game.targetY + 10, arrow.prevX, arrow.prevY, arrow.x, arrow.y) < 34;
      const offscreen = arrow.x > 1080 || arrow.y > 640;
      if (game.winAt === null && (bodyHit || offscreen)) {
        arrow.alive = false;
        loseHeart(true);
        if (game.finished) return;
      }
    }

    game.arrows = game.arrows.filter(arrow => arrow.alive);
  }

  function update(dt) {
    clock += dt;
    if (screen !== 'pause') updateParticles(dt);
    if (screen !== 'play' || !game || game.finished) return;

    game.hitCooldown = Math.max(0, game.hitCooldown - dt);
    if (game.stage === 1) updateStage1(dt);
    else updateStage2(dt);
  }

  // ─────────────────────────────────────────────────────────────
  //  Rendering
  // ─────────────────────────────────────────────────────────────

  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, 600);
    g.addColorStop(0, '#211438');
    g.addColorStop(0.52, '#482544');
    g.addColorStop(1, '#24132f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1000, 600);

    // Striped big-top canopy
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1000, 0);
    ctx.lineTo(1000, 180);
    ctx.quadraticCurveTo(500, 245, 0, 180);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#392044';
    ctx.fillRect(0, 0, 1000, 240);
    for (let i = -1; i < 11; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 110, 0);
      ctx.lineTo(i * 110 + 58, 0);
      ctx.lineTo(i * 110 + 190, 215);
      ctx.lineTo(i * 110 + 115, 215);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? 'rgba(255,80,121,.16)' : 'rgba(255,203,113,.11)';
      ctx.fill();
    }
    ctx.restore();

    // Spotlight beams
    for (let i = 0; i < 4; i++) {
      const x = 110 + i * 260 + Math.sin(clock * 0.27 + i) * 19;
      const beam = ctx.createLinearGradient(x, 100, x + 55, 465);
      beam.addColorStop(0, 'rgba(255,223,146,.11)');
      beam.addColorStop(1, 'rgba(255,219,146,0)');
      ctx.beginPath();
      ctx.moveTo(x - 12, 130);
      ctx.lineTo(x + 22, 130);
      ctx.lineTo(x + 155, 480);
      ctx.lineTo(x - 130, 480);
      ctx.fillStyle = beam;
      ctx.fill();
    }

    // Festoon lights
    for (let i = 0; i < 20; i++) {
      const x = i * 53;
      const y = 175 + Math.sin(x / 100) * 18;
      ctx.fillStyle = ['#ffd16c', '#ff7195', '#f9e7b5'][i % 3];
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Animated crowd tiers
    for (let tier = 0; tier < 3; tier++) {
      const y = 352 + tier * 36;
      for (let i = 0; i < 52; i++) {
        const x = i * 21 - 8 + (tier % 2) * 9;
        const headY = y + Math.sin(i * 7 + tier * 3 + clock * 1.6) * 2;
        ctx.fillStyle = ['#e18a74', '#e7b15c', '#a66e9e', '#84a4b7', '#bd7282', '#e9d091'][(i * 13 + tier * 7) % 6];
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(x, headY, 5.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ['#6d3c63', '#824b65', '#43466e', '#8a563d'][i % 4];
        ctx.fillRect(x - 7, headY + 5, 14, 16);
        if ((i + Math.floor(clock * 3)) % 13 === 0) {
          ctx.strokeStyle = '#efb3a3';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, headY + 9);
          ctx.lineTo(x - 4, headY - 5 - Math.sin(clock * 7 + i) * 4);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Arena floor and rope barrier
    const floor = ctx.createLinearGradient(0, 446, 0, 520);
    floor.addColorStop(0, '#6f3b56');
    floor.addColorStop(0.08, '#d88b61');
    floor.addColorStop(0.12, '#8b4b61');
    floor.addColorStop(1, '#40243f');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 446, 1000, 154);
    ctx.strokeStyle = 'rgba(255,218,148,.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 444);
    ctx.lineTo(1000, 444);
    ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const x = i * 61;
      ctx.fillStyle = 'rgba(251,194,112,.26)';
      ctx.fillRect(x, 469, 40, 2);
    }
    const glow = ctx.createRadialGradient(500, 482, 4, 500, 482, 390);
    glow.addColorStop(0, 'rgba(255,167,93,.18)');
    glow.addColorStop(1, 'rgba(255,167,93,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(80, 420, 840, 160);
  }

  function drawLion() {
    const x = 218;
    const y = 424 + (game ? game.playerY : 0);
    const run = Math.sin(clock * 15);
    ctx.save();
    ctx.translate(x, y);
    if (game && game.stage === 1 && game.jumping) ctx.rotate(-0.07);

    // Tail
    ctx.strokeStyle = '#c37735';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-52, -25);
    ctx.quadraticCurveTo(-89, -36 + run * 5, -81, -63 + run * 8);
    ctx.stroke();
    ctx.fillStyle = '#f1a247';
    ctx.beginPath();
    ctx.arc(-82, -65 + run * 8, 8, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    for (let i = 0; i < 4; i++) {
      const lx = -38 + i * 23;
      const off = Math.sin(clock * 15 + i * Math.PI) * 8;
      ctx.strokeStyle = i % 2 ? '#e4a858' : '#f2bd68';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, -17);
      ctx.lineTo(lx + (i % 2 ? off : -off), -4);
      ctx.lineTo(lx + off, 1);
      ctx.stroke();
      ctx.fillStyle = '#51304a';
      ctx.beginPath();
      ctx.ellipse(lx + off, -1, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Body
    const body = ctx.createLinearGradient(-45, -56, 18, -8);
    body.addColorStop(0, '#f7c26e');
    body.addColorStop(1, '#c87b3d');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(-8, -34, 53, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mane
    const mane = ctx.createRadialGradient(31, -53, 8, 32, -48, 39);
    mane.addColorStop(0, '#ffce69');
    mane.addColorStop(0.55, '#c55344');
    mane.addColorStop(1, '#73314f');
    ctx.fillStyle = mane;
    ctx.beginPath();
    ctx.arc(31, -49, 38, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 11; i++) {
      const a = i * Math.PI * 2 / 11;
      ctx.fillStyle = i % 2 ? '#d86649' : '#f3a44e';
      ctx.beginPath();
      ctx.ellipse(31 + Math.cos(a) * 32, -49 + Math.sin(a) * 31, 10, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }

    // Face, ears, eyes, muzzle
    ctx.fillStyle = '#f5c46c';
    ctx.beginPath();
    ctx.arc(42, -52, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#853b54';
    ctx.beginPath();
    ctx.arc(26, -70, 7, 0, Math.PI * 2);
    ctx.arc(50, -70, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd28a';
    ctx.beginPath();
    ctx.arc(26, -70, 3.5, 0, Math.PI * 2);
    ctx.arc(50, -70, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#402239';
    ctx.beginPath();
    ctx.arc(47, -55, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe3af';
    ctx.beginPath();
    ctx.ellipse(53, -43, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#623249';
    ctx.beginPath();
    ctx.arc(56, -47, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#754054';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(59, -41, 4, 0, 1.7);
    ctx.stroke();

    // Saddle
    ctx.fillStyle = '#512e54';
    ctx.beginPath();
    ctx.ellipse(-5, -56, 25, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4bd61';
    ctx.fillRect(-28, -56, 45, 3);

    // Acrobat legs, body, head
    ctx.strokeStyle = '#e9b6c0';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -59);
    ctx.lineTo(-11, -75);
    ctx.lineTo(1, -83);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -59);
    ctx.lineTo(15, -72);
    ctx.stroke();
    ctx.fillStyle = '#ff637f';
    ctx.beginPath();
    ctx.ellipse(0, -80, 8, 13, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#edbd8b';
    ctx.beginPath();
    ctx.arc(2, -97, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#44294c';
    ctx.beginPath();
    ctx.arc(-1, -100, 9, 3.1, 6.1);
    ctx.fill();
    ctx.fillStyle = '#ffdb7c';
    ctx.beginPath();
    ctx.arc(1, -98, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Acrobat arms and star wand
    ctx.strokeStyle = '#edbd8b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-3, -84);
    ctx.lineTo(-19, -97);
    ctx.lineTo(-29, -91);
    ctx.moveTo(3, -85);
    ctx.lineTo(17, -96);
    ctx.lineTo(22, -107);
    ctx.stroke();
    ctx.fillStyle = '#ffdb70';
    ctx.beginPath();
    ctx.arc(23, -111, 3, 0, Math.PI * 2);
    ctx.fill();

    // Collar ornament
    ctx.fillStyle = '#f8d276';
    ctx.beginPath();
    ctx.arc(62, -34, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRing(obstacle) {
    const { x, y, r } = obstacle;
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = '#ff5a40';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 11;
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#ffdf7b');
    g.addColorStop(0.45, '#fa6b45');
    g.addColorStop(1, '#ffb344');
    ctx.strokeStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,244,189,.85)';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.65, r * 0.84, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const a = i * Math.PI * 2 / 11 + clock * 1.4;
      const fx = Math.cos(a) * r * 0.78;
      const fy = Math.sin(a) * r;
      ctx.fillStyle = i % 2 ? '#fff2ac' : '#ff7e43';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5 + Math.sin(clock * 9 + i) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPit(obstacle) {
    const x = obstacle.x;
    ctx.save();
    ctx.fillStyle = '#6f3447';
    ctx.beginPath();
    ctx.ellipse(x, 454, 35, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#242033';
    ctx.beginPath();
    ctx.ellipse(x, 452, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const fx = x - 17 + i * 11;
      const fy = 448 - Math.abs(Math.sin(clock * 7 + i)) * 15;
      ctx.fillStyle = i % 2 ? '#ff6745' : '#ffc55e';
      ctx.shadowColor = '#ff6a37';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(fx - 7, 451);
      ctx.quadraticCurveTo(fx - 8, fy + 8, fx, fy);
      ctx.quadraticCurveTo(fx + 10, fy + 9, fx + 6, 451);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCoin(coin) {
    const y = coin.y + Math.sin(coin.phase) * 8;
    ctx.save();
    ctx.translate(coin.x, y);
    const sx = 0.5 + 0.5 * Math.abs(Math.sin(clock * 3 + coin.phase));
    ctx.scale(sx, 1);
    ctx.shadowColor = '#ffd857';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffc850';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff0a1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff3b2';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', 0, 0);
    ctx.restore();
  }

  function drawArcherScene() {
    const tx = game ? game.targetX : TARGET.baseX;
    const ty = game ? game.targetY : TARGET.baseY;

    // Target stand
    ctx.save();
    ctx.strokeStyle = '#dbab62';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 55);
    ctx.lineTo(tx - 14, 452);
    ctx.moveTo(tx, ty + 55);
    ctx.lineTo(tx + 14, 452);
    ctx.stroke();
    ctx.restore();

    // Target performer with the apple balanced on their head
    ctx.save();
    ctx.translate(tx, ty + 8);
    ctx.fillStyle = '#5d385c';
    ctx.beginPath();
    ctx.ellipse(0, 58, 38, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6aa6a0';
    ctx.beginPath();
    ctx.ellipse(0, 20, 21, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#edc493';
    ctx.beginPath();
    ctx.arc(0, -19, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#402a4d';
    ctx.beginPath();
    ctx.arc(0, -24, 19, 3.15, 6.2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-6, -17, 1.5, 0, Math.PI * 2);
    ctx.arc(6, -17, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9d5c52';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -11, 4, 0.2, 2.8);
    ctx.stroke();

    // Apple (its centre matches the hit point used in updateStage2)
    ctx.fillStyle = '#f4d18c';
    ctx.beginPath();
    ctx.ellipse(0, -64, 8, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = '#ff354b';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ff424e';
    ctx.beginPath();
    ctx.arc(0, -75, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff7b7f';
    ctx.beginPath();
    ctx.ellipse(-4, -80, 3.6, 2.4, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6d3d2f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1, -87);
    ctx.quadraticCurveTo(3, -93, 6, -94);
    ctx.stroke();
    ctx.fillStyle = '#78b76a';
    ctx.beginPath();
    ctx.ellipse(10, -91, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd870';
    ctx.beginPath();
    ctx.arc(3, -78, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Archer at the left
    ctx.save();
    ctx.translate(164, 391);
    ctx.fillStyle = '#704564';
    ctx.beginPath();
    ctx.ellipse(0, 51, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#694f9a';
    ctx.beginPath();
    ctx.ellipse(0, 16, 18, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#edc49a';
    ctx.beginPath();
    ctx.arc(0, -24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#382546';
    ctx.beginPath();
    ctx.arc(0, -28, 15, 3.1, 6.3);
    ctx.fill();
    ctx.strokeStyle = '#edc49a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(7, -1);
    ctx.lineTo(24, -13);
    ctx.stroke();
    ctx.strokeStyle = '#ffdf90';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(23, -32);
    ctx.quadraticCurveTo(41, -3, 23, 21);
    ctx.stroke();
    ctx.strokeStyle = '#f8e2ba';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(23, -32);
    ctx.lineTo(23, 21);
    ctx.stroke();
    ctx.restore();

    // Gallery coins twinkling behind the lane
    for (let i = 0; i < 7; i++) {
      const x = 332 + i * 62;
      const y = 367 - Math.sin((x - 300) / 400 * Math.PI) * 67;
      ctx.save();
      ctx.translate(x, y + Math.sin(clock * 2 + i) * 4);
      ctx.scale(0.85, 1);
      ctx.fillStyle = '#ffc85e';
      ctx.shadowColor = '#ffc85e';
      ctx.shadowBlur = 11;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff3b2';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', 0, 0);
      ctx.restore();
    }
  }

  function drawArrow(arrow) {
    ctx.save();
    if (arrow.trail) {
      arrow.trail.forEach((point, i) => {
        ctx.globalAlpha = (i / (arrow.trail.length + 2)) * 0.5;
        ctx.fillStyle = '#ffd978';
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2 + i * 0.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.globalAlpha = 1;
    ctx.translate(arrow.x, arrow.y);
    ctx.rotate(Math.atan2(arrow.vy, arrow.vx));
    ctx.strokeStyle = '#e8d2b4';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(11, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffe193';
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(8, -4.5);
    ctx.lineTo(8, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ff8c9a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(-18, -4);
    ctx.moveTo(-13, 0);
    ctx.lineTo(-18, 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawAim() {
    if (!game || game.stage !== 2 || game.finished || game.winAt !== null) return;
    const vector = computeTrajectory(game.aimX, game.aimY);
    ctx.save();
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = vector.reachable ? 'rgba(255,223,144,.72)' : 'rgba(255,150,150,.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vector.x, vector.y);
    for (let i = 1; i <= 36; i++) {
      const t = i * 0.055;
      const px = vector.x + vector.vx * t;
      const py = vector.y + vector.vy * t + 0.5 * GRAVITY * t * t;
      if (px > 1060 || py > 640) break;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    if (vector.reachable) {
      const pulse = 1 + Math.sin(clock * 6) * 0.12;
      ctx.strokeStyle = '#ffe28a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(game.aimX, game.aimY, 9 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,226,138,.85)';
      ctx.beginPath();
      ctx.arc(game.aimX, game.aimY, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,226,138,.45)';
      ctx.beginPath();
      ctx.moveTo(game.aimX - 14, game.aimY);
      ctx.lineTo(game.aimX - 6, game.aimY);
      ctx.moveTo(game.aimX + 6, game.aimY);
      ctx.lineTo(game.aimX + 14, game.aimY);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFloaters() {
    if (!game || !game.floaters) return;
    for (const f of game.floaters) {
      const alpha = clamp(f.life / f.max, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = f.color;
      ctx.font = '700 21px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#2b123b';
      ctx.shadowBlur = 8;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const ratio = Math.max(0, p.life / p.max);
      ctx.globalAlpha = ratio;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * Math.max(0.3, ratio), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  function draw() {
    ctx.save();
    ctx.setTransform(canvas.width / WORLD_W, 0, 0, canvas.height / WORLD_H, 0, 0);
    drawBg();

    const stage2Scene = game && game.stage === 2 && ['play', 'pause', 'result'].includes(screen);
    if (stage2Scene) {
      drawArcherScene();
      drawAim();
      if (game.arrows) game.arrows.filter(arrow => arrow.alive).forEach(drawArrow);
      drawFloaters();
    } else {
      if (game && game.stage === 1) {
        game.obstacles.forEach(obstacle => (obstacle.type === 'ring' ? drawRing(obstacle) : drawPit(obstacle)));
        game.coinItems.forEach(drawCoin);
        drawFloaters();
      }
      drawLion();
    }

    drawParticles();

    // Foreground arena trim
    ctx.fillStyle = 'rgba(255,197,112,.22)';
    ctx.fillRect(0, 520, 1000, 2);
    for (let i = 0; i < 21; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,210,130,.16)' : 'rgba(255,112,144,.16)';
      ctx.fillRect(i * 50, 540, 25, 2);
    }
    ctx.restore();
  }

  let frameId = 0;
  function frame(now) {
    const dt = Math.min(0.04, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    draw();
    frameId = requestAnimationFrame(frame);
  }

  setLanguage();
  show('menu');
  frameId = requestAnimationFrame(frame);
})();
