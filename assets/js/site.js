// Bible Quint: header (Topics panel, phone menu) and the reading bar.
(() => {
  const html = document.documentElement;
  const header = document.querySelector('.site-header');
  const panel = document.getElementById('topics-panel');
  if (!header || !panel) return;

  const topicsBtn = header.querySelector('[data-open="topics"]');
  const menuBtn = header.querySelector('[data-open="menu"]');
  const openers = [topicsBtn, menuBtn].filter(Boolean);
  const phone = window.matchMedia('(width <= 760px)');
  let opener = null;

  const isOpen = () => !panel.hidden;

  function open(btn) {
    panel.hidden = false;
    opener = btn;
    openers.forEach(b => b.setAttribute('aria-expanded', String(b === btn)));
    if (phone.matches) html.classList.add('menu-open');
  }

  function close(returnFocus) {
    if (!isOpen()) return;
    panel.hidden = true;
    html.classList.remove('menu-open');
    openers.forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (returnFocus && opener) opener.focus();
    opener = null;
  }

  openers.forEach(btn => btn.addEventListener('click', () => {
    if (isOpen() && opener === btn) close(false);
    else open(btn);
  }));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) close(true);
  });

  // Close when the reader clicks anywhere outside the menu box (the opener buttons toggle it themselves)
  document.addEventListener('pointerdown', e => {
    if (isOpen() && !panel.contains(e.target) && !openers.some(b => b.contains(e.target))) close(false);
  });
  header.addEventListener('focusout', e => {
    if (isOpen() && !phone.matches && e.relatedTarget && !header.contains(e.relatedTarget)) close(false);
  });

  // Phone menu: keep Tab inside the header while the full-screen menu is open
  header.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !isOpen() || !phone.matches) return;
    const items = [...header.querySelectorAll('a[href], button, input')].filter(el => el.offsetParent !== null);
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  phone.addEventListener('change', () => close(false));

  // Phone menu: open a hub row to see its studies
  panel.querySelectorAll('.hub-tile__toggle').forEach(btn => btn.addEventListener('click', () => {
    const tile = btn.closest('.hub-tile');
    const on = tile.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(on));
  }));

  // Reading bar on study pages
  const bar = header.querySelector('.progress');
  const article = document.querySelector('[data-reading]');
  if (bar && article) {
    let ticking = false;
    const update = () => {
      const r = article.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const done = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      bar.style.setProperty('--read', done.toFixed(4));
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
})();

// Home: a different verse each day, and question cards that turn over
(() => {
  document.documentElement.classList.add('js');

  const words = [...document.querySelectorAll('.today__item')];
  if (words.length) {
    const d = new Date();
    const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    words.forEach((el, i) => { el.hidden = i !== day % words.length; });
  }

  // Opening headline: the two words change together, and the reader can pause them
  const swaps = [...document.querySelectorAll('.swap')].map(el => [...el.children]);
  const toggle = document.querySelector('[data-swap-toggle]');
  if (swaps.length && toggle) {
    let i = 0, timer = null, paused = false;
    const step = () => {
      const next = (i + 1) % swaps[0].length;
      swaps.forEach(words => {
        words.forEach(w => w.classList.remove('is-out'));
        words[i].classList.replace('is-on', 'is-out');
        words[next].classList.add('is-on');
      });
      i = next;
    };
    const run = () => {
      clearInterval(timer);
      timer = paused || document.hidden ? null : setInterval(step, 3200);
    };
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      paused = !paused;
      toggle.textContent = paused ? 'Play the words' : 'Pause the words';
      run();
    });
    document.addEventListener('visibilitychange', run);
    run();
  }

  document.querySelectorAll('.q-card').forEach(card => {
    const front = card.querySelector('.q-card__front');
    const back = card.querySelector('.q-card__back');
    const turn = card.querySelector('.q-card__turn');
    const set = (turned, focus) => {
      card.classList.toggle('is-turned', turned);
      turn.setAttribute('aria-expanded', String(turned));
      front.inert = turned;
      back.inert = !turned;
      if (focus) (turned ? back : turn).focus({ preventScroll: true });
    };
    set(false, false);
    turn.addEventListener('click', () => set(true, true));
    card.querySelector('.q-card__return').addEventListener('click', () => set(false, true));
    back.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); set(false, true); } });
  });
})();
