// ── CUSTOM CURSOR ──────────────────────────────────────────
const cursor = document.getElementById('cursor');
const ring   = document.getElementById('cursorRing');

let mx = 0, my = 0, rx = 0, ry = 0;

// Hide until mouse moves for the first time
cursor.style.opacity = '0';
ring.style.opacity   = '0';

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  cursor.style.opacity = '1';
  ring.style.opacity   = '1';
});

function animateCursor() {
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Cursor grow on interactive elements
document.querySelectorAll('a, button, .skill-tag, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width  = '16px';
    cursor.style.height = '16px';
    ring.style.width    = '50px';
    ring.style.height   = '50px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width  = '10px';
    cursor.style.height = '10px';
    ring.style.width    = '36px';
    ring.style.height   = '36px';
  });
});


// ── DISABLE CURSOR ON TOUCH DEVICES ───────────────────────
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  document.body.style.cursor = 'auto';
  if (cursor) cursor.style.display = 'none';
  if (ring)   ring.style.display   = 'none';
  document.querySelectorAll('a, button, .skill-tag, .project-card').forEach(el => {
    el.style.cursor = 'pointer';
  });
}


// ── SCROLL REVEAL ───────────────────────────────────────────
const revealEls = document.querySelectorAll('.project-card');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));


// ── HAMBURGER MENU ──────────────────────────────────────────
const hamburger  = document.getElementById('navHamburger');
const navLinksEl = document.getElementById('navLinks');

if (hamburger && navLinksEl) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinksEl.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  navLinksEl.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinksEl.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}


// ── ACTIVE NAV HIGHLIGHT ────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? 'var(--accent)' : '';
  });
});

// ── ABOUT CAROUSEL (mobile swipe) ──────────────────────────
(function () {
  const track = document.getElementById('carouselTrack');
  const dots  = document.querySelectorAll('#carouselDots .dot');
  const TOTAL = 2; // slide 0 = photo, slide 1 = info
  let current = 0;

  function goTo(index) {
    current = Math.max(0, Math.min(index, TOTAL - 1));
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  let startX = 0, startY = 0;

  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(dy)) return;
    goTo(dx < 0 ? current + 1 : current - 1);
  }, { passive: true });
})();


// ── PROJECTS CAROUSEL (mobile swipe) ───────────────────────
(function () {
  const track = document.getElementById('projectsTrack');
  const dots  = document.querySelectorAll('#projectsDots .dot');
  if (!track || !dots.length) return;

  const TOTAL = dots.length; // 4 projects
  let current = 0;

  function goTo(index) {
    current = ((index % TOTAL) + TOTAL) % TOTAL;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  let startX = 0, startY = 0;

  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(dy)) return;
    goTo(dx < 0 ? current + 1 : current - 1);
  }, { passive: true });
})();


// ── EMAILJS CONTACT FORM ────────────────────────────────────
// SETUP STEPS:
//   1. Sign up at https://www.emailjs.com (free tier: 200 emails/month)
//   2. Create an Email Service (Gmail, Outlook, etc.) → copy Service ID
//   3. Create an Email Template → use these variables in the template body:
//        {{from_name}}   — sender's name
//        {{from_email}}  — sender's email
//        {{message}}     — message body
//      → copy Template ID
//   4. Go to Account → API Keys → copy your Public Key
//   5. Replace the three placeholders below with your real IDs

(function () {
  const PUBLIC_KEY   = '4903FZrNXvE-6wMbv';    // ← replace
  const SERVICE_ID   = 'service_cgwzc54';    // ← replace
  const TEMPLATE_ID  = 'template_9kfd6hl';   // ← replace

  emailjs.init({ publicKey: PUBLIC_KEY });

  const btn     = document.getElementById('contact-submit');
  const status  = document.getElementById('contact-status');
  const nameEl  = document.getElementById('contact-name');
  const emailEl = document.getElementById('contact-email');
  const msgEl   = document.getElementById('contact-message');

  if (!btn) return;

  btn.addEventListener('click', async () => {
    const name    = nameEl.value.trim();
    const email   = emailEl.value.trim();
    const message = msgEl.value.trim();

    if (!name || !email || !message) {
      status.textContent = '// Please fill in all fields.';
      status.className   = 'contact-status error';
      return;
    }

    btn.textContent  = 'Sending...';
    btn.disabled     = true;
    status.textContent = '';
    status.className   = 'contact-status';

    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
        from_name:  name,
        from_email: email,
        message:    message,
      });

      status.textContent = '// Message sent — I\'ll get back to you soon!';
      status.className   = 'contact-status success';
      nameEl.value  = '';
      emailEl.value = '';
      msgEl.value   = '';
    } catch (err) {
      console.error('EmailJS error:', err);
      const reason = err?.text || err?.message || JSON.stringify(err);
      console.error('Reason:', reason);
      status.textContent = `// Error: ${reason}`;
      status.className   = 'contact-status error';
    } finally {
      btn.textContent = 'Send Message';
      btn.disabled    = false;
    }
  });
})();
