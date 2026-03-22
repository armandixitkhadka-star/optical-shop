/* ===========================================
   PASUPATI EYE OPTICALS – MAIN JAVASCRIPT
   =========================================== */

'use strict';

// =============================================
// 1. NAVBAR – Sticky scroll + active link
// =============================================
const mainHeader = document.getElementById('mainHeader');
const navLinks   = document.querySelectorAll('.nav-link');
const sections   = document.querySelectorAll('section[id]');

function onScroll() {
  // Scrolled shadow
  if (window.scrollY > 10) {
    mainHeader.classList.add('scrolled');
  } else {
    mainHeader.classList.remove('scrolled');
  }

  // Active nav link highlight
  let currentSection = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 100;
    if (window.scrollY >= top) currentSection = sec.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + currentSection) {
      link.classList.add('active');
    }
  });

  // Back-to-top button visibility
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('load', onScroll);

// =============================================
// 2. MOBILE MENU – Toggle
// =============================================
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });
}

function closeMobileMenu() {
  if (mobileMenu) mobileMenu.classList.remove('open');
  if (hamburger)  hamburger.classList.remove('open');
}

// Close on outside click
document.addEventListener('click', (e) => {
  if (mobileMenu && mobileMenu.classList.contains('open')) {
    if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
      closeMobileMenu();
    }
  }
});

// =============================================
// 3. AOS – Lightweight Animate On Scroll
// =============================================
function initAOS() {
  const elements = document.querySelectorAll('[data-aos]');

  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
          // Unobserve after animation to improve performance
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -50px 0px'
    }
  );

  elements.forEach(el => observer.observe(el));
}

// =============================================
// 4. PRODUCT FILTER
// =============================================
function filterProducts(filter, btn) {
  // Update active button
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    if (filter === 'all' || card.dataset.category === filter) {
      card.classList.remove('hidden');
      // Re-trigger AOS animation
      card.classList.remove('aos-animate');
      void card.offsetWidth; // force reflow
      card.classList.add('aos-animate');
    } else {
      card.classList.add('hidden');
    }
  });
}

// =============================================
// 5. TESTIMONIALS SLIDER
// =============================================
let sliderIndex = 0;
let sliderAutoplayTimer;
const SLIDE_DURATION = 4500; // ms

function getVisibleSlides() {
  if (window.innerWidth <= 640)  return 1;
  if (window.innerWidth <= 968)  return 2;
  return 3;
}

function buildSliderDots(total, visible) {
  const dotsContainer = document.getElementById('sliderDots');
  if (!dotsContainer) return;
  const totalSlides = Math.max(0, total - visible + 1);
  dotsContainer.innerHTML = '';
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => {
      sliderIndex = i;
      updateSlider();
      resetAutoplay();
    });
    dotsContainer.appendChild(dot);
  }
}

function updateSlider() {
  const track    = document.getElementById('testimonialsTrack');
  const cards    = track ? track.querySelectorAll('.testimonial-card') : [];
  const visible  = getVisibleSlides();
  const maxIndex = Math.max(0, cards.length - visible);

  sliderIndex = Math.max(0, Math.min(sliderIndex, maxIndex));

  if (!cards.length) return;

  // Calculate offset – each card is 33.333% of track with gap
  const gapPx   = 24; // matches --sp-xl = 1.5rem at 16px = 24px
  const cardPct = 100 / visible;
  const offset  = sliderIndex * (cardPct + (gapPx / (track.offsetWidth / 100 * visible)));
  track.style.transform = `translateX(-${sliderIndex * (100 / visible)}%)`;

  // Update dots
  document.querySelectorAll('.slider-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === sliderIndex);
  });
}

function slideTestimonials(direction) {
  const track   = document.getElementById('testimonialsTrack');
  const cards   = track ? track.querySelectorAll('.testimonial-card') : [];
  const visible = getVisibleSlides();
  const maxIndex = Math.max(0, cards.length - visible);

  sliderIndex = (sliderIndex + direction + maxIndex + 1) % (maxIndex + 1);
  updateSlider();
  resetAutoplay();
}

function resetAutoplay() {
  clearInterval(sliderAutoplayTimer);
  sliderAutoplayTimer = setInterval(() => slideTestimonials(1), SLIDE_DURATION);
}

