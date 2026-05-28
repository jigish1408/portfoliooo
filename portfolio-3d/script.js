/* ====================================================
   NEXUS PORTFOLIO - MAIN SCRIPT
   Three.js + Scroll Animations + Interactions
   ==================================================== */

'use strict';

/* ─── LOADER ─────────────────────────────────────── */
(function initLoader() {
  const bar     = document.getElementById('loader-bar');
  const pct     = document.getElementById('loader-percent');
  const loader  = document.getElementById('loader');
  let progress  = 0;

  const interval = setInterval(() => {
    const step = Math.random() * 12 + 3;
    progress = Math.min(progress + step, 100);
    bar.style.width    = progress + '%';
    pct.textContent    = Math.floor(progress) + '%';

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        startApp();
      }, 400);
    }
  }, 90);
})();

/* ─── THREE.JS BACKGROUND ────────────────────────── */
function initThree() {
  const canvas   = document.getElementById('bg-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 4;

  /* ── Star field ── */
  const starGeo = new THREE.BufferGeometry();
  const starCount = 3500;
  const starPos   = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPos[i] = (Math.random() - 0.5) * 60;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));

  const starMat = new THREE.PointsMaterial({
    color: 0x00f5ff,
    size: 0.05,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ── Secondary star layer (purple) ── */
  const starGeo2  = new THREE.BufferGeometry();
  const starPos2  = new Float32Array(1500 * 3);
  for (let i = 0; i < 1500 * 3; i++) {
    starPos2[i] = (Math.random() - 0.5) * 40;
  }
  starGeo2.setAttribute('position', new THREE.BufferAttribute(starPos2, 3));
  const starMat2 = new THREE.PointsMaterial({ color: 0x7b2fff, size: 0.04, transparent: true, opacity: 0.5 });
  const stars2   = new THREE.Points(starGeo2, starMat2);
  scene.add(stars2);

  /* ── Floating torus ── */
  const torusGeo = new THREE.TorusGeometry(1.6, 0.008, 16, 200);
  const torusMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.15 });
  const torus    = new THREE.Mesh(torusGeo, torusMat);
  torus.rotation.x = Math.PI / 2.5;
  scene.add(torus);

  const torusGeo2 = new THREE.TorusGeometry(2.4, 0.006, 16, 200);
  const torusMat2 = new THREE.MeshBasicMaterial({ color: 0x7b2fff, transparent: true, opacity: 0.1 });
  const torus2    = new THREE.Mesh(torusGeo2, torusMat2);
  torus2.rotation.x = Math.PI / 3;
  torus2.rotation.z = Math.PI / 5;
  scene.add(torus2);

  /* ── Icosahedron wireframe ── */
  const icoGeo = new THREE.IcosahedronGeometry(1.1, 1);
  const icoMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: true, transparent: true, opacity: 0.06 });
  const ico    = new THREE.Mesh(icoGeo, icoMat);
  ico.position.set(3.5, 0.5, -2);
  scene.add(ico);

  /* ── Floating particles (large glowing dots) ── */
  const partGeo  = new THREE.BufferGeometry();
  const partCount = 80;
  const partPos   = new Float32Array(partCount * 3);
  for (let i = 0; i < partCount; i++) {
    partPos[i * 3]     = (Math.random() - 0.5) * 20;
    partPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    partPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
  const partMat = new THREE.PointsMaterial({ color: 0xff2d9b, size: 0.15, transparent: true, opacity: 0.3 });
  const parts   = new THREE.Points(partGeo, partMat);
  scene.add(parts);

  /* ── Grid plane ── */
  const gridHelper = new THREE.GridHelper(30, 40, 0x00f5ff, 0x00f5ff);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity     = 0.025;
  gridHelper.position.y = -3.5;
  scene.add(gridHelper);

  /* ── Mouse parallax ── */
  const mouse = { x: 0, y: 0 };
  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ── Scroll camera offset ── */
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; });

  /* ── Resize ── */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ── Animate ── */
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    /* Smooth mouse follow */
    targetX += (mouse.x - targetX) * 0.04;
    targetY += (mouse.y - targetY) * 0.04;

    /* Rotate star fields */
    stars.rotation.y  = t * 0.015;
    stars.rotation.x  = t * 0.008;
    stars2.rotation.y = -t * 0.01;

    /* Camera parallax */
    camera.position.x = targetX * 0.6;
    camera.position.y = -targetY * 0.4 - (scrollY * 0.0008);
    camera.lookAt(0, -scrollY * 0.0006, 0);

    /* Torus rotate */
    torus.rotation.z  = t * 0.12;
    torus2.rotation.z = -t * 0.08;
    torus2.rotation.y = t * 0.05;

    /* Icosahedron */
    ico.rotation.x = t * 0.3;
    ico.rotation.y = t * 0.2;

    /* Pink particles drift */
    parts.rotation.y = t * 0.04;
    parts.rotation.x = Math.sin(t * 0.2) * 0.1;

    /* Pulsing opacity */
    starMat.opacity  = 0.55 + Math.sin(t * 0.5) * 0.15;
    starMat2.opacity = 0.35 + Math.cos(t * 0.4) * 0.15;

    renderer.render(scene, camera);
  }
  animate();
}

