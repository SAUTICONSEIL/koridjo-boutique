const TEINTES = ['#CB4900', '#2A78D6', '#C08A00', '#4A3AA7', '#D9608F', '#17805A'];
const RAMPE = ['#F7E6DA', '#F3C6A6', '#EB9560', '#CB4900', '#7A2C02'];
const Graphes = {};
const abrege = n => n >= 1e6 ? (n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' M' : n >= 1e4 ? Math.round(n / 1e3) + ' k' : nombre(n);

function echelle(max, n = 4) {
  if (max <= 0) return [0, 1];
  const brut = max / n;
  const p = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= brut);
  const l = [];
  for (let v = 0; v < max + pas; v += pas) { l.push(v); if (v >= max) break; }
  return l;
}

function poser(id, type, donnees, hauteur, titre) {
  Graphes[id] = { type, donnees };
  return `<div class="graphe" id="${id}" style="height:${hauteur}px" role="img" aria-label="${esc(titre)}"></div>`;
}

const bulle = t => `data-bulle="${esc(t)}" tabindex="0"`;

const Dessin = {
  courbe(e, d, W, H) {
    const g = 46, b = 28, h = 14, r = 10;
    const max = Math.max(...d.valeurs, ...(d.avant || [0]));
    const y = echelle(max);
    const haut = y[y.length - 1];
    const X = i => g + (W - g - r) * (d.valeurs.length < 2 ? .5 : i / (d.valeurs.length - 1));
    const Y = v => h + (H - h - b) * (1 - v / haut);
    const trace = l => l.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    const pas = Math.max(1, Math.ceil(d.noms.length / Math.max(2, Math.floor((W - g) / 74))));
    const f = d.valeurs.length - 1;
    e.innerHTML = `<svg width="${W}" height="${H}">
      ${y.map(v => `<line x1="${g}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" class="grille"/><text x="${g - 9}" y="${Y(v) + 4}" text-anchor="end">${abrege(v)}</text>`).join('')}
      ${d.noms.map((n, i) => (f - i) % pas === 0 ? `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === f && f ? 'end' : 'middle'}">${esc(n)}</text>` : '').join('')}
      <path d="${trace(d.valeurs)}L${X(f)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="#CB4900" opacity=".13"/>
      ${d.avant ? `<path d="${trace(d.avant)}" fill="none" stroke="#3A1506" stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/>` : ''}
      <path d="${trace(d.valeurs)}" fill="none" stroke="#CB4900" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${X(f)}" cy="${Y(d.valeurs[f])}" r="5" fill="#CB4900" stroke="#fff" stroke-width="2"/>
      <g class="viseur" visibility="hidden"><line y1="${h}" y2="${H - b}" stroke="#3A1506"/><circle r="5.500" fill="#CB4900" stroke="#fff" stroke-width="2"/></g></svg>`;
    const viseur = $('.viseur', e);
    e.onpointermove = ev => {
      const q = e.getBoundingClientRect();
      const i = Math.max(0, Math.min(f, Math.round((ev.clientX - q.left - g) / (W - g - r) * f)));
      viseur.setAttribute('visibility', 'visible');
      viseur.firstChild.setAttribute('x1', X(i));
      viseur.firstChild.setAttribute('x2', X(i));
      viseur.lastChild.setAttribute('cx', X(i));
      viseur.lastChild.setAttribute('cy', Y(d.valeurs[i]));
      montrerBulle(`${d.longs[i]}\n${argent(d.valeurs[i])}${d.avant ? `\nPériode d’avant : ${argent(d.avant[i] || 0)}` : ''}`, q.left + X(i), q.top + Y(d.valeurs[i]));
    };
    e.onpointerleave = () => { viseur.setAttribute('visibility', 'hidden'); cacherBulle(); };
  },
  colonnes(e, d, W, H) {
    const g = 46, b = 28, h = 14;
    const totaux = d.noms.map((_, i) => d.series.reduce((s, x) => s + Math.max(0, x.valeurs[i]), 0));
    const y = echelle(Math.max(...totaux));
    const haut = y[y.length - 1];
    const Y = v => h + (H - h - b) * (1 - v / haut);
    const case_ = (W - g) / d.noms.length;
    const L = Math.min(24, case_ * .62);
    const pas = Math.max(1, Math.ceil(d.noms.length / Math.max(2, Math.floor((W - g) / 58))));
    e.innerHTML = `<svg width="${W}" height="${H}">${y.map(v => `<line x1="${g}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="grille"/><text x="${g - 9}" y="${Y(v) + 4}" text-anchor="end">${abrege(v)}</text>`).join('')}
      ${d.noms.map((n, i) => {
        const x = g + case_ * i + (case_ - L) / 2;
        let bas = 0;
        const pleins = d.series.filter(s => s.valeurs[i] > 0);
        const corps = pleins.map((s, k) => {
          const y1 = Y(bas), y2 = Y(bas += s.valeurs[i]);
          const hh = Math.max(1, y1 - y2 - (k ? 2 : 0));
          const c = k === pleins.length - 1 ? Math.min(4, hh, L / 2) : 0;
          return `<path d="M${x} ${y2 + hh}V${y2 + c}q0 ${-c} ${c} ${-c}h${L - 2 * c}q${c} 0 ${c} ${c}V${y2 + hh}Z" fill="${s.teinte}"/>`;
        }).join('');
        const f = v => d.format ? `${nombre(v)} ${d.format}` : argent(v);
        const t = `${d.longs[i]}\n${d.series.length > 1 ? 'Total : ' : ''}${f(totaux[i])}${d.series.length > 1 ? pleins.map(s => `\n${s.nom} : ${f(s.valeurs[i])}`).join('') : ''}`;
        return `<g ${bulle(t)} class="colonne"><rect x="${g + case_ * i}" y="${h}" width="${case_}" height="${H - h - b}" fill="#3A1506" class="zoneSurvol"/>${corps}</g>${i % pas === 0 ? `<text x="${x + L / 2}" y="${H - 6}" text-anchor="middle">${esc(n)}</text>` : ''}`;
      }).join('')}</svg>`;
  },
  anneau(e, d, W, H) {
    const R = Math.min(W, H) / 2 - 3, r = R * .68, cx = W / 2, cy = H / 2;
    const total = d.parts.reduce((s, p) => s + p.v, 0) || 1;
    let a = -Math.PI / 2;
    const pt = (q, z) => `${(cx + q * Math.cos(z)).toFixed(2)} ${(cy + q * Math.sin(z)).toFixed(2)}`;
    e.innerHTML = `<svg width="${W}" height="${H}">${d.parts.filter(p => p.v > 0).map(p => {
      const seul = p.v >= total * .9999;
      const z = a + (seul ? 2 * Math.PI - .001 : p.v / total * 2 * Math.PI);
      const m = seul ? 0 : Math.min(1.2 / R, (z - a) / 4);
      const grand = z - a > Math.PI ? 1 : 0;
      const s = `<path ${bulle(`${p.n}\n${d.format(p.v)}\n${Math.round(p.v / total * 100)} %`)} class="part" fill="${p.teinte}" d="M${pt(R, a + m)}A${R} ${R} 0 ${grand} 1 ${pt(R, z - m)}L${pt(r, z - m)}A${r} ${r} 0 ${grand} 0 ${pt(r, a + m)}Z"/>`;
      a = z;
      return s;
    }).join('')}<text x="${cx}" y="${cy - 2}" text-anchor="middle" class="centre">${esc(d.centre)}</text><text x="${cx}" y="${cy + 19}" text-anchor="middle">${esc(d.sous)}</text></svg>`;
  },
  jauge(e, d, W, H) {
    const R = Math.min(W / 2 - 12, H - 20), cx = W / 2, cy = H - 8;
    const p = Math.min(1, d.part);
    const arc = f => { const z = Math.PI * (1 + f); return `M${cx - R} ${cy}A${R} ${R} 0 0 1 ${(cx + R * Math.cos(z)).toFixed(2)} ${(cy + R * Math.sin(z)).toFixed(2)}`; };
    e.innerHTML = `<svg width="${W}" height="${H}"><path d="${arc(1)}" fill="none" stroke="#3A1506" stroke-opacity=".12" stroke-width="16" stroke-linecap="round"/>${p > .005 ? `<path d="${arc(p)}" fill="none" stroke="#CB4900" stroke-width="16" stroke-linecap="round"/>` : ''}<text x="${cx}" y="${cy - 14}" text-anchor="middle" class="centre grand">${Math.round(d.part * 100)} %</text></svg>`;
  },
  trait(e, d, W, H) {
    const max = Math.max(...d.valeurs, 1);
    const n = Math.max(1, d.valeurs.length - 1);
    const p = d.valeurs.map((v, i) => `${i ? 'L' : 'M'}${(4 + (W - 10) * i / n).toFixed(1)} ${(H - 5 - (H - 12) * v / max).toFixed(1)}`).join('');
    e.innerHTML = `<svg width="${W}" height="${H}"><path d="${p}" fill="none" stroke="${d.teinte}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${W - 6}" cy="${H - 5 - (H - 12) * d.valeurs[n] / max}" r="4" fill="${d.teinte}"/></svg>`;
  }
};

function montrerBulle(t, x, y) {
  const b = $('#bulle');
  b.replaceChildren(...t.split('\n').map((l, i) => { const s = document.createElement(i ? 'span' : 'b'); s.textContent = l; return s; }));
  b.classList.add('la');
  const r = b.getBoundingClientRect();
  b.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px';
  b.style.top = (y - r.height - 14 < 8 ? y + 18 : y - r.height - 14) + 'px';
}

const cacherBulle = () => $('#bulle').classList.remove('la');

const taille = new ResizeObserver(l => l.forEach(x => dessinerUn(x.target)));

function dessinerUn(e) {
  const g = Graphes[e.id];
  const W = Math.floor(e.clientWidth), H = Math.floor(e.clientHeight);
  if (!g || W < 20 || e.dataset.taille === W + 'x' + H) return;
  e.dataset.taille = W + 'x' + H;
  Dessin[g.type](e, g.donnees, W, H);
}

function dessinerTout() {
  taille.disconnect();
  $$('.graphe').forEach(e => { dessinerUn(e); taille.observe(e); });
}

document.addEventListener('pointerover', e => {
  const c = e.target.closest?.('[data-bulle]');
  if (!c) { if (!e.target.closest?.('.graphe')) cacherBulle(); return; }
  const r = c.getBoundingClientRect();
  montrerBulle(c.dataset.bulle, r.left + r.width / 2, c.classList.contains('part') ? e.clientY : r.top);
});
document.addEventListener('focusin', e => {
  const c = e.target.closest?.('[data-bulle]');
  if (c) { const r = c.getBoundingClientRect(); montrerBulle(c.dataset.bulle, r.left + r.width / 2, r.top); }
});
addEventListener('scroll', cacherBulle, { passive: true });
