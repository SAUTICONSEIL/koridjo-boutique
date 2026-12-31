const memoire = {};

const Coffre = {
  lire(cle, defaut) {
    try {
      const v = localStorage.getItem('koridjo.' + cle);
      if (v !== null) return JSON.parse(v);
    } catch (e) {}
    return cle in memoire ? JSON.parse(memoire[cle]) : defaut;
  },
  ecrire(cle, valeur) {
    const v = JSON.stringify(valeur);
    memoire[cle] = v;
    try {
      localStorage.setItem('koridjo.' + cle, v);
      return true;
    } catch (e) {
      return false;
    }
  }
};

const canal = 'BroadcastChannel' in window ? new BroadcastChannel('koridjo') : null;

const Magasin = {
  catalogue() {
    const l = Coffre.lire('produits', null);
    if (!l) return PRODUITS_DEPART;
    if (Coffre.lire('catalogue', 1) >= VERSION_CATALOGUE) return l;
    const dispo = l.map(p => {
      const d = PRODUITS_DEPART.find(x => x.id === p.id);
      return d?.etat === 'arrivage' && !p.etat ? { ...p, etat: d.etat, arrivage: d.arrivage } : p;
    });
    return [...dispo, ...PRODUITS_DEPART.filter(d => AJOUTS.includes(d.id) && !l.some(p => p.id === d.id))];
  },
  produits: () => Magasin.catalogue().map(x => {
    const p = ANCIENS_RAYONS[x.categorie] ? { ...x, categorie: ANCIENS_RAYONS[x.categorie] } : x;
    const d = p.dessin && !p.images?.length && PRODUITS_DEPART.find(y => y.id === p.id);
    return d ? { ...p, images: d.images, combinaisons: d.combinaisons, options: d.options, rendu: true } : p;
  }),
  produit: id => Magasin.produits().find(p => p.id === id),
  sauverProduits: l => { Coffre.ecrire('catalogue', VERSION_CATALOGUE); return Coffre.ecrire('produits', l); },
  categories: () => {
    const l = Coffre.lire('categories', CATEGORIES_DEPART);
    return l.some(c => ANCIENS_RAYONS[c.id]) ? [...CATEGORIES_DEPART, ...l.filter(c => !ANCIENS_RAYONS[c.id] && !CATEGORIES_DEPART.some(d => d.id === c.id))] : l;
  },
  sauverCategories: l => Coffre.ecrire('categories', l),
  zones: () => {
    const l = Coffre.lire('zones', ZONES_DEPART);
    const ancien = l.some(z => z.id === 'burkina' && !z.ville);
    const neuves = l.filter(z => !(ancien && z.id === 'congo' && z.prix === null)).map(z => {
      const d = ZONES_DEPART.find(x => x.id === z.id);
      return d?.ville && !z.ville ? { ...z, nom: d.nom, ville: d.ville, pays: d.pays, drapeau: d.drapeau } : z;
    });
    if (ancien) neuves.splice(neuves.findIndex(z => z.id === 'burkina') + 1, 0, { ...ZONES_DEPART.find(z => z.id === 'bobo') });
    return neuves;
  },
  sauverZones: l => Coffre.ecrire('zones', l),
  offres: () => Coffre.lire('offres', []),
  sauverOffres: l => { const r = Coffre.ecrire('offres', l); canal?.postMessage({ type: 'offres' }); return r; },
  paiements: () => Coffre.lire('paiements', []),
  sauverPaiements: l => Coffre.ecrire('paiements', l),
  commandes: () => Coffre.lire('commandes', []),
  sauverCommandes: l => Coffre.ecrire('commandes', l),
  panier: () => Coffre.lire('panier', []),
  sauverPanier: l => Coffre.ecrire('panier', l),
  ajouterCommande(c) {
    const l = Magasin.commandes();
    l.unshift(c);
    Magasin.sauverCommandes(l);
    canal?.postMessage({ type: 'commande', ref: c.ref });
  }
};

const directs = () => Magasin.paiements().filter(p => p.actif && p.numero);
const enEssai = () => PAIEMENT_ESSAI && !directs().length;
const moyens = () => directs().length ? directs().map(p => p.id) : PAIEMENTS;

