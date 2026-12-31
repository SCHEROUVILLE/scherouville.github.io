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
    document.querySelectorAll('.compteur,.chiffre').forEach(c => {
      const n = c.textContent; c.setAttribute('role', 'img'); c.setAttribute('aria-label', n);
      c.innerHTML = [...n].map((d, i) => !/\d/.test(d) ? '<s>&nbsp;</s>' : `<i style="--fin:${20 + +d};--rang:${i}"><i>${Array.from({ length: 30 }, (_, k) => k % 10).join('<br>')}</i></i>`).join('');
      vu.observe(c);
    });
    // Challenge Passerelle : même défilement, avec les chiffres dessinés de la plaquette (il n'y a pas de 3 dans le lettrage).
    document.querySelectorAll('.rouleau').forEach(c => {
      [...c.children].forEach((col, i) => { const fin = col.querySelector('img'), suite = [...'012456789'].sort(() => Math.random() - .5), bande = document.createElement('i'); suite.forEach(d => { const x = fin.cloneNode(); x.src = fin.src.replace(/d\d\.svg/, `d${d}.svg`); bande.append(x); }); col.style.setProperty('--rang', i); col.append(bande); bande.append(fin); });
      c.classList.add('pret'); vu.observe(c);
    });
  }
  // Formulaires : prépare le message WhatsApp, le visiteur l'envoie lui-même.
  document.querySelectorAll('form.wa:not(.tournoi)').forEach(f => f.addEventListener('submit', ev => {
    ev.preventDefault();
    const M = JSON.parse(f.dataset.message), rep = Object.fromEntries([...f.querySelectorAll('[data-nom]')].map(x => [x.dataset.nom, x.value.trim()]));
    // Catégorie de la saison en cours, qui commence en juillet : né en 2019, U8 en 2026-2027.
    const auj = new Date(), age = auj.getFullYear() + (auj.getMonth() > 5) - rep['Année de naissance']; rep.categorie = age >= 6 && age <= 18 ? ` (U${age} cette saison)` : '';
    const mettre = (k, x) => k.includes('téléphone') && /^0\d{9}$/.test(x.replace(/[\s.-]/g, '')) ? x.replace(/[\s.-]/g, '').replace(/(..)(?=.)/g, '$1 ') : k.startsWith('Déjà') ? M.reponses[x] || '' : x;
    const t = M.lignes.filter(l => { const k = [...l.matchAll(/\{([^}]+)\}/g)]; return k.length !== 1 || rep[k[0][1]]; }).map(l => l.replace(/\{([^}]+)\}/g, (_, k) => mettre(k, rep[k] || ''))).join('\n').replace(/\n{3,}/g, '\n\n');
    const n = f.querySelector('[data-nom="Votre année de naissance"]');
    if (n && auj.getFullYear() - n.value < 18) { n.setCustomValidity('Ce formulaire est réservé aux 18 ans et plus. Pour un plus jeune, utilisez « Inscrire mon enfant ».'); n.reportValidity(); n.addEventListener('input', () => n.setCustomValidity(''), { once: true }); return; }
    // Seniors : le numéro n'est pas dans la page, le serveur du club donne le lien WhatsApp une fois la demande reçue.
    if (f.dataset.wa === 'service') {
      const etat = f.querySelector('.etat'), b = f.querySelector('button'), q = k => rep[k] || ''; etat.textContent = 'Un instant…'; b.disabled = true;
      fetch(f.dataset.fichier, { method: 'POST', body: new URLSearchParams({ d: JSON.stringify({ action: 'contactSeniors', prenom: q('Votre prénom'), nom: q('Votre nom'), annee: q('Votre année de naissance'), equipe: q('Équipe souhaitée'), tel: mettre('téléphone', q('Votre téléphone')), mail: q('Votre e-mail'), club: q('Votre dernier club'), question: q('Une question, une précision ?'), message: t, site: f.elements.site.value }) }) })
        .then(r => r.json()).then(r => { etat.textContent = r.ok ? 'Votre demande est enregistrée.' + (r.lien ? " WhatsApp s'ouvre avec votre message." : ' Le club vous recontacte.') : r.message; if (r.lien) location.href = r.lien; })
        .catch(() => { etat.textContent = "Votre demande n'a pas pu être envoyée. Appelez le club au 02 31 94 69 05."; }).finally(() => { b.disabled = false; });
      return;
    }
    if (f.dataset.wa.includes('@')) { location.href = `mailto:${f.dataset.wa}?subject=${encodeURIComponent('Inscription seniors et vétérans - ' + rep['Votre prénom'] + ' ' + rep['Votre nom'])}&body=${encodeURIComponent(t.replace(/\n/g, '\r\n'))}`; return; }
    const a = document.createElement('a'); a.href = 'https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent(t); a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
    // Inscription : la demande est aussi notée dans le fichier du club (Google Sheets).
    if (!f.dataset.fichier) return;
    const etat = f.querySelector('.etat'), q = k => rep[k] || '';
    etat.textContent = 'Enregistrement de votre demande…';
    fetch(f.dataset.fichier, { method: 'POST', keepalive: true, body: new URLSearchParams({ prenom: q("Prénom de l'enfant"), nom: q("Nom de l'enfant"), annee: q('Année de naissance'), categorie: age >= 6 && age <= 18 ? 'U' + age : age >= 4 && age < 6 ? "Baby's" : '', deja: q('Déjà joué en club ?'), rprenom: q('Votre prénom'), rnom: q('Votre nom'), tel: mettre('téléphone', q('Votre téléphone')), mail: q('Votre e-mail'), question: q('Une question, une précision ?'), site: f.elements.site.value }) })
      .then(r => r.json()).then(r => { if (!r.ok) throw 0; etat.textContent = 'Votre demande est enregistrée. Pensez à envoyer aussi le message WhatsApp : Kris vous répond plus vite.'; })
      .catch(() => { etat.textContent = "Votre demande n'a pas pu être enregistrée. Envoyez bien le message WhatsApp : Kris recevra toutes les informations."; });
  }));
  // Inscription à un tournoi : le visiteur envoie lui-même l'e-mail ou le message WhatsApp préparé ici.
  document.querySelectorAll('form.tournoi').forEach(f => {
    const T = JSON.parse(f.dataset.tournoi), d = f.parentNode.querySelector('.pret'), erreur = f.querySelector('.erreur'), CLUB = ['club', 'ville', 'responsable', 'tel', 'email'], CLE = 'sch-tournoi-club';
    const v = n => f.elements[n].value.trim(), choisies = () => [...f.querySelectorAll('[name=cat]:checked')].map(x => +x.value);
    const nombre = n => n ? n + (n > 1 ? ' équipes choisies' : ' équipe choisie') : 'Aucune équipe choisie';
    try { const m = JSON.parse(localStorage.getItem(CLE)); if (m) CLUB.forEach(n => { if (m[n]) f.elements[n].value = m[n]; }); } catch {}
    const maj = () => { f.querySelectorAll('.equipe').forEach(q => { q.querySelector('.educateur').hidden = !q.querySelector('[name=cat]').checked; }); f.querySelector('.nb').textContent = nombre(choisies().length); };
    f.addEventListener('change', maj); maj();
    f.addEventListener('input', ev => { ev.target.removeAttribute('aria-invalid'); erreur.hidden = true; });
    const message = wa => { const g = t => wa ? '*' + t + '*' : t.toUpperCase(); return [`Bonjour ${T.prenom},`, '', `Le club ${v('club')} (${v('ville')}) souhaite s'inscrire à la ${T.nom}.`, '', g('Le club'), 'Club : ' + v('club'), 'Ville : ' + v('ville'), 'Responsable : ' + v('responsable'), 'Téléphone : ' + v('tel'), 'E-mail : ' + v('email'), '', g(`Nos équipes (${choisies().length})`),
      ...choisies().map(i => { const edu = [v('edu' + i), v('edutel' + i)].filter(Boolean).join(', '); return `- ${T.cats[i].c}, ${T.cats[i].jour.toLowerCase()}, ${T.cats[i].lieu.toLowerCase().replace(/ (.)/, (_, a) => ' ' + a.toUpperCase())}${edu ? ` (éducateur : ${edu})` : ''}`; }), '', 'Tarif : ' + T.tarif, '', "Merci de m'envoyer le RIB et les informations pratiques.", '', v('responsable'), v('club')].join('\n'); };
    const ouvrir = { mail: () => { location.href = `mailto:${T.email}?subject=${encodeURIComponent(`Inscription ${T.nom} - ${v('club')}`)}&body=${encodeURIComponent(message().replace(/\n/g, '\r\n'))}`; }, wa: () => window.open(`https://wa.me/${T.wa}?text=${encodeURIComponent(message(true))}`, '_blank', 'noopener') };
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const faux = CLUB.filter(n => !v(n) || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v(n))) || (n === 'tel' && v(n).replace(/\D/g, '').length < 10)).map(n => f.elements[n]);
      CLUB.forEach(n => f.elements[n].toggleAttribute('aria-invalid', false)); faux.forEach(x => x.setAttribute('aria-invalid', 'true'));
      const dire = [faux.length && 'Complétez ou corrigez les champs encadrés en rouge.', !choisies().length && 'Choisissez au moins une catégorie.'].filter(Boolean);
      erreur.textContent = dire.join(' '); erreur.hidden = !dire.length;
      if (dire.length) return (faux[0] || f.querySelector('[name=cat]')).focus();
      try { localStorage.setItem(CLE, JSON.stringify(Object.fromEntries(CLUB.map(n => [n, v(n)])))); } catch {}
      const par = ev.submitter?.value === 'wa' ? 'wa' : 'mail'; ouvrir[par]();
      d.querySelector('.ou').textContent = par === 'wa' ? "WhatsApp s'est ouvert avec votre message." : "Votre messagerie s'est ouverte avec votre message.";
      d.querySelector('.pour').textContent = `${v('club')}, ${v('ville')}`;
      d.querySelector('.choix').replaceChildren(...choisies().map(i => Object.assign(document.createElement('li'), { textContent: `${T.cats[i].c}, ${T.cats[i].jour.toLowerCase()}` })));
      setTimeout(() => d.showModal(), 250);
    });
    d.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-fait]'); if (ev.target === d) return d.close(); if (!b) return;
      const q = b.dataset.fait;
      if (q === 'fermer') d.close(); else if (ouvrir[q]) ouvrir[q]();
      else if (q === 'copier') { try { await navigator.clipboard.writeText(message()); b.textContent = 'Message copié'; } catch { b.textContent = 'Copie impossible ici'; } }
      else {
        const t = x => x.replace(/[\\;,]/g, '\\$&'), ts = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SC Herouville//Tournoi//FR', ...choisies().flatMap(i => { const x = T.cats[i]; return ['BEGIN:VEVENT', `UID:${x.c}-${x.iso}@scherouville.github.io`, 'DTSTAMP:' + ts, `DTSTART;TZID=Europe/Paris:${x.iso}T090000`, `DTEND;TZID=Europe/Paris:${x.iso}T${x.fin}`, 'SUMMARY:' + t(`${T.nom} - ${x.c}`), 'LOCATION:' + t(x.lieu + ', Hérouville-Saint-Clair'), 'END:VEVENT']; }), 'END:VCALENDAR'].join('\r\n');
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'summer-cup-2027.ics' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); b.textContent = 'Ouvrez le fichier téléchargé';
      }
    });
  });
  // Quelle catégorie ? L'année choisie affiche la réponse et remplit le formulaire d'inscription.
  document.querySelectorAll('.trouver').forEach(d => d.querySelector('select').addEventListener('change', ev => {
    const m = [...d.querySelectorAll('template')].find(x => x.dataset.annees.split(' ').includes(ev.target.value)), r = d.querySelector('.reponse');
    r.replaceChildren(...(m ? [m.content.cloneNode(true)] : []));
    try { sessionStorage.setItem('sch-annee', ev.target.value); } catch {}
    document.querySelectorAll('[data-nom="Année de naissance"]').forEach(x => { x.value = ev.target.value; });
  }));
  try { const a = sessionStorage.getItem('sch-annee'); if (a) document.querySelectorAll('[data-nom="Année de naissance"]').forEach(x => { x.value ||= a; }); } catch {}
  // Album : une photo s'agrandit au clic, avec précédente et suivante (boutons, flèches du clavier ou glissement).
  document.querySelectorAll('.album').forEach(al => {
    const page = al.parentElement, liens = [...page.querySelectorAll('.archive')];
    const d = document.createElement('dialog'); d.className = 'visionneuse'; d.setAttribute('aria-label', 'Photos du club');
    d.innerHTML = '<img alt=""><button type="button" class="fermer">Fermer</button><button type="button" class="avant">Précédente</button><p class="rang" aria-live="polite"></p><button type="button" class="apres">Suivante</button>';
    page.append(d); let n = 0, x0 = null; const im = d.querySelector('img');
    const voir = k => { n = (k + liens.length) % liens.length; im.src = liens[n].href; im.alt = liens[n].querySelector('img').alt; d.querySelector('.rang').textContent = (n + 1) + ' / ' + liens.length; };
    liens.forEach((a, k) => a.addEventListener('click', ev => { if (ev.ctrlKey || ev.metaKey) return; ev.preventDefault(); voir(k); d.showModal(); }));
    d.querySelector('.fermer').onclick = () => d.close(); d.querySelector('.avant').onclick = () => voir(n - 1); d.querySelector('.apres').onclick = () => voir(n + 1);
    d.addEventListener('keydown', ev => { if (ev.key === 'ArrowLeft') voir(n - 1); if (ev.key === 'ArrowRight') voir(n + 1); });
    d.addEventListener('touchstart', ev => { x0 = ev.touches.length === 1 ? ev.touches[0].clientX : null; }, { passive: true });
    d.addEventListener('touchend', ev => { if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) voir(n + (dx < 0 ? 1 : -1)); });
  });
  // Summer Cup : ballons, soleils, transat et parasol se promènent derrière la page. Rien ne bouge si le visiteur a réduit les animations.
  document.querySelectorAll('.plage').forEach(pl => {
    const page = pl.parentElement, bouton = page.querySelector('.pause-plage'), sable = page.querySelector('.sable');
    const loin = () => pl.classList.toggle('loin', sable.getBoundingClientRect().bottom < innerHeight * .85); addEventListener('scroll', loin, { passive: true }); loin();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const D = [[.06, .3, 62, 38], [.78, .2, -26, 20], [.04, .66, 34, -22], [.8, .58, -36, -26], [.5, .75, -70, -44], [.3, .16, 22, 26], [.9, .85, -54, 48]];
    const L = [...pl.children].map((el, i) => { const [x, y, vx, vy] = D[i]; return { el, x: x * innerWidth, y: y * innerHeight, vx, vy, a: 0, t: i * 2, type: el.className }; });
    let avant = 0, marche = true; pl.classList.add('anime'); bouton.hidden = false;
    const pas = h => {
      const dt = Math.min(.05, (h - avant) / 1000 || 0); avant = h;
      if (marche && pl.offsetParent !== undefined && pl.getClientRects().length) L.forEach(o => {
        const w = o.el.offsetWidth, z = o.el.offsetHeight; if (!w) return;
        o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt;
        const X = innerWidth - w * .75, Y = innerHeight - z * .75;
        if (o.x < -w * .25) o.vx = Math.abs(o.vx); if (o.x > X) o.vx = -Math.abs(o.vx); if (o.y < 90) o.vy = Math.abs(o.vy); if (o.y > Y) o.vy = -Math.abs(o.vy);
        o.x = Math.min(o.x, X + w); o.y = Math.min(o.y, Y + z);
        o.a = o.type === 'ballon' ? o.a + o.vx * dt * 115 / w : o.type === 'soleil' ? o.a + 14 * dt : Math.sin(o.t * 1.1) * 9;
        const saut = o.type === 'ballon' ? -Math.abs(Math.sin(o.t * 1.7)) * 46 : 0;
        o.el.style.transform = `translate(${o.x.toFixed(1)}px,${(o.y + saut).toFixed(1)}px) rotate(${o.a.toFixed(1)}deg)`;
      });
      requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
    bouton.addEventListener('click', () => { marche = !marche; bouton.textContent = marche ? "Arrêter l'animation" : "Relancer l'animation"; });
  });
  // Vidéo de la Summer Cup : lecture automatique sans le son quand elle est visible, sauf animations réduites ou économie de données.
  document.querySelectorAll('.film').forEach(f => {
    const v = f.querySelector('video'), lire = f.querySelector('.film-lecture'), son = f.querySelector('.film-son'); v.muted = true;
    let voulu = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
    const maj = () => { lire.textContent = v.paused ? 'Lire' : 'Pause'; son.textContent = v.muted ? 'Activer le son' : 'Couper le son'; };
    ['play', 'pause', 'volumechange'].forEach(x => v.addEventListener(x, maj)); maj();
    new IntersectionObserver(([x]) => { if (x.isIntersecting && voulu) v.play().catch(() => {}); else v.pause(); }, { threshold: .25 }).observe(v);
    const bascule = () => { voulu = v.paused; voulu ? v.play().catch(() => {}) : v.pause(); };
    lire.addEventListener('click', bascule); v.addEventListener('click', bascule);
    son.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted) { voulu = true; v.currentTime = 0; v.play().catch(() => {}); } });
  });
}

