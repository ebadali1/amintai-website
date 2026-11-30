{
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const WA = '923203482411';
const waLink = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const isDesk = () => window.innerWidth > 1024;

/* ---------- split headings into masked words ---------- */
$$('.split').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span></span>`).join(' ');
});

/* ---------- WhatsApp shortcuts ---------- */
$$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!RM && window.Lenis) {
  lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  if (hasGSAP) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
}
const scrollToEl = target => {
  const el = typeof target === 'string' ? $(target) : target; if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 }); else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
};
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const el = $(id); if (!el) return; e.preventDefault(); closeMenu(); scrollToEl(el);
}));

/* ---------- menu ---------- */
const burger = $('.nav__burger');
function closeMenu(){ document.documentElement.classList.remove('menu-open'); burger.setAttribute('aria-expanded','false'); $('.menu').setAttribute('aria-hidden','true'); lenis && lenis.start(); }
burger.addEventListener('click', () => {
  const open = !document.documentElement.classList.contains('menu-open');
  document.documentElement.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open)); $('.menu').setAttribute('aria-hidden', String(!open));
  if (lenis) open ? lenis.stop() : lenis.start();
});

/* ---------- nav state + progress ---------- */
const nav = $('.nav'); let lastY = 0;
const onScroll = y => {
  nav.classList.toggle('is-solid', y > 60);
  nav.classList.toggle('is-hidden', y > 500 && y > lastY && !document.documentElement.classList.contains('menu-open'));
  lastY = y;
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress i').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
};
if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

/* ---------- hero slider ---------- */
const slides = $$('.hero__slide'), bars = $$('.hero__bars i'); let cur = 0, timer;
const show = i => {
  slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
  bars.forEach((b, k) => { b.classList.remove('is-run'); b.classList.toggle('is-done', k < i); });
  void bars[i].offsetWidth; bars[i].classList.add('is-run');
  $('.hero__count b').textContent = String(i + 1).padStart(2, '0');
  $('.hero__caption').textContent = slides[i].dataset.caption;
  cur = i;
};
const startSlider = () => { show(0); if (RM) return; timer = setInterval(() => show((cur + 1) % slides.length), 6000); };
bars.forEach((b, i) => b.addEventListener('click', () => { clearInterval(timer); show(i); timer = setInterval(() => show((cur + 1) % slides.length), 6000); }));

/* ---------- cursor + magnetic ---------- */
if (FINE && !RM) {
  const c = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), lab = $('.cursor__ring em');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('mousemove', e => { c.classList.add('is-live'); mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
  const loop = () => { rx += (mx - rx) * .16; ry += (my - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); }; loop();
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('a,button,[data-hover],.acc__panel,.projects__list li,.day,.chip');
    const l = e.target.closest('[data-cursor]');
    c.classList.toggle('is-hover', !!t && !l);
    c.classList.toggle('is-label', !!l); if (l) lab.textContent = l.dataset.cursor;
  });
  $$('.magnetic').forEach(m => {
    m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; m.style.transform = `translate(${x * .22}px,${y * .3}px)`; });
    m.addEventListener('mouseleave', () => { m.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; m.style.transform = ''; setTimeout(() => m.style.transition = '', 600); });
  });
}

/* ---------- projects ---------- */
const plist = $$('.projects__list li'), pcards = $$('.pcard'), pdots = $$('.projects__dots i'); let pcur = 0;
const setProject = i => {
  if (i === pcur) return;
  const prev = pcards[pcur]; prev.classList.add('is-leaving'); prev.classList.remove('is-active');
  setTimeout(() => prev.classList.remove('is-leaving'), 1100);
  pcards[i].classList.add('is-active');
  plist.forEach((l, k) => l.classList.toggle('is-active', k === i));
  pdots.forEach((d, k) => d.classList.toggle('is-active', k === i));
  pcur = i;
};

/* ---------- accordion ---------- */
if (!FINE) $$('.hint').forEach(h => h.textContent = 'Tap a panel to explore →');
const panels = $$('.acc__panel');
const openPanel = p => panels.forEach(x => x.classList.toggle('is-open', x === p));
panels.forEach(p => { p.addEventListener('click', () => openPanel(p)); p.addEventListener('mouseenter', () => { if (isDesk()) openPanel(p); }); });

/* ---------- booking ---------- */
const days = $('.days'); const D = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
{ const out = []; const d = new Date(); d.setDate(d.getDate() + 1);
  while (out.length < 6) { if (d.getDay() !== 0) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
  days.innerHTML = out.map((x, i) => `<button type="button" class="day${i ? '' : ' is-on'}" role="radio" aria-checked="${i ? 'false' : 'true'}" data-date="${x.toDateString()}"><small>${D[x.getDay()]}</small><b>${String(x.getDate()).padStart(2,'0')}</b></button>`).join('');
}
const radio = group => group.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [...group.children].forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', String(x === b)); }); });
radio(days); radio($('.times'));
const form = $('.form'); const err = $('.form__err'); const toast = $('.toast');
const showToast = m => { toast.textContent = m; toast.classList.add('is-on'); setTimeout(() => toast.classList.remove('is-on'), 4200); };
form.addEventListener('submit', e => {
  e.preventDefault(); err.textContent = '';
  const F = form.elements; const name = F['name'].value.trim(), phone = F['phone'].value.trim();
  F['name'].classList.toggle('is-bad', !name); F['phone'].classList.toggle('is-bad', phone.replace(/\D/g,'').length < 10);
  if (!name || phone.replace(/\D/g,'').length < 10) { err.textContent = 'Please add your name and a phone number we can reach you on.'; return; }
  const day = $('.day.is-on', form), time = $('.chip.is-on', form);
  const msg = `Hello Amin Tai Builders, I would like to book a model apartment visit at Roshan City.\nName: ${name}\nPhone: ${phone}\nPreferred day: ${day ? day.dataset.date : ''}\nPreferred time: ${time ? time.textContent : ''}\nInterested in: ${F['unit'].value}`;
  const box = document.createElement('div'); box.className = 'form__done';
  box.innerHTML = `<h3>Almost done, ${name.replace(/[<&>"']/g,'').split(' ')[0]}.</h3><p>Send your request on WhatsApp and an advisor will confirm your visit time.</p>`;
  const a = document.createElement('a'); a.className = 'btn btn--gold btn--block'; a.href = waLink(msg); a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = '<span>Send request on WhatsApp</span><svg viewBox="0 0 22 10"><path d="M0 5H20M16 1l4.5 4L16 9"/></svg>';
  const back = document.createElement('button'); back.type = 'button'; back.className = 'form__back'; back.textContent = 'Edit details';
  back.onclick = () => { box.remove(); form.classList.remove('is-done'); };
  box.append(a, back); form.appendChild(box); form.classList.add('is-done');
  a.addEventListener('click', () => showToast('Opening WhatsApp. An advisor will confirm your visit.'));
});

/* ---------- motion (GSAP) ---------- */
const intro = () => {
  document.body.classList.remove('is-loading');
  startSlider();
};
if (!hasGSAP || RM) {
  $('.loader').remove(); intro();
  $$('.count').forEach(c => c.textContent = c.dataset.to);
  plist.forEach((l, i) => l.addEventListener('click', () => setProject(i)));
} else {
  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add('is-loading');
  nav.classList.add('is-pre');
  // preloader
  const tl = gsap.timeline();
  const cnt = { v: 0 };
  tl.to('.loader__logo', { opacity: 1, y: 0, duration: .9, ease: 'power3.out' })
    .to('.loader__line i', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, '<.1')
    .to(cnt, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => $('.loader__count').textContent = Math.round(cnt.v) }, '<')
    .to('.loader__tag', { opacity: 1, duration: .6 }, '-=.6')
    .to('.loader__inner', { opacity: 0, y: -20, duration: .5, ease: 'power2.in' }, '+=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut', onStart: intro, onComplete: () => $('.loader').remove() })
    .from('.hero__slide.is-active', { scale: 1.25, duration: 2.2, ease: 'expo.out' }, '<')
    .call(() => nav.classList.remove('is-pre'), null, '<.35')
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.2, stagger: .12, ease: 'expo.out' }, '<.1')
    .from('.hero .reveal-up', { y: 30, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out' }, '<.25')
    .from('.hero__pager, .hero__cue', { opacity: 0, duration: 1 }, '<.2');

  // hero parallax
  gsap.to('.hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content, .hero__foot', { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true } });

  // split + reveal
  $$('.split').forEach(el => gsap.from($$('.w > span', el), { yPercent: 110, duration: 1.1, stagger: .045, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } }));
  $$('.reveal-up').filter(el => !el.closest('.hero')).forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('.label').forEach(el => gsap.from(el.children, { opacity: 0, x: -14, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  // marquee: velocity aware
  const track = $('.marquee__track'); track.innerHTML += track.innerHTML;
  const mq = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ onUpdate: s => { const v = s.getVelocity() / 300; gsap.to(mq, { timeScale: (s.direction === -1 ? -1 : 1) * (1 + Math.min(Math.abs(v), 5)), duration: .3, overwrite: true }); gsap.to(mq, { timeScale: s.direction === -1 ? -1 : 1, duration: 1.2, delay: .3 }); } });

  // heritage
  gsap.to('.heritage__wm', { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.heritage', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.year-img', { backgroundPosition: '50% 0%' }, { backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: '.year-img', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.year-img', { clipPath: 'inset(0 100% 0 0)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.year-img', start: 'top 80%' } });
  $$('.count').forEach(c => { const o = { v: 0 }; gsap.to(o, { v: +c.dataset.to, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' }, onUpdate: () => c.textContent = Math.round(o.v) }); });
  gsap.from('.stat', { y: 40, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1025px)', () => {
    // projects pinned: scroll drives the active project
    const st = ScrollTrigger.create({ trigger: '.projects', start: 'top top', end: '+=180%', pin: '.projects__pin', scrub: true,
      onUpdate: s => setProject(Math.min(2, Math.floor(s.progress * 3))) });
    const handlers = plist.map((l, i) => { const h = () => { const y = st.start + (st.end - st.start) * (i / 3 + .05); lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); }; l.addEventListener('click', h); return h; });
    // apartment horizontal
    const tr = $('.apartment__track');
    const dist = () => tr.scrollWidth - innerWidth;
    gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.apartment', start: 'top top', end: () => '+=' + dist(), pin: '.apartment__pin', scrub: 1, invalidateOnRefresh: true,
      onUpdate: s => $('.apartment__progress i').style.transform = `scaleX(${s.progress})` } });
    $$('.room').forEach(r => gsap.fromTo($('.room__img', r), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.apartment', start: 'top top', end: () => '+=' + dist(), scrub: true } }));
    return () => plist.forEach((l, i) => l.removeEventListener('click', handlers[i]));
  });
  mm.add('(max-width: 1024px)', () => {
    const hs = plist.map((l, i) => { const h = () => setProject(i); l.addEventListener('click', h); return h; });
    return () => plist.forEach((l, i) => l.removeEventListener('click', hs[i]));
  });

  // building: frame opens to full bleed, image parallax
  gsap.to('.building__frame', { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.building', start: 'top 85%', end: 'top 15%', scrub: true } });
  gsap.fromTo('.building__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.building', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.acc__panel', { y: 60, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.acc', start: 'top 85%' } });
  gsap.fromTo('.book__bg', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.circle', { scale: .4, opacity: 0, rotate: -90, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.closing', start: 'top 75%' } });
  gsap.fromTo('.footer__big', { xPercent: 8 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
}
}
