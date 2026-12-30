document.querySelectorAll('[data-espace]').forEach(z => {
  const plus = n => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + n * 864e5));
  // Version d'essai : personnes inventées, gardées seulement sur cet appareil.
  const DEMO = 'sch-essai', demo = () => {
    const noms = 'Adam Ballon,Bilal Crampon,Chloé Corner,David Dribble,Emma Filet,Farid Gardien,Gabin Passe,Hugo Penalty,Inès Tribune,Jules Lucarne,Karim Sifflet,Léa Maillot,Malo Poteau,Nina Surface,Oscar Tacle,Paul Touche,Rayan Volée,Sofia Victoire,Tom Banderole,Yanis Chrono'.split(','), h = (x, s = '') => s + '|' + x, A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let T; try { T = JSON.parse(localStorage.getItem(DEMO)); } catch {}
    T ||= { 'Accès': [{ identifiant: 'educateur', nom: 'Éducateur de test', categories: 'U11,U13', actif: 'oui', sel: 's', empreinte: h('essai2027', 's') }], Sessions: [], 'Catégories': ['U11', 'U13', 'Seniors'].map(nom => ({ nom })), Joueurs: noms.map(nom => ({ categorie: 'U11', nom })),
      Convocations: [{ id: 'd1', categorie: 'U11', adversaire: 'Ancien adversaire', terrain: 'Extérieur', date: plus(-10), rdv: '13:00', auteur: 'Éducateur de test', joueurs: JSON.stringify(noms.slice(0, 12)) }], 'Demandes seniors': [], 'Réglages': [] };
    const m = moteurConvocations({ lire: t => T[t].map(x => ({ ...x })), ecrire: (t, l) => { T[t] = l; try { localStorage.setItem(DEMO, JSON.stringify(T)); } catch {} } }, { jour: () => plus(0), temps: () => Date.now(), hasard: n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => A[b % A.length]).join(''), empreinte: h, deriver: h });
    return p => Promise.resolve(m.executer(p));
  };
  const api = z.dataset.api, K = api ? 'sch-espace' : 'sch-espace-essai', garder = v => { try { v ? localStorage.setItem(K, v) : localStorage.removeItem(K); } catch {} };
  const appel = api ? p => fetch(api, { method: 'POST', body: new URLSearchParams({ d: JSON.stringify(p) }) }).then(r => r.json()).catch(() => ({ ok: false, message: 'Connexion impossible. Vérifiez le réseau et réessayez.' })) : demo();
  const h = (n, a = {}, ...f) => { const x = document.createElement(n); for (const [k, v] of Object.entries(a)) k.startsWith('on') ? x.addEventListener(k.slice(2), v) : v === true ? x.setAttribute(k, '') : v !== false && v != null && x.setAttribute(k, v); x.append(...f.flat().filter(y => y != null && y !== false)); return x; };
  const jour = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), hr = x => x.replace(':', 'h').replace(/^0(?=\d)/, '').replace(/h00$/, 'h');
  const btn = (t, f, second) => h('button', { type: 'button', class: 'btn' + (second ? ' second' : ''), onclick: f }, t), envoi = t => h('button', { class: 'btn', type: 'submit' }, t);
  const champ = (t, el, large) => h('label', { class: large ? 'large' : null }, h('span', {}, t), el), nb = n => n + (n > 1 ? ' joueurs convoqués' : ' joueur convoqué');
  const note = h('p', { class: 'etat', role: 'status' }), corps = h('div', { class: 'espace' }); z.replaceChildren(note, corps);
  let jeton = null, moi, E; try { jeton = localStorage.getItem(K); } catch {}
  const dire = (t, genre = '') => { note.textContent = t; note.className = 'etat ' + genre; };
  const faire = async p => { // un seul envoi à la fois : les boutons attendent la réponse
    const b = [...z.querySelectorAll('button')].filter(x => !x.disabled); b.forEach(x => { x.disabled = true; }); dire('Un instant…');
    const r = await appel({ ...p, jeton }); b.forEach(x => { x.disabled = false; }); dire(r.ok ? '' : r.message, r.ok ? '' : 'faux');
    if (r.expiree) { jeton = null; garder(); connexion(); dire(r.message, 'faux'); } if (!r.ok) note.scrollIntoView({ block: 'center' }); return r.ok ? r : null;
  };
  const haut = () => z.scrollIntoView();
  const connexion = () => {
    const i = h('input', { type: 'text', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' }), m = h('input', { type: 'password', required: true, autocomplete: 'current-password' });
    corps.replaceChildren(h('form', { class: 'wa entree', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'connexion', identifiant: i.value, motDePasse: m.value }); if (!r) return; jeton = r.jeton; garder(jeton); entrer(r); } }, champ('Identifiant', i, true), champ('Mot de passe', m, true), h('p', { class: 'large' }, envoi('Me connecter')), h('p', { class: 'large note' }, 'Mot de passe oublié ? Demandez-en un nouveau au club.')));
  };
  const entrer = r => { moi = r; if (r.categories.length) return choisir(r.categories[0]); corps.replaceChildren(h('p', {}, "Aucune catégorie n'est reliée à votre accès. Prévenez le club.")); };
  const choisir = async c => { const r = await faire({ action: 'categorie', categorie: c }); if (r) { E = r; tableau(); } };
  const texte = c => `*Convocation ${E.categorie}*\nContre ${c.adversaire}, ${c.terrain === 'Domicile' ? 'à domicile' : "à l'extérieur"}\n${jour(c.date)}\nRendez-vous à ${hr(c.rdv)}\n\n${nb(c.joueurs.length)} :\n${c.joueurs.map(j => '- ' + j).join('\n')}`;
  const fiche = c => { const g = h('p', { class: 'gestes' }), normal = () => g.replaceChildren(btn('Partager sur WhatsApp', () => window.open('https://wa.me/?text=' + encodeURIComponent(texte(c)), '_blank', 'noopener')), btn('Modifier', () => remplir(c), true), btn('Supprimer', () => g.replaceChildren(h('span', {}, 'Supprimer définitivement ?'), btn('Oui, supprimer', async () => { const r = await faire({ action: 'supprimer', categorie: E.categorie, id: c.id }); if (r) { E = r; tableau(); dire('Convocation supprimée.', 'juste'); haut(); } }), btn('Annuler', normal, true)), true)); normal();
    return h('article', { class: 'convocation' }, h('h3', {}, h('span', {}, jour(c.date)), 'Contre ' + c.adversaire), h('dl', { class: 'champs' }, [['Rendez-vous', hr(c.rdv)], ['Lieu', c.terrain]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), h('h4', {}, nb(c.joueurs.length)), h('ul', { class: 'convoques' }, c.joueurs.map(j => h('li', {}, j))), h('p', { class: 'note' }, 'Créée par ' + c.auteur), g); };
  const tableau = () => {
    const vide = !E.joueurs.length;
    corps.replaceChildren(h('div', { class: 'qui' }, h('p', {}, moi.nom), h('button', { type: 'button', class: 'lien', onclick: async () => { await faire({ action: 'deconnexion' }); jeton = null; garder(); connexion(); } }, 'Me déconnecter')),
      h('div', { class: 'choix-categorie', role: 'group', 'aria-label': 'Catégorie' }, moi.categories.map(c => h('button', { type: 'button', 'aria-pressed': String(c === E.categorie), onclick: () => c !== E.categorie && choisir(c) }, c))),
      vide ? h('p', {}, 'Commencez par enregistrer les joueurs de la catégorie.') : h('p', {}, btn('Nouvelle convocation', () => remplir())),
      h('section', {}, h('h2', {}, 'À venir'), E.avenir.length ? E.avenir.map(fiche) : h('p', {}, 'Aucune convocation à venir.')),
      h('details', {}, h('summary', {}, `Historique (${E.historique.length})`), E.historique.length ? E.historique.map(fiche) : h('p', {}, "Les convocations passées s'affichent ici.")),
      joueurs(vide), motDePasse());
  };
  const joueurs = ouvert => { const t = h('textarea', { rows: Math.min(18, Math.max(8, E.joueurs.length + 2)) }); t.value = E.joueurs.join('\n');
    return h('details', { open: ouvert }, h('summary', {}, `Joueurs ${E.categorie} (${E.joueurs.length})`), h('form', { class: 'wa', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'joueurs', categorie: E.categorie, joueurs: t.value.split('\n') }); if (r) { E = r; tableau(); dire('Liste des joueurs enregistrée.', 'juste'); haut(); } } }, champ('Un joueur par ligne. Vous pouvez coller une liste entière.', t, true), h('p', { class: 'large' }, envoi('Enregistrer les joueurs')))); };
  const motDePasse = () => { const a = h('input', { type: 'password', required: true, autocomplete: 'current-password' }), n = h('input', { type: 'password', required: true, minlength: 10, autocomplete: 'new-password' });
    return h('details', {}, h('summary', {}, 'Mon mot de passe'), h('form', { class: 'wa', onsubmit: async ev => { ev.preventDefault(); const r = await faire({ action: 'motDePasse', ancien: a.value, nouveau: n.value }); if (r) { jeton = r.jeton; garder(jeton); tableau(); dire('Mot de passe changé.', 'juste'); haut(); } } }, champ('Mot de passe actuel', a), champ('Nouveau, 10 caractères minimum', n), h('p', { class: 'large' }, envoi('Changer le mot de passe')))); };
  const remplir = c => {
    const v = c || {}, noms = [...new Set([...E.joueurs, ...(v.joueurs || [])])];
    const adv = h('input', { type: 'text', required: true, maxlength: 80 }); adv.value = v.adversaire || '';
    const date = h('input', { type: 'date', required: true, min: c && c.date < plus(0) ? c.date : plus(0) }); date.value = v.date || ''; const rdv = h('input', { type: 'time', required: true }); rdv.value = v.rdv || '';
    const ter = ['Domicile', 'Extérieur'].map(t => h('input', { type: 'radio', name: 'terrain', value: t, required: true, checked: v.terrain === t }));
    const cases = noms.map(j => h('input', { type: 'checkbox', value: j, checked: (v.joueurs || []).includes(j) })), total = h('span', { 'aria-live': 'polite' }), tout = h('button', { type: 'button', class: 'lien', onclick: () => { const o = cases.some(x => !x.checked); cases.forEach(x => { x.checked = o; }); compte(); } });
    const compte = () => { const n = cases.filter(x => x.checked).length; total.textContent = n + ' sur ' + cases.length; tout.textContent = n === cases.length ? 'Tout décocher' : 'Tout cocher'; }; compte();
    corps.replaceChildren(h('h2', {}, (c ? 'Modifier la convocation ' : 'Nouvelle convocation ') + E.categorie), h('form', { class: 'wa', onchange: compte, onsubmit: async ev => { ev.preventDefault();
      const r = await faire({ action: 'enregistrer', categorie: E.categorie, convocation: { id: v.id, adversaire: adv.value, date: date.value, rdv: rdv.value, terrain: ter.find(x => x.checked)?.value, joueurs: cases.filter(x => x.checked).map(x => x.value) } });
      if (r) { E = r; tableau(); dire(c ? 'Convocation modifiée.' : 'Convocation enregistrée. Vous pouvez la partager sur WhatsApp.', 'juste'); haut(); } } },
      champ('Adversaire', adv, true), h('fieldset', { class: 'large terrain' }, h('legend', {}, 'Lieu de la rencontre'), ter.map(x => h('label', {}, x, x.value))), champ('Date du match', date), champ('Heure du rendez-vous', rdv),
      h('fieldset', { class: 'large joueurs' }, h('legend', {}, 'Joueurs convoqués : ', total), h('div', { class: 'tout' }, tout), cases.map(x => h('label', {}, x, x.value))),
      h('div', { class: 'large valider' }, envoi('Enregistrer la convocation'), btn('Annuler', () => { tableau(); dire(''); haut(); }, true))));
    dire(''); haut();
  };
  document.querySelector('.recommencer')?.addEventListener('click', () => { try { localStorage.removeItem(DEMO); localStorage.removeItem(K); } catch {} location.reload(); });
  if (jeton) faire({ action: 'moi' }).then(r => r ? entrer(r) : jeton && connexion()); else connexion();
});