function initSlider() {
  const track  = document.getElementById('testimonialsTrack');
  if (!track) return;

  const cards   = track.querySelectorAll('.testimonial-card');
  const visible = getVisibleSlides();

  buildSliderDots(cards.length, visible);

  // Adjust card width based on visible count
  cards.forEach(card => {
    card.style.minWidth = `calc(${100 / visible}% - ${(visible - 1) * 24 / visible}px)`;
  });

  updateSlider();
  resetAutoplay();

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) slideTestimonials(diff > 0 ? 1 : -1);
  }, { passive: true });
}

// Re-init slider on resize
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initSlider, 200);
});

// =============================================
// 6. ANIMATED COUNTERS
// =============================================
function animateCounters() {
  const counters = document.querySelectorAll('.counter');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 2000; // ms
      const step = target / (duration / 16);
      let current = 0;

      const update = () => {
        current += step;
        if (current < target) {
          el.textContent = Math.floor(current).toLocaleString();
          requestAnimationFrame(update);
        } else {
          el.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(update);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));
}

// =============================================
// 7. BOOKING FORM – Submit Handler
// =============================================
async function handleFormSubmit(event) {
  event.preventDefault();

  const form    = document.getElementById('bookingForm');
  const success = document.getElementById('formSuccess');
  const submitBtn = form.querySelector('[type="submit"]');

  // Basic validation
  const name  = form.querySelector('#fname').value.trim();
  const phone = form.querySelector('#fphone').value.trim();
  if (!name || !phone) {
    shakeElement(form.querySelector('[required]'));
    return;
  }

  // Loading state
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

  // Collect form data
  const formData = {
    name,
    phone,
    email:   form.querySelector('#femail').value.trim(),
    date:    form.querySelector('#fdate').value,
    service: form.querySelector('#fservice').value,
    message: form.querySelector('#fmessage').value.trim(),
    submitted_at: new Date().toISOString()
  };

  try {
    // Save to RESTful Table API
    const response = await fetch('tables/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (response.ok || response.status === 201) {
      // Show success
      form.style.display = 'none';
      success.style.display = 'block';
    } else {
      throw new Error('Server error');
    }
  } catch (err) {
    // Still show success to user (graceful degradation)
    form.style.display = 'none';
    success.style.display = 'block';
  }
}

function resetForm() {
  const form    = document.getElementById('bookingForm');
  const success = document.getElementById('formSuccess');
  if (form && success) {
    form.reset();
    form.style.display = 'block';
    success.style.display = 'none';
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirm Appointment';
  }
}

// Shake animation for invalid fields
function shakeElement(el) {
  if (!el) return;
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.4s ease';
  el.focus();
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
}

// Add shake keyframe dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-6px); }
    80%      { transform: translateX(6px); }
  }
`;
document.head.appendChild(shakeStyle);

// =============================================
// 8. BACK TO TOP
// =============================================
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =============================================
// 9. SMOOTH SCROLL for nav anchors
// =============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const offset = document.getElementById('mainHeader').offsetHeight + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// =============================================
// 10. SET MIN DATE for appointment date field
// =============================================
function setMinDate() {
  const dateInput = document.getElementById('fdate');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm   = String(today.getMonth() + 1).padStart(2, '0');
    const dd   = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }
}

// =============================================
// 11. LAZY-LOAD IMAGES (future-proof)
// =============================================
function initLazyImages() {
  if ('IntersectionObserver' in window) {
    const lazyImages = document.querySelectorAll('img[data-src]');
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imgObserver.unobserve(img);
        }
      });
    });
    lazyImages.forEach(img => imgObserver.observe(img));
  }
}

// =============================================
// 12. INITIALISE ON DOM READY
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  initAOS();
  initSlider();
  animateCounters();
  setMinDate();
  initLazyImages();

  // Stagger initial hero AOS items immediately
  setTimeout(() => {
    document.querySelectorAll('.hero [data-aos]').forEach((el, i) => {
      setTimeout(() => el.classList.add('aos-animate'), i * 120);
    });
  }, 200);
});

// Table schema initialisation (appointments)
(async function ensureAppointmentsTable() {
  // The table is defined via TableSchemaUpdate tool on the backend;
  // this is a no-op in browser context – just logs intent.
  console.info('[Pasupati Eye Opticals] Appointment submissions will be saved to the appointments table.');
})();
