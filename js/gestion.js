const vue = $('#vue');
const fenetre = $('#fenetre');
const ONGLETS = [['jour', 'Accueil', '<path d="M3.500 11 12 4l8.500 7v9h-6v-5.500h-5V20h-6z"/>'], ['commandes', 'Commandes', '<path d="M5 8.500h14l1 12H4z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>'], ['offres', 'Offres', '<path d="M3.500 12.500V4.500h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.300"/><path d="M10.500 15.500l4-2.500"/>'], ['produits', 'Produits', '<path d="M12 3.500 20 8v8.500l-8 4.500-8-4.500V8z"/><path d="M4 8l8 4.500L20 8M12 12.500V21"/>'], ['ventes', 'Ventes', '<path d="M4 20V4M4 20h16.500M8.500 16v-4M13 16V8M17.500 16v-6"/>'], ['clients', 'Clients', '<circle cx="9.500" cy="8" r="3.700"/><path d="M3 20c.4-4 3-6 6.500-6s6.100 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.600c1.800.9 2.800 2.700 3 5.400"/>'], ['livraison', 'Livraison', '<path d="M3 6.500h11v10H3zM14 10h4l3 3.500v3h-7z"/><circle cx="7.500" cy="17.500" r="2"/><circle cx="17" cy="17.500" r="2"/>'], ['paiement', 'Paiement', '<rect x="3" y="5.500" width="18" height="13.500" rx="2.500"/><path d="M3 10h18M7 15h4"/>']];
const REGLEMENTS = ['En attente', 'À vérifier', 'Payé', 'Échoué', 'Remboursé'];
const RESERVE = ['Confirmée', 'En préparation', 'Prête à expédier', 'En livraison', 'Livrée'];
const JOUR = 864e5;
const etat = { onglet: 'jour', filtre: '', client: '', cherche: '', max: 20, periode: 30, du: '', au: '' };

function annoncer(t) {
  const a = $('#annonce');
  a.textContent = t;
  a.classList.add('la');
  clearTimeout(annoncer.t);
  annoncer.t = setTimeout(() => a.classList.remove('la'), 3600);
}

const debutJour = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const pourChamp = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const dateCourte = d => new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const encaisse = c => c.reglement === 'Payé' && c.statut !== 'Annulée';
const pastille = s => `<span class="pastille" data-s="${esc(s)}">${esc(s)}</span>`;
const champ = (id, nom, valeur = '', extra = '', aide = '', plein = '') => `<label class="champ ${plein}" for="${id}">${nom}<input id="${id}" name="${id}" value="${esc(valeur)}" ${extra}>${aide ? `<span>${aide}</span>` : ''}</label>`;
const zoneTexte = (id, nom, valeur, aide = '') => `<label class="champ plein" for="${id}">${nom}<textarea id="${id}" name="${id}">${esc(valeur)}</textarea>${aide ? `<span>${aide}</span>` : ''}</label>`;

function benefice(cs) {
  let total = 0, connus = 0, lignes = 0;
  for (const c of cs) for (const l of c.lignes) {
    lignes += l.q;
    if (typeof l.cout === 'number') { total += (l.prix - l.cout) * l.q; connus += l.q; }
  }
  return { total, connus, lignes };
}

const articles = cs => cs.reduce((s, c) => s + c.lignes.reduce((n, l) => n + l.prix * l.q, 0), 0);

function menu() {
  const n = Magasin.commandes().filter(c => c.statut === 'Nouvelle').length;
  $('#menu').innerHTML = ONGLETS.map(([id, nom, trace]) => `<button data-onglet="${id}"${etat.onglet === id ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${trace}</svg><span>${nom}</span>${id === 'commandes' && n ? `<b>${n}</b>` : ''}</button>`).join('');
  const m = $('#menu'), a = $('[aria-current]', m);
  if (m.scrollWidth > m.clientWidth) m.scrollLeft = a.offsetLeft - (m.clientWidth - a.offsetWidth) / 2;
}

const rangCommande = c => `<button class="rang" data-commande="${esc(c.ref)}"><span><b>${esc(c.client.prenom)} ${esc(c.client.nom)}</b>${esc(c.ref)}${c.exemple ? ', exemple' : ''}</span><span>${c.lignes.map(l => `${l.q} × ${esc(l.nom)}`).join(', ')}</span><span class="prix">${argent(c.total)}</span>${pastille(c.statut)}</button>`;

function noteBenefice(b) {
  return b.lignes === 0 ? '' : b.connus === b.lignes ? 'Hors livraison' : `Calculé sur ${b.connus} article${b.connus > 1 ? 's' : ''} sur ${b.lignes}. Ajoutez les prix d’achat manquants.`;
}

const suite = n => n > etat.max ? `<button class="bouton contour suite" data-plus>Afficher la suite, ${nombre(n - etat.max)} de plus</button>` : '';

function listeCommandes() {
  const m = sansAccent(etat.cherche || '');
  const l = Magasin.commandes().filter(c => (!etat.filtre || c.statut === etat.filtre) && (!m || sansAccent([c.ref, c.client.prenom, c.client.nom, c.client.telephone, c.payeur || '', c.client.ville].join(' ')).includes(m)));
  return l.length ? l.slice(0, etat.max).map(rangCommande).join('') + suite(l.length) : '<p class="reste">Aucune commande ici.</p>';
}

function vueCommandes() {
  const cs = Magasin.commandes();
  return `<div class="haut"><h1>Commandes</h1>${cs.length ? '<button class="bouton contour" data-export="commandes">Exporter pour Excel</button>' : ''}</div>${bandeau()}
  <div class="etapesFlux">${STATUTS.map(s => `<button class="verre" data-filtre="${etat.filtre === s ? '' : s}" aria-pressed="${etat.filtre === s}"><span>${s}</span><b class="prix">${cs.filter(c => c.statut === s).length}</b></button>`).join('')}</div>
  <section class="carte verre"><div class="titreCarte"><h2>${etat.filtre || 'Toutes les commandes'}</h2><input class="court cherche" id="chercheCommande" type="search" value="${esc(etat.cherche || '')}" placeholder="Nom, téléphone, numéro" aria-label="Chercher une commande"></div><div class="tableau" id="listeCommandes">${listeCommandes()}</div></section>`;
}

function etatProduit(p) {
  return p.etat === 'masque' ? 'Masqué' : !enVente(p) ? p.arrivage || 'Arrivage' : rupture(p) ? 'Rupture' : 'En vente';
}

const enExemple = () => Coffre.lire('exemples', '') === 'oui';
const STOCK_EXEMPLE = { machine: 14, balai: 32, presse: 3, organisateur: 21, ceinture: 9, sechoir: 2 };
const stockDe = p => typeof p.stock === 'number' ? p.stock : enExemple() ? STOCK_EXEMPLE[p.id] ?? null : null;
const seuilDe = p => p.seuil ?? 3;
const plusBas = p => p.stocks ? Object.entries(p.stocks).sort((a, z) => a[1] - z[1])[0] || ['', 0] : ['', stockDe(p)];
const pluriel = (n, mot) => `${nombre(n)} ${mot}${n > 1 ? 's' : ''}`;
const bandeau = () => enExemple() ? '<div class="bandeau verre"><span>Chiffres d’exemple, pour découvrir votre espace.</span><button class="lienBouton" data-effacer>Repartir de zéro</button></div>' : Magasin.commandes().length ? '' : '<div class="bandeau verre"><span>Vos commandes apparaîtront ici dès la première vente.</span><button class="lienBouton" data-exemples>Voir avec des exemples</button></div>';

function bornes() {
  const demain = new Date(debutJour(new Date()));
  demain.setDate(demain.getDate() + 1);
  let fin = demain;
  if (etat.au) { fin = debutJour(etat.au + 'T00:00'); fin.setDate(fin.getDate() + 1); }
  let debut = etat.du ? debutJour(etat.du + 'T00:00') : new Date(demain);
  if (!etat.du) debut.setDate(debut.getDate() - etat.periode);
  return [debut, fin];
}

function tranches(debut, fin) {
  const jours = Math.round((fin - debut) / JOUR);
  const l = [];
  if (jours > 125) {
    const m = new Date(debut.getFullYear(), debut.getMonth(), 1);
    while (m < fin) {
      const z = new Date(m.getFullYear(), m.getMonth() + 1, 1);
      l.push([new Date(Math.max(m, debut)), new Date(Math.min(z, fin)), m.toLocaleDateString('fr-FR', { month: 'short' }), m.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, x => x.toUpperCase())]);
      m.setMonth(m.getMonth() + 1);
    }
    return l;
  }
  const pas = jours > 45 ? 7 : 1;
  for (let i = 0; i < jours; i += pas) {
    const a = new Date(debut); a.setDate(a.getDate() + i);
    const z = new Date(a); z.setDate(z.getDate() + pas);
    const court = a.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    l.push([a, new Date(Math.min(z, fin)), court, pas === 7 ? 'Semaine du ' + court : a.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, x => x.toUpperCase())]);
  }
  return l;
}

function donnees() {
  const [debut, fin] = bornes();
  const duree = fin - debut;
  const tout = Magasin.commandes().map(c => ({ ...c, t: new Date(c.date).getTime() }));
  const dans = tout.filter(c => c.t >= debut && c.t < fin);
  const jusque = Math.min(fin, Date.now()) - duree;
  const avant = tout.filter(c => c.t >= debut - duree && c.t < Math.min(debut, jusque));
  return { debut, fin, duree, tout, dans, avant, payees: dans.filter(encaisse), payeesAvant: avant.filter(encaisse), tr: tranches(debut, fin) };
}

const repartir = (cs, tr, f) => tr.map(([a, z]) => cs.filter(c => c.t >= a && c.t < z).reduce((s, c) => s + f(c), 0));
const cumuler = (cs, f) => { const o = {}; cs.forEach(c => f(c).forEach(([k, v]) => { o[k] = (o[k] || 0) + v; })); return o; };
const trier = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
const somme = c => articles([c]);

function ecart(v, a) {
  if (!a) return '';
  const p = Math.round((v - a) / a * 100);
  return `<span class="ecart ${p >= 0 ? 'hausse' : 'baisse'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)} %</span>`;
}

const choixPeriode = () => `<div class="periodes verre" role="group" aria-label="Période">${[[1, 'Jour'], [7, '7 j'], [30, '30 j'], [90, '90 j'], [365, '1 an']].map(([n, t]) => `<button data-periode="${n}" aria-pressed="${!etat.du && etat.periode === n}">${t}</button>`).join('')}</div>`;

const tuile = (id, nom, valeur, delta, note, serie, teinte, plein) => `<section class="carte ${plein ? 'pleine' : 'verre'} tuile"><div class="titreCarte"><h2>${nom}</h2>${delta}</div><div class="prix">${valeur}</div><p>${note}</p>${serie ? poser(id, 'trait', { valeurs: serie, teinte }, 46, nom + ', évolution') : ''}</section>`;

const barres = (l, format = argent, teinte = '#CB4900') => {
  const max = Math.max(1, ...l.map(x => x[1]));
  return l.length ? `<div class="barresH">${l.map(([n, v, img]) => `<div ${bulle(`${n}\n${format(v)}`)} class="barreH${img !== undefined ? ' avecImage' : ''}">${img !== undefined ? `<span class="mini">${img}</span>` : ''}<span class="nomB">${esc(n)}</span><b>${format(v)}</b><i><u style="width:${v / max * 100}%;background:${teinte}"></u></i></div>`).join('')}</div>` : '<p class="reste">Rien sur cette période.</p>';
};

function anneauPaiements(id, cs) {
  const o = cumuler(cs, c => [[c.paiement, somme(c)]]);
  const parts = PAIEMENTS.map((n, i) => ({ n, v: o[n] || 0, teinte: TEINTES[i] }));
  const total = parts.reduce((s, p) => s + p.v, 0);
  if (!total) return '<p class="reste">Rien sur cette période.</p>';
  return `<div class="avecLegende">${poser(id, 'anneau', { parts, format: argent, centre: abrege(total), sous: 'francs' }, 178, 'Encaissé par moyen de paiement')}<ul class="legende">${parts.filter(p => p.v).sort((a, b) => b.v - a.v).map(p => `<li><i style="background:${p.teinte}"></i><span>${esc(p.n)}</span><b>${Math.round(p.v / total * 100)} %</b></li>`).join('')}</ul></div>`;
}

