const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const hasGsap = !!window.gsap;
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
let lang = 'en';

/* ---------- Intro: ketik nama -> lingkaran avatar -> halaman ---------- */
const intro = $('#intro');
function finishIntro() { intro.remove(); pageIn($('.page.on').id.slice(5)); }
if (!hasGsap) intro.remove();
else {
  const name = 'Okan Barden Vernando', n = { i: 0 };
  const tl = gsap.timeline({ onComplete: finishIntro });
  tl.from('#intro .bar', { y: 30, opacity: 0, duration: .4 })
    .to(n, { i: name.length, duration: 1.4, ease: 'none', onUpdate: () => $('#typed').textContent = name.slice(0, Math.round(n.i)) })
    .to('#intro .bar', { scale: 1.15, duration: .4, ease: 'back.out(3)' }, '+=.3')
    .to(intro, { opacity: 0, duration: .45 }, '+=.3');
  intro.onclick = () => tl.progress(1);
}

/* ---------- Animasi per halaman ---------- */
function heroIn() {
  if (!hasGsap || !$('#page-home').classList.contains('on')) return;
  gsap.fromTo('.hero-text > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .14, ease: 'power3.out' });
  gsap.fromTo('.orb > .tile', { scale: 0 }, { scale: 1, duration: .7, stagger: .06, ease: 'back.out(1.8)' });
  gsap.fromTo('mark', { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: .9, delay: .9, ease: 'power2.inOut' });
}
function pageIn(name) {
  if (!hasGsap) return;
  if (name === 'home') { if (!$('#intro')) heroIn(); }
  if (name === 'meet') {
    gsap.fromTo('.intro-me > div > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .08, ease: 'power3.out' });
    gsap.fromTo('.portrait.big', { x: 60, opacity: 0, rotate: 4 }, { x: 0, opacity: 1, rotate: 0, duration: 1, ease: 'power3.out' });
  }
  if (name === 'lab') {
    gsap.fromTo('.folder', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)' });
    // logo keluar dari folder, tampil sebentar, lalu masuk lagi
    gsap.killTweensOf('.sheet');
    gsap.timeline({ delay: .3 })
      .fromTo('.sheet', { y: 105 }, { y: 0, duration: .7, stagger: .1, ease: 'back.out(2)' })
      .to('.sheet', { y: 105, duration: .6, stagger: .08, ease: 'back.in(1.4)' }, '+=1.6');
  }
}

/* ---------- Halaman: #home, #meet, #lab ---------- */
function route() {
  const hash = location.hash.slice(1);
  const name = ['meet', 'lab'].includes(hash) ? hash : 'home';
  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'page-' + name));
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === name));
  scrollTo(0, 0);
  pageIn(name);
  if (hasGsap) ScrollTrigger.refresh();
}
addEventListener('hashchange', route); route();

/* ---------- Kartu melayang mengelilingi judul ---------- */
const orbs = $$('.orb'), ring = $('.ring');
function spin() {
  if (!ring.offsetParent) return;
  const t = performance.now(), W = ring.clientWidth, H = ring.clientHeight;
  const rx = Math.min(W * .43, 560), ry = Math.min(H * .41, 330);
  orbs.forEach((o, i) => {
    const a = i / orbs.length * Math.PI * 2 + t / 14000;
    const depth = (1 - Math.sin(a)) / 2;
    const side = W < 700 && Math.abs(Math.sin(a)) < .5; // di HP, redupkan yang menabrak teks
    o.style.transform = `translate(${Math.cos(a) * rx}px, ${Math.sin(a) * ry}px) rotate(${Math.cos(a) * 14}deg) scale(${.75 + depth * .3})`;
    o.style.filter = `blur(${(1 - depth) * 4}px)`;
    o.style.opacity = side ? .12 : .35 + depth * .65;
  });
}
if (hasGsap) gsap.ticker.add(spin); else spin();