// Nos équipes : un seul pôle à l'écran, choisi par son onglet, par l'adresse (#u11) ou par la recherche. Sans JavaScript, tout reste affiché.
document.querySelectorAll('.outils-poles').forEach(o => {
  const poles = [...o.parentElement.querySelectorAll('[data-pole]')], onglets = [...o.querySelectorAll('nav a')], champ = o.querySelector('input'), rien = o.parentElement.querySelector('.rien');
  const plat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), cartes = poles.flatMap(p => [...p.querySelectorAll('.carte-cat')].map(c => ({ c, p, t: plat(c.textContent) })));
  let actuel = poles[0];
  const ouvrir = p => { actuel = p; champ.value = ''; rien.textContent = ''; cartes.forEach(x => { x.c.hidden = false; }); poles.forEach((x, i) => { x.hidden = x !== p; x.classList.remove('trouve'); x === p ? onglets[i].setAttribute('aria-current', 'true') : onglets[i].removeAttribute('aria-current'); }); };
  onglets.forEach((a, i) => a.addEventListener('click', ev => { ev.preventDefault(); ouvrir(poles[i]); history.replaceState(null, '', a.getAttribute('href')); }));
  champ.addEventListener('input', () => {
    const mots = plat(champ.value).split(/\s+/).filter(Boolean); if (!mots.length) return ouvrir(actuel);
    // « U1 » ne doit pas perdre U10 pendant la frappe, mais « U6 » ne doit pas trouver U16.
    let n = 0; cartes.forEach(x => { const oui = mots.every(m => (' ' + x.t.replace(/[^a-z0-9]+/g, ' ')).includes(' ' + m)); x.c.hidden = !oui; n += oui; });
    poles.forEach(p => { p.hidden = !cartes.some(x => x.p === p && !x.c.hidden); p.classList.add('trouve'); }); onglets.forEach(a => a.removeAttribute('aria-current'));
    rien.textContent = n ? '' : 'Aucun résultat pour « ' + champ.value.trim() + ' ».';
  });
  const adresse = () => { const x = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), p = x && x.closest('[data-pole]'); if (!p || !poles.includes(p)) return false; ouvrir(p); if (x !== p) x.scrollIntoView(); return true; };
  addEventListener('hashchange', adresse); if (!adresse()) ouvrir(poles[0]);
});

