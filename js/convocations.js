{
  const plus = n => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + n * 864e5));
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } }, garder = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
  const samedi = () => { let n = 0; while (new Date(plus(n) + 'T12:00').getDay() !== 6) n++; return plus(n); };
  const periode = d => { const j = new Date(d + 'T00:00:00Z'); if (j.getUTCDay() === 0) j.setUTCDate(j.getUTCDate() - 1); return j.toISOString().slice(0, 10); };
  // Version d'essai : personnes, licences et équipes inventées, gardées seulement sur cet appareil.
  const DEMO = 'sch-essai-3', demo = () => {
    const J = 'BALLON Adam,CRAMPON Bilal,CORNER Chloé,DRIBBLE David,FILET Emma,GARDIEN Farid,PASSE Gabin,PENALTY Hugo,TRIBUNE Inès,LUCARNE Jules,SIFFLET Karim,MAILLOT Léa,POTEAU Malo,SURFACE Nina,TACLE Oscar,TOUCHE Paul,VOLEE Rayan,VICTOIRE Sofia,BANDEROLE Tom,CHRONO Yanis,ARBITRE Zoé,BRASSARD Amir,CALENDRIER Basile,CEINTURE Clara,CHAUSSETTE Diego,DRAPEAU Elsa,ECHARPE Fodé,FANION Gaspard,GAZON Hana,GOURDE Ilyes,LACET Jade,MEDAILLE Kévin,PELOUSE Lina,SURVETEMENT Moussa,TROPHEE Noah,VESTE Omar'.split(',').map((x, i) => ({ nom: x.split(' ')[0], prenom: x.split(' ')[1], licence: '99' + String(10000001 + i * 137) }));
    const h = (x, s = '') => s + '|' + x, A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let T; try { T = JSON.parse(lire(DEMO)); } catch {}
    T ||= { 'Accès': [{ identifiant: 'educateur', nom: 'Éducateur de test', categories: 'U11,U13', actif: 'oui', sel: 's', empreinte: h('essai2027', 's') }], Sessions: [], 'Catégories': [{ nom: 'U11', code: 'ESSAIU11', minimum: '8' }, { nom: 'U13', code: 'ESSAIU13', minimum: '8' }],
      'Équipes': ['Marc VESTIAIRE', 'Nadia CHASUBLE', 'Omar PLOT', 'Julie TABLEAU'].flatMap(q => ['U11', 'U13'].map(categorie => ({ categorie, nom: categorie + ' ' + q }))), Joueurs: J.map(j => ({ categorie: 'U11', ...j })),
      Convocations: [{ id: 'd1', categorie: 'U11', equipe: 'U11 Marc VESTIAIRE', adversaire: 'Club adverse', terrain: 'Extérieur', date: samedi(), rdv: '09:15', lieu: 'Au club', adresse: '', joueurs: JSON.stringify(J.slice(0, 8).map(j => ({ cle: j.licence, nom: j.nom, prenom: j.prenom }))) }], 'Demandes seniors': [], 'Réglages': [] };
    const m = moteurConvocations({ lire: t => T[t].map(x => ({ ...x })), ecrire: (t, l) => { T[t] = l; garder(DEMO, JSON.stringify(T)); } }, { jour: () => plus(0), temps: () => Date.now(), hasard: n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => A[b % A.length]).join(''), empreinte: h, deriver: h });
    return p => Promise.resolve(m.executer(p));
  };
  let local; const appelVers = api => api ? p => fetch(api, { method: 'POST', body: new URLSearchParams({ d: JSON.stringify(p) }) }).then(r => r.json()).catch(() => ({ ok: false, message: 'Connexion impossible. Vérifiez le réseau et réessayez.' })) : p => (local ||= demo())(p);
  const h = (n, a = {}, ...f) => { const x = document.createElement(n); for (const [k, v] of Object.entries(a)) k.startsWith('on') ? x.addEventListener(k.slice(2), v) : v === true ? x.setAttribute(k, '') : v !== false && v != null && x.setAttribute(k, v); x.append(...f.flat().filter(y => y != null && y !== false)); return x; };
  const jour = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), court = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }), hr = x => x.replace(':', 'h').replace(/^0(?=\d)/, '').replace(/h00$/, 'h'), Maj = t => t[0].toUpperCase() + t.slice(1);
  const lien = (t, f) => h('button', { type: 'button', class: 'lien', onclick: f }, t), ok = t => h('button', { class: 'ok', type: 'submit' }, t);
  const zone = (type, a = {}, v = '') => { const x = h('input', { type, class: 'z', ...a }); x.value = v; return x; }, choisir = (l, v, a = {}) => h('select', { class: 'z', ...a }, l.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return h('option', { value: k, selected: k === v }, t); }));
  const champ = (t, el, cl = '') => h('label', { class: 'ch ' + cl }, h('span', {}, t), el);

  // Onglet Convocations : familles et joueurs. Le lien donné par l'éducateur contient le code de la catégorie, l'appareil le retient.
  document.querySelectorAll('[data-familles]').forEach(z => {
    const api = z.dataset.api, appel = appelVers(api), K = api ? 'sch-codes' : 'sch-codes-essai', note = h('p', { class: 'etat', role: 'status' }), corps = h('div');
    let codes = [], actuel, tour = 0; try { codes = JSON.parse(lire(K)) || []; } catch {}
    const ranger = () => garder(K, codes.length ? JSON.stringify(codes) : null), dire = (t, g = '') => { note.textContent = t; note.className = 'etat ' + g; };
    const feuille = c => { const ou = c.lieu === 'Au club' ? z.dataset.club : c.adresse;
      return h('article', { class: 'feuille' }, h('h3', {}, c.equipe), h('p', {}, h('b', {}, Maj(jour(c.date))), `, contre ${c.adversaire}, ${c.terrain === 'Domicile' ? 'à domicile' : "à l'extérieur"}`), h('p', {}, h('b', {}, `Rendez-vous à ${hr(c.rdv)} ${c.lieu === 'Au club' ? 'au club' : 'sur place'}`), ` : ${ou} (`, h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ou), target: '_blank', rel: 'noopener' }, 'itinéraire'), ')'), h('ol', {}, c.joueurs.map(j => h('li', {}, j)))); };
    const saisie = () => { const i = zone('text', { required: true, autocomplete: 'off', autocapitalize: 'characters', maxlength: 12 });
      corps.replaceChildren(h('form', { class: 'conv-connexion', onsubmit: ev => { ev.preventDefault(); voir(i.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); } }, h('p', {}, "Ouvrez le lien donné par l'éducateur, ou entrez le code de la catégorie. Il est ensuite retenu sur cet appareil."), champ('Code de la catégorie', i), ok('Voir les convocations'), codes.length > 0 && lien('Annuler', () => voir(codes[0].code)))); };
    const voir = async (code, doux) => {
      const n = ++tour; if (!doux) dire('Chargement…'); const r = await appel({ action: 'voir', code }); if (n !== tour) return;
      if (!r.ok) { if (doux) return; if (r.inconnu) { codes = codes.filter(x => x.code !== code); ranger(); } dire(r.message, 'faux'); return saisie(); }
      dire(''); actuel = code; codes = codes.filter(x => x.code === code || x.nom !== r.categorie); const deja = codes.find(x => x.code === code); deja ? deja.nom = r.categorie : codes.push({ code, nom: r.categorie }); ranger();
      corps.replaceChildren(h('div', { class: 'conv-menu' }, codes.map(x => h('button', { type: 'button', 'aria-current': x.code === code ? 'true' : null, onclick: () => voir(x.code) }, x.nom))), ...(r.convocations.length ? r.convocations.map(feuille) : [h('p', {}, `Aucune convocation ${r.categorie} pour le moment.`)]),
        h('p', { class: 'conv-suite' }, lien('Ajouter une catégorie', () => { tour++; actuel = null; saisie(); }), lien('Retirer ' + r.categorie, () => { codes = codes.filter(x => x.code !== code); ranger(); actuel = null; codes.length ? voir(codes[0].code) : saisie(); })));
    };
    z.replaceChildren(note, corps); z.voir = voir;
    const duLien = () => { const c = location.hash.slice(1); if (!api || !/^[A-Z0-9]{8}$/.test(c)) return false; voir(c); return true; };
    addEventListener('hashchange', duLien); if (!duLien()) codes.length ? voir(codes[0].code) : saisie();
    // Une page laissée ouverte se met à jour quand on y revient.
    document.addEventListener('visibilitychange', () => { if (!document.hidden && actuel) voir(actuel, true); });
  });

  // Espace des éducateurs
  document.querySelectorAll('[data-espace]').forEach(z => {
    const api = z.dataset.api, appel = appelVers(api), K = api ? 'sch-espace' : 'sch-espace-essai', note = h('p', { class: 'etat', role: 'status' }), corps = h('div'); z.replaceChildren(note, corps);
    let jeton = lire(K), moi, E, page = 'Convocations', equipe, date = samedi(), brouillons = {};
    const dire = (t, genre = '') => { note.textContent = t; note.className = 'etat ' + genre; };
    const faire = async p => { // un seul envoi à la fois : les boutons attendent la réponse
      const b = [...z.querySelectorAll('button')].filter(x => !x.disabled); b.forEach(x => { x.disabled = true; }); dire('Un instant…');
      const r = await appel({ ...p, jeton }); b.forEach(x => { x.disabled = false; }); dire(r.ok ? '' : r.message, r.ok ? '' : 'faux');
      if (r.expiree) { jeton = null; garder(K); connexion(); dire(r.message, 'faux'); } if (!r.ok) note.scrollIntoView({ block: 'center' }); return r;
    };
    const connexion = () => {
      const i = zone('text', { required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' }), m = zone('password', { required: true, autocomplete: 'current-password' });
      corps.replaceChildren(h('form', { class: 'conv-connexion', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'connexion', identifiant: i.value, motDePasse: m.value }); if (!r.ok) return; jeton = r.jeton; garder(K, jeton); entrer(r); } }, champ('Identifiant', i), champ('Mot de passe', m), ok('Se connecter'), h('p', {}, 'Mot de passe oublié ? Demandez-en un nouveau au club.')));
    };
    const entrer = r => { moi = r; if (r.categories.length) return categorie(r.categories[0]); corps.replaceChildren(h('p', {}, "Aucune catégorie n'est reliée à votre accès. Prévenez le club.")); };
    const categorie = async c => { const r = await faire({ action: 'categorie', categorie: c }); if (r.ok) { E = r; equipe = null; brouillons = {}; if (!E.joueurs.length) page = 'Joueurs'; montrer(); } };
    const montrer = () => {
      if (!api) document.querySelector('[data-familles]').dataset.code = E.code;
      corps.replaceChildren(h('div', { class: 'conv-qui' }, h('span', {}, moi.nom), lien('Se déconnecter', async () => { await faire({ action: 'deconnexion' }); jeton = null; garder(K); connexion(); })),
        h('nav', { class: 'conv-menu', 'aria-label': 'Espace éducateurs' }, Object.keys(pages).map(p => h('button', { type: 'button', 'aria-current': p === page ? 'page' : null, onclick: () => { page = p; dire(''); montrer(); } }, p))), h('div', {}, pages[page]()));
    };
    const choixCategorie = () => champ('Catégorie', choisir(moi.categories, E.categorie, { onchange: ev => categorie(ev.target.value) }));
    const nb = n => n + (n > 1 ? ' joueurs' : ' joueur');
    const convocations = () => {
      equipe ||= E.equipes.find(q => !E.convocations.some(c => c.equipe === q && periode(c.date) === periode(date))) || E.equipes[0];
      if (!E.joueurs.length) return h('div', {}, h('div', { class: 'conv-form' }, choixCategorie()), h('p', { class: 'conv-suite' }, `Aucun joueur ${E.categorie} enregistré. `, lien('Coller la liste', () => { page = 'Joueurs'; montrer(); })));
      const enLigne = E.convocations.find(c => c.equipe === equipe && c.date === date), cleB = equipe + '|' + date, v = brouillons[cleB] || (enLigne ? { ...enLigne, joueurs: enLigne.joueurs.map(j => j.cle) } : { joueurs: [] });
      const coches = new Set(v.joueurs), pris = {}; E.convocations.filter(c => c !== enLigne && periode(c.date) === periode(date)).forEach(c => c.joueurs.forEach(j => { pris[j.cle] = c.equipe; })); E.ailleurs.filter(c => periode(c.date) === periode(date)).forEach(c => c.cles.forEach(k => { pris[k] = c.equipe; })); Object.keys(pris).forEach(k => coches.delete(k));
      const lib = q => q + (E.convocations.some(c => c.equipe === q && periode(c.date) === periode(date)) ? ' (en ligne)' : '');
      const eq = choisir(E.equipes.map(q => [q, lib(q)]), equipe, { onchange: ev => { equipe = ev.target.value; dire(''); montrer(); } }); eq.classList.add('equipe-choisie');
      const jr = zone('date', { required: true, min: plus(0), onchange: ev => { if (ev.target.value) { date = ev.target.value; dire(''); montrer(); } } }, date);
      const adv = zone('text', { required: true, maxlength: 80 }, v.adversaire), ter = choisir([['', 'Choisir'], 'Domicile', 'Extérieur'], v.terrain, { required: true }), rdv = zone('time', { required: true }, v.rdv), lieu = choisir([['', 'Choisir'], 'Au club', 'Sur place'], v.lieu, { required: true }), adr = zone('text', { maxlength: 160 }, v.adresse), cAdr = champ('Stade ou adresse', adr, 'entier');
      const majLieu = () => { cAdr.hidden = lieu.value !== 'Sur place'; adr.required = !cAdr.hidden; }; majLieu();
      const saisi = () => ({ id: enLigne?.id, equipe, date, adversaire: adv.value, terrain: ter.value, rdv: rdv.value, lieu: lieu.value, adresse: cAdr.hidden ? '' : adr.value, joueurs: [...coches] });
      const total = h('span', { 'aria-live': 'polite' }), compte = () => { const n = coches.size, m = E.minimum - n; total.replaceChildren(h('b', {}, nb(n)), ...(E.minimum > 1 && m > 0 ? [h('span', { class: 'manque-joueurs' }, `, encore ${m} au minimum`)] : [])); };
      const noter = () => { brouillons[cleB] = saisi(); compte(); }; // changer d'équipe ne fait pas perdre la saisie en cours
      const connus = new Set(E.joueurs.map(j => j.cle)), tous = [...E.joueurs, ...(enLigne ? enLigne.joueurs.filter(j => !connus.has(j.cle)).map(j => ({ ...j, licence: '' })) : [])];
      const rangees = tous.map(j => { const p = pris[j.cle], c = h('input', { type: 'checkbox', 'aria-label': `${j.nom} ${j.prenom}` + (p ? `, déjà avec ${p}` : ''), disabled: !!p, checked: coches.has(j.cle) }), tr = h('tr', { class: p ? 'pris' : coches.has(j.cle) ? 'coche' : null }, h('td', {}, c), h('td', { class: 'jn' }, j.nom), h('td', {}, j.prenom), h('td', {}, p ? p.replace(E.categorie + ' ', '') : j.licence));
        if (!p) tr.addEventListener('click', ev => { if (ev.target !== c) c.checked = !c.checked; c.checked ? coches.add(j.cle) : coches.delete(j.cle); tr.className = c.checked ? 'coche' : ''; noter(); }); return tr; });
      compte();
      const f = h('form', { oninput: () => { majLieu(); noter(); }, onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'enregistrer', categorie: E.categorie, convocation: saisi() });
        if (r.ok) { E = r; delete brouillons[cleB]; const fait = equipe, suite = E.equipes.find(q => !E.convocations.some(c => c.equipe === q && periode(c.date) === periode(date))); equipe = suite || equipe; montrer(); dire(`${fait} : convocation en ligne sur le site.` + (suite ? ` À faire : ${suite}.` : ' Toutes les équipes sont faites.')); z.scrollIntoView(); }
        else if (r.doublon) { const e2 = await appel({ action: 'categorie', categorie: E.categorie, jeton }); if (e2.ok) { E = e2; montrer(); dire(r.message, 'faux'); } } } },
        h('div', { class: 'conv-form' }, choixCategorie(), champ('Date du match', jr), champ('Équipe', eq, 'entier'), champ('Adversaire', adv), champ('Match à', ter), champ('Heure du rendez-vous', rdv), champ('Rendez-vous', lieu), cAdr),
        h('table', { class: 'grille' }, h('thead', {}, h('tr', {}, h('th', {}), h('th', {}, 'Nom'), h('th', {}, 'Prénom'), h('th', {}, 'Licence'))), h('tbody', {}, rangees)),
        h('div', { class: 'conv-bas' }, total, ok(enLigne ? 'Mettre à jour' : 'Mettre en ligne')));
      const suivi = E.convocations.length > 0 && h('section', { class: 'conv-suite' }, h('h2', {}, 'En ligne'), h('table', { class: 'lignes' }, h('tbody', {}, E.convocations.map(c => { const g = h('td'), normal = () => g.replaceChildren(lien('Modifier', () => { equipe = c.equipe; date = c.date; dire(''); montrer(); z.scrollIntoView(); }), lien('Supprimer', () => g.replaceChildren('Sûr ?', lien('Oui', async () => { const r = await faire({ action: 'supprimer', categorie: E.categorie, id: c.id }); if (r.ok) { E = r; delete brouillons[c.equipe + '|' + c.date]; montrer(); dire('Convocation retirée du site.'); } }), lien('Non', normal)))); normal();
        return h('tr', {}, h('td', {}, h('b', {}, c.equipe), h('br'), `${court(c.date)}, ${hr(c.rdv)}, ${c.adversaire}, ${nb(c.joueurs.length)}`), g); }))));
      return h('div', {}, f, suivi);
    };
    const coller = (action, clef, titre, aide, valeur, rows, fait) => { const t = h('textarea', { class: 'z', rows, spellcheck: 'false' }); t.value = valeur;
      return h('form', { class: 'conv-liste', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action, categorie: E.categorie, [clef]: clef === 'texte' ? t.value : t.value.split('\n') }); if (r.ok) { E = r; equipe = null; brouillons = {}; montrer(); dire(fait(r)); } } }, h('div', { class: 'conv-form' }, choixCategorie()), champ(titre, t), h('p', {}, aide), ok('Enregistrer')); };
    const pages = {
      Convocations: convocations,
      Joueurs: () => coller('joueurs', 'texte', `Nom, prénom, numéro de licence (${E.joueurs.length})`, 'Collez ici les colonnes de votre fichier Excel ou de Footclubs, un joueur par ligne. La liste remplace la précédente.', E.joueurs.map(j => [j.nom, j.prenom, j.licence].join('\t')).join('\n'), 16, r => `${nb(r.joueurs.length)} ${r.categorie} dans la grille.` + (r.joueurs.some(j => !j.licence) ? ` Sans licence : ${r.joueurs.filter(j => !j.licence).map(j => j.nom).join(', ')}.` : '')),
      'Équipes': () => coller('equipes', 'equipes', `Équipes ${E.categorie}`, "Une équipe par ligne : catégorie, prénom et nom de l'éducateur.", E.equipes.join('\n'), 7, () => 'Équipes enregistrées.'),
      Familles: () => { const u = zone('text', { readonly: true, onfocus: ev => ev.target.select() }, z.dataset.site + '/convocations/#' + E.code);
        return h('div', { class: 'conv-liste' }, h('div', { class: 'conv-form' }, choixCategorie()), h('p', {}, `Ce lien ouvre les convocations ${E.categorie} sur le site. Envoyez-le une fois aux familles, il reste le même.`), champ('Lien à copier', u), h('button', { type: 'button', class: 'ok', onclick: async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(u.value); b.textContent = 'Lien copié'; } catch { u.select(); b.textContent = 'Lien sélectionné, copiez-le'; } } }, 'Copier le lien'),
          h('p', {}, "Si le lien circule en dehors du club : ", lien('créer un nouveau lien', async () => { const r = await faire({ action: 'nouveauCode', categorie: E.categorie }); if (r.ok) { E = r; montrer(); dire("Nouveau lien créé. L'ancien ne marche plus."); } }))); },
      Compte: () => { const a = zone('password', { required: true, autocomplete: 'current-password' }), n = zone('password', { required: true, minlength: 10, autocomplete: 'new-password' });
        return h('form', { class: 'conv-connexion', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'motDePasse', ancien: a.value, nouveau: n.value }); if (r.ok) { jeton = r.jeton; garder(K, jeton); montrer(); dire('Mot de passe changé.'); } } }, champ('Mot de passe actuel', a), champ('Nouveau mot de passe, 10 caractères minimum', n), ok('Changer')); },
    };
    if (jeton) faire({ action: 'moi' }).then(r => r.ok ? entrer(r) : jeton && connexion()); else connexion();
  });

  // Page d'essai : passer de l'éducateur aux familles, et tout remettre à zéro.
  document.querySelectorAll('[data-vue]').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('[data-vue]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const f = document.querySelector('[data-familles]'); document.querySelector('[data-espace]').hidden = b.dataset.vue !== 'espace'; f.hidden = b.dataset.vue !== 'familles'; if (!f.hidden) f.voir(f.dataset.code || 'ESSAIU11'); }));
  document.querySelector('.recommencer')?.addEventListener('click', () => { [DEMO, 'sch-espace-essai', 'sch-codes-essai'].forEach(k => garder(k)); location.reload(); });
}
