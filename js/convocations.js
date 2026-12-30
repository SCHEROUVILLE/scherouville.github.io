{
  const plus = n => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + n * 864e5));
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } }, garder = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
  const samedi = () => { let n = 0; while (new Date(plus(n) + 'T12:00').getDay() !== 6) n++; return plus(n); };
  const periode = d => { const j = new Date(d + 'T00:00:00Z'); if (j.getUTCDay() === 0) j.setUTCDate(j.getUTCDate() - 1); return j.toISOString().slice(0, 10); };
  // Version d'essai : personnes et équipes inventées, gardées seulement sur cet appareil.
  const DEMO = 'sch-essai-2', demo = () => {
    const noms = 'Adam Ballon,Bilal Crampon,Chloé Corner,David Dribble,Emma Filet,Farid Gardien,Gabin Passe,Hugo Penalty,Inès Tribune,Jules Lucarne,Karim Sifflet,Léa Maillot,Malo Poteau,Nina Surface,Oscar Tacle,Paul Touche,Rayan Volée,Sofia Victoire,Tom Banderole,Yanis Chrono'.split(','), h = (x, s = '') => s + '|' + x, A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let T; try { T = JSON.parse(lire(DEMO)); } catch {}
    T ||= { 'Accès': [{ identifiant: 'educateur', nom: 'Éducateur de test', categories: 'U11,U13', actif: 'oui', sel: 's', empreinte: h('essai2027', 's') }], Sessions: [], 'Catégories': [{ nom: 'U11', code: 'ESSAIU11' }, { nom: 'U13', code: 'ESSAIU13' }],
      'Équipes': ['Marc Vestiaire', 'Nadia Chasuble', 'Omar Plot', 'Julie Tableau'].flatMap(q => ['U11', 'U13'].map(categorie => ({ categorie, nom: categorie + ' ' + q }))), Joueurs: noms.map(nom => ({ categorie: 'U11', nom })),
      Convocations: [{ id: 'd1', categorie: 'U11', equipe: 'U11 Marc Vestiaire', adversaire: 'Club adverse', terrain: 'Extérieur', date: samedi(), rdv: '09:15', lieu: 'Au club', adresse: '', joueurs: JSON.stringify(noms.slice(0, 5)) }], 'Demandes seniors': [], 'Réglages': [] };
    const m = moteurConvocations({ lire: t => T[t].map(x => ({ ...x })), ecrire: (t, l) => { T[t] = l; garder(DEMO, JSON.stringify(T)); } }, { jour: () => plus(0), temps: () => Date.now(), hasard: n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => A[b % A.length]).join(''), empreinte: h, deriver: h });
    return p => Promise.resolve(m.executer(p));
  };
  let local; const appelVers = api => api ? p => fetch(api, { method: 'POST', body: new URLSearchParams({ d: JSON.stringify(p) }) }).then(r => r.json()).catch(() => ({ ok: false, message: 'Connexion impossible. Vérifiez le réseau et réessayez.' })) : p => (local ||= demo())(p);
  const h = (n, a = {}, ...f) => { const x = document.createElement(n); for (const [k, v] of Object.entries(a)) k.startsWith('on') ? x.addEventListener(k.slice(2), v) : v === true ? x.setAttribute(k, '') : v !== false && v != null && x.setAttribute(k, v); x.append(...f.flat().filter(y => y != null && y !== false)); return x; };
  const jour = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), hr = x => x.replace(':', 'h').replace(/^0(?=\d)/, '').replace(/h00$/, 'h');
  const btn = (t, f, second) => h('button', { type: 'button', class: 'btn' + (second ? ' second' : ''), onclick: f }, t), envoi = t => h('button', { class: 'btn', type: 'submit' }, t), lien = (t, f) => h('button', { type: 'button', class: 'lien', onclick: f }, t);
  const champ = (t, el, large) => h('label', { class: large ? 'large' : null }, h('span', {}, t), el), nb = n => n + (n > 1 ? ' joueurs convoqués' : ' joueur convoqué');
  const choix = (l, actuel, f, nom) => h('div', { class: 'choix', role: 'group', 'aria-label': nom }, l.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === actuel), onclick: () => v !== actuel && f(v) }, t)));

  // Onglet Convocations : familles et joueurs. Le lien partagé par l'éducateur contient le code de la catégorie, l'appareil le retient.
  document.querySelectorAll('[data-familles]').forEach(z => {
    const api = z.dataset.api, appel = appelVers(api), K = api ? 'sch-codes' : 'sch-codes-essai', note = h('p', { class: 'etat', role: 'status' }), corps = h('div', { class: 'espace' });
    let codes = [], actuel, tour = 0; try { codes = JSON.parse(lire(K)) || []; } catch {}
    const ranger = () => garder(K, codes.length ? JSON.stringify(codes) : null), dire = (t, g = '') => { note.textContent = t; note.className = 'etat ' + g; };
    const match = c => { const ou = c.lieu === 'Au club' ? z.dataset.club : c.adresse;
      return h('article', { class: 'match' }, h('div', { class: 'quand' }, h('span', {}, jour(c.date)), h('b', {}, hr(c.rdv)), h('small', {}, 'Heure du rendez-vous')),
        h('div', { class: 'quoi' }, h('h3', {}, c.equipe, h('span', {}, `Contre ${c.adversaire}, ${c.terrain === 'Domicile' ? 'à domicile' : "à l'extérieur"}`)), h('p', { class: 'ou' }, h('b', {}, c.lieu === 'Au club' ? 'Rendez-vous au club' : 'Rendez-vous sur place'), ou + ' ', h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ou), target: '_blank', rel: 'noopener' }, 'Itinéraire')),
          h('h4', {}, nb(c.joueurs.length)), h('ul', { class: 'convoques' }, c.joueurs.map(j => h('li', {}, j))))); };
    const saisie = () => { const i = h('input', { type: 'text', required: true, autocomplete: 'off', autocapitalize: 'characters', maxlength: 12 });
      corps.replaceChildren(h('form', { class: 'wa entree', onsubmit: ev => { ev.preventDefault(); voir(i.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); } }, h('p', { class: 'large' }, "Ouvrez le lien donné par l'éducateur, ou entrez le code de la catégorie. Votre téléphone le retient ensuite."), champ('Code de la catégorie', i, true), h('div', { class: 'large gestes' }, envoi('Voir les convocations'), codes.length > 0 && lien('Annuler', () => voir(codes[0].code))))); };
    const voir = async (code, doux) => {
      const n = ++tour; if (!doux) dire('Un instant…'); const r = await appel({ action: 'voir', code }); if (n !== tour) return;
      if (!r.ok) { if (doux) return; if (r.inconnu) { codes = codes.filter(x => x.code !== code); ranger(); } dire(r.message, 'faux'); return saisie(); }
      dire(''); actuel = code; codes = codes.filter(x => x.code === code || x.nom !== r.categorie); const deja = codes.find(x => x.code === code); deja ? deja.nom = r.categorie : codes.push({ code, nom: r.categorie }); ranger();
      corps.replaceChildren(...[codes.length > 1 && choix(codes.map(x => [x.code, x.nom]), code, voir, 'Catégorie'), h('section', {}, h('h2', {}, 'Convocations ' + r.categorie), r.convocations.length ? r.convocations.map(match) : h('p', {}, 'Aucune convocation en ligne pour le moment.')), h('p', { class: 'gestes' }, lien('Ajouter une autre catégorie', () => { tour++; actuel = null; saisie(); }), lien('Oublier ' + r.categorie + ' sur cet appareil', () => { codes = codes.filter(x => x.code !== code); ranger(); actuel = null; codes.length ? voir(codes[0].code) : saisie(); }))].filter(Boolean));
    };
    z.replaceChildren(note, corps); z.voir = voir;
    const duLien = () => { const c = location.hash.slice(1); if (!api || !/^[A-Z0-9]{8}$/.test(c)) return false; voir(c); return true; };
    addEventListener('hashchange', duLien); if (!duLien()) codes.length ? voir(codes[0].code) : saisie();
    // Une page laissée ouverte se met à jour quand on y revient.
    document.addEventListener('visibilitychange', () => { if (!document.hidden && actuel) voir(actuel, true); });
  });

  // Espace des éducateurs
  document.querySelectorAll('[data-espace]').forEach(z => {
    const api = z.dataset.api, appel = appelVers(api), K = api ? 'sch-espace' : 'sch-espace-essai', note = h('p', { class: 'etat', role: 'status' }), corps = h('div', { class: 'espace' }); z.replaceChildren(note, corps);
    let jeton = lire(K), moi, E;
    const dire = (t, genre = '') => { note.textContent = t; note.className = 'etat ' + genre; }, haut = () => z.scrollIntoView();
    const faire = async p => { // un seul envoi à la fois : les boutons attendent la réponse
      const b = [...z.querySelectorAll('button')].filter(x => !x.disabled); b.forEach(x => { x.disabled = true; }); dire('Un instant…');
      const r = await appel({ ...p, jeton }); b.forEach(x => { x.disabled = false; }); dire(r.ok ? '' : r.message, r.ok ? '' : 'faux');
      if (r.expiree) { jeton = null; garder(K); connexion(); dire(r.message, 'faux'); } if (!r.ok) note.scrollIntoView({ block: 'center' }); return r.ok ? r : (faire.doublon = r.doublon, null);
    };
    const connexion = () => {
      const i = h('input', { type: 'text', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' }), m = h('input', { type: 'password', required: true, autocomplete: 'current-password' });
      corps.replaceChildren(h('form', { class: 'wa entree', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'connexion', identifiant: i.value, motDePasse: m.value }); if (!r) return; jeton = r.jeton; garder(K, jeton); entrer(r); } }, champ('Identifiant', i, true), champ('Mot de passe', m, true), h('p', { class: 'large' }, envoi('Me connecter')), h('p', { class: 'large note' }, 'Mot de passe oublié ? Demandez-en un nouveau au club.')));
    };
    const entrer = r => { moi = r; if (r.categories.length) return choisir(r.categories[0]); corps.replaceChildren(h('p', {}, "Aucune catégorie n'est reliée à votre accès. Prévenez le club.")); };
    const choisir = async c => { const r = await faire({ action: 'categorie', categorie: c }); if (r) { E = r; tableau(); } };
    const fini = (r, t) => { E = r; tableau(); dire(t, 'juste'); haut(); };
    const prevu = c => { const g = h('p'), normal = () => g.replaceChildren(lien('Modifier', () => remplir(c.equipe, c)), lien('Supprimer', () => g.replaceChildren('Supprimer ? ', lien('Oui', async () => { const r = await faire({ action: 'supprimer', categorie: E.categorie, id: c.id }); if (r) fini(r, 'Convocation supprimée du site.'); }), lien('Non', normal)))); normal();
      return h('div', { class: 'prevu' }, h('b', {}, hr(c.rdv)), h('span', {}, `${jour(c.date)}, contre ${c.adversaire}. ${nb(c.joueurs.length)}.`), g); };
    const tableau = () => {
      const pret = E.joueurs.length, w = periode(samedi()), pris = new Set(E.convocations.filter(c => periode(c.date) === w).flatMap(c => c.joueurs)), reste = E.joueurs.filter(j => !pris.has(j));
      if (!api) document.querySelector('[data-familles]').dataset.code = E.code;
      const url = z.dataset.site + '/convocations/#' + E.code;
      corps.replaceChildren(...[h('div', { class: 'qui' }, h('p', {}, moi.nom), lien('Me déconnecter', async () => { await faire({ action: 'deconnexion' }); jeton = null; garder(K); connexion(); })),
        moi.categories.length > 1 && choix(moi.categories.map(c => [c, c]), E.categorie, choisir, 'Catégorie'),
        pret ? h('section', {}, h('h2', {}, 'Équipes ' + E.categorie), h('div', {}, E.equipes.map(q => { const l = E.convocations.filter(c => c.equipe === q); return h('div', { class: 'equipe-ligne' }, h('h3', {}, q), btn(l.length ? 'Autre match' : 'Convoquer', () => remplir(q), l.length > 0), l.map(prevu)); })),
          h('p', { class: 'bilan' }, `Week-end du ${jour(samedi()).replace(/^\S+ /, '')} : ${pris.size} sur ${pret} joueurs convoqués.` + (reste.length && pris.size ? ' Sans convocation : ' + reste.join(', ') + '.' : ''))) : h('p', {}, 'Commencez par enregistrer les joueurs de la catégorie.'),
        joueurs(!pret), equipes(),
        h('section', { class: 'lien-familles' }, h('h2', {}, 'Lien pour les familles'), h('p', {}, `Envoyez ce lien une seule fois. Il ouvre l'onglet Convocations du site sur les ${E.categorie}, toujours à jour.`), h('p', { class: 'adresse-lien' }, url), h('p', { class: 'gestes' }, btn('Copier le lien', async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(url); b.textContent = 'Lien copié'; } catch { b.textContent = 'Copie impossible : sélectionnez le lien'; } }), !api && lien('Voir la page des familles', () => { document.querySelector('[data-vue=familles]')?.click(); document.querySelector('[data-familles]').voir(E.code); }), lien('Changer le code', async () => { const r = await faire({ action: 'nouveauCode', categorie: E.categorie }); if (r) fini(r, "Nouveau lien créé. L'ancien ne marche plus : envoyez le nouveau aux familles."); }))),
        motDePasse()].filter(Boolean));
    };
    const listeTexte = (titre, aide, l, action, clef, fait, ouvert) => { const t = h('textarea', { rows: Math.min(18, Math.max(5, l.length + 2)) }); t.value = l.join('\n');
      return h('details', { open: ouvert }, h('summary', {}, titre), h('form', { class: 'wa', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action, categorie: E.categorie, [clef]: t.value.split('\n') }); if (r) fini(r, fait); } }, champ(aide, t, true), h('p', { class: 'large' }, envoi('Enregistrer')))); };
    const joueurs = ouvert => listeTexte(`Joueurs ${E.categorie} (${E.joueurs.length})`, 'Un joueur par ligne. Vous pouvez coller une liste entière.', E.joueurs, 'joueurs', 'joueurs', 'Liste des joueurs enregistrée.', ouvert);
    const equipes = () => listeTexte(`Mes équipes (${E.equipes.length})`, "Une équipe par ligne : catégorie, prénom et nom de l'éducateur.", E.equipes, 'equipes', 'equipes', 'Équipes enregistrées.');
    const motDePasse = () => { const a = h('input', { type: 'password', required: true, autocomplete: 'current-password' }), n = h('input', { type: 'password', required: true, minlength: 10, autocomplete: 'new-password' });
      return h('details', {}, h('summary', {}, 'Mon mot de passe'), h('form', { class: 'wa', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'motDePasse', ancien: a.value, nouveau: n.value }); if (r) { jeton = r.jeton; garder(K, jeton); tableau(); dire('Mot de passe changé.', 'juste'); haut(); } } }, champ('Mot de passe actuel', a), champ('Nouveau, 10 caractères minimum', n), h('p', { class: 'large' }, envoi('Changer le mot de passe')))); };
    const remplir = (equipe, c, date) => {
      const v = c || { date: date || samedi() }, noms = [...new Set([...E.joueurs, ...(v.joueurs || [])])], pose = (x, y) => { x.value = y || ''; return x; };
      const adv = pose(h('input', { type: 'text', required: true, maxlength: 80 }), v.adversaire), jr = pose(h('input', { type: 'date', required: true, min: plus(0) }), v.date), rdv = pose(h('input', { type: 'time', required: true }), v.rdv), adr = pose(h('input', { type: 'text', maxlength: 160 }), v.adresse);
      const duo = (nom, l, val) => l.map(t => h('input', { type: 'radio', name: nom, value: t, required: true, checked: val === t })), ter = duo('terrain', ['Domicile', 'Extérieur'], v.terrain), lieu = duo('lieu', ['Au club', 'Sur place'], v.lieu), val = l => l.find(x => x.checked)?.value;
      const bloc = (t, l) => h('fieldset', { class: 'large' }, h('legend', {}, t), h('div', { class: 'duo-choix' }, l.map(x => h('label', {}, x, x.value))));
      const cAdr = champ("Stade ou adresse du match", adr, true), cClub = h('p', { class: 'large note' }, z.dataset.club), majLieu = () => { const s = val(lieu); cAdr.hidden = s !== 'Sur place'; adr.required = s === 'Sur place'; cClub.hidden = s !== 'Au club'; }; majLieu();
      const cases = noms.map(j => ({ j, i: h('input', { type: 'checkbox', value: j, checked: (v.joueurs || []).includes(j) }) })), grille = h('div', { class: 'cases' }), total = h('b', { 'aria-live': 'polite' }), tout = lien('', () => { const l = cases.filter(x => !x.i.disabled), o = l.some(x => !x.i.checked); l.forEach(x => { x.i.checked = o; }); compte(); });
      const compte = () => { const l = cases.filter(x => !x.i.disabled), n = l.filter(x => x.i.checked).length; total.textContent = nb(n); tout.textContent = l.length && n === l.length ? 'Tout décocher' : 'Tout cocher'; };
      // Les joueurs déjà pris par une autre équipe le même week-end sont grisés et passent en bas de la liste.
      const majPris = () => { const p = {}; if (jr.value) E.convocations.filter(x => x.id !== v.id && periode(x.date) === periode(jr.value)).forEach(x => x.joueurs.forEach(j => { p[j] = x.equipe; }));
        cases.forEach(x => { x.pris = p[x.j]; x.i.disabled = !!x.pris; if (x.pris) x.i.checked = false; }); grille.replaceChildren(...[...cases].sort((a, b) => !!a.pris - !!b.pris).map(x => h('label', { class: x.pris ? 'pris' : null }, x.i, h('span', {}, x.j), x.pris && h('small', {}, 'Déjà avec ' + x.pris)))); compte(); }; majPris();
      jr.addEventListener('change', majPris); lieu.forEach(x => x.addEventListener('change', majLieu)); grille.addEventListener('change', compte);
      corps.replaceChildren(h('h2', {}, equipe), h('form', { class: 'wa', onsubmit: async ev => { ev.preventDefault(); const jourMatch = jr.value;
        const r = await faire({ action: 'enregistrer', categorie: E.categorie, convocation: { id: v.id, equipe, adversaire: adv.value, terrain: val(ter), date: jourMatch, rdv: rdv.value, lieu: val(lieu), adresse: val(lieu) === 'Sur place' ? adr.value : '', joueurs: cases.filter(x => x.i.checked && !x.i.disabled).map(x => x.j) } });
        if (!r) { if (faire.doublon) { const f = await appel({ action: 'categorie', categorie: E.categorie, jeton }); if (f.ok) { E = f; majPris(); } } return; }
        fini(r, c ? 'Convocation modifiée. Le site est à jour.' : 'Convocation en ligne sur le site.');
        const suite = !c && E.equipes.find(q => !E.convocations.some(x => x.equipe === q && periode(x.date) === periode(jourMatch))); if (suite) corps.prepend(h('p', {}, btn('Continuer avec ' + suite, () => remplir(suite, null, jourMatch)))); } },
        h('h3', { class: 'etape' }, 'Le match'), champ('Adversaire', adv, true), bloc('Lieu du match', ter), champ('Date du match', jr, true),
        h('h3', { class: 'etape' }, 'Le rendez-vous'), champ('Heure', rdv, true), bloc('Lieu du rendez-vous', lieu), cClub, cAdr,
        h('h3', { class: 'etape' }, 'Les joueurs'), h('div', { class: 'outils' }, total, tout), h('div', { class: 'large' }, grille),
        h('div', { class: 'large valider' }, envoi(c ? 'Mettre à jour le site' : 'Mettre en ligne'), btn('Annuler', () => { tableau(); dire(''); haut(); }, true))));
      dire(''); haut();
    };
    if (jeton) faire({ action: 'moi' }).then(r => r ? entrer(r) : jeton && connexion()); else connexion();
  });

  // Page d'essai : passer de l'éducateur aux familles, et tout remettre à zéro.
  document.querySelectorAll('[data-vue]').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('[data-vue]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const f = document.querySelector('[data-familles]'); document.querySelector('[data-espace]').hidden = b.dataset.vue !== 'espace'; f.hidden = b.dataset.vue !== 'familles'; if (!f.hidden) f.voir(f.dataset.code || 'ESSAIU11'); }));
  document.querySelector('.recommencer')?.addEventListener('click', () => { [DEMO, 'sch-espace-essai', 'sch-codes-essai'].forEach(k => garder(k)); location.reload(); });
}
