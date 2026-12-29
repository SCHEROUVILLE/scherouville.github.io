{
  const menu = document.getElementById('menu'), ouvre = document.querySelector('.ouvre-menu');
  const fermeSous = sauf => menu.querySelectorAll('button[aria-expanded=true]').forEach(b => b !== sauf && b.setAttribute('aria-expanded', 'false'));
  const fermeMenu = () => { ouvre.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-ouvert'); fermeSous(); };
  ouvre.addEventListener('click', () => { const o = ouvre.getAttribute('aria-expanded') !== 'true'; ouvre.setAttribute('aria-expanded', o); document.body.classList.toggle('menu-ouvert', o); });
  menu.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (b) { const o = b.getAttribute('aria-expanded') !== 'true'; fermeSous(b); b.setAttribute('aria-expanded', o); }
    else if (ev.target.closest('a')) fermeMenu();
  });
  document.addEventListener('click', ev => { if (!ev.target.closest('.menu')) fermeSous(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { const b = menu.querySelector('button[aria-expanded=true]'); if (b) { fermeSous(); b.focus(); } else if (document.body.classList.contains('menu-ouvert')) { fermeMenu(); ouvre.focus(); } } });
  // Vidéos et cartes : chargées seulement à la demande du visiteur.
  document.querySelectorAll('.differe button').forEach(b => b.addEventListener('click', () => { const d = b.parentNode, f = document.createElement('iframe'); f.src = d.dataset.src; f.title = b.textContent; f.allowFullscreen = true; d.replaceChildren(f); }));

  // Accueil : l'en-tête est transparent sur le ciel, puis redevient bleu.
  const ciel = document.querySelector('.ciel');
  const surCiel = () => document.body.classList.toggle('sur-ciel', !!ciel && ciel.offsetParent !== null && scrollY < 60);
  addEventListener('scroll', surCiel, { passive: true }); addEventListener('hashchange', () => setTimeout(surCiel)); surCiel(); setTimeout(surCiel);
  // Le club en chiffres : chaque chiffre défile jusqu'à sa valeur quand il apparaît. Sans animation si le visiteur l'a demandé.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const vu = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { vu.unobserve(x.target); requestAnimationFrame(() => requestAnimationFrame(() => x.target.classList.add('lance'))); } }), { threshold: .4 });
    document.querySelectorAll('.compteur').forEach(c => {
      const n = c.textContent; c.setAttribute('role', 'img'); c.setAttribute('aria-label', n);
      c.innerHTML = [...n].map((d, i) => `<i style="--fin:${20 + +d};--rang:${i}"><i>${Array.from({ length: 30 }, (_, k) => k % 10).join('<br>')}</i></i>`).join('');
      vu.observe(c);
    });
  }
  // Formulaires : prépare le message WhatsApp, le visiteur l'envoie lui-même.
  document.querySelectorAll('form.wa').forEach(f => f.addEventListener('submit', ev => {
    ev.preventDefault();
    const t = ['*' + f.dataset.titre + '*', ...[...f.querySelectorAll('[data-nom]')].filter(x => x.value.trim()).map(x => x.dataset.nom.replace(/ ?\?$/, '') + ' : ' + x.value.trim())].join('\n');
    const a = document.createElement('a'); a.href = 'https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent(t); a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
  }));
}
