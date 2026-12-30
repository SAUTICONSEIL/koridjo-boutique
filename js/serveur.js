const SERVEUR = { url: 'https://wiovxbrjiykpxgffupjg.supabase.co', cle: 'sb_publishable_6qxzHtKM-MxpNFudNf156g_yV05r5p2' };

const canonique = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).filter(([, y]) => y !== undefined).sort(([a], [b]) => a < b ? -1 : 1)) : x);
const copie = v => JSON.parse(JSON.stringify(v));

const Serveur = {
  actif: !!window.SERVEUR_TEST || (location.protocol === 'https:' && !/claude/.test(location.hostname)),
  session: Coffre.lire('session', null),

  async appel(chemin, { methode = 'GET', corps, entetes = {}, jeton, brut, attente = 20000 } = {}) {
    const r = await fetch(SERVEUR.url + chemin, {
      method: methode, cache: 'no-store', signal: AbortSignal.timeout(attente),
      headers: { apikey: SERVEUR.cle, ...(jeton && { Authorization: 'Bearer ' + jeton }), ...(corps !== undefined && !brut && { 'Content-Type': 'application/json' }), ...entetes },
      body: corps === undefined ? undefined : brut ? corps : JSON.stringify(corps)
    });
    const texte = await r.text();
    if (!r.ok) throw Object.assign(new Error('serveur'), { etat: r.status });
    return texte ? JSON.parse(texte) : null;
  },

  ranger(lignes) {
    const g = { produits: [], categories: [], zones: [], offres: [], paiements: [] };
    lignes.forEach(l => g[l.genre].push(l.donnees));
    return g;
  },

  async chargerBoutique() {
    const g = Serveur.ranger(await Serveur.appel('/rest/v1/catalogue?select=genre,donnees&order=genre,rang,id'));
    if (!g.produits.length) return false;
    const change = canonique([Magasin.catalogue(), Magasin.categories(), Magasin.zones(), Magasin.offres(), Magasin.paiements()]) !== canonique([g.produits, g.categories, g.zones, g.offres, g.paiements]);
    if (change) {
      Coffre.ecrire('catalogue', VERSION_CATALOGUE);
      Object.entries(g).forEach(([k, v]) => Coffre.ecrire(k, v));
    }
    return change;
  },

  commander: (c, zone) => Serveur.appel('/rest/v1/rpc/commander', { methode: 'POST', corps: { p: { ref: c.ref, client: c.client, zone, moyen: c.paiement, reference: c.reference, attendu: c.total, lignes: c.lignes.map(l => ({ id: l.id, choix: l.choix || {}, q: l.q })) } } }),
  suivre: (r, t) => Serveur.appel('/rest/v1/rpc/suivre', { methode: 'POST', corps: { r, t } })
};