/* ---------- Animasi saat di-scroll ---------- */
if (hasGsap) {
  const up = (targets, trigger) => gsap.from(targets, { y: 50, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger, start: 'top 85%' } });
  $$('.reveal').forEach(el => up(el.children, el));
  $$('.group').forEach(g => gsap.from($$('.work', g), { y: 60, scale: .85, opacity: 0, duration: .7, stagger: .1, ease: 'back.out(1.6)', scrollTrigger: { trigger: g, start: 'top 85%' } }));
  $$('.block').forEach(b => up(b.children, b));
  $$('.tools').forEach(t => gsap.from($$('figure', t), { scale: 0, rotate: -20, duration: .6, stagger: .1, ease: 'back.out(2)', scrollTrigger: { trigger: t, start: 'top 90%' } }));
}

/* ---------- Menu samping Profil ---------- */
const side = $$('aside button');
side.forEach(b => b.onclick = () => $('#' + b.dataset.to).scrollIntoView({ behavior: 'smooth' }));
addEventListener('scroll', () => {
  let cur = side[0];
  side.forEach(b => { if ($('#' + b.dataset.to).getBoundingClientRect().top < 200) cur = b; });
  side.forEach(b => b.classList.toggle('on', b === cur));
}, { passive: true });

/* ---------- Filter karya ---------- */
$$('#filters button').forEach(b => b.onclick = () => {
  $$('#filters button').forEach(x => x.classList.toggle('on', x === b));
  $$('.group').forEach(g => g.hidden = b.dataset.f !== 'all' && g.dataset.group !== b.dataset.f);
  if (hasGsap) {
    ScrollTrigger.refresh();
    gsap.fromTo('.group:not([hidden]) .work', { scale: .85, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: .5, stagger: .05, ease: 'back.out(1.7)', overwrite: true });
  }
});
/* ---------- Folder -> pop-up semua logo web ---------- */
const logos = $('#logos'), collab = $('#collab');
function openPop(d) {
  d.showModal();
  if (hasGsap) gsap.fromTo(d, { scale: .6, y: 60, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: .5, ease: 'back.out(1.7)' });
}
$('.folder').onclick = () => {
  const items = $$('.work').map(work => {
    const item = document.createElement('a'), art = $('.thumb > *', work).cloneNode(true), link = work.getAttribute('href');
    art.removeAttribute('style');
    art.classList.remove('contain', 'left');
    if (link !== '#') { item.href = link; item.target = '_blank'; item.rel = 'noopener'; }
    else item.onclick = () => { logos.close(); work.click(); };
    item.append(art, $('h3', work).textContent);
    return item;
  });
  $('.logo-grid').replaceChildren(...items);
  openPop(logos);
  logos.scrollTop = 0;
  if (hasGsap) gsap.fromTo(items, { scale: 0, rotate: -10 }, { scale: 1, rotate: 0, duration: .5, delay: .1, stagger: .05, ease: 'back.out(1.8)' });
};

/* ---------- Ikon kontak -> pop-up kolaborasi ---------- */
$$('a.social').forEach(a => a.onclick = e => {
  e.preventDefault();
  $('img', collab).src = $('img', a).getAttribute('src');
  $('p', collab).textContent = a.dataset.name + ' · ' + a.dataset.user;
  $('.btn', collab).href = a.href;
  openPop(collab);
});
const openContact = () => {
  openPop($('#about-me'));
  if (hasGsap) gsap.fromTo('#about-me .contacts li', { scale: 0 }, { scale: 1, duration: .5, delay: .2, stagger: .08, ease: 'back.out(2)' });
};
$('#open-contact').onclick = openContact;
$$('a.hello').forEach(a => a.onclick = e => { e.preventDefault(); openContact(); });
$$('.skills button').forEach(b => b.onclick = () => {
  $('#service h3').textContent = $('span', b).textContent;
  $('#service p').textContent = $('.desc', b).textContent;
  openPop($('#service'));
});
$$('#logos, #collab, #about-me, #service').forEach(d => {
  $('.pill', d).onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
});
$('#collab .btn').addEventListener('click', () => collab.close());

