const vue = $('#vue');
const FILTRES_VIDES = { min: null, max: null, promo: false, neuf: false, stock: false, teinte: '' };
const etat = { f: { ...FILTRES_VIDES }, liste: null, cat: '', tri: 'choix', q: '', zone: Coffre.lire('zone', 'abidjan'), choix: {}, image: 0, quantite: 1 };

function annoncer(t) {
  const a = $('#annonce');
  a.textContent = t;
  a.classList.add('la');
  clearTimeout(annoncer.t);
  annoncer.t = setTimeout(() => a.classList.remove('la'), 3200);
}

const visibles = () => Magasin.produits().filter(p => p.etat !== 'masque').sort((a, b) => enVente(b) - enVente(a));
const compter = () => { $('#compte').textContent = Magasin.panier().reduce((n, l) => n + l.q, 0) || ''; };
const zoneChoisie = () => Magasin.zones().find(z => z.id === etat.zone && z.actif !== false) || null;
const choixParDefaut = p => { const l = combinaisonsDe(p); return l.find(c => restantDe(p, c) !== 0) || l[0] || {}; };
const prixDebut = p => (p.options || []).some(o => o.valeurs.some(v => v.prix)) ? 'dès ' : '';

function selecteurZones(id) {
  const groupes = {};
  Magasin.zones().filter(z => z.actif !== false).forEach(z => (groupes[z.groupe] ||= []).push(z));
  return `<label class="champ" for="${id}">Où livrer ?<select id="${id}" data-zone>${Object.entries(groupes).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(z => `<option value="${esc(z.id)}"${z.id === etat.zone ? ' selected' : ''}>${drapeauTexte(z)}${esc(z.nom)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
}

function article(p) {
  const drapeau = !enVente(p) ? p.arrivage || 'Bientôt' : rupture(p) ? 'Rupture' : offreAppliquee(p) ? `Promo ${offreAppliquee(p).taux} %` : enPromo(p) ? 'Promotion' : p.nouveau ? 'Nouveau' : '';
  const direct = achetable(p) && !(p.options || []).length;
  return `<article class="article"><div class="carteImage"><a href="#produit-${esc(p.id)}" tabindex="-1" aria-hidden="true"><div class="image">${visuel(p)}</div></a>${drapeau ? `<span class="drapeau verre">${esc(drapeau)}</span>` : ''}${direct ? `<button class="plus" data-vite="${esc(p.id)}" aria-label="Ajouter ${esc(p.court || p.nom)} au panier">+</button>` : ''}</div>
    <a href="#produit-${esc(p.id)}"><h3>${esc(p.court || p.nom)}</h3><div class="prix"><span>${sansPrix(p) ? 'Prix sur demande' : prixDebut(p) + argent(prixDe(p))}</span>${prixBarre(p)}</div></a></article>`;
}

const REPERES = [['machine', 16.3, 51.6, 77, 64.9], ['balai', 10.2, 64.5], ['presse', 33.7, 83.2, 58, 85.5], ['sechoir', 83, 52.8], ['organisateur', 90.3, 56.3]];

const LIEUX = { electro: 'img/machine-piece.jpg', entretien: 'img/balai.jpg', maison: 'img/applique-dressing.jpg', bienetre: 'img/ceinture-chambre.jpg' };

function rayons() {
  const l = visibles();
  return Magasin.categories().map(c => ({ c, l: l.filter(p => p.categorie === c.id) })).filter(x => x.l.length).map(({ c, l }) => `<a class="lieu" href="#rayon-${esc(c.id)}"><span class="image">${LIEUX[c.id] || imageDe(l[0]) ? `<img src="${esc(LIEUX[c.id] || imageDe(l[0]))}" alt="">` : visuel(l[0])}</span><span><b>${esc(c.nom)}</b>${l.length} article${l.length > 1 ? 's' : ''}</span></a>`).join('');
}

function ongletsAccueil() {
  const l = visibles().filter(enVente);
  const vues = [['', 'Tout', l], ['neuf', 'Nouveautés', l.filter(p => p.nouveau)], ['promo', 'Promotions', l.filter(enPromo)]].filter(v => v[2].length);
  const v = vues.find(x => x[0] === etat.vue) || vues[0];
  if (!v) return '';
  return `<div class="titreLigne"><h2>Nos articles</h2><div class="onglets" role="group" aria-label="Sélection">${vues.map(x => `<button data-vue="${x[0]}" aria-pressed="${x === v}">${x[1]}</button>`).join('')}</div></div>${grille(v[2].slice(0, 7), true)}`;
}

const articlesOffre = o => visibles().filter(p => o.produits.includes(p.id));

function rebours(o) {
  return `<div class="rebours" role="timer" aria-label="Temps restant" data-fin="${esc(o.fin)}">${['jours', 'heures', 'min', 's'].map(u => `<div><b class="prix">0</b><span>${u}</span></div>`).join('')}</div>`;
}

function evenement(o) {
  const l = articlesOffre(o).sort((a, b) => achetable(b) - achetable(a));
  return l.length ? `<section class="bande evenementBande"><div class="large evenement"><div class="mots"><h2>${esc(o.nom)}</h2><div class="prix taux">${o.taux} %</div><p>${esc(o.message || `De remise sur ${l.length > 1 ? `${l.length} articles choisis` : 'un article choisi'}, pour une durée limitée.`)}</p>${rebours(o)}<a class="bouton" href="#offre-${esc(o.id)}">Voir ${l.length > 1 ? `les ${l.length} articles` : 'l’article'}</a></div><div class="rayon n${Math.min(3, l.length)}">${l.slice(0, 3).map(article).join('')}</div></div></section>` : '';
}

function pageOffre(id) {
  const o = offresActives().find(x => x.id === id);
  if (!o) return `<section class="bande premiere"><div class="large vide"><h1>Cette offre est terminée</h1><p>Les articles sont revenus à leur prix habituel. D’autres promotions vous attendent peut être.</p><a class="bouton" href="#promotions">Voir les promotions</a></div></section>`;
  return `<section class="bande premiere"><div class="large"><div class="enteteOffre"><div><h1>${esc(o.nom)}</h1><p>${o.taux} % de remise. ${esc(o.message || 'Les prix affichés tiennent déjà compte de l’offre.')}</p><p>Du ${new Date(o.debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} au ${new Date(o.fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}, dans la limite du stock. Non cumulable avec une autre promotion.</p></div>${rebours(o)}</div><h2 class="cache">Articles de l’offre</h2>${grille(articlesOffre(o))}</div></section>`;
}

let offresVues = offresActives().map(o => o.id + o.taux + o.fin + o.produits).join();
function battre() {
  const cle = offresActives().map(o => o.id + o.taux + o.fin + o.produits).join();
  if (cle !== offresVues) {
    offresVues = cle;
    const h = location.hash.slice(1);
    if (!/^(commande|paiement|confirmation|gestion|suivi)/.test(h) && !$('#panneau:not([hidden])')) afficher(false);
  }
  $$('[data-fin]').forEach(e => {
    const r = Math.max(0, Math.floor((new Date(e.dataset.fin) - Date.now()) / 1000));
    const v = [Math.floor(r / 86400), Math.floor(r / 3600) % 24, Math.floor(r / 60) % 60, r % 60];
    if ('court' in e.dataset) e.textContent = 'Se termine dans ' + (v[0] ? `${v[0]} jour${v[0] > 1 ? 's' : ''} et ${v[1]} h` : v[1] ? `${v[1]} h et ${v[2]} min` : `${v[2]} min et ${v[3]} s`);
    else $$('b', e).forEach((b, i) => { b.textContent = v[i]; });
  });
}

function accueil() {
  const m = Magasin.produit('machine');
  const c = Magasin.produit('ceinture');
  const actif = p => p && p.etat !== 'masque';
  const attente = visibles().filter(p => !enVente(p));
  return `<section class="ouverture"><div class="scenique"><picture><source media="(max-width:760px)" srcset="img/lettres-mobile.webp"><img fetchpriority="high" src="img/lettres.webp" alt="Le nom Koridjo sculpté en grand, entouré des articles de la boutique et d’oranges" width="2400" height="890"></picture>${REPERES.map(([id, x, y, mx, my]) => { const p = Magasin.produit(id); return actif(p) ? `<a class="repere${mx ? '' : ' grandEcran'}${x > 75 ? ' versGauche' : x < 25 ? ' versDroite' : ''}" style="--x:${x}%;--y:${y}%;--mx:${mx || 0}%;--my:${my || 0}%" href="#produit-${id}"><i></i><span class="verre">${esc(p.court)}<b class="prix">${prixDebut(p)}${argent(prixDe(p))}</b></span></a>` : ''; }).join('')}</div>
    <div class="large accroche"><h1>La maison se simplifie, pièce par pièce.</h1><div><p>Des objets pratiques, choisis avec soin et vendus au juste prix. Livrés à Abidjan, dans toute la Côte d’Ivoire et en Afrique.</p><div class="actes"><a class="bouton" href="#boutique">Voir la boutique</a><a class="bouton contour" href="#livraison">Calculer ma livraison</a></div></div></div></section>
  <nav class="bande rayonsAccueil" aria-label="Rayons"><div class="large">${rayons()}</div></nav>
  ${offresActives().map(evenement).join('')}
  <section class="bande"><div class="large" id="selection">${ongletsAccueil()}</div></section>
  ${actif(m) ? `<section class="bande"><div class="large vedette"><div class="image"><img id="vueMachine" src="img/machine-violet.jpg" alt="${esc(m.nom)}"></div><div class="mots"><h2>${esc(m.accroche)}</h2><p>${esc(m.description)}</p><div class="pastilles">${(m.options[0]?.valeurs || []).filter(v => v.image).map((v, i) => `<button data-machine="${esc(v.image)}" style="--c:${esc(v.teinte)}" aria-label="${esc(v.v)}" aria-pressed="${!i}"></button>`).join('')}</div><ul>${m.points.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="prix">${argent(prixDe(m))}${prixBarre(m)}</div><a class="bouton" href="#produit-machine">Découvrir la machine</a></div></div></section>` : ''}
  ${actif(c) ? `<section class="bande" style="padding-top:0"><div class="large pleine"><img src="img/ceinture-chambre.jpg" alt="La ceinture chauffante posée sur un lit, lampe allumée" loading="lazy"><div class="verre"><h2>${esc(c.accroche)}</h2><p>Une ceinture sans fil, trois niveaux de chaleur et un massage vibrant, à la maison comme au travail.</p><div class="prix">${argent(prixDe(c))}${prixBarre(c)}</div><a class="bouton" href="#produit-ceinture">Voir la ceinture</a></div></div></section>` : ''}
  ${attente.length ? `<section class="bande"><div class="large"><div class="titreLigne"><h2>Bientôt en boutique</h2><a href="#arrivages">Tous les arrivages</a></div><div class="rayon">${attente.slice(0, 4).map(article).join('')}</div></div></section>` : ''}
  <section class="bande"><div class="large expedition"><div class="colis"><img src="img/colis.jpg" alt="Des colis Koridjo prêts à partir" loading="lazy"></div><div class="mots"><h2>Votre colis, livré jusqu’à vous.</h2><p>Touchez votre destination : le tarif affiché est celui qui s’ajoute à votre panier.</p>${calculateur()}</div></div></section>
  <section class="bande" style="padding-top:0"><div class="large"><div class="titreLigne"><h2>Trois gestes, et c’est commandé.</h2></div>${gestes()}</div></section>`;
}

const grille = (l, suite) => {
  const reste = 4 - l.length % 4;
  return `<div class="rayon">${l.map(article).join('')}${suite ? `<a class="versTout s${reste}" href="#boutique"><b>Toute la boutique</b><span>Voir les ${visibles().length} articles, par rayon et par prix</span></a>` : ''}</div>`;
};

const calculateur = () => '<div class="calcul" id="destinations"></div>';

function dessinerDestinations() {
  const e = $('#destinations');
  if (!e) return;
  const zones = Magasin.zones().filter(z => z.actif !== false);
  const groupes = [...new Set(zones.map(z => z.groupe))];
  const z = zoneChoisie() || zones[0];
  const g = groupes.includes(etat.groupe) ? etat.groupe : z?.groupe;
  e.innerHTML = `<div class="segments" role="group" aria-label="Où livrer ?">${groupes.map(x => `<button data-groupe="${esc(x)}" aria-pressed="${x === g}">${esc(x).replace(' et environs', '<span> et environs</span>')}</button>`).join('')}</div>
    <div class="villes" role="group" aria-label="Destination">${zones.filter(x => x.groupe === g).map(x => `<button data-dest="${esc(x.id)}" aria-pressed="${x.id === z?.id}"${x.ville ? ' class="aDrapeau"' : ''}>${x.ville ? `${drapeau(x)}<span>${esc(x.ville)}<small>${esc(x.pays)}</small></span>` : esc(x.nom)}</button>`).join('')}</div>
    <div class="bordereau" aria-live="polite"><div><span>Livraison</span><b>${drapeau(z)}${esc(z?.nom || '')}</b></div><div class="prix" data-frais></div><p data-note></p></div>`;
}

function gestes() {
  const l = visibles().filter(p => achetable(p)).slice(0, 2);
  const total = l.reduce((s, p) => s + prixDe(p), 0);
  const z = Magasin.zones().find(x => x.prix !== null && x.actif !== false && !x.parKg);
  return `<ol class="gestes">
    <li><div class="apercu" aria-hidden="true"><div class="papier">${l.map(p => `<div class="mini"><span class="image">${visuel(p)}</span><span>${esc(p.court || p.nom)}</span><b>${argent(prixDe(p))}</b></div>`).join('')}<div class="mini somme2"><span>Articles</span><b>${argent(total)}</b></div></div></div><h3>Remplissez le panier</h3><p>Pas de compte à créer, ni de mot de passe à retenir.</p></li>
    <li><div class="apercu" aria-hidden="true"><div class="papier"><div class="faux"><span>Prénom et nom</span>Awa Koné</div><div class="faux"><span>Quartier</span>Cocody, Abidjan</div>${z ? `<div class="mini somme2"><span>Livraison</span><b>${argent(z.prix)}</b></div>` : ''}</div></div><h3>Indiquez où livrer</h3><p>Un nom, un téléphone, un quartier. Le total s’affiche avec la livraison comprise.</p></li>
    <li><div class="apercu" aria-hidden="true"><div class="papier">${PAIEMENTS.slice(0, 3).map((m, i) => `<div class="mini"><i class="pastille m${i}"></i><span>${esc(m)}</span>${i ? '' : '<b>✓</b>'}</div>`).join('')}<div class="faussePaie">Payer ${argent(total + (z?.prix || 0))}</div></div></div><h3>Payez sur le site</h3><p>Wave, Orange Money, MTN, Moov ou carte bancaire. Votre commande part aussitôt en préparation.</p></li></ol>`;
}

function majFrais() {
  const f = fraisLivraison(zoneChoisie(), Magasin.panier());
  $$('[data-frais]').forEach(e => { e.textContent = argent(f.montant); e.classList.toggle('mot', f.montant === null); });
  $$('[data-note]').forEach(e => { e.textContent = f.note; });
}

const prixPossibles = p => {
  const o = (p.options || []).find(x => x.valeurs.some(v => v.prix));
  return o ? o.valeurs.map(v => prixDe(p, { [o.nom]: v.v })) : [prixDe(p)];
};
const teintesDe = p => (p.options || []).filter(o => o.nom === 'Couleur').flatMap(o => o.valeurs);
const dansMode = (p, mode) => mode === 'arrivages' ? !enVente(p) : mode === 'promotions' ? enPromo(p) : mode === 'nouveautes' ? !!p.nouveau : true;

function bornes(mode) {
  const l = visibles().filter(p => dansMode(p, mode)).flatMap(prixPossibles).filter(n => n > 0);
  return l.length ? [Math.floor(Math.min(...l) / 500) * 500, Math.ceil(Math.max(...l) / 500) * 500] : [0, 0];
}

function passeFiltres(p, sauf = '') {
  const f = etat.f;
  if (sauf !== 'cat' && etat.cat && p.categorie !== etat.cat) return false;
  if ((f.min !== null || f.max !== null) && !prixPossibles(p).some(n => typeof n === 'number' && (f.min === null || n >= f.min) && (f.max === null || n <= f.max))) return false;
  if (f.promo && !enPromo(p)) return false;
  if (f.neuf && !p.nouveau) return false;
  if (f.stock && (!enVente(p) || rupture(p))) return false;
  return !f.teinte || teintesDe(p).some(v => v.v === f.teinte);
}

const nombreFiltres = () => { const f = etat.f; return (f.min !== null || f.max !== null ? 1 : 0) + [f.promo, f.neuf, f.stock, f.teinte].filter(Boolean).length; };

function filtres(mode, base, cats) {
  const f = etat.f;
  const [bas, haut] = bornes(mode);
  const couleurs = [...new Map(base.flatMap(teintesDe).filter(v => v.teinte).map(v => [v.v, v])).values()];
  const offres = [['promo', 'En promotion', enPromo], ['neuf', 'Nouveautés', p => p.nouveau], ['stock', 'Disponible tout de suite', p => enVente(p) && !rupture(p)]].filter(([c, , t]) => !(c === 'promo' && mode === 'promotions') && !(c === 'neuf' && mode === 'nouveautes') && base.some(t));
  return `<aside class="filtres" id="filtres" aria-label="Filtres">
    <div class="groupeRayons"><h2>Rayons</h2><button data-cat="" aria-pressed="${!etat.cat}"><span>Tout</span><b data-compte=""></b></button>${cats.map(c => `<button data-cat="${esc(c.id)}" aria-pressed="${etat.cat === c.id}"><span>${esc(c.nom)}</span><b data-compte="${esc(c.id)}"></b></button>`).join('')}</div>
    ${haut > bas ? `<div role="group" aria-label="Prix"><h2>Prix</h2><div class="glissiere"><i></i><input type="range" id="prixMin" aria-label="Prix minimum" min="${bas}" max="${haut}" step="500" value="${f.min ?? bas}"><input type="range" id="prixMax" aria-label="Prix maximum" min="${bas}" max="${haut}" step="500" value="${f.max ?? haut}"></div><p class="fourchette"><span id="lireMin"></span><span id="lireMax"></span></p></div>` : ''}
    ${offres.length ? `<div role="group" aria-label="Offres"><h2>Offres</h2>${offres.map(([c, n]) => `<label class="coche"><input type="checkbox" data-filtre="${c}"${f[c] ? ' checked' : ''}>${n}</label>`).join('')}</div>` : ''}
    ${couleurs.length ? `<div role="group" aria-label="Couleur"><h2>Couleur</h2><div class="teintes">${couleurs.map(v => `<button data-teinte="${esc(v.v)}" aria-pressed="${f.teinte === v.v}"><i style="background:${esc(v.teinte)}"></i>${esc(v.v)}</button>`).join('')}</div></div>` : ''}
    <button class="bouton voirResultats" data-replier></button></aside>`;
}

function boutique(mode) {
  const titres = { promotions: 'Promotions', nouveautes: 'Nouveautés', arrivages: 'Prochains arrivages' };
  if (mode === 'arrivages') return `<section class="bande premiere"><div class="large"><h1>${titres[mode]}</h1><p style="margin:22px 0 44px">Ces articles sont en cours d’acheminement. Ouvrez une fiche pour demander à être prévenu.</p><div id="resultats" data-mode="${mode}"></div></div></section>`;
  const base = visibles().filter(p => dansMode(p, mode));
  const cats = Magasin.categories().filter(c => base.some(p => p.categorie === c.id));
  return `<section class="bande premiere"><div class="large"><h1>${titres[mode] || 'La boutique'}</h1>${mode === 'promotions' ? offresActives().filter(o => articlesOffre(o).length).map(o => `<a class="offreFiche" href="#offre-${esc(o.id)}"><b>${esc(o.nom)}, ${o.taux} % de remise</b><span data-fin="${esc(o.fin)}" data-court></span></a>`).join('') : ''}
    <div class="onglets rayonsMobile" role="group" aria-label="Rayons"><button data-cat="" aria-pressed="${!etat.cat}">Tout</button>${cats.map(c => `<button data-cat="${esc(c.id)}" aria-pressed="${etat.cat === c.id}">${esc(c.nom)}</button>`).join('')}</div>
    <div class="magasin">${filtres(mode, base, cats)}<div>
      <div class="barreListe"><button class="ouvreFiltres" data-replier aria-expanded="false" aria-controls="filtres">Filtrer<b id="nbFiltres" hidden></b></button><p id="combien" role="status"></p><label class="tri" for="tri"><span>Trier par</span><select id="tri">${[['choix', 'Notre sélection'], ['bas', 'Prix croissant'], ['haut', 'Prix décroissant'], ['neuf', 'Nouveautés d’abord']].map(([v, t]) => `<option value="${v}"${etat.tri === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <div class="actifs" id="actifs"></div>
      <div id="resultats" data-mode="${mode}"></div></div></div></div></section>`;
}

function majResultats() {
  const z = $('#resultats');
  if (!z) return;
  const mode = z.dataset.mode;
  const mots = sansAccent(etat.q).split(/\s+/).filter(Boolean);
  const base = visibles().filter(p => {
    if (!dansMode(p, mode)) return false;
    const t = sansAccent([p.nom, p.court, p.accroche, p.description, Magasin.categories().find(c => c.id === p.categorie)?.nom].join(' '));
    return mots.every(m => t.includes(m));
  });
  if (mode === 'arrivages') {
    z.innerHTML = base.length ? grille(base) : '<div class="vide"><h2>Pas d’arrivage annoncé</h2><p>Revenez à la boutique pour voir tous les articles.</p><button class="bouton" data-tout>Voir tous les articles</button></div>';
    return;
  }
  const l = base.filter(p => passeFiltres(p));
  if (etat.tri === 'bas') l.sort((a, b) => (prixDe(a) ?? 1e9) - (prixDe(b) ?? 1e9));
  if (etat.tri === 'haut') l.sort((a, b) => prixDe(b) - prixDe(a));
  if (etat.tri === 'neuf') l.sort((a, b) => !!b.nouveau - !!a.nouveau);
  const f = etat.f;
  const n = nombreFiltres();
  const mot = `${l.length} article${l.length > 1 ? 's' : ''}`;
  const [bas, haut] = bornes(mode);
  const min = f.min ?? bas, max = f.max ?? haut;
  const sansCat = base.filter(p => passeFiltres(p, 'cat'));
  $$('[data-compte]').forEach(b => { b.textContent = sansCat.filter(p => !b.dataset.compte || p.categorie === b.dataset.compte).length; });
  if ($('#prixMin')) {
    $('#lireMin').textContent = argent(min);
    $('#lireMax').textContent = argent(max);
    const part = v => (v - bas) / (haut - bas) * 100;
    $('.glissiere').style.cssText = `--a:${part(min)}%;--b:${100 - part(max)}%`;
    $('#prixMin').style.zIndex = min >= (bas + haut) / 2 ? 3 : 2;
  }
  $('#combien').textContent = mot;
  $('.voirResultats').textContent = l.length ? `Voir ${mot}` : 'Aucun article';
  $('#nbFiltres').hidden = !n;
  $('#nbFiltres').textContent = n;
  const jetons = [
    f.min !== null || f.max !== null ? ['prix', `${argent(min)} à ${argent(max)}`] : null,
    f.promo && ['promo', 'En promotion'], f.neuf && ['neuf', 'Nouveautés'], f.stock && ['stock', 'Disponible tout de suite'], f.teinte && ['teinte', f.teinte]
  ].filter(Boolean);
  $('#actifs').innerHTML = jetons.map(([c, t]) => `<button data-oter="${c}" aria-label="Retirer le filtre ${esc(t)}">${esc(t)}<span aria-hidden="true">×</span></button>`).join('') + (jetons.length ? '<button class="lien" data-oter="tous">Tout effacer</button>' : '');
  z.innerHTML = l.length ? grille(l) : `<div class="vide"><h2>Aucun article trouvé</h2><p>${etat.q ? `Rien ne correspond à « ${esc(etat.q)} ». Essayez un autre mot, ou demandez à la boutique.` : n ? 'Aucun article ne réunit tous ces filtres. Retirez en un ou élargissez le prix.' : 'Revenez à la boutique pour voir tous les articles.'}</p>${n ? '<button class="bouton" data-oter="tous">Effacer les filtres</button>' : '<button class="bouton" data-tout>Voir tous les articles</button>'}</div>`;
}

function oterFiltre(c) {
  if (c === 'tous') etat.f = { ...FILTRES_VIDES };
  else if (c === 'prix') etat.f.min = etat.f.max = null;
  else etat.f[c] = FILTRES_VIDES[c];
  const [bas, haut] = bornes($('#resultats').dataset.mode);
  if ($('#prixMin')) { $('#prixMin').value = etat.f.min ?? bas; $('#prixMax').value = etat.f.max ?? haut; }
  $$('[data-filtre]').forEach(i => { i.checked = etat.f[i.dataset.filtre]; });
  $$('[data-teinte]').forEach(b => b.setAttribute('aria-pressed', b.dataset.teinte === etat.f.teinte));
  majResultats();
}

function fiche(p) {
  if (!p || p.etat === 'masque') return perdu();
  const images = p.images || [];
  const fini = !!p.stocks && !rupture(p) && restantDe(p, etat.choix) === 0;
  const teinteFinie = fini ? cleStock(p, etat.choix).split('|').join(', ') : '';
  const dispo = !enVente(p) ? p.arrivage || 'Arrivage à venir' : rupture(p) ? 'En rupture de stock' : fini ? `${teinteFinie} : épuisé pour le moment` : typeof p.stock === 'number' ? 'En stock' : '';
  const proches = visibles().filter(x => x.id !== p.id).sort((a, b) => (b.categorie === p.categorie) - (a.categorie === p.categorie)).slice(0, 4);
  const ferme = !achetable(p) || fini;
  const cat = Magasin.categories().find(c => c.id === p.categorie);
  const liste = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const vide = (o, v) => !!p.stocks && enVente(p) && restantDe(p, { ...etat.choix, [o.nom]: v.v }) === 0;
  const option = o => `<fieldset class="choix"><legend>${esc(o.nom)}${o.valeurs.some(v => v.teinte) ? ` : ${esc(etat.choix[o.nom]).toLowerCase()}` : ''}</legend><div class="${o.valeurs.some(v => v.teinte) ? 'pastilles' : ''}">${o.valeurs.map(v => `<button type="button" data-option="${esc(o.nom)}" data-valeur="${esc(v.v)}" aria-pressed="${etat.choix[o.nom] === v.v}"${vide(o, v) ? ' class="fini"' : ''}${exclu(p, { ...etat.choix, [o.nom]: v.v }) && o !== p.options[0] ? ' disabled' : ''}${v.teinte ? ` style="--c:${esc(v.teinte)}" aria-label="${esc(v.v)}${vide(o, v) ? ', épuisé' : ''}"></button>` : `>${esc(v.v)}</button>`}`).join('')}</div></fieldset>`;
  return `<section class="bande premiere"><div class="large"><div class="fiche">
    <div class="galerie"><div class="vues${images.length > 1 || videosDe(p).length ? ' aVignettes' : ''}"><div class="scene" id="scene">${images.length ? `<img src="${esc(images[etat.image] || images[0])}" alt="${esc(p.nom)}">` : visuel(p)}</div>${images.length > 1 || videosDe(p).length ? `<div class="vignettes" role="group" aria-label="Photos et vidéos">${videosDe(p).map((v, i) => `<button class="vignetteVideo" data-video="${i}" aria-pressed="false" aria-label="Voir la vidéo${videosDe(p).length > 1 ? ' ' + (i + 1) : ''}">${v.image ? `<img src="${esc(v.image)}" alt="">` : ''}</button>`).join('')}${images.map((s, i) => `<button data-image="${i}" aria-pressed="${i === etat.image}" aria-label="Photo ${i + 1}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>${p.rendu ? '<p style="margin-top:12px">Visuel de présentation. L’article livré peut différer légèrement.</p>' : ''}</div>
    <div class="info">${cat ? `<a class="fil" href="#rayon-${esc(cat.id)}">${esc(cat.nom)}</a>` : ''}<h1>${esc(p.nom)}</h1>
      <div class="prix"><span>${sansPrix(p) ? 'Prix sur demande' : argent(prixDe(p, etat.choix))}</span>${prixBarre(p, etat.choix)}</div>
      ${offreAppliquee(p, etat.choix) && !ferme ? (o => `<a class="offreFiche" href="#offre-${esc(o.id)}"><b>${esc(o.nom)}, ${o.taux} % de remise</b><span data-fin="${esc(o.fin)}" data-court></span></a>`)(offreAppliquee(p, etat.choix)) : ''}
      <p>${esc(p.description)}</p>
      ${(p.options || []).map(option).join('')}
      ${dispo ? `<p><b>${esc(dispo)}</b></p>` : ''}
      ${ferme ? `<a class="bouton" target="_blank" rel="noopener" href="${lienWhatsApp(enVente(p) && sansPrix(p) ? `Bonjour Koridjo Boutique, quel est le prix de « ${p.nom} » ?` : `Bonjour Koridjo Boutique, je voudrais être prévenu quand « ${p.nom}${teinteFinie ? ', ' + teinteFinie : ''} » est disponible.`)}">${enVente(p) && sansPrix(p) ? 'Demander le prix sur WhatsApp' : 'Me prévenir sur WhatsApp'}</a>` : `<div class="achat"><div class="quantite"><button type="button" data-moins aria-label="Moins">−</button><b id="qte">${etat.quantite}</b><button type="button" data-plus aria-label="Plus">+</button></div><button class="bouton" data-ajouter="${esc(p.id)}">Ajouter au panier</button></div>`}
      <div class="liens"><a class="lien" target="_blank" rel="noopener" href="${lienWhatsApp(`Bonjour Koridjo Boutique, j’ai une question sur « ${p.nom} ».`)}">Poser une question</a><button class="lien" data-partage="${esc(p.nom)}">Copier le lien</button></div>
      ${p.titreNotes && p.notes?.length ? `<div class="prudence"><h2>${esc(p.titreNotes)}</h2>${liste(p.notes)}</div>` : ''}
      <div class="plis">${p.points?.length ? `<details open><summary>Points forts</summary>${liste(p.points)}</details>` : ''}${p.specs?.length ? `<details><summary>Caractéristiques</summary><dl>${p.specs.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>` : ''}${!p.titreNotes && p.notes?.length ? `<details open><summary>Bon à savoir</summary>${liste(p.notes)}</details>` : ''}<details><summary>Livraison</summary><ul>${Magasin.zones().filter(z => ['abidjan', 'interieur'].includes(z.id) && z.actif !== false).map(z => `<li>${esc(z.nom)} : ${argent(z.prix)}</li>`).join('')}<li><a href="#livraison">Voir tous les tarifs, pays par pays</a></li></ul></details></div></div></div>
    <div style="margin-top:clamp(70px,9vw,140px)"><div class="titreLigne"><h2>Dans la même maison</h2></div><div class="rayon">${proches.map(article).join('')}</div></div></div></section>`;
}

const cleLigne = l => l.id + JSON.stringify(l.choix);
const detailChoix = c => Object.values(c || {}).join(', ');
const lignesPleines = () => Magasin.panier().map(l => ({ ...l, p: Magasin.produit(l.id) })).filter(l => l.p && enVente(l.p) && !sansPrix(l.p) && choixValide(l.p, l.choix));
const sousTotal = l => l.reduce((s, x) => s + prixDe(x.p, x.choix) * x.q, 0);

function resume(l, bouton) {
  const f = fraisLivraison(zoneChoisie(), l);
  const s = sousTotal(l);
  return `<aside class="total"><h2>Votre total</h2><dl><div><dt>Articles</dt><dd>${argent(s)}</dd></div><div><dt>Livraison, ${esc(zoneChoisie()?.nom || 'zone à choisir')}</dt><dd>${argent(f.montant)}</dd></div></dl>${f.note ? `<p>${esc(f.note)}</p>` : ''}${etat.zone === 'abidjan' ? '<p>Votre commune est très éloignée ? Choisissez « Grand Abidjan, zone éloignée ».</p>' : ''}<div class="somme"><span>${f.montant === null ? 'Hors livraison' : 'À payer'}</span><span class="prix">${argent(s + (f.montant || 0))}</span></div>${bouton}</aside>`;
}

function panier() {
  const l = lignesPleines();
  if (!l.length) return `<section class="bande premiere"><div class="large vide"><h1>Votre panier est vide</h1><p>Faites le tour de la maison et ajoutez ce qui vous manque.</p><a class="bouton" href="#boutique">Voir la boutique</a></div></section>`;
  return `<section class="bande"><div class="large"><h1>Votre panier</h1><div class="caisse"><div>${l.map(x => `<div class="ligneArticle"><a class="image" href="#produit-${esc(x.id)}">${visuel(x.p, x.choix)}</a><div><h2>${esc(x.p.court || x.p.nom)}</h2>${detailChoix(x.choix) ? `<p>${esc(detailChoix(x.choix))}</p>` : ''}<div class="quantite"><button data-ligne="${esc(cleLigne(x))}" data-pas="-1" aria-label="Moins">−</button><b>${x.q}</b><button data-ligne="${esc(cleLigne(x))}" data-pas="1" aria-label="Plus">+</button></div></div><div class="fin2"><div class="prix">${argent(prixDe(x.p, x.choix) * x.q)}</div><button class="retirer" data-ligne="${esc(cleLigne(x))}" data-pas="0">Retirer</button></div></div>`).join('')}<div style="margin-top:26px;max-width:380px">${selecteurZones('zonePanier')}</div></div>${resume(l, '<a class="bouton" href="#commande">Commander</a>')}</div></div></section>`;
}

function commande() {
  const l = lignesPleines();
  if (!l.length) return panier();
  const b = Coffre.lire('brouillon', {});
  b.ville ||= zoneChoisie()?.ville || '';
  const champ = (id, nom, extra = '', plein = '') => `<label class="champ ${plein}" for="${id}">${nom}<input id="${id}" name="${id}" value="${esc(b[id])}" ${extra}></label>`;
  return `<section class="bande premiere"><div class="large">${etapes(1)}<h1>Où livrer ?</h1>${enEssai() ? '<p class="essai">Site en période d’essai : utilisez un nom et un numéro inventés. Aucune commande n’est livrée.</p>' : ''}<form id="formulaire" class="caisse" novalidate><div class="formulaire">
    ${champ('prenom', 'Prénom', 'required autocomplete="given-name"')}${champ('nom', 'Nom', 'required autocomplete="family-name"')}
    ${champ('telephone', 'Téléphone', 'required type="tel" autocomplete="tel" placeholder="+225"')}${champ('email', 'Adresse mail, si vous en avez une', 'type="email" autocomplete="email"')}
    <div class="plein">${selecteurZones('zoneCommande')}</div>
    ${champ('ville', 'Ville', 'required')}${champ('quartier', 'Commune ou quartier', 'required')}
    <label class="champ plein" for="indications">Repères pour le livreur<textarea id="indications" name="indications">${esc(b.indications)}</textarea></label>
    <p class="erreur plein" id="erreur" role="alert"></p>
    <p class="plein petit">Ces informations servent à préparer et livrer votre commande. <a href="#confidentialite">Comment nous les protégeons</a></p></div>
    ${resume(l, fraisLivraison(zoneChoisie(), l).montant === null ? '<button class="bouton" type="submit">Demander le tarif de livraison</button><p>La boutique vous donne le tarif exact, puis vous payez.</p>' : `<button class="bouton" type="submit">Continuer vers le paiement</button><p>${esc(moyens().join(', '))}.</p>`)}</form></div></section>`;
}

function reference() {
  const d = new Date();
  const jour = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('');
  let r;
  do { r = 'KB' + jour + String(Math.floor(Math.random() * 9000) + 1000); } while (Magasin.commandes().some(c => c.ref === r));
  return r;
}

function messageCommande(c) {
  return [`Bonjour Koridjo Boutique, voici ma commande ${c.ref}.`, '', ...c.lignes.map(l => `${l.q} × ${l.nom}${l.detail ? ` (${l.detail})` : ''} : ${argent(l.prix * l.q)}`), '', `Livraison ${c.zone} : ${argent(c.livraison)}`, `Total${c.livraison === null ? ' hors livraison' : ''} : ${argent(c.total)}`, '', `${c.client.prenom} ${c.client.nom}`, c.client.telephone, `${c.client.quartier}, ${c.client.ville}`, c.client.indications].filter(x => x !== undefined && x !== null).join('\n').replace(/\u00a0/g, ' ').trim();
}

function valider(f) {
  const d = Object.fromEntries(new FormData(f));
  const manque = $$('[required]', f).find(i => !i.value.trim());
  const err = $('#erreur');
  if (manque) { err.textContent = `Il manque une information : ${manque.closest('label').firstChild.textContent.trim().toLowerCase()}.`; manque.focus(); return; }
  if (d.telephone.replace(/\D/g, '').length < 8) { err.textContent = 'Le numéro de téléphone semble incomplet.'; $('#telephone').focus(); return; }
  const l = lignesPleines();
  const trop = l.find(x => restantDe(x.p, x.choix) !== null && demandeDe(x.p, l, x.choix) > restantDe(x.p, x.choix));
  if (trop) { const n = restantDe(trop.p, trop.choix); err.textContent = `${n ? `Il reste ${n} exemplaire${n > 1 ? 's' : ''} de` : 'Il ne reste plus de'} « ${libelleStock(trop.p, trop.choix)} ». Ajustez votre panier.`; return; }
  const z = zoneChoisie();
  if (!z) { err.textContent = 'Choisissez une zone de livraison.'; return; }
  const frais = fraisLivraison(z, l).montant;
  const c = {
    ref: reference(), date: new Date().toISOString(), statut: 'Nouvelle', reglement: 'En attente', paiement: '',
    client: { prenom: d.prenom.trim(), nom: d.nom.trim(), telephone: d.telephone.trim(), email: d.email.trim(), ville: d.ville.trim(), quartier: d.quartier.trim(), indications: d.indications.trim() },
    zone: z.nom, pays: z.pays || (z.groupe === 'Autres pays' ? z.nom : 'Côte d’Ivoire'),
    lignes: l.map(x => ({ id: x.id, choix: x.choix, nom: x.p.court || x.p.nom, detail: detailChoix(x.choix), prix: prixDe(x.p, x.choix), cout: x.p.cout ?? null, q: x.q, u: unitesDe(x.p, x.choix), offre: offreAppliquee(x.p, x.choix)?.id })),
    livraison: frais, total: sousTotal(l) + (frais || 0)
  };
  c.historique = [[c.date, 'Nouvelle']];
  if (frais === null) { c.reglement = 'En attente'; c.paiement = 'À définir'; c.statut = 'À confirmer'; const b = $('[type=submit]', f); b.disabled = true; terminer(c).finally(() => { b.disabled = false; }); return; }
  Coffre.ecrire('enCours', { c, empreinte: empreinte() });
  location.hash = 'paiement';
}

const empreinte = () => JSON.stringify([Magasin.panier(), etat.zone, lignesPleines().map(x => prixDe(x.p, x.choix))]);

function prixChange(e) {
  if (e && e.empreinte === empreinte()) return false;
  $('#attente')?.close();
  location.hash = 'commande';
  setTimeout(() => annoncer('Un prix vient de changer. Vérifiez votre total avant de payer.'), 120);
  return true;
}

const REFUS = {
  prix: 'Un prix vient de changer. Vérifiez votre total avant de payer.',
  article: 'Un article de votre panier n’est plus disponible. Vérifiez votre commande.',
  stock: 'Le stock vient de changer. Vérifiez les quantités de votre panier.',
  zone: 'Cette destination n’est plus desservie. Choisissez en une autre.',
  coordonnees: 'Vérifiez vos coordonnées : une information semble incomplète ou trop longue.',
  trop: 'Plusieurs commandes viennent déjà d’être passées avec ce numéro. Réessayez dans une heure ou écrivez à la boutique.',
  reference: 'La référence du paiement n’est pas valable. Recopiez la depuis votre SMS ou votre application.',
  payeur: 'Le numéro qui a payé semble incomplet.',
  doublon: 'Cette référence de paiement a déjà servi pour une autre commande. Vérifiez la ou écrivez à la boutique.',
  moyen: 'Ce moyen de paiement vient d’être fermé. Rechargez la page et choisissez en un autre.',
  reseau: 'La commande n’est pas partie. Vérifiez votre connexion, puis réessayez. Votre panier est gardé.'
};

async function refuser(r) {
  const texte = REFUS[r.erreur] || REFUS.reseau;
  if (['prix', 'article', 'stock', 'zone'].includes(r.erreur)) {
    await Serveur.chargerBoutique().catch(() => {});
    if (location.hash === '#commande') afficher(); else location.hash = r.erreur === 'stock' || r.erreur === 'article' ? 'panier' : 'commande';
    setTimeout(() => annoncer(texte), 120);
    return;
  }
  const e = $('#erreur');
  if (e) { e.textContent = texte; e.scrollIntoView({ block: 'center' }); } else annoncer(texte);
}

async function terminer(c) {
  if (Serveur.actif) {
    const r = await Serveur.commander(c, etat.zone).catch(() => ({ erreur: 'reseau' }));
    if (!r || r.erreur) return refuser(r || { erreur: 'reseau' });
    c = r;
  }
  Magasin.ajouterCommande(c);
  Magasin.sauverPanier([]);
  Coffre.ecrire('brouillon', {});
  Coffre.ecrire('enCours', null);
  Coffre.ecrire('derniere', c.ref);
  location.hash = 'confirmation';
}

const etapes = n => `<ol class="avancee" aria-label="Étapes de la commande">${['Livraison', 'Paiement', 'Confirmation'].map((x, i) => `<li${i + 1 === n ? ' aria-current="step"' : ''} class="${i + 1 <= n ? 'fait' : ''}">${x}</li>`).join('')}</ol>`;

const AIDE_PAIEMENT = {
  'Wave': 'L’application Wave s’ouvre, vous confirmez le montant.',
  'Orange Money': 'Vous composez le #144*82# pour obtenir votre code de paiement.',
  'MTN Mobile Money': 'Une demande arrive sur votre téléphone, vous la validez.',
  'Moov Money': 'Une demande arrive sur votre téléphone, vous la validez.',
  'Carte bancaire': 'Visa ou Mastercard, sur la page sécurisée du prestataire.'
};

function paiement() {
  const e = Coffre.lire('enCours', null);
  if (!e || e.empreinte !== empreinte()) return commande();
  const c = e.c;
  const direct = directs().length > 0;
  const etranger = direct && zoneChoisie()?.drapeau ? zoneChoisie() : null;
  const locaux = MOYENS_PAYS[etranger?.drapeau] || [];
  const place = m => locaux.includes(m) ? locaux.indexOf(m) : 9;
  const liste = etranger ? [...moyens()].sort((a, b) => place(a) - place(b)) : moyens();
  const moyen = liste.includes(etat.moyen) ? etat.moyen : liste[0];
  const carte = moyen === 'Carte bancaire';
  return `<section class="bande premiere"><div class="large">${etapes(2)}<h1>Comment payer ?</h1><form id="payer" class="caisse" novalidate><div class="regler">
    ${enEssai() ? '<p class="essai">Mode essai : aucun argent n’est prélevé. Le paiement réel s’active avec le compte marchand de la boutique.</p>' : ''}
    ${etranger ? `<p class="essai">Vous payez depuis l’étranger : votre application doit pouvoir envoyer vers la Côte d’Ivoire. Vérifiez le avant de payer, ou <a target="_blank" rel="noopener" href="${esc(lienWhatsApp(`Bonjour Koridjo Boutique, je commande depuis : ${etranger.nom}. Comment puis je vous payer ?`))}">demandez à la boutique</a>.</p>` : ''}
    <fieldset class="tuiles"><legend class="cache">Moyen de paiement</legend>${liste.map(m => [m, PAIEMENTS.indexOf(m)]).map(([m, i]) => `<label class="tuile"><input type="radio" name="moyen" value="${esc(m)}"${m === moyen ? ' checked' : ''}><i class="pastille m${i}" aria-hidden="true"></i><span><b>${esc(m)}</b>${direct ? 'Vous envoyez le montant au numéro de la boutique, puis vous touchez « J’ai payé ».' : esc(AIDE_PAIEMENT[m])}</span></label>`).join('')}</fieldset>
    <label class="champ" for="numeroPaiement"${carte || direct ? ' hidden' : ''}>Numéro qui paie<input id="numeroPaiement" type="tel" inputmode="tel" autocomplete="tel" value="${esc(c.client.telephone)}"></label>
    <p class="erreur" id="erreur" role="alert"></p></div>
    <aside class="total"><h2>Commande ${esc(c.ref)}</h2><dl>${c.lignes.map(x => `<div><dt>${x.q} × ${esc(x.nom)}</dt><dd>${argent(x.prix * x.q)}</dd></div>`).join('')}<div><dt>Livraison, ${esc(c.zone)}</dt><dd>${argent(c.livraison)}</dd></div></dl><div class="somme"><span>À payer</span><span class="prix">${argent(c.total)}</span></div><button class="bouton" type="submit" id="boutonPayer">Payer ${argent(c.total)}</button><p class="petit">En payant, vous acceptez les <a href="#conditions">conditions de vente</a>.</p><p>Livré à ${esc(c.client.prenom)} ${esc(c.client.nom)}, ${esc(c.client.quartier)}, ${esc(c.client.ville)}. <a class="lien" href="#commande">Modifier</a></p></aside></form>
    <dialog id="attente" aria-labelledby="titreAttente"></dialog></div></section>`;
}

function lancerPaiement() {
  if ($('#attente').open) return;
  const e = Coffre.lire('enCours', null);
  if (prixChange(e)) return;
  const moyen = $('[name=moyen]:checked').value;
  const numero = $('#numeroPaiement').value;
  if (!directs().length && moyen !== 'Carte bancaire' && numero.replace(/\D/g, '').length < 8) { $('#erreur').textContent = 'Le numéro qui paie semble incomplet.'; $('#numeroPaiement').focus(); return; }
  $('#erreur').textContent = '';
  const d = $('#attente');
  const compte = directs().find(x => x.id === moyen);
  if (compte) {
    const lien = /^https:\/\//.test(compte.lien || '') ? compte.lien : '';
    d.innerHTML = `<h2 id="titreAttente">Payer avec ${esc(moyen)}</h2><div class="prix">${argent(e.c.total)}</div><ol class="consignes"><li>Envoyez ce montant exact au <b>${esc(compte.numero)}</b>${compte.titulaire ? `, au nom de <b>${esc(compte.titulaire)}</b>` : ''}.</li>${zoneChoisie()?.drapeau ? '<li>Choisissez l’envoi vers la Côte d’Ivoire. Les frais d’envoi s’ajoutent et sont à votre charge.</li>' : ''}<li>Vérifiez le nom affiché avant de confirmer.</li><li>Revenez ici et touchez « J’ai payé ».</li></ol><div class="actes"><button type="button" class="bouton contour" data-copie="${esc(compte.numero.replace(/\s/g, ''))}">Copier le numéro</button>${lien ? `<a class="bouton contour" target="_blank" rel="noopener" href="${esc(lien)}">Ouvrir ${esc(moyen)}</a>` : ''}</div><label class="champ" for="payeur">Numéro qui a envoyé l’argent<input id="payeur" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" value="${esc(e.c.client.telephone)}"></label><p class="erreur" id="erreurPreuve" role="alert"></p><button type="button" class="bouton" data-issue="oui">J’ai payé</button><button type="button" class="bouton contour" data-annuler>Revenir</button>`;
    d.showModal();
    return;
  }
  d.innerHTML = `<h2 id="titreAttente">${esc(moyen)}</h2><div class="prix">${argent(e.c.total)}</div><p>${esc(AIDE_PAIEMENT[moyen])}</p><p class="essai">Mode essai : ici s’ouvrira le vrai paiement. Choisissez la suite pour voir les deux cas.</p><button class="bouton" data-issue="oui">Simuler un paiement accepté</button><button class="bouton contour" data-issue="non">Simuler un paiement refusé</button>`;
  d.showModal();
}

function issuePaiement(accepte) {
  const e = Coffre.lire('enCours', null);
  if (prixChange(e)) return;
  const moyen = $('[name=moyen]:checked').value;
  const direct = directs().length > 0;
  const payeur = direct ? $('#payeur').value.trim() : undefined;
  const chiffres = direct ? payeur.replace(/\D/g, '').length : 0;
  if (direct && (chiffres < 8 || chiffres > 15)) { $('#erreurPreuve').textContent = 'Le numéro qui a envoyé l’argent semble incomplet.'; $('#payeur').focus(); return; }
  $('#attente').close();
  if (!accepte) { $('#erreur').textContent = `Le paiement ${moyen} n’est pas passé. Rien n’a été débité et votre panier est gardé. Réessayez ou choisissez un autre moyen.`; $('#erreur').scrollIntoView({ block: 'center' }); return; }
  const c = { ...e.c, paiement: moyen, reglement: direct ? 'À vérifier' : 'Payé', essai: !direct, payeur };
  c.historique = [...c.historique, [new Date().toISOString(), `Paiement ${direct ? 'annoncé' : 'simulé'}, ${moyen}`]];
  const b = $('#boutonPayer');
  b.disabled = true;
  b.textContent = 'Envoi de la commande';
  terminer(c).finally(() => { b.disabled = false; b.textContent = `Payer ${argent(e.c.total)}`; });
}

function confirmation() {
  const c = Magasin.commandes().find(x => x.ref === Coffre.lire('derniere', ''));
  if (!c) return perdu();
  if (c.livraison === null) return `<section class="bande premiere"><div class="large"><div class="fin"><h1>Merci ${esc(c.client.prenom)}, il manque le tarif de livraison.</h1><p>Envoyez votre demande : la boutique vous donne le tarif pour ${esc(c.zone)}, puis vous payez.</p><a class="bouton" target="_blank" rel="noopener" href="${lienWhatsApp(messageCommande(c))}">Demander le tarif sur WhatsApp</a><p>Votre numéro de commande</p><div class="prix numeroRef">${esc(c.ref)}</div><p>Total hors livraison : ${argent(c.total)}</p></div></div></section>`;
  const attente = c.reglement === 'À vérifier';
  const prevenir = `${attente ? 'Bonjour, je viens de payer ma commande. Pouvez vous vérifier ?' : 'Bonjour, voici ma commande.'}\n\n${Ticket.texte(c)}\nLivraison : ${c.client.quartier}, ${c.client.ville}\nTéléphone : ${c.client.telephone}`;
  return `<section class="bande premiere"><div class="large">${etapes(3)}<div class="recu"><div class="fin"><h1>Merci ${esc(c.client.prenom)}, ${attente ? 'votre commande est enregistrée' : 'votre commande est payée'}.</h1><p>${attente ? 'Voici votre ticket. La boutique vérifie votre paiement, puis prépare votre colis et' : 'Voici votre ticket. La boutique prépare votre colis et'} vous appelle au ${esc(c.client.telephone)} pour la livraison.</p>${attente ? '<p>Dès que le paiement est vérifié, votre ticket passe à « payé » dans le suivi de commande.</p>' : ''}${c.essai ? '<p class="essai">Paiement simulé : aucun argent n’a été prélevé.</p>' : ''}<div class="actes">${c.essai ? '' : `<a class="bouton" target="_blank" rel="noopener" href="${esc(lienWhatsApp(prevenir))}">Prévenir la boutique sur WhatsApp</a>`}<button class="bouton${c.essai ? '' : ' contour'}" data-ticket="image">Garder mon ticket</button><button class="bouton contour" data-ticket="imprimer">Imprimer</button></div><div class="actes"><a class="lien" href="#suivi">Suivre ma commande</a><a class="lien" href="#boutique">Retour à la boutique</a></div></div>
    ${Ticket.html(c)}</div></div></section>`;
}

function suivi() {
  return `<section class="bande premiere"><div class="large"><h1>Suivre ma commande</h1><form id="suivre" class="formulaire" style="max-width:760px;margin-top:32px"><label class="champ" for="sRef">Numéro de commande<input id="sRef" placeholder="KB" autocapitalize="characters" required></label><label class="champ" for="sTel">Téléphone utilisé<input id="sTel" type="tel" required></label><button class="bouton">Voir où elle en est</button></form><div id="etatCommande" style="margin-top:44px"></div></div></section>`;
}

async function chercherCommande() {
  const chiffres = t => t.replace(/\D/g, '').slice(-8);
  const zone = $('#etatCommande');
  let c;
  if (Serveur.actif) {
    zone.innerHTML = '<p>Recherche en cours.</p>';
    try { c = await Serveur.suivre($('#sRef').value, $('#sTel').value); } catch (e) { zone.innerHTML = '<p class="erreur">Le suivi ne répond pas. Vérifiez votre connexion, puis réessayez.</p>'; return; }
  } else c = Magasin.commandes().find(x => x.ref === $('#sRef').value.trim().toUpperCase() && chiffres(x.client.telephone) === chiffres($('#sTel').value));
  zone.innerHTML = c ? `<div class="suiviTicket"><div><h2>${esc(c.statut)}</h2><dl style="margin-top:22px">${c.historique.map(([d, s]) => `<div><dt>${esc(s)}</dt><dd>${new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</dd></div>`).join('')}${c.transporteur ? `<div><dt>Transporteur</dt><dd>${esc(c.transporteur)}</dd></div>` : ''}${c.numeroSuivi ? `<div><dt>Numéro de suivi</dt><dd>${esc(c.numeroSuivi)}</dd></div>` : ''}</dl>${c.lignes ? '<div class="actes"><button class="bouton" data-ticket="image">Garder mon ticket</button><button class="bouton contour" data-ticket="imprimer">Imprimer</button></div>' : ''}</div>${c.lignes ? Ticket.html(c) : ''}</div>` : '<p class="erreur">Aucune commande ne correspond. Vérifiez le numéro et le téléphone, ou écrivez à la boutique.</p>';
}

function livraison() {
  const g = {};
  Magasin.zones().filter(z => z.actif !== false).forEach(z => (g[z.groupe] ||= []).push(z));
  return `<section class="bande premiere"><div class="large trajet"><div><h1>Livraison</h1><p>À Abidjan, dans toute la Côte d’Ivoire et en Afrique. Aucun frais n’est ajouté sans vous prévenir.</p></div>${calculateur()}</div></section><section class="bande" style="padding-top:0"><div class="large tarifs">${Object.entries(g).map(([n, l]) => `<div><h2>${esc(n)}</h2><dl>${l.map(z => `<div><dt>${drapeau(z)}${esc(z.nom)}</dt><dd>${z.prix === null ? 'Sur demande' : argent(z.prix) + (z.parKg ? ' le kg' : '')}</dd></div>`).join('')}</dl></div>`).join('')}</div></section>`;
}

const apropos = () => `<section class="bande premiere"><div class="large apropos"><div class="image"><img src="img/colis.jpg" alt="Des colis Koridjo prêts à partir"></div><div><h1>Koridjo Boutique</h1><p>Née en Côte d’Ivoire il y a environ un an, la boutique choisit des objets pratiques, nouveaux et accessibles qui font gagner du temps à la maison.</p><p>Mini électroménager, petites machines, accessoires de cuisine et de ménage : chaque article a une tâche précise et la fait simplement.</p><p>Aujourd’hui la boutique livre aussi ses clients dans les pays voisins.</p><div class="actes" style="margin-top:26px"><a class="bouton" href="#boutique">Voir la boutique</a></div></div></div></section>`;

const complet = v => v ? esc(v) : '<span class="manque">À compléter par la boutique</span>';
const joindre = () => `<p>Par téléphone : ${CONTACT.telephones.map(([t, l]) => `<a href="tel:${esc(l)}">${esc(t)}</a>`).join(' ou ')}.<br>Par WhatsApp : <a target="_blank" rel="noopener" href="${lienWhatsApp('Bonjour Koridjo Boutique, ')}">écrire à la boutique</a>.<br>Par courriel : ${complet(ENTREPRISE.courriel)}</p>`;
const pageTexte = (titre, corps) => `<section class="bande premiere"><div class="large texte"><h1>${titre}</h1>${enEssai() ? '<p class="essai">Site en période d’essai : aucun paiement n’est prélevé et aucune commande n’est livrée.</p>' : ''}${corps}<p>Dernière mise à jour : ${esc(ENTREPRISE.maj)}.</p><nav class="legal" aria-label="Pages légales"><a href="#mentions">Mentions légales</a><a href="#conditions">Conditions de vente</a><a href="#confidentialite">Confidentialité</a></nav></div></section>`;

const mentions = () => pageTexte('Mentions légales', `
  <h2>Qui vend sur ce site</h2><dl>${[['Nom de la boutique', ENTREPRISE.nom], ['Nom du responsable ou raison sociale', ENTREPRISE.responsable], ['Forme juridique', ENTREPRISE.forme], ['Adresse complète', ENTREPRISE.adresse], ['Registre du commerce (RCCM)', ENTREPRISE.rccm], ['Compte contribuable', ENTREPRISE.contribuable]].map(([a, b]) => `<div><dt>${a}</dt><dd>${complet(b)}</dd></div>`).join('')}</dl>
  <h2>Nous joindre</h2>${joindre()}
  <h2>Hébergement et réalisation</h2><p>Le site est hébergé par ${esc(HEBERGEURS[/github\.io$/.test(location.hostname) ? 'github' : /vercel\.app$/.test(location.hostname) ? 'vercel' : 'cloudflare'])}. Il a été réalisé par <a target="_blank" rel="noopener" href="${esc(ENTREPRISE.realisation[1])}">${esc(ENTREPRISE.realisation[0])}</a>.</p>
  <h2>Photos et textes</h2><p>Le nom, le logo, les textes et les visuels de la boutique ne peuvent pas être réutilisés sans son accord. Certaines images sont des visuels de présentation : la fiche de l’article le précise.</p>
  <h2>Loi applicable</h2><p>Ce site est soumis au droit ivoirien, notamment à la loi n° 2013-546 du 30 juillet 2013 sur les transactions électroniques.</p>`);

const conditions = () => pageTexte('Conditions de vente', `
  <h2>Les prix</h2><p>Les prix sont en francs CFA. Les frais de livraison ne sont pas compris dans le prix des articles : ils s’ajoutent selon votre destination et sont affichés avant le paiement. Une promotion s’applique pendant les dates indiquées et dans la limite du stock. Les remises ne s’additionnent pas : vous payez le prix le plus bas.</p>
  <h2>La commande</h2><p>Vous choisissez vos articles, vous indiquez où livrer, puis vous vérifiez le détail et le total. Vous pouvez tout corriger jusqu’au paiement. La commande est ferme une fois le paiement accepté. Un récapitulatif avec votre numéro de commande s’affiche : gardez le, il sert à suivre votre colis. La vente est conclue en français.</p>
  <h2>Le paiement</h2><p>Vous payez par ${esc(moyens().join(', '))}. ${directs().length ? 'Vous envoyez le montant au numéro de la boutique, puis vous confirmez sur le site. La boutique vérifie la réception avant de préparer le colis. Si le paiement n’est pas retrouvé, elle vous contacte.' : 'Le paiement est traité par un prestataire spécialisé.'} La boutique ne vous demande jamais votre code secret.</p>
  <h2>La livraison</h2><p>La boutique livre à Abidjan, en Côte d’Ivoire et dans plusieurs villes d’Afrique. Les tarifs sont sur la page <a href="#livraison">Livraison</a>. La boutique vous appelle pour convenir du passage. Si une livraison ne peut pas être faite, elle vous propose une nouvelle date ou un remboursement. Hors de Côte d’Ivoire, des droits de douane peuvent être demandés à l’arrivée.</p>
  <h2>Changer d’avis</h2><p>Vous avez dix jours ouvrables après la livraison pour retourner un article, en échange ou contre remboursement, sans pénalité. Les frais de retour sont à votre charge. Prévenez la boutique avant l’envoi et rendez l’article complet et en bon état.</p>
  <h2>Un article abîmé ou qui ne marche pas</h2><p>Contactez la boutique dès que possible avec votre numéro de commande et une photo. Elle échange l’article, le répare ou vous rembourse. Dans ce cas, le retour ne vous coûte rien. Vos droits prévus par la loi restent entiers.</p>
  <h2>Les précautions d’emploi</h2><p>Lisez les conseils affichés sur chaque fiche, surtout pour les appareils chauffants, le charbon et les articles pour enfants.</p>
  <h2>En cas de désaccord</h2><p>Écrivez d’abord à la boutique, la plupart des problèmes se règlent ainsi. À défaut, les tribunaux ivoiriens compétents peuvent être saisis. Le droit ivoirien s’applique, notamment la loi n° 2016-412 du 15 juin 2016 sur la consommation.</p>
  <h2>Nous joindre</h2>${joindre()}`);

const confidentialite = () => pageTexte('Confidentialité', `
  <h2>Qui est responsable de vos données</h2><p>${esc(ENTREPRISE.nom)}, dont les coordonnées figurent dans les <a href="#mentions">mentions légales</a>.</p>
  <h2>Ce que nous demandons, et pourquoi</h2><dl>${[['Nom et prénom', 'Préparer et remettre votre colis'], ['Téléphone', 'Vous appeler pour la livraison et confirmer le paiement'], ['Ville, quartier et repères', 'Livrer au bon endroit et calculer les frais'], ['Courriel, si vous le donnez', 'Vous écrire au sujet de la commande'], ['Contenu et montant de la commande', 'Traiter la commande et tenir la comptabilité']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>Ces informations sont nécessaires pour livrer, sauf le courriel. Sans elles, la commande ne peut pas partir.</p>
  <h2>Qui les reçoit</h2><p>La boutique, le livreur, le prestataire de paiement et les services techniques qui font fonctionner le site. Elles ne sont ni vendues ni louées. Si vous écrivez sur WhatsApp, vos messages passent aussi par ce service.</p>
  <h2>Où elles sont gardées</h2><p>Les commandes sont enregistrées en Irlande chez Supabase, qui fait fonctionner la base de données. Ce pays est hors de Côte d’Ivoire et de la CEDEAO. Ce transfert est soumis à l’autorisation de l’ARTCI. Référence de l’autorisation : ${complet(ENTREPRISE.artci)}</p>
  <h2>Combien de temps</h2><p>Les commandes et les preuves de paiement sont gardées dix ans, durée prévue pour les documents électroniques. Le reste est supprimé dès qu’il n’est plus utile à la livraison ou à l’échange.</p>
  <h2>Ce qui reste dans votre navigateur</h2><p>Votre panier, votre destination et vos dernières commandes sont enregistrés sur votre appareil pour que le site fonctionne. Il n’y a ni publicité ni outil de mesure d’audience.</p><p><button class="bouton contour" data-vider>Effacer mes données de ce navigateur</button></p>
  <h2>Vos droits</h2><p>Vous pouvez demander à voir vos données, les corriger, les faire effacer ou vous opposer à leur utilisation, gratuitement. La boutique n’envoie pas de publicité sans votre accord. Vous pouvez aussi saisir l’ARTCI, l’autorité ivoirienne de protection des données.</p>${joindre()}
  <p>Texte de référence : loi n° 2013-450 du 19 juin 2013 sur la protection des données à caractère personnel.</p>`);

const perdu = () => `<section class="bande premiere"><div class="large vide"><h1>Cette page n’existe plus</h1><p>L’article a été retiré de la vente ou le lien est incomplet.</p><a class="bouton" href="#boutique">Voir la boutique</a></div></section>`;

function suggestions() {
  const mots = sansAccent($('#q').value).split(/\s+/).filter(Boolean);
  const l = visibles().filter(p => mots.every(m => sansAccent([p.nom, p.accroche, p.description].join(' ')).includes(m)));
  $('#trouve').innerHTML = l.length ? l.slice(0, 6).map(p => `<a href="#produit-${esc(p.id)}">${visuel(p)}<span><b>${esc(p.court || p.nom)}</b>${argent(prixDe(p))}</span></a>`).join('') : '<p>Aucun article trouvé. Essayez un autre mot.</p>';
}

function montrerCherche(oui) {
  $('#panneau').hidden = !oui;
  $('#ouvrirCherche').setAttribute('aria-expanded', oui);
  if (oui) { $('#tete').classList.remove('ouvert'); suggestions(); $('#q').focus(); }
}

function afficher(haut = true) {
  if (haut && !etat.garde) etat.q = '';
  etat.garde = false;
  if (haut) { $('#panneau').hidden = true; $('#ouvrirCherche').setAttribute('aria-expanded', false); $('#tete').classList.remove('ouvert'); $('#ouvrirMenu').setAttribute('aria-expanded', false); }
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil';
  $('.cadreGestion')?.remove();
  document.body.style.overflow = '';
  if (h === 'gestion') {
    vue.innerHTML = '';
    document.body.style.overflow = 'hidden';
    document.body.insertAdjacentHTML('beforeend', '<iframe class="cadreGestion" src="gestion.html" title="Espace de gestion Koridjo"></iframe>');
    return;
  }
  const estListe = ['boutique', 'promotions', 'nouveautes'].includes(h) || h.startsWith('rayon-');
  if (estListe && etat.liste !== h) { etat.f = { ...FILTRES_VIDES }; etat.cat = h.startsWith('rayon-') ? h.slice(6) : ''; }
  if (estListe) etat.liste = h;
  if (h === 'accueil') etat.liste = null;
  let html;
  if (h.startsWith('produit-')) {
    const p = Magasin.produit(h.slice(8));
    if (haut) { etat.choix = p ? choixParDefaut(p) : {}; etat.image = p ? Math.max(0, (p.images || []).indexOf(imageDe(p, etat.choix))) : 0; etat.quantite = 1; }
    html = fiche(p);
    document.title = (p?.court || p?.nom || 'Article') + ', Koridjo Boutique';
  } else if (h.startsWith('offre-')) {
    html = pageOffre(h.slice(6));
    document.title = 'Offre, Koridjo Boutique';
  } else if (h.startsWith('rayon-')) {
    html = boutique('boutique');
    document.title = 'Koridjo Boutique';
  } else {
    const pages = { accueil, panier, commande, paiement, confirmation, suivi, livraison, apropos, mentions, conditions, confidentialite };
    html = pages[h] ? pages[h]() : ['boutique', 'promotions', 'nouveautes', 'arrivages'].includes(h) ? boutique(h) : perdu();
    document.title = 'Koridjo Boutique';
  }
  $('#annonce').classList.remove('la');
  vue.innerHTML = html;
  $$('.tete nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  majResultats();
  dessinerDestinations();
  majFrais();
  compter();
  battre();
  if (haut) { scrollTo(0, 0); if (document.activeElement?.matches('a')) vue.focus({ preventScroll: true }); }
}

function cadrer() {
  const s = $('#scene');
  const i = s?.querySelector(':scope>img');
  if (!i?.naturalWidth || !s.clientHeight) return;
  const ecart = (i.naturalWidth / i.naturalHeight) / (s.clientWidth / s.clientHeight);
  i.classList.toggle('entiere', Math.max(ecart, 1 / ecart) > 1.1);
}
document.addEventListener('load', e => { if (e.target.parentElement?.id === 'scene') cadrer(); }, true);
addEventListener('resize', cadrer);

document.addEventListener('click', async e => {
  const t = e.target.closest('button');
  if (!t) return;
  const d = t.dataset;
  if ('cat' in d) { etat.cat = d.cat; $$('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === d.cat)); majResultats(); }
  if ('oter' in d) oterFiltre(d.oter);
  if ('vider' in d) {
    if (!d.sur) { d.sur = '1'; t.textContent = 'Appuyez encore pour tout effacer'; return; }
    ['panier', 'brouillon', 'enCours', 'derniere', 'zone', 'commandes'].forEach(k => { delete memoire[k]; try { localStorage.removeItem('koridjo.' + k); } catch (x) {} });
    afficher(); annoncer('Vos données ont été effacées de ce navigateur.');
  }
  if ('teinte' in d) { etat.f.teinte = etat.f.teinte === d.teinte ? '' : d.teinte; $$('[data-teinte]').forEach(b => b.setAttribute('aria-pressed', b.dataset.teinte === etat.f.teinte)); majResultats(); }
  if ('replier' in d) { const o = $('#filtres').classList.toggle('ouvert'); $('.ouvreFiltres').setAttribute('aria-expanded', o); if (!o) $('.barreListe').scrollIntoView({ block: 'start' }); }
  if ('tout' in d) { etat.cat = ''; etat.f = { ...FILTRES_VIDES }; etat.q = ''; $('#q').value = ''; location.hash === '#boutique' ? afficher() : location.hash = 'boutique'; }
  if ('image' in d) {
    const p = Magasin.produit(location.hash.slice(9));
    if (!p?.images?.[+d.image]) return;
    etat.image = +d.image;
    const photo = Object.assign(new Image(), { alt: p.nom, src: p.images[etat.image] });
    $('#scene').firstElementChild.replaceWith(photo);
    $$('.vignettes button').forEach(b => b.setAttribute('aria-pressed', b === t));
    t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    cadrer();
  }
  if ('video' in d) {
    const p = Magasin.produit(location.hash.slice(9));
    const v = p && videosDe(p)[+d.video];
    const src = v && await sourceVideo(v.src);
    if (!src) return annoncer('Vidéo indisponible pour le moment.');
    const film = document.createElement('video');
    Object.assign(film, { controls: true, playsInline: true, muted: true, loop: true, preload: 'metadata', src });
    if (v.image) film.poster = v.image;
    film.setAttribute('aria-label', `Vidéo de ${p.court || p.nom}`);
    film.addEventListener('error', () => annoncer('Cette vidéo ne peut pas être lue sur ce téléphone.'));
    $('#scene').firstElementChild.replaceWith(film);
    $$('.vignettes button').forEach(b => b.setAttribute('aria-pressed', b === t));
    film.play().catch(() => {});
  }
  if ('option' in d) {
    etat.choix[d.option] = d.valeur;
    const px = Magasin.produit(location.hash.slice(9));
    if (px && exclu(px, etat.choix)) px.options.slice(1).forEach(o => { const b = o.valeurs.find(v => !exclu(px, { ...etat.choix, [o.nom]: v.v })); if (b && exclu(px, etat.choix)) etat.choix[o.nom] = b.v; });
    const p = Magasin.produit(location.hash.slice(9));
    const v = p.options.find(o => o.nom === d.option).valeurs.find(x => x.v === d.valeur);
    etat.image = Math.max(0, (p.images || []).indexOf(imageDe(p, etat.choix)));
    afficher(false);
    $$('[data-option]').find(b => b.dataset.valeur === d.valeur)?.focus();
  }
  if ('plus' in d || 'moins' in d) { etat.quantite = Math.max(1, etat.quantite + ('plus' in d ? 1 : -1)); $('#qte').textContent = etat.quantite; }
  if ('annuler' in d) $('#attente').close();
  if (d.issue) issuePaiement(d.issue === 'oui');
  if ('groupe' in d) { etat.groupe = d.groupe; dessinerDestinations(); majFrais(); $$('[data-groupe]').find(b => b.dataset.groupe === d.groupe)?.focus(); }
  if ('dest' in d) { etat.zone = d.dest; Coffre.ecrire('zone', d.dest); dessinerDestinations(); majFrais(); $(`[data-dest="${CSS.escape(d.dest)}"]`)?.focus(); }
  if ('vue' in d) { etat.vue = d.vue; $('#selection').innerHTML = ongletsAccueil(); $(`[data-vue="${d.vue}"]`).focus(); }
  if ('machine' in d) { $('#vueMachine').src = d.machine; $$('[data-machine]').forEach(b => b.setAttribute('aria-pressed', b === t)); }
  if (t.id === 'ouvrirCherche') montrerCherche($('#panneau').hidden);
  if (t.id === 'ouvrirMenu') { montrerCherche(false); t.setAttribute('aria-expanded', $('#tete').classList.toggle('ouvert')); }
  if ('vite' in d) { etat.choix = {}; etat.quantite = 1; }
  if ('ajouter' in d || 'vite' in d) {
    const l = Magasin.panier();
    const n = { id: d.ajouter || d.vite, choix: { ...etat.choix }, q: etat.quantite };
    const deja = l.find(x => cleLigne(x) === cleLigne(n));
    deja ? deja.q += n.q : l.push(n);
    Magasin.sauverPanier(l);
    compter();
    annoncer('Ajouté au panier.');
  }
  if ('ligne' in d) {
    let l = Magasin.panier();
    const x = l.find(y => cleLigne(y) === d.ligne);
    if (x) { x.q = d.pas === '0' ? 0 : x.q + +d.pas; l = l.filter(y => y.q > 0); Magasin.sauverPanier(l); afficher(false); }
  }
  if ('copie' in d || 'partage' in d) {
    try { await navigator.clipboard.writeText('copie' in d ? d.copie : location.href); annoncer('copie' in d ? 'Copié.' : 'Lien copié.'); } catch (x) { annoncer('La copie est bloquée par ce navigateur.'); }
  }
});

document.addEventListener('change', e => {
  if (e.target.dataset.filtre) { etat.f[e.target.dataset.filtre] = e.target.checked; majResultats(); }
  if (e.target.name === 'moyen') { etat.moyen = e.target.value; $('#numeroPaiement').closest('label').hidden = etat.moyen === 'Carte bancaire' || directs().length > 0; $('#erreur').textContent = ''; }
  if (e.target.matches('[data-zone]')) {
    const v = $('#ville');
    if (v && (!v.value.trim() || Magasin.zones().some(z => z.ville === v.value))) v.value = Magasin.zones().find(z => z.id === e.target.value)?.ville || '';
    etat.zone = e.target.value;
    Coffre.ecrire('zone', etat.zone);
    if (/panier|commande/.test(location.hash)) { const id = e.target.id; afficher(false); $('#' + id)?.focus(); } else majFrais();
  }
  if (e.target.id === 'tri') { etat.tri = e.target.value; majResultats(); }
});

document.addEventListener('input', e => {
  if (e.target.id === 'prixMin' || e.target.id === 'prixMax') {
    const a = $('#prixMin'), b = $('#prixMax');
    if (+a.value > +b.value) e.target === a ? a.value = b.value : b.value = a.value;
    etat.f.min = a.value === a.min ? null : +a.value;
    etat.f.max = b.value === b.max ? null : +b.value;
    majResultats();
  }
  if (e.target.closest('#formulaire') && e.target.name) Coffre.ecrire('brouillon', Object.fromEntries(new FormData($('#formulaire'))));
  if (e.target.id === 'q') { suggestions(); }
});

document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'payeur') { e.preventDefault(); issuePaiement(true); } if (e.key === 'Escape') { montrerCherche(false); $('#tete').classList.remove('ouvert'); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#panneau,#tete')) { $('#panneau').hidden = true; $('#tete').classList.remove('ouvert'); } });

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'cherche') { etat.q = $('#q').value; etat.cat = ''; etat.garde = true; location.hash === '#boutique' ? afficher() : location.hash = 'boutique'; }
  if (e.target.id === 'formulaire') valider(e.target);
  if (e.target.id === 'payer') lancerPaiement();
  if (e.target.id === 'suivre') chercherCommande();
});

$('.saut').addEventListener('click', e => { e.preventDefault(); vue.focus(); });
addEventListener('hashchange', () => afficher());
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'boutique') location.hash = 'accueil'; });
$('#wa').href = lienWhatsApp('Bonjour Koridjo Boutique, ');
$('#numeros').innerHTML = CONTACT.telephones.map(([t, l]) => `<a href="tel:${l}">${t}</a>`).join('');
afficher();
setInterval(battre, 1000);

async function actualiser() {
  if (!Serveur.actif || document.hidden) return;
  if (!await Serveur.chargerBoutique().catch(() => false)) return;
  compter();
  if (/^#(commande|paiement|confirmation|suivi)/.test(location.hash) || $('#scene>video') || document.activeElement?.matches('input,textarea,select') || $('.cadreGestion')) return;
  const y = scrollY;
  afficher(false);
  scrollTo(0, y);
}
actualiser();
setInterval(actualiser, 60000);
document.addEventListener('visibilitychange', actualiser);
