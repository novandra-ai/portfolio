/* Novandra AI Labs — interactions */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Header: scroll state + section-aware light/dark ---------- */
  const header = document.getElementById('site-header');

  function sectionIsLight(section) {
    return getComputedStyle(section).backgroundColor === 'rgb(247, 243, 238)';
  }

  function updateHeader() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);

    const probeY = header.offsetHeight / 2 + 4;
    let onLight = false;
    for (const section of document.querySelectorAll('.section')) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) {
        onLight = sectionIsLight(section);
        break;
      }
    }
    header.classList.toggle('is-light', onLight && y > 10);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader);

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  navToggle.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ---------- Split text (word-by-word reveal) ---------- */
  function splitText(el) {
    let i = 0;
    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (part === '') return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const word = document.createElement('span');
            word.className = 'word';
            const inner = document.createElement('span');
            inner.className = 'word-inner';
            inner.style.setProperty('--i', i++);
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(walk);
      }
    }
    Array.from(el.childNodes).forEach(walk);
  }
  document.querySelectorAll('[data-split]').forEach(splitText);

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('is-visible'), (i % 6) * 70);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.getElementById('progress-bar');
  function updateProgress() {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  /* ---------- Section index + active nav link ---------- */
  const trackedSections = Array.from(document.querySelectorAll('main > section[id]'));
  const sectionIndexEl = document.getElementById('section-index');
  const sectionIndexCurrent = sectionIndexEl.querySelector('.section-index-current');
  const sectionIndexFill = document.getElementById('section-index-fill');
  const sectionIndexTotal = sectionIndexEl.querySelector('.section-index-total');
  sectionIndexTotal.setAttribute('data-total', String(trackedSections.length).padStart(2, '0'));
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));

  function updateSectionIndex() {
    const probeY = window.innerHeight * 0.4;
    let activeIdx = 0;
    trackedSections.forEach((section, i) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom >= probeY) activeIdx = i;
    });
    const active = trackedSections[activeIdx];
    sectionIndexCurrent.textContent = String(activeIdx + 1).padStart(2, '0');
    sectionIndexFill.style.width = `${((activeIdx + 1) / trackedSections.length) * 100}%`;
    sectionIndexEl.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    sectionIndexEl.classList.toggle('is-light', active ? sectionIsLight(active) : false);

    navLinks.forEach(link => {
      link.classList.toggle('is-active', link.dataset.target === active?.id);
    });
  }
  updateSectionIndex();
  window.addEventListener('scroll', updateSectionIndex, { passive: true });
  window.addEventListener('resize', updateSectionIndex);

  /* ---------- Custom cursor ---------- */
  if (isFinePointer && !prefersReducedMotion) {
    document.documentElement.classList.add('has-cursor');
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let mx = 0, my = 0, rx = 0, ry = 0;

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });

    function ringTick() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(ringTick);
    }
    ringTick();

    const hoverTargets = 'a, button, input, textarea, [data-tilt], .value-toggle';
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest(hoverTargets)) ring.classList.add('is-active');
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest(hoverTargets)) ring.classList.remove('is-active');
    });
    document.addEventListener('pointerleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('pointerenter', () => {
      dot.style.opacity = '';
      ring.style.opacity = '';
    });
  }

  /* ---------- Ambient background canvas ---------- */
  const canvas = document.getElementById('bg-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr;
    let particles = [];
    const COLORS = ['rgba(255,91,46,0.55)', 'rgba(218,212,203,0.35)'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(60, Math.floor((w * h) / 26000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        c: COLORS[Math.random() > 0.82 ? 0 : 1],
      }));
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    tick();
  }

  /* ---------- Hero parallax (subtle, pointer-driven) ---------- */
  const heroSymbol = document.getElementById('hero-symbol');
  const hero = document.getElementById('hero');
  if (heroSymbol && hero && !prefersReducedMotion && isFinePointer) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      heroSymbol.style.transform = `translateY(calc(-50% + ${relY * -16}px)) translateX(${relX * -16}px)`;
    });
    hero.addEventListener('pointerleave', () => {
      heroSymbol.style.transform = 'translateY(-50%)';
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach(btn => {
      btn.style.transition = 'transform 0.3s var(--ease, ease)';
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate(${relX * 0.25}px, ${relY * 0.35}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ---------- 3D tilt cards ---------- */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.style.transition = 'transform 0.4s var(--ease, ease)';
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${relY * -7}deg) rotateY(${relX * 9}deg) translateY(-6px) translateZ(4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Value card accordion ---------- */
  document.querySelectorAll('.value-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
    });
  });

  /* ---------- Contact form: friendly inline confirmation ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');
      if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        e.preventDefault();
        return;
      }
      // mailto submission proceeds via the form's own action/enctype.
    });
  }
})();