// Bandes à faire défiler : le doigt suffit sur téléphone, des flèches s'ajoutent à la souris.
document.querySelectorAll('.glisse').forEach(d => {
  const b = (t, sens) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.setAttribute('aria-label', sens < 0 ? 'Précédent' : 'Suivant'); x.addEventListener('click', () => d.scrollBy({ left: sens * d.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })); return x; };
  const f = document.createElement('div'), g = b('‹', -1), r = b('›', 1); f.className = 'fleches'; f.append(g, r); d.after(f);
  const maj = () => { f.hidden = d.scrollWidth <= d.clientWidth + 4; g.disabled = d.scrollLeft < 4; r.disabled = d.scrollLeft + d.clientWidth > d.scrollWidth - 4; };
  d.addEventListener('scroll', maj, { passive: true }); new ResizeObserver(maj).observe(d); d.addEventListener('load', maj, true); maj();
});
// Rejoindre le club : un seul formulaire à la fois. Sans JavaScript, les deux restent affichés.
document.querySelectorAll('.qui-inscrire').forEach(n => {
  const liens = [...n.querySelectorAll('a')], cibles = liens.map(a => document.getElementById(a.getAttribute('href').slice(1))), etapes = n.parentElement.querySelector('.etapes')?.closest('section');
  const choisir = i => { liens.forEach((a, k) => { k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); cibles[k].hidden = k !== i; }); if (etapes) etapes.hidden = i === 1; };
  liens.forEach((a, i) => a.addEventListener('click', ev => { ev.preventDefault(); choisir(i); history.replaceState(null, '', a.getAttribute('href')); }));
  const adresse = () => { const i = cibles.findIndex(c => '#' + c.id === location.hash); if (i < 0) return; choisir(i); setTimeout(() => n.scrollIntoView()); };
  choisir(0); adresse(); addEventListener('hashchange', adresse);
});
// Un lien vers un passage replié l'ouvre.
{ const deplier = () => { const x = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), d = x && x.closest('details'); if (d && !d.open) { d.open = true; x.scrollIntoView(); } }; addEventListener('hashchange', deplier); deplier(); }
