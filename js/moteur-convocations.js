// Règles de l'espace privé. Le même code tourne dans Google Apps Script (vraies données) et dans la version de relecture (données inventées, en mémoire).
// Tous les droits sont contrôlés ici, donc côté serveur : la page n'affiche que ce que cette fonction accepte de donner.
// magasin : lire(table) -> lignes, ecrire(table, lignes). outils : jour(), temps(), hasard(n), empreinte(texte), deriver(motDePasse, sel).
function moteurConvocations(magasin, outils) {
  const SESSION = 30 * 864e5, BLOCAGE = 15 * 6e4, ESSAIS = 8, ANNEES = 3;
  const erreur = (m, x) => { const e = new Error(m); e.prevu = true; Object.assign(e, x); throw e; };
  const net = (x, max) => String(x == null ? '' : x).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/^[\s=+@-]+/, '').replace(/ {2,}/g, ' ').trim().slice(0, max || 80);
  const categories = a => { const l = magasin.lire('Catégories').map(c => c.nom); if (a.categories.trim() === '*') return l; const n = a.categories.split(',').map(x => x.trim()); return l.filter(c => n.indexOf(c) >= 0); };
  const changerAcces = (id, x) => magasin.ecrire('Accès', magasin.lire('Accès').map(a => a.identifiant === id ? Object.assign({}, a, x) : a));
  const ouvrir = a => { const jeton = outils.hasard(40); magasin.ecrire('Sessions', magasin.lire('Sessions').filter(s => Number(s.fin) > outils.temps()).concat({ empreinte: outils.empreinte(jeton), identifiant: a.identifiant, acces: a.empreinte, fin: String(outils.temps() + SESSION) })); return { jeton, nom: a.nom, categories: categories(a) }; };
  const qui = p => {
    const h = p.jeton ? outils.empreinte(String(p.jeton)) : '', s = h && magasin.lire('Sessions').filter(x => x.empreinte === h && Number(x.fin) > outils.temps())[0];
    const a = s && magasin.lire('Accès').filter(x => x.identifiant === s.identifiant && x.actif === 'oui' && x.empreinte === s.acces)[0];
    if (!a) erreur('Votre connexion a expiré. Connectez-vous à nouveau.', { expiree: true }); return a;
  };
  const droit = p => { const a = qui(p), c = categories(a).filter(x => x === p.categorie)[0]; if (!c) erreur("Vous n'avez pas accès à cette catégorie."); return { a, c }; };
  const liste = c => magasin.lire('Joueurs').filter(j => j.categorie === c).map(j => ({ cle: cle(j), nom: j.nom, prenom: j.prenom, licence: j.licence })).sort((x, y) => (x.nom + ' ' + x.prenom).localeCompare(y.nom + ' ' + y.prenom, 'fr'));
  // Un joueur est reconnu par son numéro de licence, même dans une autre catégorie. Sans licence, par son nom.
  const cle = j => j.licence || (j.nom + ' ' + j.prenom).toLowerCase();
  const montrer = c => ({ id: c.id, equipe: c.equipe, adversaire: c.adversaire, terrain: c.terrain, date: c.date, rdv: c.rdv, lieu: c.lieu, adresse: c.adresse, joueurs: JSON.parse(c.joueurs) });
  const enLigne = c => magasin.lire('Convocations').filter(x => x.categorie === c && x.date >= outils.jour()).sort((x, y) => (x.date + x.rdv + x.equipe).localeCompare(y.date + y.rdv + y.equipe));
  const nomsEquipes = c => magasin.lire('Équipes').filter(q => q.categorie === c).map(q => q.nom);
  // Samedi et dimanche comptent ensemble : un joueur n'est convoqué que dans une équipe par week-end.
  const periode = d => { const j = new Date(d + 'T00:00:00Z'); if (j.getUTCDay() === 0) j.setUTCDate(j.getUTCDate() - 1); return j.toISOString().slice(0, 10); };
  const lignes = (l, max) => { const vus = {}; return (Array.isArray(l) ? l : []).map(x => net(x, max)).filter(x => x && !vus[x.toLowerCase()] && (vus[x.toLowerCase()] = true)); };
  // Liste collée depuis Excel, Footclubs ou un message : une ligne d'en-tête est comprise si elle existe, sinon l'ordre est nom, prénom, licence.
  const nommer = t => { const m = t.split(' ').filter(Boolean), maj = m.filter(x => x.length > 1 && x === x.toUpperCase() && x !== x.toLowerCase()); return maj.length && maj.length < m.length ? { nom: maj.join(' '), prenom: m.filter(x => maj.indexOf(x) < 0).join(' ') } : { nom: m[0] || '', prenom: m.slice(1).join(' ') }; };
  const coller = texte => {
    const vus = {}, r = []; let tete = null;
    String(texte || '').slice(0, 60000).split(/\r?\n/).forEach(l => {
      if (!l.trim()) return; const sep = l.indexOf('\t') >= 0 ? '\t' : l.indexOf(';') >= 0 ? ';' : l.indexOf(',') >= 0 ? ',' : null, col = sep ? l.split(sep).map(x => x.trim()) : [l.trim()];
      if (!/\d{5}/.test(l) && /\bnom\b/i.test(l) && (/pr[ée]nom/i.test(l) || /licence/i.test(l))) { const ou = re => { for (let i = 0; i < col.length; i++) if (re.test(col[i])) return i; return -1; }; tete = sep ? { deux: ou(/nom.*pr[ée]nom/i), nom: ou(/^nom\b/i), prenom: ou(/^pr[ée]nom/i), licence: ou(/licence/i) } : null; return; }
      let j;
      if (tete && col.length > 1) { const n = tete.deux >= 0 ? nommer(col[tete.deux] || '') : { nom: col[tete.nom] || '', prenom: col[tete.prenom] || '' }; j = { nom: n.nom, prenom: n.prenom, licence: col[tete.licence] || '' }; }
      else { let lic = ''; const reste = col.map(x => x.replace(/\b\d{5,12}\b/, y => { lic = lic || y; return ''; }).trim()).filter(Boolean); const n = reste.length > 1 ? { nom: reste[0], prenom: reste[1] } : nommer((reste[0] || '').replace(/\s+/g, ' ')); j = { nom: n.nom, prenom: n.prenom, licence: lic }; }
      j = { nom: net(j.nom, 40).toUpperCase(), prenom: net(j.prenom, 40), licence: String(j.licence).replace(/\D/g, '').slice(0, 12) };
      if (j.nom && !vus[cle(j)]) { vus[cle(j)] = true; r.push(j); }
    }); return r;
  };
  const infos = c => magasin.lire('Catégories').filter(x => x.nom === c)[0], minimum = c => Math.max(1, Number(infos(c).minimum) || 1);
  const etat = c => { const l = liste(c), k = {}; l.forEach(j => { k[j.cle] = true; });
    return { categorie: c, code: infos(c).code, minimum: minimum(c), equipes: nomsEquipes(c), joueurs: l, convocations: enLigne(c).map(montrer),
      ailleurs: magasin.lire('Convocations').filter(x => x.categorie !== c && x.date >= outils.jour()).map(x => ({ equipe: x.equipe, date: x.date, cles: JSON.parse(x.joueurs).map(j => j.cle).filter(y => k[y]) })).filter(x => x.cles.length) }; };
  const actions = {
    connexion(p) {
      const id = String(p.identifiant || '').trim().toLowerCase(), a = magasin.lire('Accès').filter(x => x.identifiant && x.identifiant === id && x.actif === 'oui' && x.empreinte)[0];
      if (a && Number(a.bloque) > outils.temps()) erreur("Trop d'essais. Attendez 15 minutes puis réessayez.");
      const bon = outils.deriver(String(p.motDePasse || '').slice(0, 100), a ? a.sel : 'x') === (a ? a.empreinte : '');
      if (!a || !bon) { if (a) { const n = Number(a.echecs || 0) + 1; changerAcces(id, n >= ESSAIS ? { echecs: '0', bloque: String(outils.temps() + BLOCAGE) } : { echecs: String(n) }); } erreur('Identifiant ou mot de passe incorrect.'); }
      if (Number(a.echecs)) changerAcces(id, { echecs: '0' });
      return ouvrir(a);
    },
    moi(p) { const a = qui(p); return { nom: a.nom, categories: categories(a) }; },
    deconnexion(p) { const h = outils.empreinte(String(p.jeton || '')); magasin.ecrire('Sessions', magasin.lire('Sessions').filter(s => s.empreinte !== h)); return {}; },
    motDePasse(p) {
      const a = qui(p), n = String(p.nouveau || '');
      if (outils.deriver(String(p.ancien || '').slice(0, 100), a.sel) !== a.empreinte) erreur('Le mot de passe actuel est incorrect.');
      if (n.length < 10 || n.length > 100) erreur('Le nouveau mot de passe doit compter au moins 10 caractères.');
      const sel = outils.hasard(16), x = { sel, empreinte: outils.deriver(n, sel) }; changerAcces(a.identifiant, x); // les autres appareils sont déconnectés
      return ouvrir(Object.assign({}, a, x));
    },
    categorie(p) { return etat(droit(p).c); },
    joueurs(p) {
      const { c } = droit(p), l = coller(p.texte); if (l.length > 200) erreur('200 joueurs au maximum par catégorie.');
      if (!l.length && String(p.texte || '').trim()) erreur('Aucun joueur reconnu dans cette liste.');
      magasin.ecrire('Joueurs', magasin.lire('Joueurs').filter(j => j.categorie !== c).concat(l.map(j => Object.assign({ categorie: c }, j)))); return etat(c);
    },
    equipes(p) {
      const { c } = droit(p), l = lignes(p.equipes, 60), prises = enLigne(c).map(x => x.equipe).filter(q => l.indexOf(q) < 0);
      if (!l.length) erreur('Gardez au moins une équipe.'); if (l.length > 12) erreur('12 équipes au maximum par catégorie.');
      if (prises.length) erreur(prises[0] + ' a une convocation en ligne. Supprimez-la avant de retirer ou de renommer cette équipe.');
      magasin.ecrire('Équipes', magasin.lire('Équipes').filter(q => q.categorie !== c).concat(l.map(nom => ({ categorie: c, nom })))); return etat(c);
    },
    enregistrer(p) {
      const { c } = droit(p), v = p.convocation || {}, toutes = magasin.lire('Convocations'), avant = v.id ? toutes.filter(x => x.id === String(v.id) && x.categorie === c)[0] : null;
      if (v.id && !avant) erreur("Cette convocation n'existe plus.");
      const d = String(v.date || ''), n = { id: avant ? avant.id : outils.hasard(12), categorie: c, equipe: nomsEquipes(c).filter(q => q === v.equipe)[0] || '', adversaire: net(v.adversaire), terrain: ['Domicile', 'Extérieur'].indexOf(v.terrain) >= 0 ? v.terrain : '', date: d, rdv: /^([01]\d|2[0-3]):[0-5]\d$/.test(v.rdv) ? v.rdv : '', lieu: ['Au club', 'Sur place'].indexOf(v.lieu) >= 0 ? v.lieu : '', adresse: net(v.adresse, 160) };
      if (!n.equipe) erreur("Choisissez l'équipe.");
      if (!n.adversaire) erreur("Indiquez l'adversaire.");
      if (!n.terrain) erreur('Choisissez domicile ou extérieur.');
      if (!/^\d{4}-\d\d-\d\d$/.test(d) || isNaN(Date.parse(d)) || new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) !== d) erreur('Indiquez la date du match.');
      if (d < outils.jour()) erreur('Cette date est déjà passée.');
      if (!n.rdv) erreur("Indiquez l'heure du rendez-vous.");
      if (!n.lieu) erreur('Choisissez le lieu du rendez-vous.');
      if (n.lieu === 'Sur place' && !n.adresse) erreur("Indiquez le stade ou l'adresse du match.");
      if (toutes.some(x => x.id !== n.id && x.categorie === c && x.equipe === n.equipe && x.date === d)) erreur(n.equipe + ' a déjà une convocation ce jour-là. Modifiez-la.');
      // Un joueur retiré de la liste reste possible dans une convocation où il figurait déjà.
      const permis = liste(c).concat(avant ? JSON.parse(avant.joueurs) : []), choix = (Array.isArray(v.joueurs) ? v.joueurs : []).map(String), j = permis.filter((x, i) => choix.indexOf(x.cle) >= 0 && permis.findIndex(y => y.cle === x.cle) === i).map(x => ({ cle: x.cle, nom: x.nom, prenom: x.prenom }));
      if (j.length < minimum(c)) erreur(minimum(c) > 1 ? 'Il faut au moins ' + minimum(c) + ' joueurs. Vous en avez ' + j.length + '.' : 'Cochez au moins un joueur.');
      toutes.filter(x => x.id !== n.id && periode(x.date) === periode(d)).forEach(x => { const l = JSON.parse(x.joueurs).map(y => y.cle), deux = j.filter(y => l.indexOf(y.cle) >= 0).map(y => y.nom + ' ' + y.prenom); if (deux.length) erreur(deux.join(', ') + (deux.length > 1 ? ' sont déjà avec ' : ' est déjà avec ') + x.equipe + ' ce week-end.', { doublon: true }); });
      n.joueurs = JSON.stringify(j);
      magasin.ecrire('Convocations', toutes.filter(x => x.id !== n.id).concat(n)); return Object.assign(etat(c), { enregistree: n.id });
    },
    supprimer(p) { const { c } = droit(p); magasin.ecrire('Convocations', magasin.lire('Convocations').filter(x => !(x.id === p.id && x.categorie === c))); return etat(c); },
    nouveauCode(p) { const { c } = droit(p), code = outils.hasard(8); magasin.ecrire('Catégories', magasin.lire('Catégories').map(x => x.nom === c ? Object.assign({}, x, { code }) : x)); return etat(c); },
    // Onglet Convocations du site : le code de la catégorie, contenu dans le lien, donne les convocations en ligne et rien d'autre (jamais les numéros de licence).
    voir(p) { const k = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), c = k.length >= 8 && magasin.lire('Catégories').filter(x => x.code === k)[0]; if (!c) erreur("Ce code n'est pas reconnu. Demandez le lien à l'éducateur.", { inconnu: true }); return { categorie: c.nom, equipes: nomsEquipes(c.nom), convocations: enLigne(c.nom).map(montrer).map(x => { delete x.id; x.joueurs = x.joueurs.map(j => j.prenom + ' ' + j.nom); return x; }) }; },
    // Formulaire public des seniors : le numéro d'Amin n'est donné qu'ici, une fois le formulaire rempli. Il n'est écrit dans aucune page du site.
    contactSeniors(p) {
      const g = k => net(p[k], 120), q = { nom: g('nom'), prenom: g('prenom'), annee: g('annee'), equipe: g('equipe'), tel: g('tel'), mail: g('mail'), club: g('club'), question: net(p.question, 600) };
      if (p.site) return {};
      if (!q.nom || !q.prenom || !/^(19|20)\d\d$/.test(q.annee) || q.tel.replace(/\D/g, '').length < 9) erreur('Complétez le formulaire.');
      if (Number(outils.jour().slice(0, 4)) - Number(q.annee) < 18) erreur('Ce formulaire est réservé aux 18 ans et plus.');
      const jour = outils.jour(), l = magasin.lire('Demandes seniors'), num = (magasin.lire('Réglages').filter(r => r.cle === 'whatsapp_amin')[0] || { valeur: '' }).valeur.replace(/\D/g, '').replace(/^0(?=\d{9}$)/, '33');
      if (l.filter(x => x.recu === jour).length >= 60) erreur('Trop de demandes aujourd\'hui. Appelez le club.');
      if (!l.some(x => x.recu === jour && x.tel === q.tel && x.nom === q.nom && x.prenom === q.prenom)) magasin.ecrire('Demandes seniors', l.concat(Object.assign({ recu: jour }, q)));
      return { lien: num ? 'https://wa.me/' + num + '?text=' + encodeURIComponent(String(p.message || '').slice(0, 1500)) : '' };
    },
  };
  return {
    executer(p) { try { const f = p && Object.prototype.hasOwnProperty.call(actions, p.action) && actions[p.action]; if (!f) erreur('Action inconnue.'); return Object.assign({ ok: true }, f(p)); } catch (x) { if (!x.prevu) throw x; return { ok: false, message: x.message, expiree: !!x.expiree, doublon: !!x.doublon, inconnu: !!x.inconnu }; } },
    // Chaque nuit : convocations passées et connexions expirées, puis les demandes de plus de 3 ans (durée annoncée dans la politique de confidentialité).
    nettoyer() { const j = outils.jour(), limite = (Number(j.slice(0, 4)) - ANNEES) + j.slice(4);
      magasin.ecrire('Sessions', magasin.lire('Sessions').filter(s => Number(s.fin) > outils.temps())); magasin.ecrire('Convocations', magasin.lire('Convocations').filter(c => c.date >= j)); magasin.ecrire('Demandes seniors', magasin.lire('Demandes seniors').filter(x => x.recu >= limite)); },
  };
}