/* ─── CUSTOM CURSOR ──────────────────────────────── */
function initCursor() {
  const dot      = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');

  let fx = 0, fy = 0;

  document.addEventListener('mousemove', (e) => {
    dot.style.left = e.clientX + 'px';
    dot.style.top  = e.clientY + 'px';
    fx += (e.clientX - fx) * 0.12;
    fy += (e.clientY - fy) * 0.12;
    follower.style.left = e.clientX + 'px';
    follower.style.top  = e.clientY + 'px';
  });

  /* Smooth follower via rAF */
  let mx = 0, my = 0;
  document.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
  (function followLoop() {
    requestAnimationFrame(followLoop);
    fx += (mx - fx) * 0.1;
    fy += (my - fy) * 0.1;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
  })();

  /* Hover states */
  document.querySelectorAll('a, button, .project-card, .fact-item, .contact-item, .filter-btn, .skill-category').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('hover'); follower.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('hover'); follower.classList.remove('hover'); });
  });
}

/* ─── SCROLL PROGRESS ────────────────────────────── */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
    bar.style.width = (pct * 100) + '%';
  }, { passive: true });
}

/* ─── NAV SCROLL BEHAVIOUR ───────────────────────── */
function initNav() {
  const nav   = document.getElementById('nav');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);

    /* Active link tracking */
    const sections = document.querySelectorAll('.section');
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 200) current = sec.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });
  }, { passive: true });
}

/* ─── COUNTER ANIMATION ──────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 2000;
  const start    = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.floor(ease * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target + '+';
  }
  requestAnimationFrame(step);
}

/* ─── INTERSECTION OBSERVER (Scroll Reveal) ──────── */
function initScrollReveal() {
  /* Add reveal class to elements */
  document.querySelectorAll('.section-header, .about-content, .about-visual, .fact-item, .skill-category, .project-card, .contact-info, .contact-form-wrap, .footer').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('revealed');

      /* Skill bars */
      entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });

      /* Counters */
      entry.target.querySelectorAll('.stat-num').forEach(el => animateCounter(el));

      io.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal, .hero-stats').forEach(el => io.observe(el));

  /* Skill bars specifically */
  const skillObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
      skillObs.unobserve(entry.target);
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.skill-category').forEach(el => skillObs.observe(el));

  /* Hero stats counter */
  const statsObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.stat-num').forEach(el => animateCounter(el));
      statsObs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.hero-stats').forEach(el => statsObs.observe(el));
}

/* ─── 3D CARD TILT (About card) ─────────────────── */
function initTilt() {
  const card = document.getElementById('about-card');
  if (!card) return;

  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);
    const dy     = (e.clientY - cy) / (rect.height / 2);
    const rotateX = -dy * 14;
    const rotateY =  dx * 14;
    card.querySelector('.about-card-inner').style.transform =
      `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.querySelector('.about-card-inner').style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

/* ─── PROJECT FILTER ─────────────────────────────── */
function initProjectFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const cats = card.dataset.category || '';
        const show = filter === 'all' || cats.includes(filter);
        if (show) {
          card.style.display = '';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = ''; }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.9)';
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });

  /* Project card 3D tilt */
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const dx   = (e.clientX - rect.left) / rect.width  - 0.5;
      const dy   = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-dy * 8}deg) rotateY(${dx * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ─── CONTACT FORM ───────────────────────────────── */
function initContactForm() {
  const form    = document.getElementById('contact-form');
  const btn     = document.getElementById('submit-btn');
  const loader  = document.getElementById('form-loader');
  const success = document.getElementById('form-success');
  const btnText = btn.querySelector('.btn-text');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    btnText.style.display = 'none';
    loader.style.display  = 'inline';
    btn.disabled = true;

    const formData = new FormData(form);

    fetch('https://formspree.io/f/xykvowyr', {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json'
      }
    }).then(response => {
      if (response.ok) {
        loader.style.display  = 'none';
        success.style.display = 'block';
        success.innerHTML = '<span>✓ MESSAGE SENT SUCCESSFULLY</span>';
        success.style.color = 'var(--green)';
        success.style.borderColor = 'var(--green)';
        form.reset();
        btn.disabled = false;
        btnText.style.display = 'inline';
        setTimeout(() => { success.style.display = 'none'; }, 5000);
      } else {
        throw new Error('Network response was not ok');
      }
    }).catch(error => {
      loader.style.display  = 'none';
      success.style.display = 'block';
      success.innerHTML = '<span>✗ FAILED TO SEND. TRY AGAIN.</span>';
      success.style.color = 'var(--pink)';
      success.style.borderColor = 'var(--pink)';
      btn.disabled = false;
      btnText.style.display = 'inline';
      setTimeout(() => { success.style.display = 'none'; }, 5000);
    });
  });

  /* Input glow effects */
  document.querySelectorAll('.form-field input, .form-field textarea').forEach(inp => {
    inp.addEventListener('focus', () => {
      inp.closest('.form-field').querySelector('.field-line').style.width = '100%';
    });
    inp.addEventListener('blur', () => {
      if (!inp.value) inp.closest('.form-field').querySelector('.field-line').style.width = '0';
    });
  });
}

/* ─── GLITCH TEXT EFFECT ─────────────────────────── */
function initGlitch() {
  const glitchEls = document.querySelectorAll('.glitch');
  glitchEls.forEach(el => {
    setInterval(() => {
      if (Math.random() > 0.92) {
        el.style.textShadow = `${Math.random() * 4 - 2}px 0 #ff2d9b, ${Math.random() * -4}px 0 #00f5ff`;
        setTimeout(() => { el.style.textShadow = ''; }, 80);
      }
    }, 200);
  });
}