/* ---------- Pop-up setiap logo / karya ---------- */
const modal = $('#modal');
$$('.work').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const link = a.getAttribute('href'), site = link !== '#';
  const art = $('.thumb > *', a).cloneNode(true);
  art.removeAttribute('style');
  $('.m-art', modal).replaceChildren(art);
  $('h3', modal).textContent = $('h3', a).textContent;
  $('p', modal).textContent = site ? $('p', a).textContent : a.dataset[lang === 'en' ? 'descEn' : 'descId'];
  const go = $('.m-act a', modal);
  go.style.visibility = site ? 'visible' : 'hidden';
  go.href = link;
  go.textContent = $('em', a).textContent;
  modal.showModal();
  if (hasGsap) {
    gsap.fromTo(modal, { scale: .6, y: 60, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: .5, ease: 'back.out(1.7)' });
    gsap.fromTo(art, { scale: 1.4, rotate: -6 }, { scale: 1, rotate: 0, duration: .7, ease: 'power3.out' });
  }
}));
$('.close', modal).onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };

/* ---------- Gelap / terang ---------- */
const themeBtn = $('#theme'), root = document.documentElement;
const icon = () => themeBtn.textContent = root.classList.contains('dark') ? '☀️' : '🌙';
icon();
themeBtn.onclick = () => {
  const dark = root.classList.toggle('dark');
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  icon();
  if (hasGsap) gsap.fromTo(themeBtn, { rotate: -180, scale: .4 }, { rotate: 0, scale: 1, duration: .6, ease: 'back.out(2)' });
};

/* ---------- Bahasa EN / ID ---------- */
const texts = $$('[data-id]');
texts.forEach(el => el.dataset.en = el.innerHTML);
function setLang(l) {
  lang = l;
  texts.forEach(el => el.innerHTML = el.dataset[l]);
  root.lang = l;
  $('#lang').textContent = l === 'en' ? 'ID' : 'EN';
  try { localStorage.setItem('lang', l); } catch (e) {}
}
$('#lang').onclick = () => setLang(lang === 'en' ? 'id' : 'en');
try { if (localStorage.getItem('lang') === 'id') setLang('id'); } catch (e) {}

/* ---------- Kartu foto interaktif: miring 3D, kilau, dan balik ---------- */
(() => {
  const card = $('.idcard'), flip = $('.flip'), tilt = $('.tilt');
  let back = false;
  const turn = () => {
    back = !back;
    if (hasGsap) {
      gsap.to(flip, { rotationY: back ? 180 : 0, duration: .9, ease: 'back.out(1.3)' });
      gsap.fromTo(flip, { scale: 1 }, { scale: 1.06, duration: .25, yoyo: true, repeat: 1 });
    } else flip.style.transform = back ? 'rotateY(180deg)' : '';
  };
  flip.addEventListener('click', e => { if (!e.target.closest('a')) turn(); });
  flip.addEventListener('keydown', e => {
    if (e.target === flip && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); turn(); }
  });
  if (!hasGsap) return;
  const rx = gsap.quickTo(tilt, 'rotationX', { duration: .5, ease: 'power3.out' });
  const ry = gsap.quickTo(tilt, 'rotationY', { duration: .5, ease: 'power3.out' });
  card.addEventListener('pointermove', e => {
    const r = flip.getBoundingClientRect();
    const x = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width);
    const y = gsap.utils.clamp(0, 1, (e.clientY - r.top) / r.height);
    ry((x - .5) * 22); rx((.5 - y) * 16);
    $$('.glare', card).forEach(g => { g.style.setProperty('--x', x * 100 + '%'); g.style.setProperty('--y', y * 100 + '%'); });
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(ev => card.addEventListener(ev, () => { rx(0); ry(0); }));
  gsap.to(tilt, { y: -10, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }); // melayang pelan
})();