const Gerant = {
  fonds: { produits: [], categories: [], zones: [], offres: [], paiements: [], commandes: [] },
  base: {},
  file: Promise.resolve(),
  tour: 0,

  garder(s) {
    Serveur.session = s && { acces: s.access_token, suite: s.refresh_token, expire: Date.now() + s.expires_in * 1000, courriel: s.user?.email || Serveur.session?.courriel || '' };
    Coffre.ecrire('session', Serveur.session);
  },

  async jeton() {
    const s = Serveur.session;
    if (!s) throw Object.assign(new Error('session'), { etat: 401 });
    if (s.expire > Date.now() + 60000) return s.acces;
    Gerant.renouvelle ||= Serveur.appel('/auth/v1/token?grant_type=refresh_token', { methode: 'POST', corps: { refresh_token: s.suite } }).then(Gerant.garder).catch(e => {
      if (e.etat === 400 || e.etat === 401 || e.etat === 403) { Gerant.garder(null); e.etat = 401; }
      throw e;
    }).finally(() => { Gerant.renouvelle = null; });
    await Gerant.renouvelle;
    return Serveur.session.acces;
  },

  appel: async (chemin, o = {}) => Serveur.appel(chemin, { ...o, jeton: await Gerant.jeton() }),
  entrer: async (email, password) => Gerant.garder(await Serveur.appel('/auth/v1/token?grant_type=password', { methode: 'POST', corps: { email, password } })),
  async sortir() {
    await Gerant.appel('/auth/v1/logout?scope=local', { methode: 'POST' }).catch(() => {});
    Gerant.garder(null);
  },
  autorise: async () => (await Gerant.appel('/rest/v1/gerants?select=utilisateur')).length > 0,
  motDePasse: password => Gerant.appel('/auth/v1/user', { methode: 'PUT', corps: { password } }),

  async charger() {
    await Gerant.file;
    const tour = Gerant.tour;
    const [lignes, couts, commandes] = await Promise.all([
      Gerant.appel('/rest/v1/catalogue?select=genre,id,rang,donnees&order=genre,rang,id'),
      Gerant.appel('/rest/v1/couts?select=produit,montant'),
      Gerant.toutesCommandes()
    ]);
    if (tour !== Gerant.tour) return null;
    const prix = Object.fromEntries(couts.map(c => [c.produit, c.montant]));
    const g = Serveur.ranger(lignes);
    g.produits.forEach(p => { p.cout = prix[p.id] ?? null; });
    g.commandes = commandes.map(({ donnees, couts: k }) => ({ ...donnees, lignes: donnees.lignes.map(l => ({ ...l, cout: k[l.id] ?? null })) }));
    const avant = canonique(Gerant.fonds);
    const refs = new Set(Gerant.fonds.commandes.map(c => c.ref));
    Gerant.base = { rangs: {}, textes: {}, couts: prix };
    lignes.forEach(l => { const k = l.genre + '/' + l.id; Gerant.base.rangs[k] = l.rang; Gerant.base.textes[k] = canonique(l.donnees); });
    commandes.forEach(c => { Gerant.base.textes['commandes/' + c.donnees.ref] = canonique(c.donnees); });
    const exemples = Gerant.fonds.commandes.filter(c => c.exemple);
    g.commandes = [...g.commandes, ...exemples].sort((a, b) => b.date.localeCompare(a.date));
    Gerant.fonds = g;
    return { change: avant !== canonique(g), nouvelles: g.commandes.filter(c => !refs.has(c.ref)).map(c => c.ref) };
  },

  async toutesCommandes() {
    const l = [];
    for (;;) {
      const page = await Gerant.appel(`/rest/v1/commandes?select=donnees,couts&order=recue.desc,ref&limit=1000&offset=${l.length}`);
      l.push(...page);
      if (page.length < 1000) return l;
    }
  },

  pousser(genre, l) {
    Gerant.fonds[genre] = copie(l);
    Gerant.tour++;
    const travail = Gerant.file.then(() => genre === 'commandes' ? Gerant.ecrireCommandes(copie(l)) : Gerant.ecrireCatalogue(genre, copie(l))).then(() => true).catch(async e => {
      await Gerant.surEchec?.(e);
      return false;
    });
    Gerant.file = travail;
    return travail;
  },

  async ecrireCatalogue(genre, l) {
    const { rangs, textes, couts } = Gerant.base;
    const connus = Object.keys(rangs).filter(k => k.startsWith(genre + '/')).map(k => k.slice(genre.length + 1));
    const places = connus.map(id => rangs[genre + '/' + id]);
    let debut = Math.min(1, ...places), fin = Math.max(0, ...places), vu = false;
    const change = [];
    const achats = [];
    l.forEach(x => {
      const { cout, ...donnees } = x;
      const k = genre + '/' + x.id;
      const ancien = k in rangs;
      if (ancien) vu = true;
      const rang = ancien ? rangs[k] : vu ? ++fin : --debut;
      const texte = canonique(donnees);
      if (textes[k] !== texte) change.push({ genre, id: x.id, rang, donnees, maj: new Date().toISOString() });
      if (genre === 'produits' && (cout ?? null) !== (couts[x.id] ?? null)) achats.push([x.id, cout ?? null]);
    });
    const retires = connus.filter(id => !l.some(x => x.id === id));
    if (change.length) await Gerant.appel('/rest/v1/catalogue?on_conflict=genre,id', { methode: 'POST', corps: change, entetes: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
    change.forEach(c => { const k = genre + '/' + c.id; rangs[k] = c.rang; textes[k] = canonique(c.donnees); });
    for (const [id, montant] of achats) {
      if (montant === null) await Gerant.appel('/rest/v1/couts?produit=eq.' + encodeURIComponent(id), { methode: 'DELETE' });
      else await Gerant.appel('/rest/v1/couts?on_conflict=produit', { methode: 'POST', corps: { produit: id, montant }, entetes: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
      montant === null ? delete couts[id] : couts[id] = montant;
    }
    for (const id of retires) {
      await Gerant.appel(`/rest/v1/catalogue?genre=eq.${genre}&id=eq.${encodeURIComponent(id)}`, { methode: 'DELETE' });
      delete rangs[genre + '/' + id];
      delete textes[genre + '/' + id];
    }
  },

  async ecrireCommandes(l) {
    for (const c of l) {
      if (c.exemple) continue;
      const donnees = { ...c, lignes: c.lignes.map(({ cout, ...x }) => x) };
      const texte = canonique(donnees);
      if (Gerant.base.textes['commandes/' + c.ref] === texte) continue;
      await Gerant.appel('/rest/v1/commandes?ref=eq.' + encodeURIComponent(c.ref), { methode: 'PATCH', corps: { donnees }, entetes: { Prefer: 'return=minimal' } });
      Gerant.base.textes['commandes/' + c.ref] = texte;
    }
  },

  async supprimerCommande(ref) {
    Gerant.tour++;
    await Gerant.appel('/rest/v1/commandes?ref=eq.' + encodeURIComponent(ref), { methode: 'DELETE' });
    Gerant.fonds.commandes = Gerant.fonds.commandes.filter(c => c.ref !== ref);
  },

  async deposer(chemin, fichier) {
    await Gerant.appel('/storage/v1/object/medias/' + chemin, { methode: 'POST', corps: fichier, brut: true, entetes: { 'Content-Type': fichier.type, 'cache-control': 'max-age=31536000' }, attente: 300000 });
    return `${SERVEUR.url}/storage/v1/object/public/medias/${chemin}`;
  },

  brancher() {
    Magasin.catalogue = () => copie(Gerant.fonds.produits);
    ['categories', 'zones', 'offres', 'paiements', 'commandes'].forEach(g => { Magasin[g] = () => copie(Gerant.fonds[g]); });
    Object.entries({ sauverProduits: 'produits', sauverCategories: 'categories', sauverZones: 'zones', sauverOffres: 'offres', sauverPaiements: 'paiements', sauverCommandes: 'commandes' }).forEach(([m, g]) => { Magasin[m] = l => Gerant.pousser(g, l); });
    ['produits', 'categories', 'zones', 'offres', 'paiements', 'commandes'].forEach(k => { delete memoire[k]; });
  }
};