/* ─── SMOOTH SCROLL ──────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ─── PARALLAX SECTIONS ──────────────────────────── */
function initParallax() {
  const heroContent = document.querySelector('.hero-content');
  const heroVisual  = document.querySelector('.hero-visual');

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (heroContent) heroContent.style.transform = `translateY(${sy * 0.25}px)`;
    if (heroVisual)  heroVisual.style.transform  = `translateY(${-50 + sy * 0.15}%) `;
  }, { passive: true });
}

/* ─── TYPING EFFECT (hero subtitle) ─────────────── */
function initTyping() {
  const el       = document.querySelector('.hero-subtitle');
  if (!el) return;
  const text     = el.textContent;
  el.textContent = '';
  el.style.opacity = 1;
  let i = 0;

  setTimeout(() => {
    const iv = setInterval(() => {
      el.textContent += text[i++];
      if (i >= text.length) clearInterval(iv);
    }, 45);
  }, 1400);
}

/* ─── SCANLINE HOVER on PROJECT CARDS ───────────── */
function initCardScanlines() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const y    = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--scan-y', y + '%');
    });
  });
}

/* ─── ORBIT POSITIONING FIX ──────────────────────── */
function positionOrbitItems() {
  const orbit1 = document.querySelector('.orbit-1');
  const orbit2 = document.querySelector('.orbit-2');

  function placeItems(orbitEl, radius) {
    const items = orbitEl.querySelectorAll('.orbit-item');
    const n     = items.length;
    items.forEach((item, i) => {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      item.style.position  = 'absolute';
      item.style.left      = `calc(50% + ${x}px)`;
      item.style.top       = `calc(50% + ${y}px)`;
      item.style.transform = 'translate(-50%, -50%)';
    });
  }

  if (orbit1) placeItems(orbit1, 90);
  if (orbit2) placeItems(orbit2, 155);
}

/* ─── NEON PULSE on SECTION NUMS ────────────────── */
function initSectionNums() {
  document.querySelectorAll('.section-num').forEach(el => {
    setInterval(() => {
      el.style.textShadow = `0 0 ${8 + Math.random() * 10}px #00f5ff`;
    }, 800);
  });
}

/* ─── SCROLL INDICATOR HIDE ──────────────────────── */
function initScrollIndicator() {
  const indicator = document.getElementById('scroll-indicator');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 100) indicator.style.opacity = '0';
    else indicator.style.opacity = '1';
  }, { passive: true });
}

/* ─── MAIN ENTRY ─────────────────────────────────── */
function startApp() {
  initThree();
  initCursor();
  initScrollProgress();
  initNav();
  initScrollReveal();
  initTilt();
  initProjectFilter();
  initContactForm();
  initGlitch();
  initSmoothScroll();
  initParallax();
  initTyping();
  initCardScanlines();
  positionOrbitItems();
  initSectionNums();
  initScrollIndicator();

  /* Animate skill bars immediately visible on load */
  document.querySelectorAll('.skill-bar-fill').forEach(bar => {
    bar.style.transition = 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1) 0.3s';
  });

  console.log('%c[NEXUS] Portfolio initialized ✓', 'color:#00f5ff; font-family:monospace; font-size:14px; font-weight:bold;');
}
