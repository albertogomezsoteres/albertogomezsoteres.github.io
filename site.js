{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Left rail: highlight the section currently in view.
  const links = [...document.querySelectorAll('.toc a')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const setOn = id => links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setOn(e.target.id); });
  }, { rootMargin: '-35% 0px -60% 0px' });
  secs.forEach(s => s && spy.observe(s));
  addEventListener('scroll', () => {
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) setOn(secs[secs.length - 1].id);
  }, { passive: true });

  // Cards ease in the first time they scroll into view, a beat apart within each list.
  const rev = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children];
    e.target.style.transitionDelay = (reduce ? 0 : Math.min(sibs.indexOf(e.target), 3) * 70) + 'ms';
    e.target.classList.add('seen');
    setTimeout(() => { e.target.style.transitionDelay = ''; }, 1200);
    rev.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  setTimeout(() => document.querySelectorAll('.reveal').forEach(el => rev.observe(el)), reduce ? 0 : 750);

  // Pointer light: one wash on the page, and a softer one inside the hovered card.
  if (fine && !reduce) {
    const spot = document.querySelector('.spot');
    let raf = 0, x = 0, y = 0;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => {
        spot.style.setProperty('--x', x + 'px'); spot.style.setProperty('--y', y + 'px');
        spot.classList.add('on'); raf = 0;
      });
    }, { passive: true });
    document.addEventListener('pointerleave', () => spot.classList.remove('on'));
    document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  }

  // Local time in Durham, for the footer.
  const clock = document.getElementById('clock');
  const tick = () => {
    try {
      clock.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date());
    } catch { clock.textContent = ''; }
  };
  tick(); setInterval(tick, 30000);
}
