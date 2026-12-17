document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopNavLinks = document.querySelectorAll('.nav-link');
  const parallaxEls = document.querySelectorAll('.parallax-el');

  // 1. Sticky Header Scroll Effect
  const handleScroll = () => {
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Toggle
  const toggleMobileMenu = (forceClose = false) => {
    const isOpen = forceClose ? false : !mobileMenu.classList.contains('is-open');
    mobileMenu.classList.toggle('is-open', isOpen);
    hamburgerBtn.classList.toggle('is-active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  };

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });

    // Close menu when clicking a link
    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => toggleMobileMenu(true));
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (
        mobileMenu.classList.contains('is-open') &&
        !mobileMenu.contains(e.target) &&
        !hamburgerBtn.contains(e.target)
      ) {
        toggleMobileMenu(true);
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        toggleMobileMenu(true);
      }
    });
  }

  // 3. Active Nav Link Highlighting
  const setActiveLink = (clickedLink, group) => {
    group.forEach((link) => link.classList.remove('active'));
    clickedLink.classList.add('active');
  };

  desktopNavLinks.forEach((link) => {
    link.addEventListener('click', () => setActiveLink(link, desktopNavLinks));
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => setActiveLink(link, mobileNavLinks));
  });

  // 4. Subtle 60 FPS Mouse Parallax for Hero Visuals (Desktop only)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion && window.innerWidth > 1080 && parallaxEls.length > 0) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const animateParallax = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.speed || '0.04');
        const x = currentX * speed * 100;
        const y = currentY * speed * 100;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = requestAnimationFrame(animateParallax);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('mousemove', (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafId) {
        rafId = requestAnimationFrame(animateParallax);
      }
    }, { passive: true });
  }

  // 5. Typing Animation on Hero Description
  const heroDesc = document.querySelector('.hero-description');
  if (heroDesc && !prefersReducedMotion) {
    const fullText = heroDesc.textContent.trim();
    heroDesc.textContent = '';
    const textSpan = document.createElement('span');
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    heroDesc.appendChild(textSpan);
    heroDesc.appendChild(cursor);

    let idx = 0;
    const typeNext = () => {
      if (idx < fullText.length) {
        textSpan.textContent += fullText.charAt(idx);
        idx++;
        setTimeout(typeNext, 22);
      } else {
        setTimeout(() => cursor.remove(), 2200);
      }
    };
    setTimeout(typeNext, 450);
  }

  // 6. Floating Sunset Sparkles
  const sunsetBg = document.querySelector('.sunset-bg');
  if (sunsetBg && !prefersReducedMotion) {
    for (let i = 0; i < 14; i++) {
      const sp = document.createElement('div');
      sp.className = 'sunset-sparkle';
      const size = 4 + Math.random() * 8;
      sp.style.width = `${size}px`;
      sp.style.height = `${size}px`;
      sp.style.left = `${Math.random() * 100}%`;
      sp.style.top = `${Math.random() * 90}%`;
      sp.style.setProperty('--dur', `${4 + Math.random() * 5}s`);
      sp.style.animationDelay = `${Math.random() * 3}s`;
      sunsetBg.appendChild(sp);
    }
  }

  // 7. React-Style SPA Client-Side Navigation (No Page Reload)
  const views = {
    '/': document.getElementById('page-home'),
    '/register': document.getElementById('page-register'),
    '/programDetails': document.getElementById('page-program-details'),
    '/privacy-policy': document.getElementById('page-privacy'),
    '/terms-and-conditions': document.getElementById('page-terms'),
  };

  const renderRoute = (path, hash = '') => {
    const cleanPath = views[path] ? path : '/';
    Object.values(views).forEach((el) => {
      if (el) el.classList.remove('is-active');
    });
    if (views[cleanPath]) {
      views[cleanPath].classList.add('is-active');
    }

    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-spa-link]');
    if (!link) return;
    e.preventDefault();
    const url = new URL(link.href, window.location.origin);
    if (url.pathname !== window.location.pathname || url.hash !== window.location.hash) {
      history.pushState({}, '', url.pathname + url.hash);
    }
    renderRoute(url.pathname, url.hash);
  });

  window.addEventListener('popstate', () => {
    renderRoute(window.location.pathname, window.location.hash);
  });

  // Initial route on load
  renderRoute(window.location.pathname, window.location.hash);

  // 8. Auto Browser/Device Language Detection (Natural Hindi vs English)
  const userLang = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  if (userLang.toLowerCase().startsWith('hi')) {
    document.documentElement.lang = 'hi';

    const hiText = {
      '.program-badge span': 'एक खास लर्निंग प्रोग्राम',
      '.hero-description': 'माताओं के लिए 4 दिन का प्रैक्टिकल प्रोग्राम — जहाँ वे आज की दुनिया के हिसाब से टेक्नोलॉजी, मॉडर्न पेरेंटिंग, AI और ज़रूरी डिजिटल स्किल्स सीखेंगी।',
      '.hero-cta-group .btn-primary span:first-child': 'अभी रजिस्टर करें',
      '.header-actions .btn-primary span:first-child': 'अभी रजिस्टर करें',
      '.mobile-cta span:first-child': 'अभी रजिस्टर करें',
      '.hero-cta-group .btn-outline span:last-child': 'प्रोग्राम देखें',
      '.footer-tagline': 'सरदारशहर की माताओं को आसान टेक्नोलॉजी, मॉडर्न पेरेंटिंग और AI स्किल्स के साथ आगे बढ़ाने की एक पहल।',
      '.map-header span:last-child': 'Google Maps पर हमारा पता देखें',
      '.footer-bottom-inner p': '© 2026 Rising Mothers. सभी अधिकार TIMS Institute के पास सुरक्षित हैं।',
    };

    Object.entries(hiText).forEach(([selector, text]) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    });

    // Nav links
    const navMap = {
      Home: 'होम',
      About: 'हमारे बारे में',
      Program: 'प्रोग्राम',
      Schedule: 'शेड्यूल',
      Contact: 'संपर्क करें',
    };
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((el) => {
      const t = el.textContent.trim();
      if (navMap[t]) el.textContent = navMap[t];
    });

    // Location pill
    document.querySelectorAll('.location-text span').forEach((el) => {
      if (el.textContent.trim() === 'Sardarshahar') el.textContent = 'सरदारशहर';
    });

    // 4 Program Highlights
    const highlightData = [
      ['4 दिन', 'प्रैक्टिकल लर्निंग'],
      ['टेक्नोलॉजी', 'रोज़मर्रा की ज़िंदगी के लिए'],
      ['मॉडर्न पेरेंटिंग', 'डिजिटल दौर में'],
      ['AI और स्मार्ट टूल्स', 'आसान, काम के और प्रैक्टिकल'],
    ];
    document.querySelectorAll('.highlight-item').forEach((item, i) => {
      if (highlightData[i]) {
        const h3 = item.querySelector('h3');
        const p = item.querySelector('p');
        if (h3) h3.textContent = highlightData[i][0];
        if (p) p.textContent = highlightData[i][1];
      }
    });

    // Footer legal links
    document.querySelectorAll('.footer-legal-links a').forEach((a) => {
      if (a.getAttribute('href') === '/privacy-policy') a.textContent = 'प्राइवेसी पॉलिसी';
      if (a.getAttribute('href') === '/terms-and-conditions') a.textContent = 'नियम और शर्तें';
    });

    // Back to Home buttons
    document.querySelectorAll('.back-home-btn').forEach((btn) => {
      btn.textContent = '← होम पर वापस जाएं';
    });
  }

  // 9. Registration 2-Step Form & /api/register Integration
  const regAge = document.getElementById('regAge');
  if (regAge) {
    const dontKnowOpt = document.createElement('option');
    dontKnowOpt.value = "Don't Know";
    dontKnowOpt.textContent = "Don't Know";
    regAge.appendChild(dontKnowOpt);

    for (let age = 21; age <= 45; age++) {
      const opt = document.createElement('option');
      opt.value = String(age);
      opt.textContent = `${age} Years`;
      if (age === 21) opt.selected = true;
      regAge.appendChild(opt);
    }
  }

  const regName = document.getElementById('regName');
  const regNumber = document.getElementById('regNumber');
  const regStep1 = document.getElementById('regStep1');
  const regStep2 = document.getElementById('regStep2');
  const regSuccess = document.getElementById('regSuccess');
  const nextStepBtn = document.getElementById('nextStepBtn');
  const prevStepBtn = document.getElementById('prevStepBtn');
  const step1Error = document.getElementById('step1Error');
  const step2Error = document.getElementById('step2Error');
  const regGreeting = document.getElementById('regGreeting');
  const registerForm = document.getElementById('registerForm');
  const submitRegBtn = document.getElementById('submitRegBtn');

  if (regNumber) {
    regNumber.addEventListener('input', () => {
      regNumber.value = regNumber.value.replace(/\D/g, '').slice(0, 10);
    });
  }

  if (nextStepBtn) {
    nextStepBtn.addEventListener('click', () => {
      const nameVal = regName.value.trim();
      if (!nameVal) {
        step1Error.textContent = 'Please enter your name.';
        regName.focus();
        return;
      }
      step1Error.textContent = '';
      regGreeting.textContent = `Hello, ${nameVal}!`;
      regStep1.classList.remove('is-active');
      regStep2.classList.add('is-active');
    });
  }

  if (prevStepBtn) {
    prevStepBtn.addEventListener('click', () => {
      regStep2.classList.remove('is-active');
      regStep1.classList.add('is-active');
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const numberVal = regNumber.value.trim();
      if (!/^\d{10}$/.test(numberVal)) {
        step2Error.textContent = 'Please enter a valid 10-digit mobile number.';
        regNumber.focus();
        return;
      }

      step2Error.textContent = '';
      submitRegBtn.classList.add('is-loading');
      submitRegBtn.disabled = true;

      const ageRaw = regAge.value;
      const payload = {
        name: regName.value.trim(),
        age: ageRaw === "Don't Know" ? "Don't Know" : Number(ageRaw),
        city: document.getElementById('regCity').value,
        education: document.getElementById('regEducation').value,
        number: numberVal,
      };

      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          registerForm.style.display = 'none';
          regSuccess.classList.add('is-active');
          document.getElementById('successMsg').textContent =
            `Thank you, ${payload.name}! Your seat for Rising Mothers at TIMS Institute, Sardarshahar is confirmed.`;
        } else {
          step2Error.textContent = data.message || 'Registration failed. Please try again.';
        }
      } catch {
        step2Error.textContent = 'Network error. Please check your connection and try again.';
      } finally {
        submitRegBtn.classList.remove('is-loading');
        submitRegBtn.disabled = false;
      }
    });
  }
});