function chaleur(cs) {
  const heures = [['8 h', 0, 10], ['10 h', 10, 12], ['12 h', 12, 14], ['14 h', 14, 16], ['16 h', 16, 18], ['18 h', 18, 20], ['20 h', 20, 24]];
  const jours = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const longs = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const t = jours.map(() => heures.map(() => 0));
  cs.forEach(c => { const d = new Date(c.t); t[(d.getDay() + 6) % 7][heures.findIndex(h => d.getHours() >= h[1] && d.getHours() < h[2])]++; });
  const max = Math.max(1, ...t.flat());
  return `<div class="chaleur"><span></span>${heures.map(h => `<span>${h[0]}</span>`).join('')}${t.map((l, i) => `<span>${jours[i]}</span>${l.map((v, k) => `<i ${bulle(`${longs[i]}, dès ${heures[k][0]}\n${pluriel(v, 'commande')}`)} style="background:${v ? RAMPE[Math.min(4, Math.floor(v / max * 4.99))] : '#3A15060D'}"></i>`).join('')}`).join('')}</div><div class="echelle"><span>Calme</span>${RAMPE.map(c => `<i style="background:${c}"></i>`).join('')}<span>Chargé</span></div>`;
}

function rangsProduits(cs) {
  const o = {};
  cs.forEach(c => c.lignes.forEach(l => {
    const x = o[l.id] ||= { nom: l.nom, q: 0, ca: 0, gain: 0, connus: 0 };
    x.q += l.q;
    x.ca += l.prix * l.q;
    if (typeof l.cout === 'number') { x.gain += (l.prix - l.cout) * l.q; x.connus += l.prix * l.q; }
  }));
  return Object.entries(o).sort((a, b) => b[1].ca - a[1].ca);
}

function vueJour() {
  const d = donnees();
  const ca = articles(d.payees), caAvant = articles(d.payeesAvant);
  const b = benefice(d.payees), bAvant = benefice(d.payeesAvant);
  const moyen = d.payees.length ? ca / d.payees.length : 0, moyenAvant = d.payeesAvant.length ? caAvant / d.payeesAvant.length : 0;
  const serieCa = repartir(d.payees, d.tr, somme);
  const gain = c => benefice([c]).total;
  const faire = d.tout.filter(c => STATUTS.indexOf(c.statut) < 5);
  const ps = Magasin.produits();
  const bas = ps.filter(p => enVente(p) && stockDe(p) !== null).sort((a, z) => plusBas(a)[1] - plusBas(z)[1]).slice(0, 6);
  const debutMois = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const caMois = articles(d.tout.filter(c => c.t >= debutMois).filter(encaisse));
  const objectif = Coffre.lire('objectif', null) || (enExemple() ? 1500000 : null);
  const joursMois = new Date(debutMois.getFullYear(), debutMois.getMonth() + 1, 0).getDate();
  const restants = joursMois - new Date().getDate();
  const peutNotifier = 'Notification' in window && Notification.permission === 'default' && self === top;
  const recents = d.tout.slice(0, 80).flatMap(c => c.historique.map(([t, s]) => [t, s, c])).sort((a, z) => z[0].localeCompare(a[0])).slice(0, 6);
  const spark = d.tr.length > 1;
  const h = new Date().getHours();
  return `<div class="haut"><div><p>${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, x => x.toUpperCase())}</p><h1>${h < 18 ? 'Bonjour' : 'Bonsoir'} Koridjo</h1></div><div class="actes">${peutNotifier ? '<button class="bouton contour" data-notifier>Activer les alertes</button>' : ''}${choixPeriode()}</div></div>${bandeau()}
  <div class="tuiles">
    ${tuile('tCa', 'Encaissé', argent(ca), ecart(ca, caAvant), 'Hors livraison', spark && serieCa, '#FF9A3D', true)}
    ${tuile('tGain', 'Bénéfice', argent(b.total), ecart(b.total, bAvant.total), b.lignes && b.connus < b.lignes ? noteBenefice(b) : ca ? `${Math.round(b.total / ca * 100)} % de marge` : 'Pas encore de vente', spark && repartir(d.payees, d.tr, gain), '#CB4900')}
    ${tuile('tCom', 'Commandes', nombre(d.dans.length), ecart(d.dans.length, d.avant.length), `${d.dans.filter(c => c.statut === 'Livrée').length} livrées, ${d.dans.filter(c => c.statut === 'Annulée').length} annulées`, spark && repartir(d.dans, d.tr, () => 1), '#CB4900')}
    ${tuile('tMoy', 'Panier moyen', argent(moyen), ecart(moyen, moyenAvant), `${nombre(d.payees.reduce((s, c) => s + c.lignes.reduce((n, l) => n + l.q, 0), 0))} pièces vendues`, spark && d.tr.map(([a, z]) => { const l = d.payees.filter(c => c.t >= a && c.t < z); return l.length ? articles(l) / l.length : 0; }), '#CB4900')}
  </div>
  <div class="mosaique">
    <section class="carte verre l8"><div class="titreCarte"><h2>Encaissé dans le temps</h2>${caAvant && spark ? '<div class="cles"><span><i style="background:#CB4900"></i>Cette période</span><span><i style="background:#3A150680"></i>Période d’avant</span></div>' : ''}</div>${spark ? poser('gCa', 'courbe', { valeurs: serieCa, avant: caAvant ? repartir(d.payeesAvant, d.tr.map(([a, z]) => [a - d.duree, z - d.duree]), somme) : null, noms: d.tr.map(x => x[2]), longs: d.tr.map(x => x[3]) }, 290, 'Montant encaissé dans le temps') : !ca ? '<p class="reste videGraphe">Rien d’encaissé aujourd’hui pour l’instant.</p>' : poser('gCa', 'colonnes', { series: [{ nom: 'Encaissé', teinte: '#CB4900', valeurs: [8, 10, 12, 14, 16, 18, 20].map((x, i, l) => d.payees.filter(c => { const q = new Date(c.t).getHours(); return q >= (i ? x : 0) && q < (l[i + 1] || 24); }).reduce((s, c) => s + somme(c), 0)) }], noms: ['8 h', '10 h', '12 h', '14 h', '16 h', '18 h', '20 h'], longs: ['Avant 10 h', 'Dès 10 h', 'Dès 12 h', 'Dès 14 h', 'Dès 16 h', 'Dès 18 h', 'Dès 20 h'] }, 290, 'Encaissé par heure aujourd’hui')}</section>
    <section class="carte verre l4 objectif"><div class="titreCarte"><h2>Objectif du mois</h2></div>${objectif ? poser('gObj', 'jauge', { part: caMois / objectif }, 150, 'Part de l’objectif du mois atteinte') : ''}<p>${objectif ? caMois >= objectif ? `Objectif dépassé de ${argent(caMois - objectif)}. Bravo.` : `Encore ${argent(objectif - caMois)}${restants ? `, soit ${argent((objectif - caMois) / (restants + 1))} par jour` : ' aujourd’hui'}.` : 'Fixez un montant à encaisser ce mois.'}</p><label class="champ" for="objectif">Montant visé en FCFA<input id="objectif" type="number" min="0" step="10000" inputmode="numeric" value="${objectif ?? ''}"></label></section>
    <section class="carte verre l7"><div class="titreCarte"><h2>À traiter</h2><button class="lienBouton" data-onglet="commandes">Toutes les commandes</button></div><div class="tableau">${faire.length ? faire.slice(0, 6).map(rangCommande).join('') : '<p class="reste">Tout est parti. Rien à préparer.</p>'}</div></section>
    <section class="carte verre l5"><div class="titreCarte"><h2>Meilleures ventes</h2></div>${barres(rangsProduits(d.payees).slice(0, 6).map(([id, x]) => [x.nom, x.ca, Magasin.produit(id) ? visuel(Magasin.produit(id)) : '']))}</section>
    <section class="carte verre l4"><div class="titreCarte"><h2>Moyens de paiement</h2></div>${anneauPaiements('gPay', d.payees)}</section>
    <section class="carte verre l4"><div class="titreCarte"><h2>Quand on commande</h2></div>${chaleur(d.dans)}</section>
    <section class="carte verre l4"><div class="titreCarte"><h2>Où l’on livre</h2></div>${barres(trier(cumuler(d.payees, c => [[c.client.ville, somme(c)]])).slice(0, 7))}</section>
    <section class="carte verre l6"><div class="titreCarte"><h2>État des stocks</h2><button class="lienBouton" data-onglet="produits">Tous les produits</button></div><div class="tableau">${bas.length ? bas.map(p => `<button class="rang rangStock" data-produit="${esc(p.id)}"><span class="mini">${visuel(p)}</span><b>${esc(p.court || p.nom)}</b><span>${plusBas(p)[0] ? esc(plusBas(p)[0].split('|').join(', ')) + ' : ' : ''}${plusBas(p)[1] > 0 ? `${plusBas(p)[0] ? '' : 'Il en reste '}${plusBas(p)[1]}` : 'épuisé'}</span>${pastille(plusBas(p)[1] <= 0 ? 'Rupture' : plusBas(p)[1] <= seuilDe(p) ? 'À réapprovisionner' : 'Suffisant')}</button>`).join('') : `<p class="reste">Renseignez vos quantités dans Produits pour être prévenu à temps.</p>`}</div></section>
    <section class="carte verre l6"><div class="titreCarte"><h2>Activité récente</h2></div><ol class="fil">${recents.map(([t, s, c]) => `<li><button data-commande="${esc(c.ref)}"><b>${esc(s)}</b><span>${esc(c.client.prenom)} ${esc(c.client.nom)}, ${argent(c.total)}</span><time>${dateCourte(t)}</time></button></li>`).join('') || '<li class="reste">Aucune activité.</li>'}</ol></section>
  </div>${Serveur.actif ? `<div class="compte"><span>Connecté avec ${esc(Serveur.session?.courriel)}</span><button class="lienBouton" data-motdepasse>Changer mon mot de passe</button><button class="lienBouton" data-sortir>Se déconnecter</button></div>` : ''}`;
}

