document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ano no rodapé
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  // Link ativo no menu
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const target = decodeURIComponent(link.getAttribute('href').split('/').pop());
    if (target === decodeURIComponent(current)) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }
  });

  // Carregamento preguiçoso das imagens (a primeira dobra carrega na hora)
  document.querySelectorAll('img').forEach((img, i) => {
    img.decoding = 'async';
    if (!img.closest('.hero, .page-hero') && i > 1) img.loading = 'lazy';
  });

  // Barra de navegação e botão "voltar ao topo"
  const nav = document.querySelector('.navbar');
  const top = document.querySelector('.back-top');
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
    if (top) top.classList.toggle('show', window.scrollY > 450);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  // Entrada suave dos blocos ao rolar a página
  if ('IntersectionObserver' in window && !reduce) {
    const items = document.querySelectorAll('.editorial-card, .person-card, .style-card, .timeline-item, .suit-timeline li, .gallery-img, .feature-image');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    items.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return; // já visível: sem animação
      el.classList.add('reveal'); io.observe(el);
    });
  }

  // Vídeo do YouTube: só carrega o player quando a pessoa clica.
  // O YouTube exige que a página venha de http(s) (servidor). Abrindo o arquivo direto (file://),
  // o player mostra "Assistir no YouTube" / erro 153; por isso avisamos e oferecemos o link.
  document.querySelectorAll('.video-frame[data-video-id]').forEach(frame => {
    const btn = frame.querySelector('.video-facade');
    if (!btn) return;
    const id = frame.dataset.videoId;
    btn.addEventListener('click', () => {
      if (location.protocol === 'file:') {
        const aviso = document.createElement('div');
        aviso.className = 'video-aviso';
        aviso.innerHTML = '<p>O YouTube só toca vídeos incorporados em páginas servidas por um endereço http(s). ' +
          'Publique o site (GitHub Pages, Netlify) ou abra com o Live Server do VS Code para ver o vídeo aqui.</p>' +
          '<a class="btn-mode btn-light-mode" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + id + '">Assistir no YouTube ↗</a>';
        frame.replaceChildren(aviso);
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&hl=pt&origin=' + encodeURIComponent(location.origin);
      iframe.title = 'História do terno — vídeo';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.replaceChildren(iframe);
      iframe.focus();
    });
  });
});
