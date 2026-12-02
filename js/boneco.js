/* FOCO — boneco.js
   Boneco animado em SVG que mostra a execução de cada exercício.
   - Vista lateral (pessoa virada para a direita) ou frontal.
   - Cinemática direta (ângulos dos segmentos) e inversa de dois ossos
     (alvos de mão e de pé), para os pés ficarem plantados e a barra
     seguir o caminho certo.
   Sem dependências. Exposto como window.Boneco. */
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const D2R = Math.PI / 180;
  const CHAO = 186;
  // Comprimentos aproximados de um adulto de ~1,75 m (1 unidade ≈ 1 cm)
  const L = { tronco: 50, pescoco: 8, cabeca: 10, braco: 30, antebraco: 28, coxa: 44, perna: 42, pe: 15, calc: 4 };
  const FR = { ombro: 17, quadril: 10 };

  // Ângulo de segmento: 0 = para baixo, 90 = para a frente (+x), 180 = para cima, -90 = para trás.
  const dir = (a) => [Math.sin(a * D2R), Math.cos(a * D2R)];
  const angDe = (v) => Math.atan2(v[0], v[1]) / D2R;
  const soma = (p, v, k) => { const s = k == null ? 1 : k; return [p[0] + v[0] * s, p[1] + v[1] * s]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpAng = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;
  const rot = (v, g) => { const c = Math.cos(g * D2R), s = Math.sin(g * D2R); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const unit = (v) => { const d = Math.hypot(v[0], v[1]) || 1e-6; return [v[0] / d, v[1] / d]; };
  const suave = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
  const DICA = { f: [1, 0], b: [-1, 0], u: [0, -1], d: [0, 1] };
  const copia = (o) => JSON.parse(JSON.stringify(o));

  /* Cinemática inversa de dois ossos. "dica" escolhe para que lado a
     articulação do meio dobra: f/b/u/d (frente, trás, cima, baixo),
     o (para fora, vista frontal) ou +1/-1 (sinal já resolvido). */
  function ik(raiz, alvo, l1, l2, dica, cx) {
    const v = sub(alvo, raiz);
    const d0 = Math.hypot(v[0], v[1]) || 1e-6;
    const u = [v[0] / d0, v[1] / d0];
    const d = Math.min(Math.max(d0, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
    const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const base = Math.atan2(u[1], u[0]);
    const fim = soma(raiz, u, d);
    const cand = (s) => [raiz[0] + l1 * Math.cos(base + s * A), raiz[1] + l1 * Math.sin(base + s * A)];
    let sinal;
    if (typeof dica === 'number') sinal = dica >= 0 ? 1 : -1;
    else {
      const meio = [(raiz[0] + fim[0]) / 2, (raiz[1] + fim[1]) / 2];
      let h = DICA[dica] || DICA.f;
      if (dica === 'o') h = [meio[0] - cx >= 0 ? 1 : -1, 0];
      const c1 = cand(1), c2 = cand(-1);
      const n1 = (c1[0] - meio[0]) * h[0] + (c1[1] - meio[1]) * h[1];
      const n2 = (c2[0] - meio[0]) * h[0] + (c2[1] - meio[1]) * h[1];
      sinal = n1 >= n2 ? 1 : -1;
    }
    return { j: cand(sinal), fim, sinal };
  }

  function specBraco(p, s) {
    if (p['mao' + s]) return { t: 'mao', v: p['mao' + s].slice(), d: p['cot' + s] };
    if (p['maoO' + s]) return { t: 'maoO', v: p['maoO' + s].slice(), d: p['cot' + s] };
    if (p['maoQ' + s]) return { t: 'maoQ', v: p['maoQ' + s].slice(), d: p['cot' + s] };
    if (p['braco' + s]) return { t: 'ang', v: p['braco' + s].slice() };
    return null;
  }
  function specPerna(p, s) {
    if (p['tornozelo' + s]) return { t: 'tor', v: p['tornozelo' + s].slice(), d: p['joe' + s] };
    if (p['perna' + s]) return { t: 'ang', v: p['perna' + s].slice() };
    return null;
  }

  /* Converte a pose escrita no banco de exercícios num formato único,
     resolve uma vez para fixar o lado das dobras e guarda os ângulos. */
  function normalizar(p, vista) {
    const frente = vista === 'frente';
    const c = {
      frente,
      quadril: (p.quadril || [120, 96]).slice(),
      torso: p.torso || 0,
      cabeca: p.cabeca || 0,
      bracoRel: !!p.bracoRel,
      esc: Object.assign({ braco: 1, antebraco: 1, coxa: 1, perna: 1 }, p.esc || {}),
      B1: specBraco(p, '') || { t: 'ang', v: [0, 0] },
      P1: specPerna(p, '') || { t: 'ang', v: [0, 0] }
    };
    c.B2 = specBraco(p, '2') || copia(c.B1);
    c.P2 = specPerna(p, '2') || copia(c.P1);
    c.pe1 = p.pe != null ? p.pe : (frente ? 0 : 80);
    c.pe2 = p.pe2 != null ? p.pe2 : c.pe1;
    ['B1', 'B2'].forEach((k) => { if (c[k].t !== 'ang' && c[k].d == null) c[k].d = frente ? 'o' : 'b'; });
    ['P1', 'P2'].forEach((k) => { if (c[k].t !== 'ang' && c[k].d == null) c[k].d = frente ? 'o' : 'f'; });
    const J = resolver(c);
    ['B1', 'B2', 'P1', 'P2'].forEach((k) => {
      if (J._s[k] != null) c[k].s = J._s[k];
      c[k].ang = J._ang[k];
    });
    return c;
  }

  /* Calcula a posição de todas as articulações. */
  function resolver(c) {
    const J = { _s: {}, _ang: {} };
    const e = c.esc;
    const lB = L.braco * e.braco, lA = L.antebraco * e.antebraco, lC = L.coxa * e.coxa, lP = L.perna * e.perna;
    const q = c.quadril;
    J.quadril = q;

    if (c.frente) {
      const cx = q[0];
      J.ombroC = [cx, q[1] - L.tronco];
      J.pescoco = [cx, J.ombroC[1] - L.pescoco];
      J.cabeca = [cx, J.ombroC[1] - L.pescoco - L.cabeca];
      J.ombro = [cx + FR.ombro, J.ombroC[1]];
      J.ombro2 = [cx - FR.ombro, J.ombroC[1]];
      J.quadrilA = [cx + FR.quadril, q[1]];
      J.quadrilA2 = [cx - FR.quadril, q[1]];
      const dirF = (a, sg) => [sg * Math.sin(a * D2R), Math.cos(a * D2R)];
      const angF = (v, sg) => angDe([sg * v[0], v[1]]);
      [['B1', '', 1], ['B2', '2', -1]].forEach(([k, s, sg]) => {
        const m = c[k], raiz = J['ombro' + s];
        let cot, pun;
        if (m.t === 'ang' || m.t === 'abs') {
          cot = soma(raiz, dirF(m.v[0], sg), lB);
          pun = soma(cot, dirF(m.v[1], sg), lA);
        } else {
          const alvo = m.t === 'mao' ? (sg > 0 ? m.v : [2 * cx - m.v[0], m.v[1]])
            : m.t === 'maoO' ? soma(raiz, [sg * m.v[0], m.v[1]]) : soma(q, [sg * m.v[0], m.v[1]]);
          const r = ik(raiz, alvo, lB, lA, m.s != null ? m.s : m.d, cx);
          cot = r.j; pun = r.fim; J._s[k] = r.sinal;
        }
        J['cotovelo' + s] = cot; J['punho' + s] = pun;
        J._ang[k] = [angF(sub(cot, raiz), sg), angF(sub(pun, cot), sg)];
      });
      [['P1', '', 1], ['P2', '2', -1]].forEach(([k, s, sg]) => {
        const m = c[k], raiz = J['quadrilA' + s];
        let jo, to;
        if (m.t === 'ang' || m.t === 'abs') {
          jo = soma(raiz, dirF(m.v[0], sg), lC);
          to = soma(jo, dirF(m.v[1], sg), lP);
        } else {
          const alvo = sg > 0 ? m.v : [2 * cx - m.v[0], m.v[1]];
          const r = ik(raiz, alvo, lC, lP, m.s != null ? m.s : m.d, cx);
          jo = r.j; to = r.fim; J._s[k] = r.sinal;
        }
        J['joelho' + s] = jo; J['tornozelo' + s] = to;
        J['ponta' + s] = [to[0] + sg * 6, to[1] + 4];
        J['calcanhar' + s] = [to[0] - sg * 1, to[1] + 1];
        J._ang[k] = [angF(sub(jo, raiz), sg), angF(sub(to, jo), sg)];
      });
      return J;
    }

    const aT = 180 - c.torso;
    J.ombro = soma(q, dir(aT), L.tronco);
    const aC = aT - c.cabeca;
    J.pescoco = soma(J.ombro, dir(aC), L.pescoco);
    J.cabeca = soma(J.ombro, dir(aC), L.pescoco + L.cabeca);
    const rel = c.bracoRel ? -c.torso : 0;
    [['B1', ''], ['B2', '2']].forEach(([k, s]) => {
      const m = c[k], raiz = J.ombro;
      let cot, pun;
      if (m.t === 'ang' || m.t === 'abs') {
        const r = m.t === 'ang' ? rel : 0;
        cot = soma(raiz, dir(m.v[0] + r), lB);
        pun = soma(cot, dir(m.v[1] + r), lA);
      } else {
        const alvo = m.t === 'mao' ? m.v
          : m.t === 'maoO' ? soma(raiz, c.bracoRel ? rot(m.v, c.torso) : m.v) : soma(q, m.v);
        const r = ik(raiz, alvo, lB, lA, m.s != null ? m.s : m.d, 0);
        cot = r.j; pun = r.fim; J._s[k] = r.sinal;
      }
      J['cotovelo' + s] = cot; J['punho' + s] = pun;
      J._ang[k] = [angDe(sub(cot, raiz)), angDe(sub(pun, cot))];
    });
    [['P1', ''], ['P2', '2']].forEach(([k, s]) => {
      const m = c[k];
      let jo, to;
      if (m.t === 'ang' || m.t === 'abs') {
        jo = soma(q, dir(m.v[0]), lC);
        to = soma(jo, dir(m.v[1]), lP);
      } else {
        const r = ik(q, m.v, lC, lP, m.s != null ? m.s : m.d, 0);
        jo = r.j; to = r.fim; J._s[k] = r.sinal;
      }
      J['joelho' + s] = jo; J['tornozelo' + s] = to;
      J._ang[k] = [angDe(sub(jo, q)), angDe(sub(to, jo))];
    });
    [['', c.pe1], ['2', c.pe2]].forEach(([s, a]) => {
      const t = J['tornozelo' + s];
      J['ponta' + s] = soma(t, dir(a), L.pe);
      J['calcanhar' + s] = soma(t, dir(a), -L.calc);
    });
    return J;
  }

  function interpolar(a, b, t) {
    const c = {
      frente: a.frente, bracoRel: a.bracoRel,
      quadril: [lerp(a.quadril[0], b.quadril[0], t), lerp(a.quadril[1], b.quadril[1], t)],
      torso: lerp(a.torso, b.torso, t), cabeca: lerp(a.cabeca, b.cabeca, t),
      esc: {}, pe1: lerp(a.pe1, b.pe1, t), pe2: lerp(a.pe2, b.pe2, t)
    };
    for (const k in a.esc) c.esc[k] = lerp(a.esc[k], b.esc[k], t);
    ['B1', 'B2', 'P1', 'P2'].forEach((k) => {
      const ma = a[k], mb = b[k];
      if (ma.t === mb.t && (ma.s == null || ma.s === mb.s)) {
        c[k] = { t: ma.t, v: [lerp(ma.v[0], mb.v[0], t), lerp(ma.v[1], mb.v[1], t)], s: ma.s, d: ma.d };
      } else {
        c[k] = { t: 'abs', v: [lerpAng(ma.ang[0], mb.ang[0], t), lerpAng(ma.ang[1], mb.ang[1], t)] };
      }
    });
    return c;
  }

  /* ---------- desenho ---------- */
  function el(tag, attrs, pai) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  function ln(e, a, b) {
    e.setAttribute('x1', f1(a[0])); e.setAttribute('y1', f1(a[1]));
    e.setAttribute('x2', f1(b[0])); e.setAttribute('y2', f1(b[1]));
  }
  function mover(e, p) { e.setAttribute('transform', 'translate(' + f1(p[0]) + ' ' + f1(p[1]) + ')'); }

  function desenharEstatico(p, g) {
    switch (p.t) {
      case 'banco':
        el('rect', { x: p.x, y: p.y, width: p.w, height: 7, rx: 3, class: 'b-estofado' }, g);
        [p.x + 9, p.x + p.w - 9].forEach((x) => el('line', { x1: x, y1: p.y + 7, x2: x, y2: CHAO, class: 'b-estrutura' }, g));
        break;
      case 'caixa':
      case 'degrau':
        el('rect', { x: p.x, y: p.y, width: p.w, height: CHAO - p.y, rx: 2, class: 'b-caixa' }, g);
        break;
      case 'linha':
        el('polyline', { points: p.pts.map((q) => q.join(',')).join(' '), class: p.cls || 'b-estrutura', 'stroke-width': p.w || 4 }, g);
        break;
      case 'estofado':
        el('line', { x1: p.a[0], y1: p.a[1], x2: p.b[0], y2: p.b[1], class: 'b-estofado-l', 'stroke-width': p.w || 8 }, g);
        break;
      case 'polia':
        el('circle', { cx: p.x, cy: p.y, r: 5, class: 'b-polia' }, g);
        break;
      case 'barraFixa':
        el('line', { x1: p.x1, y1: p.y, x2: p.x2, y2: p.y, class: 'b-barra' }, g);
        [p.x1, p.x2].forEach((x) => el('line', { x1: x, y1: p.y, x2: x, y2: p.topo != null ? p.topo : 0, class: 'b-estrutura' }, g));
        break;
      case 'esteira': {
        el('rect', { x: p.x1, y: CHAO - 1, width: p.x2 - p.x1, height: 8, rx: 4, class: 'b-esteira' }, g);
        const yc = p.yc || 104;
        el('polyline', { points: (p.x2 - 4) + ',' + CHAO + ' ' + (p.x2 + 8) + ',' + yc + ' ' + (p.x2 - 14) + ',' + (yc + 5), class: 'b-estrutura', 'stroke-width': 4 }, g);
        break;
      }
      case 'tapete':
        el('rect', { x: p.x1, y: CHAO - 3, width: p.x2 - p.x1, height: 3, rx: 1.5, class: 'b-tapete' }, g);
        break;
      case 'trilho':
        el('line', { x1: p.a[0], y1: p.a[1], x2: p.b[0], y2: p.b[1], class: 'b-trilho' }, g);
        break;
      default:
    }
  }

  function halter(g, o) {
    if (o === 'ponta') {
      el('circle', { r: 7.5, class: 'b-peso' }, g);
      el('circle', { r: 2.8, class: 'b-peso-eixo' }, g);
      return;
    }
    const v = o === 'v';
    el('line', { x1: v ? 0 : -10, y1: v ? -10 : 0, x2: v ? 0 : 10, y2: v ? 10 : 0, class: 'b-pegada' }, g);
    [-1, 1].forEach((s) => el('rect', v
      ? { x: -7, y: s * 10 - 3.5, width: 14, height: 7, rx: 2, class: 'b-peso' }
      : { x: s * 10 - 3.5, y: -7, width: 7, height: 14, rx: 2, class: 'b-peso' }, g));
  }

  // Equipamentos que se movem junto com o corpo
  const DIN = {
    anilha: {
      criar(p, g) {
        const gg = el('g', { class: 'b-anilha' }, g);
        const r = p.r || 19;
        el('circle', { r, class: 'b-anilha-disco' }, gg);
        el('circle', { r: r * 0.42, class: 'b-anilha-anel' }, gg);
        el('circle', { r: 2.6, class: 'b-anilha-eixo' }, gg);
        return gg;
      },
      atualizar(gg, J, p) { const b = J[p.em || 'punho'], o = p.off || [0, 0]; mover(gg, [b[0] + o[0], b[1] + o[1]]); }
    },
    halter: {
      criar(p, g) {
        const lados = p.em === 'ambos' ? ['punho', 'punho2'] : [p.em || 'punho'];
        return lados.map((em) => { const gg = el('g', { class: 'b-halter' }, g); halter(gg, p.o || 'h'); return { gg, em }; });
      },
      atualizar(arr, J) { arr.forEach((h) => mover(h.gg, J[h.em])); }
    },
    cabo: {
      criar(p, g) { return { l: el('line', { class: 'b-cabo' }, g), pega: el('circle', { r: 3.6, class: 'b-pegada-c' }, g) }; },
      atualizar(o, J, p) {
        const m = J[p.em || 'punho'];
        ln(o.l, p.de, m);
        o.pega.setAttribute('cx', f1(m[0])); o.pega.setAttribute('cy', f1(m[1]));
      }
    },
    barraFrente: {
      criar(p, g) { return el('line', { class: 'b-barra' }, g); },
      atualizar(l, J) {
        const a = J.punho, b = J.punho2, y = (a[1] + b[1]) / 2;
        ln(l, [Math.min(a[0], b[0]) - 16, y], [Math.max(a[0], b[0]) + 16, y]);
      }
    },
    caboFrente: {
      criar(p, g) { return el('line', { class: 'b-cabo' }, g); },
      atualizar(l, J, p) { ln(l, p.de, [(J.punho[0] + J.punho2[0]) / 2, (J.punho[1] + J.punho2[1]) / 2]); }
    },
    rolo: {
      criar(p, g) {
        const gg = el('g', {}, g);
        return { alav: p.alavanca ? el('line', { class: 'b-alavanca' }, gg) : null, c: el('circle', { r: p.r || 6, class: 'b-rolo' }, gg) };
      },
      atualizar(o, J, p) {
        const a = J[p.seg[0]], b = J[p.seg[1]];
        const d = unit(sub(b, a)), nL = [d[1], -d[0]];
        const base = [lerp(a[0], b[0], p.f), lerp(a[1], b[1], p.f)];
        const k = (p.lado == null ? 1 : p.lado) * (p.dist || 8);
        const c = [base[0] + nL[0] * k, base[1] + nL[1] * k];
        o.c.setAttribute('cx', f1(c[0])); o.c.setAttribute('cy', f1(c[1]));
        if (o.alav) ln(o.alav, J[p.alavanca], c);
      }
    },
    plataforma: {
      criar(p, g) { return el('line', { class: 'b-plataforma' }, g); },
      atualizar(l, J, p) {
        const t = J.tornozelo, pt = J.ponta;
        const m = [(t[0] + pt[0]) / 2, (t[1] + pt[1]) / 2];
        const r = [Math.cos(p.trilho * D2R), Math.sin(p.trilho * D2R)];
        const c = [m[0] + r[0] * 5, m[1] + r[1] * 5];
        const q = [-r[1], r[0]];
        ln(l, soma(c, q, -p.len / 2), soma(c, q, p.len / 2));
      }
    }
  };

  /* ---------- corpo com volume ----------
     Cada parte do corpo é uma forma fechada em volta do osso. O perfil diz a
     largura de cada lado ao longo do osso: [t, frente, trás], com t = 0 no
     início e 1 no fim (pode passar um pouco para cobrir a articulação).
     "Frente" é a normal à esquerda do sentido do osso: para um membro
     apontando para baixo, é a frente do corpo. O tronco vai do ombro ao quadril. */
  const PERFIL = {
    coxa: [[-0.06, 8, 9.5], [0.25, 9.2, 9], [0.6, 7.6, 7.4], [0.9, 5.8, 5.8], [1.04, 5.4, 5.4]],
    perna: [[-0.04, 5.6, 5.6], [0.22, 4.8, 7.2], [0.55, 4, 5.2], [0.85, 3.2, 3.6], [1, 3.1, 3.3]],
    braco: [[-0.12, 6.4, 6.4], [0.18, 5.8, 6], [0.55, 5.3, 5.6], [0.85, 4.2, 4.3], [1.04, 4, 4]],
    antebraco: [[-0.04, 4.1, 4.1], [0.3, 4.7, 4.5], [0.7, 3.6, 3.4], [1, 2.9, 2.9]],
    tronco: [[-0.1, 6, 6.5], [0.12, 10.5, 10], [0.35, 10.5, 8.5], [0.62, 9.5, 7.2], [0.88, 9.2, 9.5], [1.1, 8, 9]],
    pescoco: [[0.05, 4.4, 4.4], [0.8, 3.9, 3.9]],
    pe: [[0, 3.6, 3.4], [0.3, 4.6, 3.3], [0.75, 2.8, 3.1], [1.05, 2, 2.4]],
    shortCoxa: [[-0.06, 8.9, 10.4], [0.25, 10.1, 9.9], [0.48, 9.2, 9]],
    shortTronco: [[0.72, 10.3, 8.2], [0.88, 10.1, 10.4], [1.1, 8.9, 9.9]]
  };
  const PERFIL_F = {
    coxa: [[-0.06, 8.6, 8.6], [0.25, 9, 9], [0.6, 7.4, 7.4], [0.9, 5.6, 5.6], [1.04, 5.2, 5.2]],
    perna: [[-0.04, 5.4, 5.4], [0.22, 5.9, 5.9], [0.55, 4.5, 4.5], [0.85, 3.4, 3.4], [1, 3.2, 3.2]],
    braco: [[-0.12, 6.6, 6.6], [0.18, 5.8, 5.8], [0.55, 5.2, 5.2], [0.85, 4.2, 4.2], [1.04, 4, 4]],
    antebraco: [[-0.04, 4.1, 4.1], [0.3, 4.6, 4.6], [0.7, 3.5, 3.5], [1, 2.9, 2.9]],
    shortCoxa: [[-0.06, 9.5, 9.5], [0.25, 9.9, 9.9], [0.45, 9.2, 9.2]]
  };

  const P2 = (p) => f1(p[0]) + ' ' + f1(p[1]);
  // Curva suave (Catmull-Rom) passando pelos pontos; o caminho já está em P[0]
  function curva(P) {
    let s = '';
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      s += ' C' + P2([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' +
        P2([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + P2(p2);
    }
    return s;
  }
  function curvaFechada(P) {
    const n = P.length;
    let s = 'M' + P2(P[0]);
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      s += ' C' + P2([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' +
        P2([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + P2(p2);
    }
    return s + 'Z';
  }
  function perfilEm(pf, t) {
    if (t <= pf[0][0]) return [pf[0][1], pf[0][2]];
    for (let i = 0; i < pf.length - 1; i++) {
      const a = pf[i], b = pf[i + 1];
      if (t <= b[0]) { const k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
    }
    const z = pf[pf.length - 1];
    return [z[1], z[2]];
  }
  function eixo(a, b) {
    const v = sub(b, a), len = Math.hypot(v[0], v[1]) || 1e-6, d = [v[0] / len, v[1] / len];
    return { a, d, n: [d[1], -d[0]], len };
  }
  const noEixo = (E, t, k) => [E.a[0] + E.d[0] * E.len * t + E.n[0] * k, E.a[1] + E.d[1] * E.len * t + E.n[1] * k];

  function forma(a, b, pf, op) {
    const E = eixo(a, b), z = pf.length - 1;
    const F = pf.map((q) => noEixo(E, q[0], q[1]));
    const T = pf.map((q) => noEixo(E, q[0], -q[2]));
    const r1 = (pf[z][1] + pf[z][2]) / 2, r0 = (pf[0][1] + pf[0][2]) / 2;
    let s = 'M' + P2(F[0]) + curva(F);
    s += op && op.fimReto ? ' L' + P2(T[z]) : ' A' + f1(r1) + ' ' + f1(r1) + ' 0 0 1 ' + P2(T[z]);
    s += curva(T.slice().reverse());
    return s + (op && op.inicioReto ? ' Z' : ' A' + f1(r0) + ' ' + f1(r0) + ' 0 0 1 ' + P2(F[0]) + ' Z');
  }

  /* Região de um músculo: metade do membro (lado +1 frente, -1 trás) ou o
     membro todo (lado 0), entre t0 e t1, afinando nas pontas como um ventre muscular. */
  function regiao(a, b, pf, lado, t0, t1) {
    const E = eixo(a, b), N = 6, fora = [], dentro = [];
    for (let i = 0; i <= N; i++) {
      const t = t0 + ((t1 - t0) * i) / N, r = perfilEm(pf, t);
      const k = 0.3 + 0.7 * Math.sin((Math.PI * i) / N);
      if (lado === 0) {
        fora.push(noEixo(E, t, (r[0] - 1) * k));
        dentro.push(noEixo(E, t, -(r[1] - 1) * k));
      } else {
        const rr = (lado > 0 ? r[0] : r[1]) - 1.1;
        fora.push(noEixo(E, t, lado * rr * (0.45 + 0.55 * k)));
        dentro.push(noEixo(E, t, lado * rr * 0.12));
      }
    }
    return 'M' + P2(fora[0]) + curva(fora) + ' L' + P2(dentro[N]) + curva(dentro.slice().reverse()) + ' Z';
  }

  function elipse(c, rx, ry) {
    const P = [];
    for (let a = 0; a < 360; a += 45) P.push([c[0] + rx * Math.sin(a * D2R), c[1] - ry * Math.cos(a * D2R)]);
    return curvaFechada(P);
  }

  // Cabeça de perfil: formato, cabelo, nariz e orelha, virada para onde o tronco aponta
  function cabecaLado(J) {
    const C = J.cabeca, u = unit(sub(C, J.pescoco));
    const dT = unit(sub(J.quadril, J.ombro)), frenteT = [dT[1], -dT[0]];
    let f = [-u[1], u[0]];
    if (f[0] * frenteT[0] + f[1] * frenteT[1] < 0) f = [-f[0], -f[1]];
    const pt = (th, k, du) => {
      const a = th * D2R;
      return [C[0] + u[0] * (10.5 * k * Math.cos(a) + (du || 0)) + f[0] * 9 * k * Math.sin(a), C[1] + u[1] * (10.5 * k * Math.cos(a) + (du || 0)) + f[1] * 9 * k * Math.sin(a)];
    };
    const contorno = [];
    for (let th = 0; th < 360; th += 30) contorno.push(pt(th, th > 100 && th < 170 ? 1.05 : 1));
    const ext = [], int = [];
    for (let th = 62; th >= -112; th -= 22) ext.push(pt(th, 1.08));
    for (let th = -112; th <= 62; th += 22) int.push(pt(th, 0.78, 2.4));
    const nb = (k, du) => [C[0] + f[0] * 9 * k + u[0] * du, C[1] + f[1] * 9 * k + u[1] * du];
    return {
      cabeca: curvaFechada(contorno),
      cabelo: 'M' + P2(ext[0]) + curva(ext) + ' L' + P2(int[0]) + curva(int) + ' Z',
      nariz: 'M' + P2(nb(0.95, 1.2)) + ' L' + P2(nb(1.25, -1.8)) + ' L' + P2(nb(0.96, -3.2)) + ' Z',
      orelha: [C[0] - f[0] * 1.2 - u[0] * 0.6, C[1] - f[1] * 1.2 - u[1] * 0.6]
    };
  }

  function cabecaFrente(J) {
    const C = J.cabeca;
    const pt = (th, k, du) => [C[0] + 8.8 * k * Math.sin(th * D2R), C[1] - 10.5 * k * Math.cos(th * D2R) - (du || 0)];
    const contorno = [];
    for (let th = 0; th < 360; th += 30) contorno.push(pt(th, th > 140 && th < 220 ? 0.93 : 1));
    const ext = [], int = [];
    for (let th = -78; th <= 78; th += 26) ext.push(pt(th, 1.08));
    for (let th = 78; th >= -78; th -= 26) int.push(pt(th, 0.8, 2.6));
    return {
      cabeca: curvaFechada(contorno),
      cabelo: 'M' + P2(ext[0]) + curva(ext) + ' L' + P2(int[0]) + curva(int) + ' Z',
      orelhas: [[C[0] + 8.6, C[1] + 1], [C[0] - 8.6, C[1] + 1]]
    };
  }

  function troncoFrente(J) {
    const S = J.ombroC, C = J.quadril, cx = S[0];
    const W = [lerp(S[0], C[0], 0.7), lerp(S[1], C[1], 0.7)];
    const P = (o, dx, dy) => [o[0] + dx, o[1] + dy];
    const dir = [P(S, 6, -6), P(S, 14, -3.5), P(S, 20, 1.5), P(S, 18.5, 12), P(W, 12.5, 0), P(C, 14.5, 1), P(C, 10, 8)];
    const esq = dir.map((p) => [2 * cx - p[0], p[1]]).reverse();
    return curvaFechada([P(S, 0, -7)].concat(dir, [P(C, 0, 9.5)], esq));
  }
  function shortFrente(J) {
    const C = J.quadril;
    const pts = [[C[0] + 14.2, C[1] - 7], [C[0] + 15.8, C[1] + 2], [C[0] + 11, C[1] + 10], [C[0], C[1] + 11], [C[0] - 11, C[1] + 10], [C[0] - 15.8, C[1] + 2], [C[0] - 14.2, C[1] - 7]];
    return 'M' + P2(pts[0]) + curva(pts) + ' Z';
  }

  let contador = 0;

  // Instâncias rodando, num único requestAnimationFrame
  const ativos = new Set();
  let raf = null;
  function laco(ts) {
    ativos.forEach((b) => b.passo(ts));
    raf = ativos.size ? requestAnimationFrame(laco) : null;
  }
  let observador = null;
  function obs() {
    if (observador || !('IntersectionObserver' in global)) return observador;
    observador = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        const b = en.target.__boneco;
        if (!b) return;
        if (en.isIntersecting) { if (b.querRodar) b.iniciar(); } else b.parar(true);
      });
    }, { rootMargin: '80px' });
    return observador;
  }

  class Boneco {
    constructor(alvo, ex, op) {
      this.ex = ex;
      this.an = ex.anim;
      this.op = op || {};
      this.vista = this.an.vista || 'lado';
      this.vel = this.op.velocidade || 1;
      this.t = 0; this.ult = null; this.fase = -1; this.rodando = false; this.querRodar = false;
      this.poses = {};
      for (const nome in this.an.poses) this.poses[nome] = normalizar(this.an.poses[nome], this.vista);
      const vb = this.op.enquadrar === false ? (this.an.vb || [0, 0, 240, 200]) : this.enquadrar(this.op.proporcao || 1.2);
      this.svg = el('svg', {
        viewBox: vb.join(' '), class: 'boneco-svg', role: 'img',
        'aria-label': 'Animação: ' + ex.nome, preserveAspectRatio: 'xMidYMid meet'
      });
      alvo.appendChild(this.svg);
      this.svg.__boneco = this;
      this.linhaDoTempo();
      this.montar(vb);
      this.desenhar(this.poseEm(0).c);
    }

    /* Enquadra a cena: caixa que contém o corpo em todas as poses e o
       equipamento, com margem, na proporção pedida (largura/altura). */
    enquadrar(prop) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const add = (x, y, r) => { r = r || 0; x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
      const nomes = Object.keys(this.poses);
      const amostras = [];
      nomes.forEach((a, i) => {
        amostras.push(this.poses[a]);
        const b = this.poses[nomes[(i + 1) % nomes.length]];
        amostras.push(interpolar(this.poses[a], b, 0.5));
      });
      const props = this.an.props || [];
      amostras.forEach((c) => {
        const J = resolver(c);
        for (const k in J) {
          if (k[0] === '_' || !Array.isArray(J[k])) continue;
          add(J[k][0], J[k][1], k === 'cabeca' ? L.cabeca + 3 : 9);
        }
        props.forEach((p) => {
          if (p.t === 'anilha') { const b = J[p.em || 'punho'], o = p.off || [0, 0]; add(b[0] + o[0], b[1] + o[1], (p.r || 19) + 2); }
          if (p.t === 'halter') (p.em === 'ambos' ? ['punho', 'punho2'] : [p.em || 'punho']).forEach((k) => add(J[k][0], J[k][1], 14));
          if (p.t === 'plataforma') add((J.tornozelo[0] + J.ponta[0]) / 2, (J.tornozelo[1] + J.ponta[1]) / 2, p.len / 2 + 4);
          if (p.t === 'barraFrente') { add(Math.min(J.punho[0], J.punho2[0]) - 18, J.punho[1]); add(Math.max(J.punho[0], J.punho2[0]) + 18, J.punho[1]); }
        });
      });
      props.forEach((p) => {
        if (p.t === 'banco' || p.t === 'caixa' || p.t === 'degrau') { add(p.x, p.y); add(p.x + p.w, p.y); }
        if (p.t === 'linha') p.pts.forEach((q) => add(q[0], q[1]));
        if (p.t === 'estofado' || p.t === 'trilho') { add(p.a[0], p.a[1]); add(p.b[0], p.b[1]); }
        if (p.t === 'polia') add(p.x, p.y, 6);
        if (p.t === 'cabo' || p.t === 'caboFrente') add(p.de[0], p.de[1], 6);
        if (p.t === 'barraFixa') { add(p.x1, p.y); add(p.x2, p.y); }
        if (p.t === 'esteira') { add(p.x1, CHAO); add(p.x2 + 10, p.yc || 104); }
      });
      if (this.an.chao !== false) add((x0 + x1) / 2, CHAO + 4);
      const m = 8;
      x0 -= m; y0 -= m; x1 += m; y1 += m;
      let w = x1 - x0, h = y1 - y0;
      if (w / h < prop) { const nw = h * prop; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / prop; y0 -= (nh - h) * 0.7; h = nh; }
      return [x0, y0, w, h].map((v) => Math.round(v * 10) / 10);
    }

    linhaDoTempo() {
      const seq = this.an.seq;
      this.seq = [];
      let t0 = 0, rot = '';
      seq.forEach((st, i) => {
        const de = i === 0 ? seq[seq.length - 1][0] : seq[i - 1][0];
        if (st[2]) rot = st[2];
        this.seq.push({ de, para: st[0], dur: st[1], rotulo: rot, ini: t0 });
        t0 += st[1];
      });
      if (!this.seq[0].rotulo) this.seq[0].rotulo = rot;
      this.total = t0;
    }

    poseEm(t) {
      const tt = ((t % this.total) + this.total) % this.total;
      let i = 0;
      while (i < this.seq.length - 1 && tt >= this.seq[i + 1].ini) i++;
      const s = this.seq[i];
      const u = s.dur > 0 ? Math.min(1, (tt - s.ini) / s.dur) : 1;
      return { i, c: interpolar(this.poses[s.de], this.poses[s.para], suave(u)) };
    }

    montar(vb) {
      const s = this.svg, an = this.an, fr = this.vista === 'frente';
      const id = 'bn' + (++contador);
      const defs = el('defs', {}, s);
      const gr = el('linearGradient', { id: id + 'p', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      [['0', '#f6f8fb'], ['0.55', '#d4dbe3'], ['1', '#a4aebb']].forEach((o) => el('stop', { offset: o[0], 'stop-color': o[1] }, gr));
      const pele = 'url(#' + id + 'p)';
      const gEst = el('g', { class: 'b-equip' }, s);
      if (an.chao !== false) el('line', { x1: vb[0] - 400, y1: CHAO, x2: vb[0] + vb[2] + 400, y2: CHAO, class: 'b-chao' }, gEst);
      (an.props || []).forEach((p) => { if (!DIN[p.t]) desenharEstatico(p, gEst); });
      const gTras = el('g', {}, s);
      const g = (cls) => el('g', cls ? { class: cls } : {}, s);
      const G = fr
        ? { pernas: g(), pernasM: g('b-musc'), tronco: g(), troncoM: g('b-musc'), cabeca: g(), bracos: g(), bracosM: g('b-musc') }
        : { longeP: g('b-longe'), longeB: g('b-longe'), tronco: g(), troncoM: g('b-musc'), cabeca: g(), pertoP: g(), pertoPM: g('b-musc'), pertoB: g(), pertoBM: g('b-musc') };
      if (!fr) { G.longePM = el('g', { class: 'b-musc' }, G.longeP); G.longeBM = el('g', { class: 'b-musc' }, G.longeB); }
      const gFrente = el('g', {}, s);
      const parte = (pai, cls) => { const e = el('path', { class: cls }, pai); if (cls === 'b-pele') e.setAttribute('fill', pele); return e; };
      const P = (this.p = {});
      const perna = (pai, s2) => {
        P['coxa' + s2] = parte(pai, 'b-pele'); P['short' + s2] = parte(pai, 'b-short');
        P['perna' + s2] = parte(pai, 'b-pele'); P['pe' + s2] = parte(pai, fr ? 'b-tenis' : 'b-tenis');
        if (!fr) P['sola' + s2] = parte(pai, 'b-sola');
      };
      const braco = (pai, s2) => {
        P['braco' + s2] = parte(pai, 'b-pele'); P['antebraco' + s2] = parte(pai, 'b-pele');
        P['mao' + s2] = el('circle', { r: 4, class: 'b-pele', fill: pele }, pai);
      };
      if (fr) {
        perna(G.pernas, '2'); perna(G.pernas, '');
        P.tronco = parte(G.tronco, 'b-pele'); P.shortQ = parte(G.tronco, 'b-short');
        P.pescoco = parte(G.cabeca, 'b-pele');
        P.orelha = el('circle', { r: 2.4, class: 'b-pele', fill: pele }, G.cabeca);
        P.orelha2 = el('circle', { r: 2.4, class: 'b-pele', fill: pele }, G.cabeca);
        P.cabeca = parte(G.cabeca, 'b-pele'); P.cabelo = parte(G.cabeca, 'b-cabelo');
        braco(G.bracos, '2'); braco(G.bracos, '');
      } else {
        perna(G.longeP, '2'); braco(G.longeB, '2');
        G.longeP.appendChild(G.longePM); G.longeB.appendChild(G.longeBM);
        P.tronco = parte(G.tronco, 'b-pele'); P.shortQ = parte(G.tronco, 'b-short');
        P.pescoco = parte(G.cabeca, 'b-pele'); P.cabeca = parte(G.cabeca, 'b-pele');
        P.nariz = parte(G.cabeca, 'b-pele'); P.cabelo = parte(G.cabeca, 'b-cabelo');
        P.orelha = el('circle', { r: 2.3, class: 'b-pele', fill: pele }, G.cabeca);
        perna(G.pertoP, ''); braco(G.pertoB, '');
      }
      this.G = G;
      this.montarMusculos(an.foco || this.ex.foco || []);
      this.din = (an.props || []).filter((p) => DIN[p.t]).map((p) => ({
        p, o: DIN[p.t].criar(p, (p.t === 'cabo' || p.t === 'caboFrente') ? gTras : gFrente)
      }));
    }

    /* Cada músculo-alvo vira uma ou mais regiões coloridas sobre o corpo. */
    montarMusculos(lista) {
      const G = this.G, fr = this.vista === 'frente';
      const M = (this.musc = []);
      const add = (pai, fn, cls) => M.push({ e: el('path', { class: cls || 'b-musc-f' }, pai), fn });
      const lados = (fn, paiPerto, paiLonge) => {
        add(paiLonge, (J) => fn(J, '2'));
        add(paiPerto, (J) => fn(J, ''));
      };
      const raiz = (J, s) => (fr ? J['ombro' + s] : J.ombro);
      const quadrilDe = (J, s) => (fr ? J['quadrilA' + s] : J.quadril);
      const PF = fr ? PERFIL_F : PERFIL;
      const pernaM = fr ? [G.pernasM, G.pernasM] : [G.pertoPM, G.longePM];
      const bracoM = fr ? [G.bracosM, G.bracosM] : [G.pertoBM, G.longeBM];
      lista.forEach((nome) => {
        switch (nome) {
          case 'quadriceps':
            lados((J, s) => regiao(quadrilDe(J, s), J['joelho' + s], PF.coxa, fr ? 0 : 1, 0.12, 0.86), pernaM[0], pernaM[1]); break;
          case 'posterior':
            if (!fr) lados((J, s) => regiao(J.quadril, J['joelho' + s], PERFIL.coxa, -1, 0.16, 0.88), pernaM[0], pernaM[1]); break;
          case 'panturrilha':
            lados((J, s) => regiao(J['joelho' + s], J['tornozelo' + s], PF.perna, fr ? 0 : -1, 0.06, 0.58), pernaM[0], pernaM[1]); break;
          case 'biceps':
            lados((J, s) => regiao(raiz(J, s), J['cotovelo' + s], PF.braco, fr ? 0 : 1, 0.24, 0.86), bracoM[0], bracoM[1]); break;
          case 'triceps':
            lados((J, s) => regiao(raiz(J, s), J['cotovelo' + s], PF.braco, fr ? 0 : -1, 0.16, 0.86), bracoM[0], bracoM[1]); break;
          case 'antebraco':
            lados((J, s) => regiao(J['cotovelo' + s], J['punho' + s], PF.antebraco, 0, 0.08, 0.6), bracoM[0], bracoM[1]); break;
          case 'ombros':
            lados((J, s) => regiao(raiz(J, s), J['cotovelo' + s], PF.braco, 0, -0.12, 0.3), bracoM[0], bracoM[1]); break;
          case 'peito':
            if (fr) {
              add(G.troncoM, (J) => elipse([J.ombroC[0] + 8.5, J.ombroC[1] + 9], 7.4, 5.2));
              add(G.troncoM, (J) => elipse([J.ombroC[0] - 8.5, J.ombroC[1] + 9], 7.4, 5.2));
            } else add(G.troncoM, (J) => regiao(J.ombro, J.quadril, PERFIL.tronco, 1, 0.03, 0.4));
            break;
          case 'abdomen':
            if (fr) add(G.troncoM, (J) => { const S = J.ombroC, C = J.quadril; return curvaFechada([[S[0] - 5, S[1] + 18], [S[0] + 5, S[1] + 18], [C[0] + 6, C[1] - 12], [C[0], C[1] - 7], [C[0] - 6, C[1] - 12]]); });
            else add(G.troncoM, (J) => regiao(J.ombro, J.quadril, PERFIL.tronco, 1, 0.44, 0.86));
            break;
          case 'costas':
            if (fr) {
              [1, -1].forEach((sg) => add(G.troncoM, (J) => {
                const S = J.ombroC, C = J.quadril, W = [lerp(S[0], C[0], 0.68), lerp(S[1], C[1], 0.68)];
                return curvaFechada([[S[0] + sg * 18.2, S[1] + 11], [W[0] + sg * 12.8, W[1]], [W[0] + sg * 9.5, W[1] - 2], [S[0] + sg * 13, S[1] + 13]]);
              }));
            } else add(G.troncoM, (J) => regiao(J.ombro, J.quadril, PERFIL.tronco, -1, 0, 0.5));
            break;
          case 'lombar':
            if (!fr) add(G.troncoM, (J) => regiao(J.ombro, J.quadril, PERFIL.tronco, -1, 0.52, 0.84));
            break;
          case 'gluteos':
            if (!fr) add(G.pertoPM, (J) => regiao(J.ombro, J.quadril, PERFIL.tronco, -1, 0.8, 1.1));
            break;
          default:
        }
      });
    }

    desenhar(c) {
      const J = resolver(c), P = this.p, fr = this.vista === 'frente';
      this.J = J;
      const d = (e, s) => e.setAttribute('d', s);
      const PF = fr ? PERFIL_F : PERFIL;
      ['', '2'].forEach((s) => {
        const q = fr ? J['quadrilA' + s] : J.quadril;
        d(P['coxa' + s], forma(q, J['joelho' + s], PF.coxa));
        d(P['short' + s], forma(q, J['joelho' + s], PF.shortCoxa, { fimReto: true }));
        d(P['perna' + s], forma(J['joelho' + s], J['tornozelo' + s], PF.perna));
        if (fr) {
          const t = J['tornozelo' + s], sg = s ? -1 : 1;
          d(P['pe' + s], elipse([t[0] + sg * 1.5, t[1] + 4.2], 5.4, 3.7));
        } else {
          const E = eixo(J['calcanhar' + s], J['ponta' + s]);
          d(P['pe' + s], forma(J['calcanhar' + s], J['ponta' + s], PERFIL.pe));
          d(P['sola' + s], 'M' + P2(noEixo(E, 0, -3.2)) + ' L' + P2(noEixo(E, 1, -2.3)));
        }
        const o = fr ? J['ombro' + s] : J.ombro;
        d(P['braco' + s], forma(o, J['cotovelo' + s], PF.braco));
        d(P['antebraco' + s], forma(J['cotovelo' + s], J['punho' + s], PF.antebraco));
        const da = unit(sub(J['punho' + s], J['cotovelo' + s]));
        P['mao' + s].setAttribute('cx', f1(J['punho' + s][0] + da[0] * 2.2));
        P['mao' + s].setAttribute('cy', f1(J['punho' + s][1] + da[1] * 2.2));
      });
      if (fr) {
        d(P.tronco, troncoFrente(J));
        d(P.shortQ, shortFrente(J));
        d(P.pescoco, forma(J.ombroC, J.cabeca, PERFIL.pescoco));
        const h = cabecaFrente(J);
        d(P.cabeca, h.cabeca); d(P.cabelo, h.cabelo);
        P.orelha.setAttribute('cx', f1(h.orelhas[0][0])); P.orelha.setAttribute('cy', f1(h.orelhas[0][1]));
        P.orelha2.setAttribute('cx', f1(h.orelhas[1][0])); P.orelha2.setAttribute('cy', f1(h.orelhas[1][1]));
      } else {
        d(P.tronco, forma(J.ombro, J.quadril, PERFIL.tronco));
        d(P.shortQ, forma(J.ombro, J.quadril, PERFIL.shortTronco, { inicioReto: true }));
        d(P.pescoco, forma(J.ombro, J.cabeca, PERFIL.pescoco));
        const h = cabecaLado(J);
        d(P.cabeca, h.cabeca); d(P.cabelo, h.cabelo); d(P.nariz, h.nariz);
        P.orelha.setAttribute('cx', f1(h.orelha[0])); P.orelha.setAttribute('cy', f1(h.orelha[1]));
      }
      this.musc.forEach((m) => d(m.e, m.fn(J)));
      this.din.forEach((x) => DIN[x.p.t].atualizar(x.o, J, x.p));
    }

    rotulo(i) { return this.seq[i] ? this.seq[i].rotulo : ''; }

    passo(ts) {
      if (this.ult == null) this.ult = ts;
      const dt = Math.min(0.1, (ts - this.ult) / 1000);
      this.ult = ts;
      this.t += dt * this.vel;
      const r = this.poseEm(this.t);
      this.desenhar(r.c);
      if (r.i !== this.fase) {
        this.fase = r.i;
        if (this.op.aoFase) this.op.aoFase(this.rotulo(r.i), r.i);
      }
    }

    iniciar() {
      this.querRodar = true;
      if (this.rodando) return;
      this.rodando = true; this.ult = null;
      ativos.add(this);
      if (!raf) raf = requestAnimationFrame(laco);
    }
    parar(temporario) {
      if (!temporario) this.querRodar = false;
      this.rodando = false;
      ativos.delete(this);
    }
    alternar() { if (this.rodando) this.parar(); else this.iniciar(); return this.rodando; }
    velocidade(v) { this.vel = v; }
    reiniciar() { this.t = 0; this.fase = -1; }
    /* Roda só quando estiver visível na tela (lista de exercícios). */
    quandoVisivel() {
      this.querRodar = true;
      const o = obs();
      if (o) o.observe(this.svg); else this.iniciar();
      return this;
    }
    destruir() {
      this.parar();
      if (observador) observador.unobserve(this.svg);
      this.svg.remove();
    }
  }

  Boneco.CHAO = CHAO;
  Boneco._interno = { normalizar, resolver, interpolar };
  global.Boneco = Boneco;
})(window);
