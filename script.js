/* =====================================================
   夏商 · 水产品数字展示
   交互脚本
   ===================================================== */

(function () {
  'use strict';

  // ============ Loader ============
  const loader = document.getElementById('loader');
  function hideLoader() {
    if (loader) loader.classList.add('hidden');
  }
  if (loader) {
    window.addEventListener('load', () => setTimeout(hideLoader, 1000));
    // Fallback: hide after 3s max even if some resources fail
    setTimeout(hideLoader, 3000);
  }

  // ============ Custom Cursor ============
  const cursor = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursorFollower');
  if (cursor && cursorFollower && window.innerWidth > 1024) {
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top = mouseY + 'px';
    });
    function animateFollower() {
      followerX += (mouseX - followerX) * 0.15;
      followerY += (mouseY - followerY) * 0.15;
      cursorFollower.style.left = followerX + 'px';
      cursorFollower.style.top = followerY + 'px';
      requestAnimationFrame(animateFollower);
    }
    animateFollower();
    document.querySelectorAll('a, button, .photo-card, .bento-item, .step-card, .hex-card, .ex-card, .platform-item').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        cursorFollower.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        cursorFollower.classList.remove('hover');
      });
    });
  }

  // ============ Navigation ============
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.querySelector('.nav-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('mobile-open');
      document.body.classList.toggle('menu-open');
    });
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('mobile-open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  // ============ Reveal on Scroll ============
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => {
    revealObserver.observe(el);
  });

  // ============ Number Counter ============
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        if (isNaN(target)) return;
        const duration = 1800;
        const start = performance.now();
        const isLarge = target > 1000;
        const format = (n) => isLarge ? Math.floor(n).toLocaleString() : Math.floor(n);
        function tick(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = format(target * eased);
          if (t < 1) requestAnimationFrame(tick);
          else el.textContent = format(target);
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('[data-count]').forEach(el => {
    counterObserver.observe(el);
  });

  // ============ Hero Canvas (Particle Network) ============
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let particles = [];
    let w, h;
    function resize() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      w = heroCanvas.width = rect.width * window.devicePixelRatio;
      h = heroCanvas.height = rect.height * window.devicePixelRatio;
      heroCanvas.style.width = rect.width + 'px';
      heroCanvas.style.height = rect.height + 'px';
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      const cw = rect.width, ch = rect.height;
      particles = [];
      const count = Math.min(60, Math.floor((cw * ch) / 18000));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          r: Math.random() * 1.6 + 0.6,
          a: Math.random() * 0.4 + 0.2
        });
      }
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      const rect = heroCanvas.getBoundingClientRect();
      const cw = rect.width, ch = rect.height;
      ctx.clearRect(0, 0, cw, ch);
      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > cw) p.vx *= -1;
        if (p.y < 0 || p.y > ch) p.vy *= -1;
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 15000) {
            const a = (1 - d2 / 15000) * 0.18;
            ctx.strokeStyle = `rgba(79, 195, 247, ${a})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  // ============ Hero Bubbles ============
  const heroBubbles = document.getElementById('heroBubbles');
  if (heroBubbles) {
    for (let i = 0; i < 18; i++) {
      const b = document.createElement('span');
      b.className = 'bubble';
      const size = Math.random() * 30 + 8;
      b.style.width = size + 'px';
      b.style.height = size + 'px';
      b.style.left = Math.random() * 100 + '%';
      b.style.animationDuration = (12 + Math.random() * 8) + 's';
      b.style.animationDelay = Math.random() * 8 + 's';
      heroBubbles.appendChild(b);
    }
  }

  // ============ Cold Section Snow ============
  const coldSnow = document.getElementById('coldSnow');
  if (coldSnow) {
    const ctx = coldSnow.getContext('2d');
    let flakes = [];
    let cw, ch;
    function resizeSnow() {
      const rect = coldSnow.parentElement.getBoundingClientRect();
      cw = coldSnow.width = rect.width * window.devicePixelRatio;
      ch = coldSnow.height = rect.height * window.devicePixelRatio;
      coldSnow.style.width = rect.width + 'px';
      coldSnow.style.height = rect.height + 'px';
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      const w0 = rect.width, h0 = rect.height;
      flakes = [];
      for (let i = 0; i < 50; i++) {
        flakes.push({
          x: Math.random() * w0,
          y: Math.random() * h0,
          r: Math.random() * 2 + 0.5,
          vy: Math.random() * 0.5 + 0.2,
          vx: (Math.random() - 0.5) * 0.3,
          a: Math.random() * 0.5 + 0.3
        });
      }
    }
    resizeSnow();
    window.addEventListener('resize', resizeSnow);
    function drawSnow() {
      const rect = coldSnow.getBoundingClientRect();
      const w0 = rect.width, h0 = rect.height;
      ctx.clearRect(0, 0, w0, h0);
      flakes.forEach(f => {
        f.y += f.vy; f.x += f.vx;
        if (f.y > h0) { f.y = -5; f.x = Math.random() * w0; }
        if (f.x < 0 || f.x > w0) f.vx *= -1;
        ctx.fillStyle = `rgba(179, 229, 252, ${f.a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(drawSnow);
    }
    drawSnow();
  }

  // ============ Trace Timeline Progress ============
  const traceProgress = document.getElementById('traceProgress');
  const traceTimeline = document.querySelector('.trace-timeline');
  if (traceProgress && traceTimeline) {
    const traceObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const rect = traceTimeline.getBoundingClientRect();
          const vh = window.innerHeight;
          const offset = Math.max(0, vh * 0.5 - rect.top);
          const total = rect.height;
          const percent = Math.min(100, Math.max(0, (offset / total) * 100));
          traceProgress.style.height = percent + '%';
        }
      });
    }, { threshold: [0, 0.1, 0.5, 1] });
    traceObserver.observe(traceTimeline);
  }

  // ============ Smooth anchor scroll ============
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = 70;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ============ Lightbox ============
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  if (lightbox && lightboxImg && lightboxClose) {
    document.querySelectorAll('.photo-card').forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const inner = card.querySelector('.photo-inner');
        const cap = card.querySelector('.cap-title');
        const date = card.querySelector('.cap-date');
        if (inner) {
          const bg = inner.style.backgroundImage;
          const url = bg.replace(/^url\(['"]?/, '').replace(/['"]?\)$/, '');
          lightboxImg.src = url;
        }
        if (lightboxCaption) {
          lightboxCaption.innerHTML = (date ? `<span>${date.textContent}</span> · ` : '') + (cap ? cap.textContent : '');
        }
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });
    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });
  }

  // ============ Active nav highlight ============
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu a');

  // ============ Page Side Nav (上/下章翻页) ============
  const pagenav = document.getElementById('pagenav');
  const pagenavLinks = pagenav ? pagenav.querySelectorAll('a[href^="#"]') : [];
  const pagenavItems = pagenav ? Array.from(pagenavLinks).map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean) : [];
  const pagenavPrev = document.getElementById('pagenavPrev');
  const pagenavNext = document.getElementById('pagenavNext');

  function setActiveNav() {
    const scrollY = window.scrollY + 120;
    let current = '';
    let currentIndex = -1;
    sections.forEach((sec, i) => {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const bottom = top + sec.offsetHeight;
      if (top <= scrollY && bottom > scrollY) {
        current = sec.id;
        currentIndex = i;
      }
    });
    navLinks.forEach(link => {
      link.style.color = '';
      link.style.background = '';
      if (link.getAttribute('href') === '#' + current) {
        link.style.color = '#fff';
        link.style.background = 'var(--primary)';
      }
    });

    // Pagenav: 高亮当前章节 + 标记已读
    if (pagenav) {
      pagenavLinks.forEach((link, i) => {
        const targetId = link.getAttribute('href').slice(1);
        link.classList.toggle('is-active', targetId === current);
        link.classList.toggle('is-passed', currentIndex > i);
      });
      // 边界禁用上下按钮
      if (pagenavPrev) {
        const atTop = currentIndex <= 0;
        pagenavPrev.disabled = atTop;
        pagenavPrev.setAttribute('aria-disabled', atTop ? 'true' : 'false');
      }
      if (pagenavNext) {
        const atBottom = currentIndex < 0 || currentIndex >= pagenavItems.length - 1;
        pagenavNext.disabled = atBottom;
        pagenavNext.setAttribute('aria-disabled', atBottom ? 'true' : 'false');
      }
      // 首屏不显示，滚过 hero 才显示
      const heroEl = document.getElementById('hero');
      if (heroEl) {
        const pastHero = window.scrollY > heroEl.offsetHeight * 0.5;
        pagenav.classList.toggle('is-visible', pastHero);
      } else {
        pagenav.classList.add('is-visible');
      }
    }
  }
  window.addEventListener('scroll', setActiveNav);

  // Pagenav 上下章按钮跳转
  function gotoSection(direction) {
    if (pagenavItems.length === 0) return;
    const scrollY = window.scrollY + 120;
    let currentIndex = -1;
    pagenavItems.forEach((sec, i) => {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const bottom = top + sec.offsetHeight;
      if (top <= scrollY && bottom > scrollY) {
        currentIndex = i;
      }
    });
    let targetIndex = currentIndex + direction;
    if (targetIndex < 0) targetIndex = 0;
    if (targetIndex > pagenavItems.length - 1) targetIndex = pagenavItems.length - 1;
    const target = pagenavItems[targetIndex];
    if (target) {
      const offset = 70;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }
  if (pagenavPrev) pagenavPrev.addEventListener('click', () => gotoSection(-1));
  if (pagenavNext) pagenavNext.addEventListener('click', () => gotoSection(1));

  // 键盘快捷键：↑ / ↓ 上下章，Home / End 首尾
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowUp' && (e.altKey || e.ctrlKey || e.metaKey)) { gotoSection(-1); e.preventDefault(); }
    if (e.key === 'ArrowDown' && (e.altKey || e.ctrlKey || e.metaKey)) { gotoSection(1); e.preventDefault(); }
  });
  setActiveNav();

  // ============ Back to Top ============
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ============ Subtle parallax for visual frame ============
  const visualFrame = document.querySelector('.visual-frame');
  if (visualFrame) {
    window.addEventListener('scroll', () => {
      const rect = visualFrame.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (rect.top - window.innerHeight / 2) * 0.04;
        visualFrame.style.transform = `rotate(${-2 + offset}deg)`;
      }
    });
  }

  // ============ Arrival image carousel ============
  (function initArrivalCarousel() {
    const carousel = document.getElementById('arrivalCarousel');
    if (!carousel) return;

    const slides = carousel.querySelectorAll('.visual-slide');
    const dots = document.querySelectorAll('.visual-dot');
    const prevBtn = carousel.parentElement.querySelector('.visual-arrow-prev');
    const nextBtn = carousel.parentElement.querySelector('.visual-arrow-next');
    const captionNum = carousel.querySelector('.visual-caption-num');
    const captionText = carousel.querySelector('.visual-caption-text');
    const total = slides.length;
    let current = 0;
    let timer = null;

    const captions = [
      '夏商水产集团总部',
      '',
      '',
      ''
    ];

    function goTo(index) {
      slides[current].classList.remove('is-active');
      if (dots[current]) dots[current].classList.remove('is-active');
      current = (index + total) % total;
      slides[current].classList.add('is-active');
      if (dots[current]) dots[current].classList.add('is-active');
      if (captionNum) captionNum.textContent = `0${current + 1} / 0${total}`;
      if (captionText) captionText.textContent = captions[current] || '';
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => goTo(current + 1), 4000);
    }
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.dataset.index, 10) || 0;
        goTo(idx);
        startAuto();
      });
    });

    // Pause on hover
    const frame = carousel.parentElement;
    frame.addEventListener('mouseenter', stopAuto);
    frame.addEventListener('mouseleave', startAuto);

    // Touch swipe
    let touchStartX = 0;
    frame.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
      stopAuto();
    }, { passive: true });
    frame.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx > 0 ? current - 1 : current + 1);
      }
      startAuto();
    }, { passive: true });

    startAuto();
  })();

})();