function vueVentes() {
  const d = donnees();
  const ca = articles(d.payees), caAvant = articles(d.payeesAvant), b = benefice(d.payees);
  const cats = Magasin.categories();
  const vues = cats.slice(0, cats.length > 6 ? 5 : 6);
  const catDe = l => Magasin.produit(l.id)?.categorie;
  const series = vues.map((c, i) => ({ nom: c.nom, teinte: TEINTES[i], valeurs: repartir(d.payees, d.tr, x => x.lignes.filter(l => catDe(l) === c.id).reduce((s, l) => s + l.prix * l.q, 0)) }));
  if (cats.length > 6 || d.payees.some(c => c.lignes.some(l => !cats.some(x => x.id === catDe(l))))) series.push({ nom: 'Autres', teinte: '#8D7A70', valeurs: repartir(d.payees, d.tr, x => x.lignes.filter(l => !vues.some(c => c.id === catDe(l))).reduce((s, l) => s + l.prix * l.q, 0)) });
  const utiles = series.filter(s => s.valeurs.some(v => v));
  const reglements = Object.fromEntries(REGLEMENTS.map(r => [r, d.dans.filter(c => c.reglement === r && (r !== 'En attente' || c.statut !== 'Annulée'))]));
  const rangs = rangsProduits(d.payees);
  return `<div class="haut"><h1>Ventes</h1><div class="actes">${d.dans.length ? '<button class="bouton contour" data-export="ventes">Exporter pour Excel</button>' : ''}${choixPeriode()}</div></div>${bandeau()}
  <div class="dates verre">${champ('du', 'Du', pourChamp(d.debut), 'type="date"')}${champ('au', 'Au', pourChamp(new Date(d.fin - JOUR / 2)), 'type="date"')}</div>
  <div class="tuiles">
    ${tuile('', 'Encaissé', argent(ca), ecart(ca, caAvant), 'Hors livraison', null, '', true)}
    ${tuile('', 'En attente', argent(articles(reglements['En attente'])), '', pluriel(reglements['En attente'].length, 'commande'))}
    ${tuile('', 'Frais de livraison', argent(d.payees.reduce((s, c) => s + (c.livraison || 0), 0)), '', 'Encaissés avec les commandes')}
    ${tuile('', 'Échoués et remboursés', argent(articles([...reglements['Échoué'], ...reglements['Remboursé']])), '', `${reglements['Échoué'].length} échoués, ${reglements['Remboursé'].length} remboursés`)}
  </div>
  <div class="mosaique">
    <section class="carte verre l7"><div class="titreCarte"><h2>Ventes par rayon</h2><div class="cles">${utiles.map(s => `<span><i style="background:${s.teinte}"></i>${esc(s.nom)}</span>`).join('')}</div></div>${utiles.length ? poser('gRay', 'colonnes', { series: utiles, noms: d.tr.map(x => x[2]), longs: d.tr.map(x => x[3]) }, 280, 'Ventes encaissées par rayon') : '<p class="reste">Rien sur cette période.</p>'}</section>
    <section class="carte verre l5"><div class="titreCarte"><h2>Bénéfice</h2><b class="prix">${argent(b.total)}</b></div>${b.connus ? poser('gBen', 'colonnes', { series: [{ nom: 'Bénéfice', teinte: '#CB4900', valeurs: repartir(d.payees, d.tr, c => benefice([c]).total) }], noms: d.tr.map(x => x[2]), longs: d.tr.map(x => x[3]) }, 280, 'Bénéfice dans le temps') : '<p class="reste">Ajoutez le prix d’achat de vos produits pour voir votre bénéfice.</p>'}</section>
    <section class="carte verre l12"><div class="titreCarte"><h2>Résultat par article</h2></div><div class="defile"><table><thead><tr><th>Article</th><th>Vendus</th><th>Encaissé</th><th>Part</th><th>Bénéfice</th><th>Marge</th></tr></thead><tbody>${rangs.map(([id, x]) => `<tr><th scope="row"><span class="mini">${Magasin.produit(id) ? visuel(Magasin.produit(id)) : ''}</span>${esc(x.nom)}</th><td data-l="Vendus">${nombre(x.q)}</td><td data-l="Encaissé">${argent(x.ca)}</td><td data-l="Part">${Math.round(x.ca / ca * 100)} %</td><td data-l="Bénéfice">${x.connus ? argent(x.gain) : 'À compléter'}</td><td data-l="Marge">${x.connus ? Math.round(x.gain / x.connus * 100) + ' %' : ''}</td></tr>`).join('') || '<tr><td colspan="6">Rien sur cette période.</td></tr>'}</tbody></table></div></section>
    <section class="carte verre l4"><div class="titreCarte"><h2>Par pays</h2></div>${barres(trier(cumuler(d.payees, c => [[c.pays, somme(c)]])).slice(0, 8))}</section>
    <section class="carte verre l4"><div class="titreCarte"><h2>Par moyen de paiement</h2></div>${barres(trier(cumuler(d.payees, c => [[c.paiement, somme(c)]])))}</section>
    <section class="carte verre l4"><div class="titreCarte"><h2>De la commande à la livraison</h2></div>${barres([['Reçues', d.dans.length], ['Confirmées', d.dans.filter(c => RESERVE.includes(c.statut)).length], ['Expédiées', d.dans.filter(c => ['En livraison', 'Livrée'].includes(c.statut)).length], ['Livrées', d.dans.filter(c => c.statut === 'Livrée').length], ['Annulées', d.dans.filter(c => c.statut === 'Annulée').length]], nombre)}</section>
  </div>`;
}

function fichesClients() {
  const o = {};
  Magasin.commandes().forEach(c => {
    const k = c.client.telephone.replace(/\D/g, '').slice(-10);
    const x = o[k] ||= { k, nom: `${c.client.prenom} ${c.client.nom}`, tel: c.client.telephone, email: c.client.email, ville: c.client.ville, quartier: c.client.quartier, pays: c.pays, n: 0, total: 0, dernier: c.date, premier: c.date, commandes: [] };
    x.commandes.push(c);
    x.premier = c.date < x.premier ? c.date : x.premier;
    if (c.statut !== 'Annulée') x.n++;
    if (encaisse(c)) x.total += somme(c);
  });
  return Object.values(o).sort((a, b) => b.total - a.total);
}

function listeClients() {
  const m = sansAccent(etat.client);
  const l = fichesClients().filter(x => !m || sansAccent([x.nom, x.tel, x.ville].join(' ')).includes(m));
  return l.length ? l.slice(0, etat.max).map(x => `<button class="rang rangClient" data-client="${esc(x.k)}"><span class="initiales">${esc(x.nom.split(' ').map(y => y[0]).join('').slice(0, 2))}</span><span><b>${esc(x.nom)}</b>${esc(x.ville)}</span><span>${pluriel(x.n, 'commande')}</span><span class="prix">${argent(x.total)}</span></button>`).join('') + suite(l.length) : '<p class="reste">Aucun client trouvé.</p>';
}

function vueClients() {
  const l = fichesClients();
  const d = donnees();
  const fideles = l.filter(x => x.n > 1);
  const nouveaux = l.filter(x => new Date(x.premier) >= d.debut && new Date(x.premier) < d.fin);
  const total = l.reduce((s, x) => s + x.total, 0);
  const paliers = [['1 commande', x => x === 1], ['2 à 3', x => x > 1 && x < 4], ['4 à 6', x => x > 3 && x < 7], ['7 et plus', x => x > 6]];
  return `<div class="haut"><h1>Clients</h1><div class="actes">${choixPeriode()}</div></div>${bandeau()}
  <div class="tuiles">
    ${tuile('', 'Clients', nombre(l.length), '', 'Depuis l’ouverture', null, '', true)}
    ${tuile('', 'Nouveaux', nombre(nouveaux.length), '', 'Sur la période choisie')}
    ${tuile('', 'Reviennent', l.length ? Math.round(fideles.length / l.length * 100) + ' %' : '0 %', '', 'Au moins deux commandes')}
    ${tuile('', 'Dépense moyenne', argent(l.length ? total / l.length : 0), '', 'Par client, hors livraison')}
  </div>
  <div class="mosaique">
    <section class="carte verre l7"><div class="titreCarte"><h2>Carnet</h2><input class="court cherche" id="chercheClient" type="search" value="${esc(etat.client)}" placeholder="Nom, téléphone, ville" aria-label="Chercher un client"></div><div class="tableau" id="listeClients">${listeClients()}</div></section>
    <div class="l5 pile"><section class="carte verre"><div class="titreCarte"><h2>Nouveaux clients</h2></div>${nouveaux.length ? poser('gCli', 'colonnes', { series: [{ nom: 'Nouveaux', teinte: '#CB4900', valeurs: d.tr.map(([a, z]) => nouveaux.filter(x => new Date(x.premier) >= a && new Date(x.premier) < z).length) }], noms: d.tr.map(x => x[2]), longs: d.tr.map(x => x[3]), format: 'clients' }, 210, 'Nouveaux clients dans le temps') : '<p class="reste">Aucun nouveau client sur cette période.</p>'}</section>
    <section class="carte verre"><div class="titreCarte"><h2>Fidélité</h2></div>${barres(paliers.map(([n, f]) => [n, l.filter(x => f(x.n)).length]), v => pluriel(v, 'client'))}</section>
    <section class="carte verre"><div class="titreCarte"><h2>D’où ils viennent</h2></div>${barres(trier(cumuler(l, x => [[x.ville, 1]])).slice(0, 6), v => pluriel(v, 'client'))}</section></div>
  </div>`;
}

function feuilleClient(k) {
  const x = fichesClients().find(y => y.k === k);
  if (!x) return;
  const tel = x.tel.replace(/\D/g, '');
  const international = tel.length === 10 ? '225' + tel : tel;
  ouvrir(`<header><div><h2>${esc(x.nom)}</h2><p style="margin-top:8px">${esc(x.quartier)}, ${esc(x.ville)}, ${esc(x.pays)}</p></div><button class="bouton contour" data-fermer>Fermer</button></header><div class="actes"><a class="bouton" href="https://wa.me/${international}" target="_blank" rel="noopener">Écrire sur WhatsApp</a><a class="bouton contour" href="tel:+${international}">${esc(x.tel)}</a></div>
  <dl><div><dt>Total encaissé</dt><dd>${argent(x.total)}</dd></div><div><dt>Commandes</dt><dd>${x.n}</dd></div><div><dt>Première commande</dt><dd>${dateCourte(x.premier)}</dd></div>${x.email ? `<div><dt>Mail</dt><dd>${esc(x.email)}</dd></div>` : ''}</dl><div><h2>Historique</h2><div class="tableau" style="margin-top:12px">${x.commandes.map(rangCommande).join('')}</div></div>`);
}

function vueProduits() {
  const l = Magasin.produits();
  const vendus = {};
  Magasin.commandes().filter(c => c.statut !== 'Annulée').forEach(c => c.lignes.forEach(x => { vendus[x.id] = (vendus[x.id] || 0) + x.q; }));
  const connus = l.filter(p => stockDe(p) !== null);
  return `<div class="haut"><h1>Produits</h1><div class="actes"><button class="bouton contour" data-rayons>Rayons</button><button class="bouton" data-produit="">Ajouter un produit</button></div></div>${bandeau()}
  <div class="tuiles">
    ${tuile('', 'En vente', nombre(l.filter(p => enVente(p)).length), '', `${pluriel(l.filter(p => p.etat === 'arrivage').length, 'arrivage')} à venir`, null, '', true)}
    ${tuile('', 'Pièces en stock', nombre(connus.reduce((s, p) => s + stockDe(p), 0)), '', connus.length < l.length ? `Renseigné pour ${connus.length} sur ${l.length}` : 'Tous rayons confondus')}
    ${tuile('', 'Valeur du stock', argent(connus.reduce((s, p) => s + stockDe(p) * prixDe(p), 0)), '', 'Au prix de vente')}
    ${tuile('', 'Stock bas', nombre(connus.filter(p => plusBas(p)[1] <= seuilDe(p)).length), '', 'Sous le seuil d’alerte')}
  </div>
  <div class="grilleProduits">${l.map(p => { const s = stockDe(p); const v = vendus[p.id] || 0; return `<article class="carte verre fichePro"><div class="photoPro">${visuel(p)}${pastille(etatProduit(p))}</div><h2>${esc(p.court || p.nom)}</h2><div class="ligneInfo"><span class="prix">${argent(prixDe(p))}${prixBarre(p)}</span><span>${nombre(v)} vendu${v > 1 ? 's' : ''}</span></div>
    <div class="niveau" ${bulle(`${p.court || p.nom}\n${s === null ? 'Stock non renseigné' : `${s} en stock`}\nAlerte à ${seuilDe(p)}`)}><i class="${s !== null && s <= seuilDe(p) ? 'bas' : ''}" style="width:${s === null ? 0 : Math.max(3, Math.min(100, s / Math.max(30, seuilDe(p) * 4) * 100))}%"></i></div>
    ${p.stocks ? `<ul class="parTeinte">${Object.entries(p.stocks).map(([k, n]) => `<li${n <= 0 ? ' class="fini"' : ''}>${esc(k.split('|').join(', '))} <b>${n > 0 ? nombre(n) : 'épuisé'}</b></li>`).join('')}</ul>` : ''}<div class="ligneInfo">${p.stocks ? `<span>${nombre(p.stock)} en stock</span>` : `<label class="stock">Stock<input class="court" type="number" min="0" inputmode="numeric" data-stock="${esc(p.id)}" value="${p.stock ?? ''}" placeholder="${s ?? ''}" aria-label="Stock de ${esc(p.court || p.nom)}"></label>`}<button class="bouton contour" data-produit="${esc(p.id)}">Modifier</button></div></article>`; }).join('')}</div>`;
}

