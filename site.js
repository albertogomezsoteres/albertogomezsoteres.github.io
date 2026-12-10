{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // Section titles draw their rule the first time each section comes into view.
  const lit = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('lit'); lit.unobserve(e.target); }
  }), { rootMargin: '0px 0px -20% 0px' });
  setTimeout(() => document.querySelectorAll('main section').forEach(s => lit.observe(s)), reduce ? 0 : 600);

  // Copy the email address, with a short confirmation on the button.
  const copyBtn = document.getElementById('copy');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const label = copyBtn.querySelector('span');
    try {
      await navigator.clipboard.writeText('alberto.gomezsoteres@duke.edu');
      copyBtn.dataset.done = ''; label.textContent = 'Copied';
    } catch { label.textContent = 'Select to copy'; }
    clearTimeout(copyBtn._t);
    copyBtn._t = setTimeout(() => { delete copyBtn.dataset.done; label.textContent = 'Copy'; }, 2000);
  });

  // Local time in Durham, for the footer.
  const clock = document.getElementById('clock');
  const tick = () => {
    try {
      clock.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date());
    } catch { clock.textContent = ''; }
  };
  tick(); setInterval(tick, 30000);
}
