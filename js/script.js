// =========================================================
// NTA · Código compartido por todas las páginas
// =========================================================

// 1) Año automático en el pie de página
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// 2) Menú en celulares (botón ☰)
const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');
if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? '✕' : '☰';
  });
  // Al elegir una opción en el celular, el menú se cierra
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰';
  }));
}

// 3) Marca en rojo la página actual del menú
const current = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.menu a').forEach(a => {
  if (a.getAttribute('href') === current) a.classList.add('active');
});

// 4) Elementos que aparecen suavemente al hacer scroll
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 4b) Progreso de lectura, encabezado compacto y acceso rápido al inicio.
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
scrollProgress.setAttribute('aria-hidden', 'true');
document.body.appendChild(scrollProgress);
const backToTop = document.createElement('button');
backToTop.className = 'back-to-top';
backToTop.type = 'button';
backToTop.setAttribute('aria-label', 'Volver al inicio');
backToTop.innerHTML = '<span aria-hidden="true">↑</span>';
document.body.appendChild(backToTop);
const siteHeader = document.querySelector('.header');
let scrollTicking = false;
const updateScrollUI = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;
  siteHeader?.classList.toggle('is-scrolled', window.scrollY > 24);
  backToTop.classList.toggle('is-visible', window.scrollY > 520);
  scrollTicking = false;
};
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(updateScrollUI);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollUI();
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// 4c) Conteo breve de cifras al entrar en pantalla (sin animar texto no numérico).
const numericStats = document.querySelectorAll('.stat strong');
if ('IntersectionObserver' in window) {
  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.textContent.trim());
      countObserver.unobserve(element);
      if (!Number.isFinite(target)) return;
      const start = performance.now();
      const duration = 900;
      const step = now => {
        const amount = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - amount, 3);
        element.textContent = String(Math.round(target * eased));
        if (amount < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    });
  }, { threshold: 0.65 });
  numericStats.forEach(element => countObserver.observe(element));
}

// 5) Formulario de cotización: prepara el mensaje para WhatsApp o correo
const form = document.getElementById('quote-form');
if (form) {
  const buildQuoteMessage = () => {
    const data = new FormData(form);
    return [
      'Hola NTA, quisiera una cotización.',
      `Nombre: ${data.get('nombre')}`,
      `Empresa: ${data.get('empresa') || '-'}`,
      `Correo: ${data.get('correo')}`,
      `Servicio: ${data.get('servicio')}`,
      `Origen: ${data.get('origen')} | Destino: ${data.get('destino')}`,
      `Detalle: ${data.get('mensaje') || '-'}`
    ].join('\n');
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    // encodeURIComponent se aplica una sola vez, al mensaje completo
    window.open(`https://wa.me/593994269944?text=${encodeURIComponent(buildQuoteMessage())}`, '_blank', 'noopener');
  });

  const emailButton = document.getElementById('quote-email-btn');
  if (emailButton) {
    emailButton.addEventListener('click', () => {
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const subject = `Solicitud de cotización - ${data.get('nombre')}`;
      const emailUrl = new URL('https://mail.google.com/mail/');
      emailUrl.search = new URLSearchParams({
        view: 'cm',
        fs: '1',
        to: 'comercial1@nta.com.ec',
        su: subject,
        body: buildQuoteMessage()
      }).toString();
      window.location.href = emailUrl.href;
    });
  }
}