const IDEES = ['Nouvel An', 'Saint Valentin', 'Ramadan', 'Fête des Mères', 'Tabaski', 'Rentrée', 'Black Friday', 'Noël'];
const pourHeure = d => `${pourChamp(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const quand = d => new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

function resteOffre(o) {
  const e = etatOffre(o);
  const h = Math.ceil(Math.abs(new Date(e === 'Programmée' ? o.debut : o.fin) - Date.now()) / 36e5);
  const t = h > 48 ? `${Math.floor(h / 24)} jours` : `${h} h`;
  return e === 'Terminée' ? `Terminée le ${quand(o.fin)}` : e === 'Programmée' ? `Commence dans ${t}` : e === 'En pause' ? 'Les prix habituels sont affichés' : `Se termine dans ${t}`;
}

function vueOffres() {
  const ordre = ['En cours', 'Programmée', 'En pause', 'Terminée'];
  const l = Magasin.offres().sort((a, b) => ordre.indexOf(etatOffre(a)) - ordre.indexOf(etatOffre(b)) || new Date(a.fin) - new Date(b.fin));
  const ventes = {};
  Magasin.commandes().filter(c => c.statut !== 'Annulée').forEach(c => c.lignes.forEach(x => { if (x.offre) { const v = ventes[x.offre] ||= { q: 0, ca: 0 }; v.q += x.q; v.ca += x.prix * x.q; } }));
  const ps = Magasin.produits();
  return `<div class="haut"><div><h1>Offres</h1><p>Donnez un nom à votre événement, choisissez la remise, les dates et les produits. La boutique change les prix toute seule, au début et à la fin.</p></div><button class="bouton" data-offre="">Créer une offre</button></div>
  ${l.length ? `<div class="grilleOffres">${l.map(o => { const e = etatOffre(o); const v = ventes[o.id] || { q: 0, ca: 0 }; const choisis = ps.filter(p => o.produits.includes(p.id)); const part = Math.max(0, Math.min(100, (Date.now() - new Date(o.debut)) / (new Date(o.fin) - new Date(o.debut)) * 100)); return `<article class="carte verre offre${e === 'Terminée' ? ' finie' : ''}"><div class="titreCarte"><h2>${esc(o.nom)}</h2><span class="pastille" data-offreetat="${esc(e)}">${esc(e)}</span></div><div class="prix">${o.taux} %</div>
    <p>Du ${quand(o.debut)} au ${quand(o.fin)}</p><div class="niveau"><i style="width:${part}%"></i></div><p><b>${resteOffre(o)}</b></p>
    <div class="vignettesOffre">${choisis.slice(0, 5).map(p => `<span class="mini" title="${esc(p.court || p.nom)}">${visuel(p)}</span>`).join('')}<span>${pluriel(choisis.length, 'produit')}</span></div>
    <div class="ligneInfo"><span>${pluriel(v.q, 'vente')}</span><b>${argent(v.ca)}</b></div>
    <div class="actes"><button class="bouton contour" data-offre="${esc(o.id)}">${e === 'Terminée' ? 'Relancer' : 'Modifier'}</button>${e === 'Terminée' ? '' : `<button class="bouton contour" data-pause="${esc(o.id)}">${o.pause ? 'Reprendre' : 'Mettre en pause'}</button>`}</div></article>`; }).join('')}</div>` : `<section class="carte verre videOffre"><h2>Votre première offre</h2><p>Partez d’un événement, vous pourrez tout changer ensuite.</p><div class="idees">${IDEES.map(n => `<button data-idee="${esc(n)}">${esc(n)}</button>`).join('')}</div></section>`}`;
}

function feuilleOffre(id, nom = '') {
  const o = Magasin.offres().find(x => x.id === id);
  const relance = o && etatOffre(o) === 'Terminée';
  let debut = o && !relance ? new Date(o.debut) : new Date(Date.now() - Date.now() % 6e4);
  let fin = o && !relance ? new Date(o.fin) : new Date(debutJour(Date.now()).getTime() + 7 * JOUR + 86340e3);
  if (nom === 'Saint Valentin') { const a = debut.getFullYear() + (debut > new Date(debut.getFullYear(), 1, 15) ? 1 : 0); debut = new Date(a, 1, 7); fin = new Date(a, 1, 14, 23, 59); }
  if (nom === 'Noël') { const a = debut.getFullYear() + (debut > new Date(debut.getFullYear(), 11, 26) ? 1 : 0); debut = new Date(a, 11, 15); fin = new Date(a, 11, 25, 23, 59); }
  const cats = Magasin.categories();
  const ps = Magasin.produits().filter(p => p.etat !== 'masque' || o?.produits.includes(p.id));
  ouvrir(`<header><h2>${relance ? 'Relancer l’offre' : o ? 'Modifier l’offre' : 'Nouvelle offre'}</h2><button class="bouton contour" data-fermer>Fermer</button></header><form id="offre" class="grille" data-id="${esc(o?.id || '')}" novalidate>
    ${champ('oNom', 'Nom de l’événement', o?.nom || nom, 'maxlength="40" placeholder="Saint Valentin"', '', 'plein')}
    <div class="champ plein"><label for="oTaux">Remise en pourcentage</label><div class="tauxChoix"><input id="oTaux" type="number" min="1" max="90" inputmode="numeric" value="${o?.taux || 20}">${[10, 20, 30, 50].map(n => `<button type="button" data-taux="${n}">${n} %</button>`).join('')}</div></div>
    ${champ('oDebut', 'Début', pourHeure(debut), 'type="datetime-local"')}${champ('oFin', 'Fin', pourHeure(fin), 'type="datetime-local"')}
    ${champ('oMessage', 'Petit message, si vous voulez', o?.message || '', 'maxlength="120" placeholder="Pour gâter ceux que vous aimez."', 'Affiché sous le nom de l’offre dans la boutique.', 'plein')}
    <div class="plein"><div class="titreCarte"><h2>Produits</h2><span id="oCompte"></span></div><div class="idees"><button type="button" data-lot="tous">Tous</button>${cats.filter(c => ps.some(p => p.categorie === c.id)).map(c => `<button type="button" data-lot="${esc(c.id)}">${esc(c.nom)}</button>`).join('')}<button type="button" data-lot="aucun">Aucun</button></div>
    <div class="choixProduits">${ps.map(p => `<label class="choixProduit"><input type="checkbox" name="oProduit" value="${esc(p.id)}" data-rayonde="${esc(p.categorie)}"${o?.produits.includes(p.id) ? ' checked' : ''}${sansPrix(p) ? ' disabled' : ''}><span class="mini">${visuel(p)}</span><span><b>${esc(p.court || p.nom)}</b><span data-apercu="${esc(p.id)}"></span></span></label>`).join('')}</div></div>
    <p class="erreur plein" id="erreurOffre" role="alert"></p>
    <button class="bouton plein">${o && !relance ? 'Enregistrer' : 'Lancer l’offre'}</button>${o ? `<button type="button" class="lienBouton plein" data-suppoffre="${esc(o.id)}">Supprimer cette offre</button>` : ''}</form>`);
  apercuOffre();
}

function apercuOffre() {
  const t = Math.min(90, Math.max(0, Math.round(+$('#oTaux').value || 0)));
  $$('[data-taux]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.taux === t));
  $$('[data-apercu]').forEach(e => {
    const p = Magasin.produit(e.dataset.apercu);
    if (sansPrix(p)) { e.textContent = 'Ajoutez d’abord un prix'; return; }
    const n = remise(p.prix, t);
    e.innerHTML = p.promo && p.promo < n ? `${argent(p.promo)}, déjà moins cher` : `<s>${argent(p.prix)}</s> ${argent(n)}`;
  });
  $('#oCompte').textContent = pluriel($$('[name=oProduit]:checked').length, 'produit choisi').replace(/produit choisis$/, 'produits choisis');
}

async function enregistrerOffre(f) {
  const err = $('#erreurOffre');
  const nom = $('#oNom').value.trim();
  const taux = Math.round(+$('#oTaux').value);
  const debut = new Date($('#oDebut').value), fin = new Date($('#oFin').value);
  const produits = $$('[name=oProduit]:checked').map(i => i.value);
  const dire = (t, id) => { err.textContent = t; $(id)?.focus(); };
  if (!nom) return dire('Donnez un nom à l’événement.', '#oNom');
  if (!(taux >= 1 && taux <= 90)) return dire('La remise doit être comprise entre 1 et 90 %.', '#oTaux');
  if (isNaN(debut) || isNaN(fin)) return dire('Indiquez la date de début et la date de fin.', isNaN(debut) ? '#oDebut' : '#oFin');
  if (fin <= debut) return dire('La fin doit venir après le début.', '#oFin');
  if (fin <= Date.now()) return dire('La date de fin est déjà passée.', '#oFin');
  if (!produits.length) return dire('Choisissez au moins un produit.', '[name=oProduit]');
  const l = Magasin.offres();
  const i = l.findIndex(o => o.id === f.dataset.id);
  const relance = i >= 0 && etatOffre(l[i]) === 'Terminée';
  const o = { id: i >= 0 && !relance ? l[i].id : 'o' + Date.now().toString(36), nom, taux, debut: debut.toISOString(), fin: fin.toISOString(), message: $('#oMessage').value.trim(), produits, pause: i >= 0 && !relance ? !!l[i].pause : false };
  i >= 0 && !relance ? l.splice(i, 1, o) : l.unshift(o);
  if (!await Magasin.sauverOffres(l)) return dire('L’offre n’a pas pu être enregistrée. Réessayez.');
  fenetre.close(); afficher();
  annoncer(etatOffre(o) === 'En cours' ? 'L’offre est en ligne dans la boutique.' : etatOffre(o) === 'Programmée' ? `L’offre commencera le ${quand(o.debut)}.` : 'Offre enregistrée.');
}

function vueLivraison() {
  return `<div class="haut"><div><h1>Livraison</h1><p>Un tarif changé ici s’applique aussitôt dans la boutique. Un tarif vide affiche « À confirmer ».</p></div><button class="bouton" data-zoneplus>Ajouter une destination</button></div>
  <section class="carte verre"><div class="tableau">${Magasin.zones().map(z => `<div class="rang zone"><b>${drapeau(z)}${esc(z.nom)}</b><label>Tarif<input class="court" type="number" min="0" data-tarif="${esc(z.id)}" value="${z.prix ?? ''}"></label><label class="bascule"><input type="checkbox" data-kilo="${esc(z.id)}"${z.parKg ? ' checked' : ''}>Par kilo</label><label class="bascule"><input type="checkbox" data-actif="${esc(z.id)}"${z.actif === false ? '' : ' checked'}>Ouverte</label><span>${esc(z.groupe)}</span></div>`).join('')}</div></section>`;
}

function vuePaiement() {
  const l = Magasin.paiements();
  const incomplet = ['responsable', 'adresse', 'courriel', 'rccm'].some(k => !ENTREPRISE[k]);
  return `<div class="haut"><div><h1>Paiement</h1><p>L’acheteur envoie l’argent sur le numéro de la boutique, puis le confirme sur le site. Vous vérifiez la réception, puis vous validez la commande.</p></div></div>
  <section class="carte verre consigne"><h2>Avant d’ouvrir un moyen de paiement</h2><ul><li>Utilisez un compte marchand au nom de la boutique, pas un compte personnel.</li><li>Ne préparez jamais un colis avant d’avoir vu l’argent dans votre application. Une capture d’écran ne suffit pas.</li><li>Dès qu’un moyen est ouvert, le mode essai s’arrête et les commandes sont réelles.</li>${incomplet ? '<li><b>Les mentions légales du site sont incomplètes. Faites les compléter avant de vendre.</b></li>' : ''}</ul></section>
  <div class="mosaique comptes">${PAIEMENTS.filter(m => m !== 'Carte bancaire').map(m => { const p = l.find(x => x.id === m) || {}; return `<form class="carte verre l6 grille compteMarchand" data-compte="${esc(m)}"><div class="titreCarte plein"><h2>${esc(m)}</h2>${pastille(p.actif ? 'Ouvert' : 'Fermé')}</div><label class="champ">Numéro qui reçoit<input name="numero" type="tel" value="${esc(p.numero)}" placeholder="+225"></label><label class="champ">Nom affiché au client<input name="titulaire" value="${esc(p.titulaire)}"></label><label class="champ plein">Lien de paiement, si vous en avez un<input name="lien" type="url" value="${esc(p.lien)}" placeholder="https://"></label><label class="bascule plein"><input type="checkbox" name="actif"${p.actif ? ' checked' : ''}>Ouvert aux acheteurs</label><p class="erreur plein" role="alert"></p><button class="bouton contour plein" type="submit">Enregistrer</button></form>`; }).join('')}</div>`;
}

async function enregistrerCompte(f) {
  const v = Object.fromEntries(new FormData(f));
  const err = $('.erreur', f);
  const p = { id: f.dataset.compte, numero: v.numero.trim(), titulaire: v.titulaire.trim(), lien: v.lien.trim(), actif: 'actif' in v };
  if (p.actif && p.numero.replace(/\D/g, '').length < 8) { err.textContent = 'Entrez le numéro qui reçoit l’argent avant d’ouvrir ce moyen.'; return; }
  if (p.actif && !p.titulaire) { err.textContent = 'Entrez le nom que l’acheteur verra en payant.'; return; }
  if (p.lien && !/^https:\/\/\S+$/.test(p.lien)) { err.textContent = 'Le lien doit commencer par https://'; return; }
  if (!await Magasin.sauverPaiements([...Magasin.paiements().filter(x => x.id !== p.id), p])) return;
  afficher();
  annoncer(p.actif ? `${p.id} est ouvert dans la boutique.` : `${p.id} est enregistré, fermé aux acheteurs.`);
}

function afficher() {
  menu();
  vue.innerHTML = { jour: vueJour, commandes: vueCommandes, produits: vueProduits, ventes: vueVentes, clients: vueClients, livraison: vueLivraison, offres: vueOffres, paiement: vuePaiement }[etat.onglet]();
  dessinerTout();
}

function ouvrir(html) {
  fenetre.innerHTML = `<div class="feuille">${html}</div>`;
  if (!fenetre.open) fenetre.showModal();
  fenetre.scrollTop = 0;
}

const motTicket = c => `Bonjour ${c.client.prenom}, ${c.reglement === 'Payé' ? 'votre paiement est bien reçu. Voici votre ticket.' : 'voici le ticket de votre commande.'}\n\n${Ticket.texte(c)}\nPour suivre votre commande : ${location.origin}${location.pathname.replace(/gestion(\.html)?$/, '')}#suivi`;

