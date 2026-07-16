(function () {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const header = document.querySelector('.site-header');

  if (menuButton && nav) {
    menuButton.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('menu-open', isOpen);
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
        menuButton.focus();
      }
    });
  }

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(function (link) {
    const target = link.getAttribute('href');
    if (target === currentFile) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  const year = document.querySelector('[data-year]');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    document.querySelectorAll('video[autoplay]').forEach(function (video) {
      video.pause();
      video.removeAttribute('autoplay');
    });
  }
  if (!reduceMotion) {
    document.querySelectorAll('.display-title, .page-title, .section-title, .footer-title').forEach(function (heading) {
      const label = heading.textContent.trim();
      const fragment = document.createDocumentFragment();
      heading.setAttribute('aria-label', label);
      label.split(' ').filter(Boolean).forEach(function (word, index) {
        const span = document.createElement('span');
        span.className = 'text-word';
        span.setAttribute('aria-hidden', 'true');
        span.style.setProperty('--word-index', index);
        span.textContent = word + ' ';
        fragment.appendChild(span);
      });
      heading.replaceChildren(fragment);
      if (!heading.closest('[data-reveal]')) heading.classList.add('text-animated');
    });
  }
  const movingImages = document.querySelectorAll('.media-panel img');
  const pageHero = document.querySelector('.page-hero');

  if (!reduceMotion && (movingImages.length || pageHero)) {
    let ticking = false;
    const updateParallax = function () {
      movingImages.forEach(function (image) {
        const rect = image.parentElement.getBoundingClientRect();
        const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
        image.style.setProperty('--parallax-y', Math.max(-18, Math.min(18, offset * -0.035)) + 'px');
      });
      if (pageHero) {
        pageHero.style.setProperty('--hero-parallax', Math.max(-16, Math.min(16, window.scrollY * 0.055)) + 'px');
      }
      ticking = false;
    };
    const requestParallax = function () {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    };
    updateParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
  }

  let scrollTicking = false;
  const updateScrollUI = function () {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (header) {
      header.style.setProperty('--scroll-progress', Math.min(1, Math.max(0, progress)));
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    }
    scrollTicking = false;
  };

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();
})();
