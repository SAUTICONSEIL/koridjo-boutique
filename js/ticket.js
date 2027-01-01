const Ticket = {
  courant: null,
  image: null,

  etat(c) {
    if (c.statut === 'Annulée') return ['COMMANDE ANNULÉE', '#3A1506'];
    if (c.essai) return ['ESSAI, AUCUN ARGENT PRÉLEVÉ', '#3A1506'];
    if (c.reglement === 'Payé') return [`PAYÉ PAR ${c.paiement.toUpperCase()}`, '#17714A'];
    if (c.reglement === 'À vérifier') return [`${c.paiement.toUpperCase()}, PAIEMENT À VÉRIFIER`, '#CB4900'];
    if (c.reglement === 'Remboursé') return ['REMBOURSÉ', '#3A1506'];
    if (c.reglement === 'Échoué') return ['PAIEMENT NON REÇU', '#A3263F'];
    return ['PAIEMENT EN ATTENTE', '#CB4900'];
  },

  contenu(c, gerant) {
    const articles = c.lignes.reduce((s, x) => s + x.prix * x.q, 0);
    const l = [
      ['titre', gerant ? 'COMMANDE' : c.reglement === 'Payé' ? 'TICKET DE CAISSE' : 'TICKET DE COMMANDE'],
      ['centre', c.ref],
      ['petitCentre', new Date(c.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(' ', ' à ')],
      ['trait']
    ];
    c.lignes.forEach(x => {
      l.push(['rang', `${x.q} x ${x.nom}`, argent(x.prix * x.q)]);
      const plus = [x.detail, x.q > 1 ? `${argent(x.prix)} l’unité` : ''].filter(Boolean).join(', ');
      if (plus) l.push(['petit', plus]);
    });
    l.push(['trait'], ['rang', 'Articles', argent(articles)], ['rang', `Livraison ${c.zone}`, argent(c.livraison)], ['trait'], ['total', c.livraison === null ? 'HORS LIVRAISON' : 'TOTAL', argent(c.total)], ['etat', ...Ticket.etat(c)]);
    if (c.reference) l.push(['petitCentre', `Référence ${c.reference}`]);
    if (gerant && c.payeur) l.push(['petitCentre', `Envoyé depuis ${c.payeur}`]);
    l.push(['trait']);
    const k = c.client;
    if (gerant) {
      l.push(['gras', 'À LIVRER'], ['texte', `${k.prenom} ${k.nom}`], ['texte', k.telephone], ['texte', `${k.quartier}, ${k.ville}`]);
      if (k.indications) l.push(['petit', k.indications]);
    } else {
      l.push(['texte', `Client : ${k.prenom} ${k.nom}`], ['petitCentre', 'Merci pour votre confiance.'], ['petitCentre', 'Gardez ce ticket pour tout échange.'], ...CONTACT.telephones.map(t => ['petitCentre', t[0]]));
    }
    return l;
  },

  html(c, gerant = false) {
    Ticket.courant = [c, gerant];
    Ticket.image = null;
    setTimeout(() => { if (Ticket.courant?.[0] === c) Ticket.image = Ticket.dessiner(c, gerant).catch(() => null); }, 60);
    return `<section class="ticket" aria-label="Ticket ${esc(c.ref)}"><img src="img/logo.webp" alt="Koridjo Boutique" width="420" height="373">${Ticket.contenu(c, gerant).map(([t, a, b]) => t === 'trait' ? '<hr>' : t === 'rang' ? `<p class="tRang"><span>${esc(a)}</span><b>${esc(b)}</b></p>` : t === 'total' ? `<p class="tRang tTotal"><b>${esc(a)}</b><b class="prix">${esc(b)}</b></p>` : t === 'etat' ? `<p class="tEtat" style="background:${b}">${esc(a)}</p>` : `<p class="t${t[0].toUpperCase()}${t.slice(1)}">${esc(a)}</p>`).join('')}</section>`;
  },

  texte(c, gerant = false) {
    const L = 28;
    const net = s => String(s).replace(/\u00a0/g, ' ');
    const milieu = s => ' '.repeat(Math.max(0, Math.floor((L - s.length) / 2))) + s;
    const couper = s => { const r = ['']; net(s).split(' ').forEach(m => { if ((r[r.length - 1] + ' ' + m).trim().length > L) r.push(m); else r[r.length - 1] = (r[r.length - 1] + ' ' + m).trim(); }); return r; };
    const lignes = Ticket.contenu(c, gerant).flatMap(([t, a, b]) => {
      if (t === 'trait') return ['-'.repeat(L)];
      if (t === 'rang' || t === 'total') {
        const g = couper(a), p = net(b);
        const d = g.pop();
        return d.length + p.length + 1 <= L ? [...g, d + ' '.repeat(L - d.length - p.length) + p] : [...g, d, ' '.repeat(L - p.length) + p];
      }
      if (t === 'titre' || t === 'centre' || t === 'petitCentre' || t === 'etat') return couper(a).map(milieu);
      return couper(a);
    });
    return '```\n' + [milieu('KORIDJO BOUTIQUE'), ...lignes].join('\n') + '\n```';
  },

  async dessiner(c, gerant) {
    await Promise.all([document.fonts.load('700 40px Fahkwang'), document.fonts.load('400 20px Madefor'), document.fonts.load('600 20px Madefor')]);
    const logo = new Image();
    logo.src = 'img/logo.webp';
    await logo.decode();
    const W = 640, M = 48, D = W - 2 * M;
    const police = { titre: '600 26px Madefor', centre: '600 24px Madefor', petitCentre: '400 20px Madefor', rang: '400 24px Madefor', petit: '400 20px Madefor', texte: '400 24px Madefor', gras: '600 24px Madefor', total: '600 26px Madefor', etat: '600 21px Madefor' };
    const toile = document.createElement('canvas');
    let x = toile.getContext('2d');
    const couper = (s, f, l) => { x.font = f; const r = ['']; String(s).split(' ').forEach(m => { const e = (r[r.length - 1] + ' ' + m).trim(); if (r[r.length - 1] && x.measureText(e).width > l) r.push(m); else r[r.length - 1] = e; }); return r; };
    const contenu = Ticket.contenu(c, gerant);
    const tracer = pour => {
      let y = 40;
      if (pour) x.drawImage(logo, (W - 170) / 2, y, 170, 170 * logo.naturalHeight / logo.naturalWidth);
      y += 170 * logo.naturalHeight / logo.naturalWidth + 24;
      for (const [t, a, b] of contenu) {
        if (t === 'trait') {
          y += 14;
          if (pour) { x.strokeStyle = '#3a150666'; x.lineWidth = 2; x.setLineDash([8, 7]); x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke(); x.setLineDash([]); }
          y += 16;
          continue;
        }
        if (t === 'etat') {
          const l = couper(a, police.etat, D - 30);
          const h = 26 * l.length + 26;
          y += 10;
          if (pour) { x.fillStyle = b; x.beginPath(); x.roundRect(M, y, D, h, 12); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; l.forEach((m, i) => x.fillText(m, W / 2, y + 32 + i * 26)); }
          y += h + 10;
          continue;
        }
        const deux = t === 'rang' || t === 'total';
        const prix = t === 'total' ? '700 44px Fahkwang' : '600 24px Madefor';
        x.font = prix;
        const place = deux ? D - x.measureText(b).width - 24 : D;
        const l = couper(a, police[t], place);
        const pas = t === 'total' ? 56 : /petit/.test(t) ? 30 : 36;
        if (pour) {
          x.fillStyle = '#3A1506';
          x.font = police[t];
          const centre = /entre|titre/.test(t);
          x.textAlign = centre ? 'center' : 'left';
          l.forEach((m, i) => x.fillText(m, centre ? W / 2 : M, y + pas * .72 + i * pas));
          if (deux) { x.font = prix; x.textAlign = 'right'; x.fillText(b, W - M, y + pas * .72 + (l.length - 1) * pas); }
        }
        y += pas * l.length;
      }
      return y + 48;
    };
    const H = Math.ceil(tracer(false));
    toile.width = W * 2;
    toile.height = H * 2;
    x = toile.getContext('2d');
    x.scale(2, 2);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    tracer(true);
    return new Promise((ok, non) => toile.toBlob(b => b ? ok(new File([b], `ticket_${c.ref}.png`, { type: 'image/png' })) : non(new Error('image')), 'image/png'));
  },

  async garder() {
    const [c, gerant] = Ticket.courant;
    const f = await (Ticket.image || Ticket.dessiner(c, gerant)) || await Ticket.dessiner(c, gerant);
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f], title: `Ticket ${c.ref}` }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    annoncer('Ticket enregistré.');
  },

  imprimer() {
    const d = document.createElement('div');
    d.id = 'impression';
    d.append($('.ticket').cloneNode(true));
    document.body.append(d);
    document.documentElement.classList.add('imprime');
    print();
    document.documentElement.classList.remove('imprime');
    d.remove();
  }
};

document.addEventListener('click', e => {
  const t = e.target.closest('[data-ticket]');
  if (!t || !Ticket.courant) return;
  if (t.dataset.ticket === 'image') Ticket.garder().catch(() => annoncer('Le ticket n’a pas pu être créé. Faites une capture d’écran.'));
  if (t.dataset.ticket === 'imprimer') Ticket.imprimer();
});