function feuilleCommande(ref) {
  const c = Magasin.commandes().find(x => x.ref === ref);
  const tel = c.client.telephone.replace(/\D/g, '');
  const international = tel.length === 10 ? '225' + tel : tel;
  const mot = `Bonjour ${c.client.prenom}, ici Koridjo Boutique au sujet de votre commande ${c.ref}. Statut : ${c.statut.toLowerCase()}.`;
  const suivant = STATUTS[STATUTS.indexOf(c.statut) + 1];
  ouvrir(`<header><div><h2>${esc(c.client.prenom)} ${esc(c.client.nom)}</h2><p style="margin-top:8px">${esc(c.ref)}, reçue le ${dateCourte(c.date)}</p></div><button class="bouton contour" data-fermer>Fermer</button></header>
  <div class="actes"><a class="bouton" href="https://wa.me/${international}?text=${encodeURIComponent(mot)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a><a class="bouton contour" href="tel:+${international}">${esc(c.client.telephone)}</a></div>
  <div class="grille"><label class="champ" for="statut">Étape<select id="statut" data-ref="${esc(c.ref)}">${STATUTS.map(s => `<option${s === c.statut ? ' selected' : ''}>${s}</option>`).join('')}</select></label><label class="champ" for="reglement">Paiement, ${esc(c.paiement)}<select id="reglement" data-ref="${esc(c.ref)}">${REGLEMENTS.map(s => `<option${s === c.reglement ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
  ${c.reglement === 'À vérifier' ? `<div class="plein preuve"><p>L’acheteur dit avoir envoyé <b>${argent(c.total)}</b> par ${esc(c.paiement)}${c.payeur ? ` depuis le <b>${esc(c.payeur)}</b>` : ''}.${c.reference ? ` Référence : <b>${esc(c.reference)}</b>.` : ''}</p><p>Ouvrez ${esc(c.paiement)} et cherchez ce montant${c.payeur ? ' et ce numéro' : ''}, vers ${new Date(c.date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Ne vous fiez pas à une capture d’écran.</p>${memeMontant(c)}<button class="bouton" data-recu="${esc(c.ref)}">J’ai bien reçu l’argent</button></div>` : c.payeur || c.reference ? `<p class="plein">${c.payeur ? `Payé depuis le <b>${esc(c.payeur)}</b>. ` : ''}${c.reference ? `Référence : <b>${esc(c.reference)}</b>.` : ''}</p>` : ''}
  ${suivant && suivant !== 'Annulée' && c.statut !== 'Annulée' ? `<button class="bouton plein" data-avancer="${esc(c.ref)}">Passer à « ${suivant} »</button>` : ''}
  ${champ('transporteur', 'Transporteur', c.transporteur, `data-suivi="${esc(c.ref)}"`)}${champ('numeroSuivi', 'Numéro de suivi', c.numeroSuivi, `data-suivi="${esc(c.ref)}"`)}</div>
  <dl>${c.lignes.map(l => `<div><dt>${l.q} × ${esc(l.nom)}${l.detail ? `, ${esc(l.detail)}` : ''}</dt><dd>${argent(l.prix * l.q)}</dd></div>`).join('')}<div><dt>Livraison, ${esc(c.zone)}</dt><dd>${argent(c.livraison)}</dd></div><div><dt>Total</dt><dd>${argent(c.total)}</dd></div></dl>
  <div><h2>Adresse</h2><p style="margin-top:10px">${esc(c.client.quartier)}, ${esc(c.client.ville)}, ${esc(c.pays)}</p>${c.client.indications ? `<p>${esc(c.client.indications)}</p>` : ''}</div>
  <div class="blocTicket"><h2>Ticket</h2><p>${c.reglement === 'Payé' ? 'Envoyez le au client, il sert de preuve d’achat.' : 'Validez d’abord le paiement : le ticket passera à « payé ».'}</p><div class="actes"><a class="bouton${c.reglement === 'Payé' ? '' : ' contour'}" target="_blank" rel="noopener" href="https://wa.me/${international}?text=${encodeURIComponent(motTicket(c))}">Envoyer le ticket au client</a><button class="bouton contour" data-ticket="image">Image du ticket</button><button class="bouton contour" data-ticket="imprimer">Imprimer</button></div>${Ticket.html(c, true)}</div>
  <div><h2>Historique</h2><dl style="margin-top:10px">${c.historique.map(([d, s]) => `<div><dt>${esc(s)}</dt><dd>${dateCourte(d)}</dd></div>`).join('')}</dl></div>${Serveur.actif && c.essai ? `<button class="bouton contour" data-otecommande="${esc(c.ref)}">Supprimer cette commande d’essai</button>` : ''}`);
}

function memeMontant(c) {
  const fin = x => (x.payeur || x.client.telephone).replace(/\D/g, '').slice(-8);
  const l = Magasin.commandes().filter(x => x.ref !== c.ref && !x.essai && x.statut !== 'Annulée' && x.total === c.total && x.paiement === c.paiement && (x.reglement === 'À vérifier' || (x.reglement === 'Payé' && fin(x) === fin(c))));
  return l.length ? `<p class="attention"><b>Même montant : ${l.slice(0, 4).map(x => esc(x.ref)).join(', ')}.</b> Vérifiez que vous avez bien reçu un paiement pour chaque commande.</p>` : '';
}

function bougerStock(c, sens) {
  const l = Magasin.produits();
  c.lignes.forEach(x => {
    const p = l.find(y => y.id === x.id);
    if (!p || typeof p.stock !== 'number') return;
    const n = sens * x.q * (x.u || 1);
    if (p.stocks) {
      const k = cleStock(p, choixDeLigne(p, x));
      if (!(k in p.stocks)) return;
      p.stocks[k] += n;
    }
    p.stock += n;
  });
  Magasin.sauverProduits(l);
}

function changerStatut(ref, s) {
  const cs = Magasin.commandes();
  const c = cs.find(x => x.ref === ref);
  if (c.statut === s) return;
  const reserver = RESERVE.includes(s);
  if (reserver && !c.reserve && !c.exemple) {
    const manque = c.lignes.find(l => { const p = Magasin.produit(l.id); if (!p) return false; const k = choixDeLigne(p, l); return restantDe(p, k) !== null && restantDe(p, k) < demandeDe(p, c.lignes, k); });
    if (manque) { annoncer(`Stock insuffisant pour ${manque.nom}${manque.detail ? ', ' + manque.detail : ''}.`); feuilleCommande(ref); return; }
    bougerStock(c, -1);
    c.reserve = true;
  }
  if (!reserver && c.reserve) { bougerStock(c, 1); c.reserve = false; }
  c.statut = s;
  c.historique.push([new Date().toISOString(), s]);
  Magasin.sauverCommandes(cs);
  afficher();
  feuilleCommande(ref);
  annoncer(`Commande passée à « ${s} ».`);
}

function modifierCommande(ref, f) {
  const cs = Magasin.commandes();
  f(cs.find(x => x.ref === ref));
  Magasin.sauverCommandes(cs);
  afficher();
}

let brouillon = null;

function feuilleProduit(id) {
  const p = id ? Magasin.produit(id) : { id: '', nom: '', categorie: Magasin.categories()[0]?.id, prix: '', options: [], images: [], points: [], specs: [], notes: [], etat: 'vente' };
  brouillon = structuredClone(p);
  brouillon.videos = videosDe(brouillon);
  ouvrir(`<header><h2>${id ? 'Modifier le produit' : 'Nouveau produit'}</h2><button class="bouton contour" data-fermer>Fermer</button></header>
  <form id="produit" class="grille" novalidate>
  ${champ('pNom', 'Nom', p.nom, 'required', '', 'plein')}
  <label class="champ" for="pCat">Rayon<select id="pCat">${Magasin.categories().map(c => `<option value="${esc(c.id)}"${c.id === p.categorie ? ' selected' : ''}>${esc(c.nom)}</option>`).join('')}</select></label>
  <label class="champ" for="pEtat">Affichage<select id="pEtat">${[['vente', 'En vente'], ['arrivage', 'En attente d’arrivage'], ['masque', 'Masqué']].map(([v, t]) => `<option value="${v}"${(p.etat || 'vente') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  ${champ('pArrivage', 'Arrivage prévu', p.arrivage, 'placeholder="Arrive en janvier"', 'Affiché seulement si le produit est en attente.', 'plein')}
  ${champ('pPrix', 'Prix de vente en FCFA', p.prix, 'type="number" min="0" inputmode="numeric" required')}
  ${champ('pPromo', 'Prix en promotion', p.promo, 'type="number" min="0" inputmode="numeric"', 'Laissez vide sans promotion.')}
  ${champ('pCout', 'Prix d’achat', p.cout, 'type="number" min="0" inputmode="numeric"', 'Sert à calculer le bénéfice. Jamais affiché aux clients.')}
  ${champ('pPoids', 'Poids en kg', p.poids, 'type="number" min="0" step="0.01" inputmode="decimal"', 'Sert à la livraison au kilo.')}
  ${champ('pStock', 'Quantité en stock', p.stock, 'type="number" min="0" inputmode="numeric"')}
  ${champ('pSeuil', 'Prévenir quand il en reste', p.seuil ?? 3, 'type="number" min="0" inputmode="numeric"')}
  <div class="plein champ" id="variantes"></div>
  ${champ('pAccroche', 'Phrase courte', p.accroche, '', '', 'plein')}
  ${zoneTexte('pDescription', 'Description', p.description)}
  ${zoneTexte('pPoints', 'Points forts', (p.points || []).join('\n'), 'Un par ligne.')}
  ${zoneTexte('pSpecs', 'Caractéristiques', (p.specs || []).map(x => x.join(' : ')).join('\n'), 'Une par ligne, par exemple « Couleur : vert ».')}
  ${zoneTexte('pNotes', 'Précautions et bon à savoir', (p.notes || []).join('\n'), 'Une par ligne.')}
  <div class="plein champ"><label for="pPhotos">Photos</label><div class="photos" id="photos"></div><input id="pPhotos" type="file" accept="image/*" multiple><span>La première photo est celle de la boutique.</span></div>
  <div class="plein champ"><label for="pVideo">Vidéos</label><div class="photos" id="films"></div><input id="pVideo" type="file" accept="video/mp4,video/quicktime,video/webm" multiple><span>Elles passent avant les photos dans la fiche, sans le son au départ. 50 Mo au maximum chacune. Le format MP4 est lu par tous les téléphones.</span></div>
  <label class="bascule plein" for="pNouveau"><input id="pNouveau" type="checkbox"${p.nouveau ? ' checked' : ''}>Afficher dans les nouveautés</label>
  <p class="erreur plein" id="pErreur" role="alert"></p>
  <button class="bouton plein" type="submit">Enregistrer le produit</button>
  ${id ? `<button class="bouton contour plein" type="button" data-supprimer="${esc(id)}">Supprimer le produit</button>` : ''}</form>`);
  dessinerPhotos();
  dessinerFilms();
  preparerVariantes();
}

function dessinerPhotos() {
  $('#photos').innerHTML = (brouillon.images || []).map((s, i) => `<figure><img src="${esc(s)}" alt="Photo ${i + 1}"><button type="button" data-oter="${i}">Enlever</button></figure>`).join('');
}

let variantes = null;

function preparerVariantes() {
  const o = brouillon.options || [];
  const libre = !o.length || (o.length === 1 && sansAccent(o[0].nom) === 'couleur' && !o[0].valeurs.some(v => v.unites));
  const cles = libre ? [] : [...new Set(combinaisonsDe(brouillon).map(c => cleStock(brouillon, c)))].filter(Boolean);
  variantes = { libre, lignes: libre ? (o[0]?.valeurs || []).map(v => ({ ...v, q: brouillon.stocks?.[v.v] ?? '' })) : cles.map(k => ({ v: k, q: brouillon.stocks?.[k] ?? '' })) };
  dessinerVariantes();
}

function dessinerVariantes() {
  const { libre, lignes } = variantes;
  const zone = $('#variantes');
  zone.hidden = !libre && !lignes.length;
  const quantite = (x, i) => `<label>Quantité<input type="number" min="0" inputmode="numeric" data-vq="${i}" value="${x.q}"></label>`;
  zone.innerHTML = `<h3>${libre ? 'Couleurs et quantités' : 'Quantité par choix'}</h3><p>${libre ? 'Une ligne par couleur. Le stock total se calcule tout seul.' : 'Remplissez chaque ligne. Le stock total se calcule tout seul.'}</p>
  ${lignes.map((x, i) => libre ? `<div class="variante"><label class="teinteV">Teinte<input type="color" data-vteinte="${i}" value="${esc(x.teinte || '#4A1C08')}"></label><label class="nomV">Couleur<input data-vnom="${i}" value="${esc(x.v)}" maxlength="30" placeholder="Rouge"></label>${quantite(x, i)}<label>Photo<select data-vphoto="${i}"><option value="">Aucune</option>${(brouillon.images || []).map((s, n) => `<option value="${n}"${s === x.image ? ' selected' : ''}>Photo ${n + 1}</option>`).join('')}</select></label><button class="bouton contour" type="button" data-votera="${i}" aria-label="Enlever ${esc(x.v || 'cette couleur')}">Enlever</button></div>` : `<div class="variante simple"><b>${esc(x.v.split('|').join(', '))}</b>${quantite(x, i)}</div>`).join('')}
  ${libre ? '<button class="bouton contour" type="button" data-vajouter>Ajouter une couleur</button>' : ''}`;
  totalVariantes();
}

function lireVariantes() {
  variantes.lignes.forEach((x, i) => {
    const lu = n => $(`[data-${n}="${i}"]`)?.value;
    x.q = lu('vq') === '' ? '' : Math.max(0, Math.floor(+lu('vq') || 0));
    if (!variantes.libre) return;
    x.v = lu('vnom').replace(/[|,]/g, ' ').replace(/\s+/g, ' ').trim();
    x.teinte = lu('vteinte');
    const n = lu('vphoto');
    if (n === '') delete x.image; else x.image = brouillon.images[+n];
  });
}

function totalVariantes() {
  const l = variantes.lignes.filter(x => x.q !== '');
  const c = $('#pStock');
  if (l.length) c.value = l.reduce((n, x) => n + x.q, 0);
  c.readOnly = !!l.length;
}

function rangerVariantes(p) {
  const { libre, lignes } = variantes;
  if (libre) {
    if (lignes.some(x => !x.v)) return 'Donnez un nom à chaque couleur, ou enlevez la ligne vide.';
    if (new Set(lignes.map(x => sansAccent(x.v))).size < lignes.length) return 'Deux couleurs portent le même nom.';
  }
  const pleines = lignes.filter(x => x.q !== '').length;
  if (pleines && pleines < lignes.length) return 'Indiquez la quantité de chaque ligne, avec 0 si elle est épuisée, ou laissez les toutes vides.';
  if (libre) p.options = lignes.length ? [{ nom: p.options?.[0]?.nom || 'Couleur', valeurs: lignes.map(({ q, ...x }) => x) }] : [];
  delete p.stocks;
  if (pleines) { p.stocks = Object.fromEntries(lignes.map(x => [x.v, x.q])); p.stock = lignes.reduce((n, x) => n + x.q, 0); }
  return '';
}

function dessinerFilms() {
  $('#films').innerHTML = brouillon.videos.map((v, i) => `<figure class="film">${v.image ? `<img src="${esc(v.image)}" alt="Vidéo ${i + 1}">` : `<span class="sansImage">Vidéo ${i + 1}</span>`}<button type="button" data-oterfilm="${i}">Enlever</button></figure>`).join('');
}

function apercuFilm(fichier) {
  return new Promise((ok, non) => {
    const v = document.createElement('video');
    const u = URL.createObjectURL(fichier);
    const fin = f => { clearTimeout(attente); f(); URL.revokeObjectURL(u); };
    const attente = setTimeout(() => fin(non), 15000);
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src: u });
    v.onerror = () => fin(non);
    v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 3); };
    v.onseeked = () => {
      const c = document.createElement('canvas');
      const r = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
      c.width = v.videoWidth * r;
      c.height = v.videoHeight * r;
      if (!c.width) return fin(non);
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      const image = c.toDataURL('image/jpeg', .74);
      fin(() => ok(image));
    };
  });
}

