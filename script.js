/**
 * RoadAware — Real-Time Road Hazard & Accident Alerts
 * Interactive Vanilla JavaScript Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroCarousel();
  initPoleSimulation();
  initScrollAnimations();
  initStatsCountUp();
  initFaqAccordion();
  initNewsletterForm();
  initModals();
});

/* ==========================================================================
   1. Navbar Scroll & Mobile Drawer
   ========================================================================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const mobileBackdrop = document.getElementById('mobileNavBackdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  // Sticky Scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // Toggle mobile drawer
  function toggleDrawer(open) {
    const isOpen = open !== undefined ? open : !mobileNav.classList.contains('is-open');
    mobileNav.classList.toggle('is-open', isOpen);
    mobileBackdrop.classList.toggle('is-open', isOpen);
    hamburger.classList.toggle('is-active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen.toString());
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => toggleDrawer());
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => toggleDrawer(false));
  }

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
      toggleDrawer(false);
    }
  });
}

/* ==========================================================================
   2. Hero Auto-Sliding Carousel
   ========================================================================== */
function initHeroCarousel() {
  const carousel = document.getElementById('heroCarousel');
  if (!carousel) return;

  const slides = carousel.querySelectorAll('.carousel-slide');
  const dots = carousel.querySelectorAll('.dot');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const pauseBtn = document.getElementById('carouselPause');
  const liveRegion = document.getElementById('carouselLiveRegion');

  let currentIndex = 0;
  let isPlaying = true;
  let intervalId = null;
  const slideInterval = 5000; // 5 seconds per spec

  function showSlide(index) {
    if (index < 0) {
      index = slides.length - 1;
    } else if (index >= slides.length) {
      index = 0;
    }

    slides.forEach((slide, i) => {
      const isActive = i === index;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', (!isActive).toString());
    });

    dots.forEach((dot, i) => {
      const isActive = i === index;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-selected', isActive.toString());
    });

    currentIndex = index;

    // Accessibility live region announcement
    if (liveRegion && slides[currentIndex]) {
      const headline = slides[currentIndex].querySelector('.slide-headline')?.textContent || '';
      liveRegion.textContent = `Slide ${currentIndex + 1} of ${slides.length}: ${headline}`;
    }
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  function startAutoplay() {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(nextSlide, slideInterval);
    isPlaying = true;
    if (pauseBtn) {
      pauseBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"></rect>
          <rect x="14" y="4" width="4" height="16"></rect>
        </svg> Pause
      `;
      pauseBtn.setAttribute('aria-label', 'Pause carousel auto-play');
    }
  }

  function stopAutoplay() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    isPlaying = false;
    if (pauseBtn) {
      pauseBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg> Play
      `;
      pauseBtn.setAttribute('aria-label', 'Play carousel auto-play');
    }
  }

  // Button clicks
  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); if (isPlaying) startAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); if (isPlaying) startAutoplay(); });

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
      showSlide(index);
      if (isPlaying) startAutoplay();
    });
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      if (isPlaying) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
  }

  // Pause on hover & focus
  carousel.addEventListener('mouseenter', () => {
    if (isPlaying && intervalId) clearInterval(intervalId);
  });
  carousel.addEventListener('mouseleave', () => {
    if (isPlaying) startAutoplay();
  });
  carousel.addEventListener('focusin', () => {
    if (isPlaying && intervalId) clearInterval(intervalId);
  });
  carousel.addEventListener('focusout', () => {
    if (isPlaying) startAutoplay();
  });

  // Keyboard navigation
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      prevSlide();
      if (isPlaying) startAutoplay();
    } else if (e.key === 'ArrowRight') {
      nextSlide();
      if (isPlaying) startAutoplay();
    }
  });

  // Touch Swipe for mobile
  let touchStartX = 0;
  let touchEndX = 0;

  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 45;
    if (touchEndX < touchStartX - swipeThreshold) {
      nextSlide();
      if (isPlaying) startAutoplay();
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      prevSlide();
      if (isPlaying) startAutoplay();
    }
  }

  // Check prefers-reduced-motion
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!mediaQuery || mediaQuery.matches) {
    stopAutoplay();
  } else {
    startAutoplay();
  }
}

/* ==========================================================================
   3. Interactive Smart Pole Demonstration
   ========================================================================== */
