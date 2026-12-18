gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

// refresh scrolltriger positions once mobile layout & images finish loading
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
});

// smooth scroll lenis
const lenis = new Lenis({
  duration: 1.2,
  smoothWheel: true
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// sticky header & section aware glass theme
const header = document.querySelector('.header');
const headerSections = [
  { el: document.querySelector('.hero'), theme: 'theme-hero' },
  { el: document.querySelector('.about'), theme: 'theme-about' },
  { el: document.querySelector('.process'), theme: 'theme-process' },
  { el: document.querySelector('.bottling'), theme: 'theme-bottling' },
  { el: document.querySelector('.contact'), theme: 'theme-contact' }
].filter((item) => item.el);

function updateHeaderState() {
  if (!header) return;
  header.classList.toggle('scrolled', window.scrollY > 40);

  const probeY = header.offsetHeight / 2;
  let activeTheme = 'theme-hero';

  for (const { el, theme } of headerSections) {
    const rect = el.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom > probeY) {
      activeTheme = theme;
      break;
    }
  }

  header.classList.remove(
  'theme-hero',
  'theme-about',
  'theme-process',
  'theme-bottling',
  'theme-contact'
 );
 header.classList.add(activeTheme);
}

window.addEventListener('scroll', updateHeaderState, { passive: true });
window.addEventListener('resize', updateHeaderState, { passive: true });
window.addEventListener('load', updateHeaderState);
lenis.on('scroll', updateHeaderState);
updateHeaderState();

// hero reveal
gsap.from('.hero .reveal', {
  y: 30,
  opacity: 0,
  duration: 1,
  stagger: 0.14,
  ease: 'power3.out'
});

gsap.from('.hero-media .img-frame', {
  clipPath: 'inset(0 0 100% 0)',
  duration: 1.2,
  delay: 0.2,
  ease: 'power3.inOut'
});

// abbout image curtain reveal
gsap.from('.curtain-reveal', {
  clipPath: 'inset(0 0 100% 0)',
  duration: 1.1,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '.about',
    start: 'top 75%'
  }
});

// timeline progress line & liquid drop
gsap.to('.timeline-progress', {
  scaleY: 1,
  ease: 'none',
  scrollTrigger: {
    trigger: '.timeline',
    start: 'top 60%',
    end: 'bottom 70%',
    scrub: true
  }
});

gsap.to('.timeline-drop', {
  top: '100%',
  ease: 'none',
  scrollTrigger: {
    trigger: '.timeline',
    start: 'top 60%',
    end: 'bottom 70%',
    scrub: true
  }
});

// timeline steps fadeup
gsap.utils.toArray('.timeline-step').forEach((step) => {
  gsap.from(step, {
    y: 45,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: step,
      start: 'top 80%'
    }
  });
});

// mobile menu toggle
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-nav a');

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('active');
    menuToggle.classList.toggle('active', isOpen);
    header?.classList.toggle('menu-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    if (typeof lenis !== 'undefined') {
      isOpen ? lenis.stop() : lenis.start();
    }
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');

      mobileMenu.classList.remove('active');
      menuToggle.classList.remove('active');
      header?.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      if (typeof lenis !== 'undefined') {
        lenis.start();
      }

      if (href && href.startsWith('#')) {
        e.preventDefault();
        if (typeof lenis !== 'undefined') {
          lenis.scrollTo(href, { offset: -70 });
        } else {
          document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
}

// legal modals (terms, privacy)
const legalTriggers = document.querySelectorAll('.footer-legal a[href^="#"]');
let activeLegalModal = null;

function openLegalModal(modal) {
  if (!modal) return;
  activeLegalModal = modal;
  modal.hidden = false;
  if (typeof lenis !== 'undefined') lenis.stop();
  document.body.style.overflow = 'hidden';
  modal.querySelector('.legal-modal__close')?.focus();
}

function closeLegalModal() {
  if (!activeLegalModal) return;
  activeLegalModal.hidden = true;
  activeLegalModal = null;
  document.body.style.overflow = '';
  if (typeof lenis !== 'undefined') lenis.start();
}

legalTriggers.forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href')?.slice(1);
    const modal = targetId ? document.getElementById(targetId) : null;
    if (!modal || !modal.classList.contains('legal-modal')) return;
    e.preventDefault();
    openLegalModal(modal);
  });
});

document.querySelectorAll('.legal-modal [data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeLegalModal);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeLegalModal) {
    closeLegalModal();
  }
});