function reduire(fichier) {
  return new Promise((ok, non) => {
    const i = new Image();
    const u = URL.createObjectURL(fichier);
    i.onload = () => {
      const r = Math.min(1, 900 / Math.max(i.width, i.height));
      const c = document.createElement('canvas');
      c.width = i.width * r;
      c.height = i.height * r;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(i, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      ok(c.toDataURL('image/jpeg', 0.76));
    };
    i.onerror = non;
    i.src = u;
  });
}

async function enregistrerProduit() {
  const v = id => $('#' + id).value.trim();
  const num = id => v(id) === '' ? null : Number(v(id));
  const err = $('#pErreur');
  if (!v('pNom')) { err.textContent = 'Donnez un nom au produit.'; $('#pNom').focus(); return; }
  if (!num('pPrix')) { err.textContent = 'Indiquez le prix de vente.'; $('#pPrix').focus(); return; }
  if (num('pPromo') && num('pPromo') >= num('pPrix')) { err.textContent = 'Le prix en promotion doit être plus bas que le prix de vente.'; $('#pPromo').focus(); return; }
  const lignes = id => v(id).split('\n').map(x => x.trim()).filter(Boolean);
  const l = Magasin.produits();
  const p = brouillon;
  const neuf = !p.id;
  if (neuf) {
    const base = sansAccent(v('pNom')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'produit';
    let id = base, n = 2;
    while (l.some(x => x.id === id)) id = base + '-' + n++;
    p.id = id;
  }
  if (p.nom !== v('pNom')) p.court = v('pNom');
  Object.assign(p, {
    nom: v('pNom'), categorie: v('pCat'), etat: v('pEtat'), arrivage: v('pArrivage'), prix: num('pPrix'), promo: num('pPromo') || null, cout: num('pCout'), poids: num('pPoids'), stock: num('pStock'), seuil: num('pSeuil') ?? 3,
    accroche: v('pAccroche'), description: v('pDescription'), points: lignes('pPoints'), notes: lignes('pNotes'), specs: lignes('pSpecs').map(x => { const [a, ...b] = x.split(':'); return [a.trim(), b.join(':').trim()]; }), nouveau: $('#pNouveau').checked
  });
  lireVariantes();
  const souci = rangerVariantes(p);
  if (souci) { err.textContent = souci; if (neuf) p.id = ''; return; }
  const films = [];
  for (const [n, v] of p.videos.entries()) {
    if (!v.fichier) { films.push(v); continue; }
    err.textContent = `Envoi de la vidéo ${n + 1} en cours. Gardez cette page ouverte.`;
    try {
      const cle = `${p.id}-${Date.now()}-${n}`;
      if (Serveur.actif) {
        const image = await Gerant.deposer(`videos/${cle}.jpg`, await (await fetch(v.image)).blob());
        films.push({ src: await Gerant.deposer(`videos/${cle}.${{ 'video/quicktime': 'mov', 'video/webm': 'webm' }[v.fichier.type] || 'mp4'}`, v.fichier), image });
      } else { await Medias.sauver(cle, v.fichier); films.push({ src: 'local:' + cle, image: v.image }); }
      p.videos[n] = films[films.length - 1];
    } catch (e) { err.textContent = 'La vidéo n’a pas pu être envoyée. Vérifiez votre connexion, puis réessayez.'; if (neuf) p.id = ''; return; }
  }
  p.videos = films;
  delete p.video;
  if (p.rendu && (p.images || []).some(x => x.startsWith('data:'))) p.rendu = false;
  if (Serveur.actif && (p.images || []).some(x => x.startsWith('data:'))) {
    err.textContent = 'Envoi des photos en cours.';
    try {
      for (let n = 0; n < p.images.length; n++) if (p.images[n].startsWith('data:')) {
        const avant = p.images[n];
        p.images[n] = await Gerant.deposer(`produits/${p.id}-${Date.now()}-${n}.jpg`, await (await fetch(avant)).blob());
        [...variantes.lignes, ...(p.options || []).flatMap(o => o.valeurs)].forEach(x => { if (x.image === avant) x.image = p.images[n]; });
      }
    } catch (e) { err.textContent = 'Les photos n’ont pas pu être envoyées. Vérifiez votre connexion, puis réessayez.'; if (neuf) p.id = ''; return; }
  }
  const i = l.findIndex(x => x.id === p.id);
  i < 0 ? l.unshift(p) : l.splice(i, 1, p);
  if (!await Magasin.sauverProduits(l)) { err.textContent = Serveur.actif ? 'Le produit n’a pas pu être enregistré. Réessayez.' : 'La mémoire de ce navigateur est pleine. Enlevez une photo ou réduisez leur nombre.'; if (neuf) p.id = ''; return; }
  fenetre.close();
  afficher();
  annoncer(neuf ? 'Produit ajouté à la boutique.' : 'Produit enregistré.');
}

function feuilleRayons() {
  ouvrir(`<header><h2>Rayons</h2><button class="bouton contour" data-fermer>Fermer</button></header><div class="tableau">${Magasin.categories().map(c => { const n = Magasin.produits().filter(p => p.categorie === c.id).length; return `<div class="rang" style="grid-template-columns:minmax(0,1fr) auto"><input class="court" data-rayon="${esc(c.id)}" value="${esc(c.nom)}" aria-label="Nom du rayon">${n ? `<span>${n} produit${n > 1 ? 's' : ''}</span>` : `<button class="bouton contour" data-otrayon="${esc(c.id)}">Enlever</button>`}</div>`; }).join('')}</div><form id="rayon" class="grille">${champ('rNom', 'Nouveau rayon', '', 'required')}<button class="bouton" style="align-self:end">Ajouter le rayon</button></form>`);
}

function feuilleZone() {
  const groupes = [...new Set(Magasin.zones().map(z => z.groupe))];
  ouvrir(`<header><h2>Nouvelle destination</h2><button class="bouton contour" data-fermer>Fermer</button></header><form id="zone" class="grille">${champ('zNom', 'Ville ou pays', '', 'required')}${champ('zPrix', 'Tarif en FCFA', '', 'type="number" min="0"')}<label class="champ plein" for="zGroupe">Groupe<select id="zGroupe">${groupes.map(g => `<option>${esc(g)}</option>`).join('')}</select></label><label class="champ plein" for="zPays">Pays<select id="zPays"><option value="">Côte d’Ivoire ou autre</option>${Object.entries(DRAPEAUX).map(([k, [n]]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label><button class="bouton plein">Ajouter la destination</button></form>`);
}

function modifierZone(id, f) {
  const l = Magasin.zones();
  f(l.find(z => z.id === id));
  Magasin.sauverZones(l);
  annoncer('Tarif enregistré.');
}

function chargerExemples() {
  let g = 20261;
  const hasard = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const tirer = l => { let x = hasard() * l.reduce((n, y) => n + y[1], 0); for (const y of l) if ((x -= y[1]) <= 0) return y[0]; return l[0][0]; };
  const prenoms = ['Awa', 'Yao', 'Mariam', 'Serge', 'Fatou', 'Didier', 'Aïcha', 'Kossi', 'Adjoua', 'Moussa', 'Grâce', 'Ibrahim'];
  const noms = ['Koné', 'Kouassi', 'Traoré', 'Aka', 'Diarra', 'Zadi', 'Bamba', 'Mensah', 'Yapi', 'Ouattara'];
  const lieux = [['abidjan', ['Cocody', 'Yopougon', 'Marcory', 'Treichville', 'Abobo', 'Plateau'], 'Abidjan', 52], ['anyama', ['Anyama centre'], 'Anyama', 6], ['bassam', ['France'], 'Grand Bassam', 7], ['interieur', ['Centre ville', 'Commerce'], 'Bouaké', 9], ['interieur', ['Centre ville'], 'Yamoussoukro', 6], ['mali', ['Hamdallaye'], 'Bamako', 8], ['senegal', ['Médina'], 'Dakar', 5], ['togo', ['Bè'], 'Lomé', 4], ['benin', ['Ganhi'], 'Cotonou', 3]];
  const clients = Array.from({ length: 190 }, (_, i) => {
    const l = lieux[lieux.indexOf(tirer(lieux.map(x => [x, x[3]])))];
    return { prenom: prenoms[(i * 5) % 12], nom: noms[(i * 3 + Math.floor(i / 12)) % 10], telephone: '+225 00 00 00 0' + String(i).padStart(3, '0'), email: '', ville: l[2], quartier: l[1][Math.floor(hasard() * l[1].length)], indications: '', zone: l[0] };
  });
  const ps = PRODUITS_DEPART;
  const poids = { machine: 26, balai: 25, presse: 17, organisateur: 15, ceinture: 20, sechoir: 9 };
  const zs = ZONES_DEPART;
  const cs = [];
  for (let j = 364; j >= 0; j--) {
    const jour = debutJour(Date.now() - j * JOUR);
    const rythme = (.8 + 2.7 * (1 - j / 365) ** 1.4) * (j < 30 ? 1.18 : 1) * [1.05, .75, .8, .9, 1, 1.35, 1.6][jour.getDay()];
    const n = j === 0 ? 5 : Math.floor(rythme + hasard());
    for (let k = 0; k < n; k++) {
      const d = new Date(jour);
      d.setHours(tirer([[8, 3], [9, 5], [10, 7], [11, 7], [12, 9], [13, 8], [14, 5], [15, 5], [16, 7], [17, 9], [18, 12], [19, 14], [20, 13], [21, 9], [22, 4]]), Math.floor(hasard() * 60));
      if (j === 0) d.setTime(Date.now() - (n - k) * 23e5);
      else if (j === 1 && d > Date.now() - 2e7) d.setTime(d.getTime() - 5e7);
      const ouverts = 24 + Math.floor(160 * (1 - j / 365));
      const c = clients[Math.min(clients.length - 1, Math.floor((hasard() < .3 ? 1 - hasard() * .12 : hasard() ** 1.4) * ouverts))];
      const z = zs.find(x => x.id === c.zone);
      const lignes = [];
      for (let q = 0; q < (hasard() < .28 ? 2 : 1); q++) {
        const choisi = tirer(Object.entries(poids));
        const p = ps.find(x => x.id === choisi);
        if (lignes.some(x => x.id === p.id)) continue;
        const prix = prixDe(p);
        lignes.push({ id: p.id, nom: p.court, detail: '', prix, cout: Math.round(prix * .58 / 50) * 50, q: hasard() < .16 ? 2 : 1 });
      }
      const s = j === 0 ? ['Nouvelle', 'Nouvelle', 'À confirmer', 'Confirmée', 'En préparation'][n - 1 - k] : j < 2 ? tirer([['Confirmée', 2], ['En préparation', 3], ['Prête à expédier', 2]]) : j < 5 ? tirer([['Prête à expédier', 1], ['En livraison', 4], ['Livrée', 3]]) : hasard() < .06 ? 'Annulée' : 'Livrée';
      const moyen = tirer([['Wave', 40], ['Orange Money', 24], ['MTN Mobile Money', 13], ['Moov Money', 7], ['Carte bancaire', 6]]);
      const paye = s === 'Livrée' || (!['Nouvelle', 'À confirmer', 'Annulée'].includes(s));
      const t = lignes.reduce((x, l) => x + l.prix * l.q, 0);
      const etapes = s === 'Annulée' ? ['Nouvelle', 'Annulée'] : STATUTS.slice(0, STATUTS.indexOf(s) + 1);
      const { zone, ...client } = c;
      cs.unshift({ ref: 'EX' + String(cs.length + 1).padStart(4, '0'), exemple: true, date: d.toISOString(), statut: s, reglement: paye ? 'Payé' : s === 'Annulée' ? tirer([['Échoué', 3], ['Remboursé', 1]]) : 'En attente', client, zone: z.nom, pays: z.groupe === 'Autres pays' ? z.nom : 'Côte d’Ivoire', paiement: moyen, lignes, livraison: z.prix, total: t + z.prix, historique: etapes.map((x, i) => [new Date(Math.min(Date.now(), d.getTime() + i * (j ? 5 * 36e5 : 6e5))).toISOString(), x]) });
    }
  }
  const l = [...Magasin.commandes().filter(c => !c.exemple), ...cs].sort((a, b) => b.date.localeCompare(a.date));
  Magasin.sauverCommandes(l);
  Coffre.ecrire('exemples', 'oui');
  afficher();
}

async function exporter(quoi) {
  const [debut, fin] = bornes();
  const cs = Magasin.commandes().filter(c => quoi === 'commandes' || (new Date(c.date) >= debut && new Date(c.date) < fin));
  const sur = v => { let t = String(v ?? ''); if (/^[=+@-]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  const l = [['Commande', 'Date', 'Client', 'Téléphone', 'Ville', 'Pays', 'Article', 'Quantité', 'Prix', 'Prix d’achat', 'Livraison', 'Total commande', 'Étape', 'Paiement', 'Moyen']];
  cs.forEach(c => c.lignes.forEach((x, i) => l.push([c.ref, new Date(c.date).toLocaleString('fr-FR'), `${c.client.prenom} ${c.client.nom}`, c.client.telephone, c.client.ville, c.pays, x.nom + (x.detail ? ', ' + x.detail : ''), x.q, x.prix, x.cout, i ? '' : c.livraison, i ? '' : c.total, c.statut, c.reglement, c.paiement])));
  const texte = '\ufeff' + l.map(r => r.map(sur).join(';')).join('\r\n');
  if (self !== top) {
    try { await navigator.clipboard.writeText(l.map(r => r.map(x => String(x ?? '')).join('\t')).join('\n')); annoncer('Tableau copié. Collez le contenu dans Excel.'); } catch (e) { annoncer('La copie est bloquée par ce navigateur.'); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texte], { type: 'text/csv' }));
  a.download = `koridjo_${quoi}_${pourChamp(new Date())}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function nouvelleCommande(ref) {
  const c = Magasin.commandes().find(x => x.ref === ref);
  if (!c) return;
  if (!fenetre.open) afficher(); else menu();
  const texte = `${c.client.prenom} ${c.client.nom}, ${argent(c.total)}`;
  annoncer(`Nouvelle commande : ${texte}`);
  try {
    if (Notification.permission === 'granted') {
      const r = await navigator.serviceWorker.ready;
      r.showNotification('Nouvelle commande ' + c.ref, { body: `${texte}\n${c.client.telephone}\n${c.lignes.map(l => `${l.q} × ${l.nom}`).join(', ')}`, icon: 'img/icone-192.png', tag: c.ref });
    }
  } catch (e) {}
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button,a');
  if (!t) return;
  const d = t.dataset;
  if (t.id === 'retour' && self !== top) { e.preventDefault(); parent.postMessage('boutique', location.origin); }
  if ('onglet' in d) { etat.onglet = d.onglet; etat.max = 20; cacherBulle(); afficher(); scrollTo(0, 0); }
  if ('filtre' in d) { etat.filtre = d.filtre; afficher(); }
  if ('periode' in d) { etat.periode = +d.periode; etat.du = etat.au = ''; afficher(); }
  if ('plus' in d) { etat.max += 40; etat.onglet === 'clients' ? $('#listeClients').innerHTML = listeClients() : $('#listeCommandes').innerHTML = listeCommandes(); }
  if ('client' in d) feuilleClient(d.client);
  if ('commande' in d) feuilleCommande(d.commande);
  if ('avancer' in d) { const c = Magasin.commandes().find(x => x.ref === d.avancer); changerStatut(c.ref, STATUTS[STATUTS.indexOf(c.statut) + 1]); }
  if ('produit' in d) feuilleProduit(d.produit);
  if ('fermer' in d) fenetre.close();
  if ('rayons' in d) feuilleRayons();
  if ('offre' in d) feuilleOffre(d.offre);
  if ('idee' in d) feuilleOffre('', d.idee);
  if ('taux' in d) { $('#oTaux').value = d.taux; apercuOffre(); }
  if ('lot' in d) { $$('[name=oProduit]:not(:disabled)').forEach(i => { if (d.lot === 'tous') i.checked = true; else if (d.lot === 'aucun') i.checked = false; else if (i.dataset.rayonde === d.lot) i.checked = true; }); apercuOffre(); }
  if ('pause' in d) { const l = Magasin.offres(); const o = l.find(x => x.id === d.pause); o.pause = !o.pause; Magasin.sauverOffres(l); afficher(); annoncer(o.pause ? 'Offre en pause : les prix habituels sont revenus.' : 'Offre reprise.'); }
  if ('suppoffre' in d) {
    if (!d.sur) { d.sur = '1'; t.textContent = 'Appuyez encore pour supprimer définitivement'; return; }
    Magasin.sauverOffres(Magasin.offres().filter(o => o.id !== d.suppoffre));
    fenetre.close(); afficher(); annoncer('Offre supprimée.');
  }
  if ('otecommande' in d) {
    if (!d.sur) { d.sur = '1'; t.textContent = 'Appuyez encore pour supprimer définitivement'; return; }
    try { await Gerant.supprimerCommande(d.otecommande); fenetre.close(); afficher(); annoncer('Commande d’essai supprimée.'); } catch (x) { annoncer('La commande n’a pas pu être supprimée. Réessayez.'); }
  }
  if ('recu' in d) { modifierCommande(d.recu, c => { c.reglement = 'Payé'; c.historique.push([new Date().toISOString(), 'Paiement reçu']); }); feuilleCommande(d.recu); annoncer('Paiement validé.'); }
  if ('sortir' in d) { await Gerant.sortir(); location.reload(); }
  if ('motdepasse' in d) feuilleMotDePasse();
  if ('zoneplus' in d) feuilleZone();
  if ('exemples' in d) chargerExemples();
  if ('effacer' in d) { Magasin.sauverCommandes(Magasin.commandes().filter(c => !c.exemple)); Coffre.ecrire('exemples', 'non'); afficher(); annoncer('Exemples retirés. Vos vraies commandes restent.'); }
  if ('export' in d) exporter(d.export);
  if ('oterfilm' in d) { brouillon.videos.splice(+d.oterfilm, 1); dessinerFilms(); }
  if ('oter' in d) { lireVariantes(); brouillon.images.splice(+d.oter, 1); dessinerPhotos(); dessinerVariantes(); }
  if ('vajouter' in d) { lireVariantes(); variantes.lignes.push({ v: '', q: '' }); dessinerVariantes(); $(`[data-vnom="${variantes.lignes.length - 1}"]`).focus(); }
  if ('votera' in d) { lireVariantes(); variantes.lignes.splice(+d.votera, 1); dessinerVariantes(); }
  if ('otrayon' in d) { Magasin.sauverCategories(Magasin.categories().filter(c => c.id !== d.otrayon)); feuilleRayons(); }
  if ('supprimer' in d) {
    if (!d.sur) { d.sur = '1'; t.textContent = 'Appuyez encore pour supprimer définitivement'; return; }
    Magasin.sauverProduits(Magasin.produits().filter(p => p.id !== d.supprimer));
    fenetre.close(); afficher(); annoncer('Produit supprimé.');
  }
  if ('notifier' in d) { const r = await Notification.requestPermission(); annoncer(r === 'granted' ? 'Notifications activées.' : 'Notifications refusées dans ce navigateur.'); afficher(); }
});

document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'statut') changerStatut(d.ref, t.value);
  if (t.id === 'reglement') { modifierCommande(d.ref, c => { c.reglement = t.value; c.historique.push([new Date().toISOString(), 'Paiement : ' + t.value.toLowerCase()]); }); feuilleCommande(d.ref); annoncer('Paiement enregistré.'); }
  if (d.suivi) { modifierCommande(d.suivi, c => { c[t.id] = t.value.trim(); }); annoncer('Suivi enregistré.'); }
  if (t.id === 'objectif') { Coffre.ecrire('objectif', Math.max(0, +t.value) || null); afficher(); annoncer('Objectif enregistré.'); }
  if ('vq' in d) { lireVariantes(); totalVariantes(); }
  if (d.stock) { const l = Magasin.produits(); l.find(p => p.id === d.stock).stock = t.value === '' ? null : Math.max(0, +t.value); Magasin.sauverProduits(l); afficher(); annoncer('Stock enregistré.'); }
  if (d.tarif) modifierZone(d.tarif, z => { z.prix = t.value === '' ? null : Math.max(0, +t.value); });
  if (d.kilo) modifierZone(d.kilo, z => { z.parKg = t.checked; });
  if (d.actif) modifierZone(d.actif, z => { z.actif = t.checked; });
  if (d.rayon && t.value.trim()) { const l = Magasin.categories(); l.find(c => c.id === d.rayon).nom = t.value.trim(); Magasin.sauverCategories(l); annoncer('Rayon renommé.'); }
  if ((t.id === 'du' || t.id === 'au') && t.value) { const a = $('#du').value, b = $('#au').value; if (a <= b) { etat.du = a; etat.au = b; afficher(); } else annoncer('La date de début doit venir avant la date de fin.'); }
  if (t.id === 'pVideo') {
    const err = $('#pErreur');
    err.textContent = '';
    for (const f of [...t.files]) {
      if (f.size > 52428800) { err.textContent = `« ${f.name} » dépasse 50 Mo. Choisissez un extrait plus court.`; continue; }
      if (!['video/mp4', 'video/quicktime', 'video/webm'].includes(f.type)) { err.textContent = `« ${f.name} » n’est pas une vidéo MP4, MOV ou WebM.`; continue; }
      try { brouillon.videos.push({ fichier: f, image: await apercuFilm(f) }); } catch (x) { err.textContent = `« ${f.name} » ne peut pas être lue ici. Enregistrez la en MP4, puis réessayez.`; }
    }
    t.value = '';
    dessinerFilms();
  }
  if (t.id === 'pPhotos') {
    for (const f of t.files) { try { brouillon.images = [...(brouillon.images || []), await reduire(f)]; } catch (x) { annoncer(`Photo illisible : ${f.name}`); } }
    t.value = '';
    dessinerPhotos();
    lireVariantes();
    dessinerVariantes();
  }
});

document.addEventListener('input', e => { if (e.target.id === 'oTaux' || e.target.name === 'oProduit') apercuOffre(); if (e.target.id === 'chercheClient') { etat.client = e.target.value; $('#listeClients').innerHTML = listeClients(); } if (e.target.id === 'chercheCommande') { etat.cherche = e.target.value; $('#listeCommandes').innerHTML = listeCommandes(); } });

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'entrer') entrer(e.target);
  if (e.target.id === 'premier') choisirPasse(e.target);
  if (e.target.id === 'motDePasse') changerMotDePasse();
  if (e.target.id === 'produit') { const b = $('[type=submit]', e.target); if (b) b.disabled = true; enregistrerProduit().finally(() => { if (b) b.disabled = false; }); }
  if (e.target.dataset.compte) enregistrerCompte(e.target);
  if (e.target.id === 'offre') enregistrerOffre(e.target);
  if (e.target.id === 'rayon') { const n = $('#rNom').value.trim(); if (n) { Magasin.sauverCategories([...Magasin.categories(), { id: 'r' + Date.now(), nom: n }]); feuilleRayons(); annoncer('Rayon ajouté.'); } }
  if (e.target.id === 'zone') { const v = $('#zPrix').value; Magasin.sauverZones([...Magasin.zones(), (k => { const ville = $('#zNom').value.trim(); return { id: 'z' + Date.now(), nom: k ? `${ville}, ${DRAPEAUX[k][0]}` : ville, ...(k && { ville, pays: DRAPEAUX[k][0], drapeau: k }), groupe: k ? 'Autres pays' : $('#zGroupe').value, prix: v === '' ? null : +v }; })($('#zPays').value)]); fenetre.close(); afficher(); annoncer('Destination ajoutée.'); }
});

function connexion(message = '') {
  document.body.classList.add('ferme');
  vue.innerHTML = `<form id="entrer" novalidate class="carte verre entree"><img src="img/logo.webp" alt="Koridjo Boutique" width="420" height="373"><h1>Espace gérant</h1>${champ('courriel', 'Adresse mail', Serveur.session?.courriel || '', 'type="email" autocomplete="username" required')}${champ('passe', 'Mot de passe', '', 'type="password" autocomplete="current-password" required')}<p class="erreur" id="eErreur" role="alert">${esc(message)}</p><button class="bouton" type="submit">Se connecter</button><a class="lien" href="index.html">Voir la boutique</a></form>`;
}

async function entrer(f) {
  const b = $('[type=submit]', f);
  const err = $('#eErreur');
  if (!$('#courriel').value.trim() || !$('#passe').value) { err.textContent = 'Entrez votre adresse mail et votre mot de passe.'; return; }
  b.disabled = true;
  err.textContent = '';
  try {
    await Gerant.entrer($('#courriel').value.trim(), $('#passe').value);
    await demarrer();
  } catch (e) {
    err.textContent = e.etat === 400 ? 'Adresse mail ou mot de passe incorrect.' : e.etat === 429 ? 'Trop d’essais. Attendez quelques minutes.' : 'Le serveur ne répond pas. Vérifiez votre connexion.';
    b.disabled = false;
  }
}

function premierPasse() {
  document.body.classList.add('ferme');
  vue.innerHTML = `<form id="premier" novalidate class="carte verre entree"><img src="img/logo.webp" alt="Koridjo Boutique" width="420" height="373"><h1>Choisissez votre mot de passe</h1><p>Le mot de passe reçu était provisoire. Choisissez le vôtre pour ouvrir votre espace.</p><input type="email" autocomplete="username" value="${esc(Serveur.session?.courriel)}" hidden>${champ('p1', 'Nouveau mot de passe', '', 'type="password" autocomplete="new-password" required', '12 caractères au minimum')}${champ('p2', 'Le même, encore une fois', '', 'type="password" autocomplete="new-password" required')}<p class="erreur" id="p1Erreur" role="alert"></p><button class="bouton" type="submit">Enregistrer et entrer</button><button class="lienBouton" type="button" data-sortir>Se déconnecter</button></form>`;
}

async function choisirPasse(f) {
  const err = $('#p1Erreur');
  const v = $('#p1').value;
  if (v.length < 12) { err.textContent = 'Choisissez au moins 12 caractères.'; $('#p1').focus(); return; }
  if (v !== $('#p2').value) { err.textContent = 'Les deux mots de passe ne sont pas les mêmes.'; $('#p2').focus(); return; }
  const b = $('[type=submit]', f);
  b.disabled = true;
  err.textContent = '';
  try {
    await Gerant.motDePasse(v);
    await demarrer();
    annoncer('Mot de passe enregistré. Bienvenue.');
  } catch (e) {
    err.textContent = e.etat === 422 ? 'Choisissez un mot de passe différent du provisoire et plus difficile à deviner.' : 'Le mot de passe n’a pas pu être enregistré. Vérifiez votre connexion, puis réessayez.';
    b.disabled = false;
  }
}

function feuilleMotDePasse() {
  ouvrir(`<header><h2>Changer mon mot de passe</h2><button class="bouton contour" data-fermer>Fermer</button></header><form id="motDePasse" class="grille">${champ('nouveauPasse', 'Nouveau mot de passe', '', 'type="password" autocomplete="new-password" required', '12 caractères au minimum', 'plein')}<p class="erreur plein" id="mErreur" role="alert"></p><button class="bouton plein" type="submit">Enregistrer</button></form>`);
}

async function changerMotDePasse() {
  const v = $('#nouveauPasse').value;
  if (v.length < 12) { $('#mErreur').textContent = 'Choisissez au moins 12 caractères.'; return; }
  try { await Gerant.motDePasse(v); fenetre.close(); annoncer('Mot de passe changé.'); } catch (e) { $('#mErreur').textContent = e.etat === 422 ? 'Ce mot de passe est trop simple ou déjà utilisé.' : 'Le mot de passe n’a pas pu être changé. Déconnectez vous, reconnectez vous, puis réessayez.'; }
}

async function demarrer() {
  const acces = await Gerant.etat();
  if (acces === 'provisoire') { premierPasse(); return; }
  if (acces !== 'actif') { const m = Serveur.session?.courriel; await Gerant.sortir(); connexion(`Le compte ${m} n’a pas encore accès à la gestion. Demandez à SC Project de l’activer.`); return; }
  await Gerant.charger();
  Coffre.ecrire('exemples', 'non');
  document.body.classList.remove('ferme');
  afficher();
  clearInterval(demarrer.t);
  demarrer.t = setInterval(relire, 15000);
}

async function relire() {
  try {
    const r = await Gerant.charger();
    if (!r?.change) return;
    if (!fenetre.open && !document.activeElement?.matches('input,textarea,select')) { const y = scrollY; afficher(); scrollTo(0, y); } else menu();
    r.nouvelles.slice(0, 3).forEach(nouvelleCommande);
  } catch (e) { if (e.etat === 401) { clearInterval(demarrer.t); fenetre.close(); connexion('Votre session est terminée. Reconnectez vous.'); } }
}

Gerant.surEchec = async e => {
  if (e.etat === 401) { fenetre.close(); connexion('Votre session est terminée. Reconnectez vous.'); return; }
  Gerant.file = Promise.resolve();
  await Gerant.charger().catch(() => {});
  if (!fenetre.open) afficher();
  annoncer('Le changement n’a pas été enregistré. Vérifiez votre connexion, puis recommencez.');
};

setInterval(() => { if (etat.onglet === 'offres' && !document.body.classList.contains('ferme') && !fenetre.open) { const y = scrollY; afficher(); scrollTo(0, y); } }, 60000);
canal?.addEventListener('message', e => { if (e.data.type === 'commande') nouvelleCommande(e.data.ref); });
if ('serviceWorker' in navigator && self === top && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (Serveur.actif) {
  Gerant.brancher();
  if (Serveur.session) demarrer().catch(e => connexion(e.etat === 401 ? '' : 'Le serveur ne répond pas. Vérifiez votre connexion.')); else connexion();
} else if (Coffre.lire('exemples', '') === '' || (Coffre.lire('exemples', '') === 'oui' && !Magasin.commandes().some(c => c.exemple))) chargerExemples(); else afficher();