const Medias = {
  ouvrir: () => new Promise((ok, non) => {
    const r = indexedDB.open('koridjo', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('videos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => non(r.error);
  }),
  async sauver(id, fichier) {
    const b = await Medias.ouvrir();
    return new Promise((ok, non) => {
      const t = b.transaction('videos', 'readwrite');
      t.objectStore('videos').put(fichier, id);
      t.oncomplete = ok;
      t.onerror = () => non(t.error);
    });
  },
  async lire(id) {
    const b = await Medias.ouvrir();
    return new Promise(ok => {
      const r = b.transaction('videos').objectStore('videos').get(id);
      r.onsuccess = () => ok(r.result || null);
      r.onerror = () => ok(null);
    });
  }
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nombre = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const argent = n => n === null || n === undefined ? 'À confirmer' : nombre(n) + '\u00a0F';
const sansAccent = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const enVente = p => (p.etat || 'vente') === 'vente';
const sansPrix = p => typeof p.prix !== 'number';
const achetable = p => enVente(p) && !rupture(p) && !sansPrix(p);
const unitesDe = (p, choix = {}) => (p.options || []).reduce((n, o) => n * (o.valeurs.find(v => v.v === choix[o.nom])?.unites || 1), 1);
const exclu = (p, choix) => !!p.exclus?.includes((p.options || []).map(o => choix[o.nom]).join('|'));
const rupture = p => typeof p.stock === 'number' && p.stock <= 0;
const combinaisonsDe = p => (p.options || []).reduce((l, o) => l.flatMap(c => o.valeurs.map(v => ({ ...c, [o.nom]: v.v }))), [{}]).filter(c => !exclu(p, c));
const cleStock = (p, choix = {}) => (p.options || []).filter(o => !o.valeurs.some(v => v.unites)).map(o => choix[o.nom]).join('|');
const restantDe = (p, choix) => p.stocks ? Math.max(0, p.stocks[cleStock(p, choix)] ?? 0) : typeof p.stock === 'number' ? Math.max(0, p.stock) : null;
const choixValide = (p, choix = {}) => (p.options || []).every(o => o.valeurs.some(v => v.v === choix[o.nom])) && !exclu(p, choix);
const choixDeLigne = (p, l) => l.choix || combinaisonsDe(p).find(c => Object.values(c).join(', ') === (l.detail || '')) || {};
const demandeDe = (p, lignes, choix) => lignes.filter(l => l.id === p.id && (!p.stocks || cleStock(p, choixDeLigne(p, l)) === cleStock(p, choix))).reduce((n, l) => n + l.q * (l.u || unitesDe(p, choixDeLigne(p, l))), 0);
const libelleStock = (p, choix) => [p.court || p.nom, ...(p.stocks ? cleStock(p, choix).split('|') : [])].join(', ');

const videosDe = p => p.videos?.length ? p.videos : p.video ? [{ src: typeof p.video === 'string' ? p.video : 'local:' + p.id, image: '' }] : [];
const sourceVideo = async s => {
  if (!s.startsWith('local:')) return s;
  const f = await Medias.lire(s.slice(6)).catch(() => null);
  return f ? URL.createObjectURL(f) : '';
};

function etatOffre(o, t = Date.now()) {
  if (t >= new Date(o.fin)) return 'Terminée';
  if (o.pause) return 'En pause';
  return t < new Date(o.debut) ? 'Programmée' : 'En cours';
}

const offresActives = () => Magasin.offres().filter(o => etatOffre(o) === 'En cours');
const offreDe = p => offresActives().filter(o => o.produits.includes(p.id)).sort((a, b) => b.taux - a.taux)[0] || null;
const remise = (prix, taux) => Math.max(5, Math.round(prix * (100 - taux) / 500) * 5);

function baseDe(p, choix = {}) {
  let base = p.prix;
  for (const o of p.options || []) {
    const v = o.valeurs.find(x => x.v === choix[o.nom]);
    if (v && v.prix) base = v.prix;
  }
  return base;
}

function prixDe(p, choix = {}) {
  const base = baseDe(p, choix);
  if (typeof base !== 'number') return base;
  const o = offreDe(p);
  return Math.min(base, p.promo || base, o ? remise(base, o.taux) : base);
}

function offreAppliquee(p, choix = {}) {
  const base = baseDe(p, choix);
  const o = offreDe(p);
  return o && typeof base === 'number' && remise(base, o.taux) <= (p.promo || base) ? o : null;
}

const enPromo = p => typeof p.prix === 'number' && prixDe(p) < baseDe(p);
const prixBarre = (p, choix) => typeof p.prix === 'number' && prixDe(p, choix) < baseDe(p, choix) ? `<s>${argent(baseDe(p, choix))}</s>` : '';

function poidsDe(p, choix = {}) {
  let w = p.poids;
  for (const o of p.options || []) {
    const v = o.valeurs.find(x => x.v === choix[o.nom]);
    if (v && v.poids) w = v.poids;
  }
  return w ?? null;
}

const drapeau = z => DRAPEAUX[z?.drapeau] ? `<svg class="pavillon" viewBox="0 0 30 20" aria-hidden="true">${DRAPEAUX[z.drapeau][1]}</svg>` : '';
const drapeauTexte = z => z.drapeau ? String.fromCodePoint(...[...z.drapeau].map(c => 127397 + c.charCodeAt())) + ' ' : '';

function fraisLivraison(zone, lignes) {
  if (!zone) return { montant: null, note: '' };
  if (zone.prix === null) return { montant: null, note: 'Nous vous donnons le tarif sur WhatsApp avant tout paiement.' };
  if (!zone.parKg) return { montant: zone.prix, note: '' };
  let kg = 0;
  for (const l of lignes) {
    const p = Magasin.produit(l.id);
    const w = p ? poidsDe(p, l.choix) : null;
    if (w === null) return { montant: null, note: `${nombre(zone.prix)} F par kilo. Le poids exact est confirmé sur WhatsApp avant tout paiement.` };
    kg += w * l.q;
  }
  const facture = Math.max(1, Math.ceil(kg - 1e-9));
  return { montant: facture * zone.prix, note: `${facture} kg facturé${facture > 1 ? 's' : ''} à ${nombre(zone.prix)} F le kilo.` };
}

function imageDe(p, choix = {}) {
  const combinaison = p.combinaisons?.[(p.options || []).map(o => choix[o.nom]).join('|')];
  if (combinaison && p.images?.includes(combinaison)) return combinaison;
  for (const o of p.options || []) {
    const v = o.valeurs.find(x => x.v === choix[o.nom]);
    if (v?.image && p.images?.includes(v.image)) return v.image;
  }
  return p.images?.[0] || '';
}

function visuel(p, choix) {
  const i = imageDe(p, choix);
  return i ? `<img src="${esc(i)}" alt="${esc(p.nom)}" loading="lazy">` : `<span class="initiale">${esc(p.nom[0] || 'K')}</span>`;
}

function lienWhatsApp(texte) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(texte)}`;
}
