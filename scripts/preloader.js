(function(){
  const root = document.getElementById('game-preloader');
  if(!root) return;
  const bar = document.getElementById('loader-progress-bar');
  const percentEl = document.getElementById('loader-percent');
  const statusEl = document.getElementById('loader-status');
  const tipEl = document.getElementById('loader-tip');

  const TIMEOUT_MS = 10000;
  const images = [
    ['assets/images/game_logo.jpg', 'CHARGEMENT DU LOGO...'],
    ['assets/images/title_bg.jpg', 'CHARGEMENT DE L\u2019ÉCRAN TITRE...'],
    ['assets/images/imagesstadium_base_wide.jpg.jpg', 'CHARGEMENT DES TEXTURES DU STADE...'],
    ['assets/images/logos_batch_1.jpg', 'DÉCOUPAGE DES LOGOS D\u2019ÉQUIPES (1/2)...'],
    ['assets/images/logos_batch_2.jpg', 'DÉCOUPAGE DES LOGOS D\u2019ÉQUIPES (2/2)...'],
    ['assets/images/ui_sprites.jpg', 'CHARGEMENT DES PLANCHES DE SPRITES...'],
    ['assets/images/flags_pennant.jpg', 'ACCROCHAGE DES FANIONS DU PUBLIC...'],
    ['assets/images/flags_square.jpg', 'ACCROCHAGE DES BANNIÈRES DU PUBLIC...'],
    ['assets/images/ui-icons.svg', 'CHARGEMENT DES ICÔNES...']
  ];
  // Unités de progression : images + polices + catalogues JSON + scripts (reportés par loader.js)
  const SCRIPT_UNITS = 16;
  const total = images.length + 1 + 1 + SCRIPT_UNITS;
  const tips = [
    'Utilisez le Play Action après plusieurs courses réussies pour surprendre les safeties adverses.',
    'Sur 3e & Court, une défense Bear Front ou Eight-Man Box verrouille l\u2019axe central.',
    'Gardez vos temps morts pour la fin de mi-temps : arrêter le chrono vaut un drive entier.',
    'Face à un blitz, une passe rapide ou un screen neutralise la pression sur votre quarterback.',
    'Sur 4e & 1 en territoire adverse, une course sur l\u2019axe est souvent plus rentable qu\u2019un field goal.',
    'Alternez course et passe : une défense qui anticipe votre jeu est une défense difficile à battre.'
  ];

  let done = 0;
  let finished = false;
  let target = 0;

  const render = label => {
    const pct = Math.min(100, Math.round(done / total * 100));
    target = Math.max(target, pct);
    bar.style.width = target + '%';
    percentEl.textContent = target + '%';
    if(label) statusEl.textContent = label;
  };
  const tick = label => {
    if(finished) return;
    done = Math.min(total, done + 1);
    render(label);
    if(done >= total) finish();
  };

  function finish(){
    if(finished) return;
    finished = true;
    clearTimeout(safety);
    clearInterval(tipTimer);
    done = total;
    render('PRÊT POUR LE KICKOFF !');
    // Laisse au titre le temps de détourer son logo pour éviter tout clignotement
    const start = performance.now();
    const waitTitle = () => {
      const logo = document.querySelector('.title-game-logo');
      if(!logo || logo.classList.contains('is-ready') || performance.now() - start > 1200) return reveal();
      requestAnimationFrame(waitTitle);
    };
    setTimeout(waitTitle, 350);
  }
  function reveal(){
    root.classList.add('is-done');
    setTimeout(() => root.remove(), 500);
  }

  const showTip = () => {
    const tip = tips[tipIndex];
    tipIndex = (tipIndex + 1) % tips.length;
    tipEl.innerHTML = '';
    const label = document.createElement('b');
    label.textContent = 'ASTUCE :';
    tipEl.append(label, document.createTextNode(tip));
  };
  let tipIndex = Math.floor(Math.random() * tips.length);
  showTip();
  const tipTimer = setInterval(() => {
    tipEl.classList.add('is-swapping');
    setTimeout(() => { showTip(); tipEl.classList.remove('is-swapping'); }, 250);
  }, 2500);

  const safety = setTimeout(finish, TIMEOUT_MS);

  const loadImage = ([src, label]) => new Promise(resolve => {
    if(src.endsWith('.svg')){
      fetch(src).catch(() => {}).then(() => { tick(label); resolve(); });
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => { tick(label); resolve(); });
    };
    img.onerror = () => { tick(label); resolve(); };
    img.src = src;
  });
  images.forEach(loadImage);

  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.catch(() => {}).then(() => tick('CHARGEMENT DES POLICES...'));

  // API utilisée par loader.js pour reporter l'initialisation réelle des données et scripts.
  window.GamePreloader = { tick, finish, units: { scripts: SCRIPT_UNITS } };
})();