function initPoleSimulation() {
  const poleButtons = document.querySelectorAll('.pole-toggle-btn');
  const poleGlow = document.getElementById('interactivePoleLight');
  const poleStatusText = document.getElementById('interactivePoleStatus');
  const poleHazardText = document.getElementById('interactivePoleHazard');

  if (!poleButtons.length || !poleGlow) return;

  const states = {
    green: {
      color: '#22C55E',
      glow: '0 0 35px #22C55E',
      status: 'SAFE / CLEAR',
      hazard: 'Optimal driving conditions ahead. Regular speed limits apply.',
      badgeClass: 'badge-clear'
    },
    yellow: {
      color: '#FFC83D',
      glow: '0 0 35px #FFC83D',
      status: 'MODERATE CAUTION',
      hazard: 'Potholes or stray cattle reported 800m ahead. Reduce speed to 40 km/h.',
      badgeClass: 'badge-moderate'
    },
    red: {
      color: '#E5383B',
      glow: '0 0 35px #E5383B',
      status: 'CRITICAL ALERT',
      hazard: 'Crash detected 450m ahead on right lane! Immediate deceleration advised.',
      badgeClass: 'badge-critical'
    }
  };

  poleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-state');
      const data = states[color];
      if (!data) return;

      poleButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      poleGlow.style.backgroundColor = data.color;
      poleGlow.style.boxShadow = data.glow;
      if (poleStatusText) {
        poleStatusText.textContent = data.status;
        poleStatusText.className = `badge ${data.badgeClass}`;
      }
      if (poleHazardText) {
        poleHazardText.textContent = data.hazard;
      }
    });
  });
}

/* ==========================================================================
   4. Scroll Animations (IntersectionObserver)
   ========================================================================== */
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  reveals.forEach(el => observer.observe(el));
}

/* ==========================================================================
   5. Count-Up Stats Animation
   ========================================================================== */
function initStatsCountUp() {
  const statsSection = document.getElementById('stats');
  if (!statsSection) return;

  const statElements = statsSection.querySelectorAll('.stat-number');
  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        statElements.forEach(el => animateStat(el));
      }
    });
  }, { threshold: 0.3 });

  observer.observe(statsSection);

  function animateStat(el) {
    const target = parseFloat(el.getAttribute('data-target'));
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const isDecimal = target % 1 !== 0;
    const duration = 2000; // 2 seconds
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = target * easeProgress;

      if (isDecimal) {
        el.textContent = `${prefix}${current.toFixed(1)}${suffix}`;
      } else {
        el.textContent = `${prefix}${Math.floor(current).toLocaleString()}${suffix}`;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = `${prefix}${isDecimal ? target.toFixed(1) : target.toLocaleString()}${suffix}`;
      }
    }

    requestAnimationFrame(update);
  }
}

/* ==========================================================================
   6. Accessible FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (!questionBtn) return;

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close all other items for clean single-accordion behavior
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('is-open');
          const otherBtn = otherItem.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current
      item.classList.toggle('is-open', !isOpen);
      questionBtn.setAttribute('aria-expanded', (!isOpen).toString());
    });
  });
}

/* ==========================================================================
   7. Newsletter Subscription Form
   ========================================================================== */
function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  const emailInput = document.getElementById('newsletterEmail');
  const msgEl = document.getElementById('newsletterMsg');

  if (!form || !emailInput || !msgEl) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();

    // Basic email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      msgEl.textContent = 'Please enter a valid email address.';
      msgEl.className = 'newsletter-msg error';
      emailInput.focus();
      return;
    }

    // Success state
    msgEl.textContent = '✓ You are on the priority list! Watch your inbox.';
    msgEl.className = 'newsletter-msg success';
    emailInput.value = '';

    setTimeout(() => {
      msgEl.style.display = 'none';
    }, 6000);
  });
}

/* ==========================================================================
   8. Modals: Download App & Partner With Us
   ========================================================================== */
function initModals() {
  const downloadModal = document.getElementById('downloadModal');
  const partnerModal = document.getElementById('partnerModal');

  const downloadTriggers = document.querySelectorAll('[data-open-modal="download"]');
  const partnerTriggers = document.querySelectorAll('[data-open-modal="partner"]');
  const closeButtons = document.querySelectorAll('.modal-close');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    modal.setAttribute('aria-hidden', 'true');
  }

  downloadTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(downloadModal);
    });
  });

  partnerTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(partnerModal);
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal');
      closeModal(modal);
    });
  });

  // Close on backdrop click
  [downloadModal, partnerModal].forEach(modal => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(downloadModal);
      closeModal(partnerModal);
    }
  });

  // Partner form handling
  const partnerForm = document.getElementById('partnerForm');
  if (partnerForm) {
    partnerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = partnerForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.textContent = 'Submitting...';

      setTimeout(() => {
        partnerForm.innerHTML = `
          <div style="text-align: center; padding: 24px 0;">
            <div style="font-size: 48px; margin-bottom: 12px;">✅</div>
            <h3 style="font-size: 20px; color: #0B1F3A; margin-bottom: 8px;">Partnership Request Sent!</h3>
            <p style="color: #4B5563; font-size: 15px;">Our deployment team will contact you within 24 business hours.</p>
          </div>
        `;
      }, 700);
    });
  }
}