// 6) Botón de modo claro / oscuro (la elección se guarda en el navegador)
// 6) Carrusel de fotos de cobertura
const coverageCarousel = document.querySelector('.coverage-carousel');
if (coverageCarousel) {
  const track = coverageCarousel.querySelector('[data-carousel-track]');
  // Variar el orden inicial para que la galería no empiece siempre igual.
  [...track.children].sort(() => Math.random() - 0.5).forEach(slide => track.appendChild(slide));
  const slides = [...coverageCarousel.querySelectorAll('.coverage-slide')];
  const dots = coverageCarousel.querySelector('[data-carousel-dots]');
  const previous = coverageCarousel.querySelector('[data-carousel-prev]');
  const next = coverageCarousel.querySelector('[data-carousel-next]');
  let current = 0;

  const stepSize = () => {
    const slide = slides[0];
    if (!slide) return 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return slide.getBoundingClientRect().width + gap;
  };

  const updateDots = () => {
    dots?.querySelectorAll('.carousel-dot').forEach((dot, index) => {
      dot.classList.toggle('active', index === current);
      dot.setAttribute('aria-current', index === current ? 'true' : 'false');
    });
  };

  const goTo = index => {
    current = (index + slides.length) % slides.length;
    track.scrollTo({ left: current * stepSize(), behavior: 'smooth' });
    updateDots();
  };

  slides.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.className = `carousel-dot${index === 0 ? ' active' : ''}`;
    dot.type = 'button';
    dot.setAttribute('aria-label', `Mostrar foto ${index + 1}`);
    dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => goTo(index));
    dots?.appendChild(dot);
  });

  previous?.addEventListener('click', () => goTo(current - 1));
  next?.addEventListener('click', () => goTo(current + 1));
  window.setInterval(() => {
    if (!document.hidden) goTo(current + 1);
  }, 4500);

  // Ampliar cada fotografía en un visor accesible.
  const viewer = document.createElement('dialog');
  viewer.className = 'photo-viewer';
  viewer.setAttribute('aria-label', 'Fotografía ampliada');
  viewer.innerHTML = '<button class="photo-viewer-close" type="button" aria-label="Cerrar fotografía">&times;</button><img class="photo-viewer-image" alt=""><p class="photo-viewer-caption"></p>';
  document.body.appendChild(viewer);
  const viewerImage = viewer.querySelector('.photo-viewer-image');
  const viewerCaption = viewer.querySelector('.photo-viewer-caption');
  const closeViewer = () => viewer.close();
  viewer.querySelector('.photo-viewer-close').addEventListener('click', closeViewer);
  viewer.addEventListener('click', event => { if (event.target === viewer) closeViewer(); });
  slides.forEach(slide => slide.querySelector('img').addEventListener('click', () => {
    const image = slide.querySelector('img');
    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt;
    viewerCaption.textContent = slide.querySelector('figcaption').textContent;
    viewer.showModal();
  }));
}

// Permitir ver completa cualquier foto de las galerías de Servicios.
document.querySelectorAll('.gallery .photo img').forEach(image => {
  image.style.cursor = 'zoom-in';
  image.addEventListener('click', () => {
    let viewer = document.querySelector('.photo-viewer');
    if (!viewer) {
      viewer = document.createElement('dialog');
      viewer.className = 'photo-viewer';
      viewer.setAttribute('aria-label', 'Fotografía ampliada');
      viewer.innerHTML = '<button class="photo-viewer-close" type="button" aria-label="Cerrar fotografía">&times;</button><img class="photo-viewer-image" alt=""><p class="photo-viewer-caption"></p>';
      document.body.appendChild(viewer);
      viewer.querySelector('.photo-viewer-close').addEventListener('click', () => viewer.close());
      viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
    }
    viewer.querySelector('.photo-viewer-image').src = image.currentSrc || image.src;
    viewer.querySelector('.photo-viewer-image').alt = image.alt;
    viewer.querySelector('.photo-viewer-caption').textContent = image.alt;
    viewer.showModal();
  });
});

const themeBtn = document.querySelector('.theme-toggle');
const root = document.documentElement;
function applyTheme(theme, save) {
  root.setAttribute('data-theme', theme);
  if (themeBtn) themeBtn.setAttribute('aria-label', theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
  if (save) { try { localStorage.setItem('nta-theme', theme); } catch (e) {} }
}
applyTheme(root.getAttribute('data-theme') || 'dark', false);
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
  });
}
// Si la persona no eligió un tema, la página sigue el modo del sistema
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
  let saved = null;
  try { saved = localStorage.getItem('nta-theme'); } catch (err) {}
  if (!saved) applyTheme(e.matches ? 'light' : 'dark', false);
});
