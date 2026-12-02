/* FOCO — programa.js
   Cálculos (IMC, gasto energético, proteína) e o gerador de treino dos 3 modos.
   As escolhas numéricas estão justificadas na tela "Ciência" (referencias.js). */
(function (global) {
  'use strict';

  const EX = global.EXERCICIOS_MAPA;

  /* Fator de atividade (PAL), faixas da FAO/OMS/UNU 2004:
     sedentário/leve 1,40–1,69 · ativo 1,70–1,99 · vigoroso 2,00–2,40 */
  const FATORES = [
    { v: 1.4, rotulo: 'Sedentário: trabalho sentado e quase não anda' },
    { v: 1.55, rotulo: 'Leve: trabalho sentado, mas anda ou treina algumas vezes por semana' },
    { v: 1.75, rotulo: 'Ativo: em pé ou andando boa parte do dia, ou treino quase diário' },
    { v: 2.0, rotulo: 'Muito ativo: trabalho braçal pesado ou treino intenso diário' }
  ];

  const EXPERIENCIA = [
    { v: 0, rotulo: 'Nunca treinei (ou parei há mais de 1 ano)' },
    { v: 1, rotulo: 'Menos de 6 meses de treino' },
    { v: 2, rotulo: 'De 6 meses a 2 anos' },
    { v: 3, rotulo: 'Mais de 2 anos' }
  ];

  const OBJETIVOS = [
    { v: 'perder', rotulo: 'Perder gordura' },
    { v: 'manter', rotulo: 'Manter o peso' },
    { v: 'ganhar', rotulo: 'Ganhar massa' }
  ];

  const PARQ = [
    'Algum médico já disse que você tem problema no coração ou pressão alta?',
    'Você sente dor no peito em repouso, nas atividades do dia a dia ou ao fazer exercício?',
    'Você perde o equilíbrio por tontura ou desmaiou nos últimos 12 meses?',
    'Você tem outra doença crônica diagnosticada (além de coração ou pressão alta)?',
    'Você toma remédio receitado para alguma doença crônica?',
    'Você tem (ou teve nos últimos 12 meses) problema em osso, articulação ou músculo que possa piorar com mais atividade física?',
    'Algum médico já disse que você só deve fazer atividade física com supervisão médica?'
  ];

  // Grupos musculares usados na contagem de séries semanais
  const GRUPOS = [
    ['quadriceps', 'Quadríceps'], ['posteriores', 'Posteriores'], ['gluteos', 'Glúteos'],
    ['peito', 'Peito'], ['costas', 'Costas'], ['ombros', 'Ombros'],
    ['biceps', 'Bíceps'], ['triceps', 'Tríceps'], ['panturrilha', 'Panturrilha'], ['core', 'Core']
  ];

  const it = (ex, s, r, d, p, extra) => Object.assign({ ex, s, r, d, p }, extra || {});

  const MODOS = {
    leve: {
      id: 'leve', nome: 'Treino Leve', curto: 'Leve',
      lema: 'Aprender os movimentos, criar o hábito e sair melhor do que entrou.',
      para: 'Quem está começando do zero, voltando de pausa longa, acima dos 65 anos ou com alguma restrição de saúde.',
      dias: [2, 3], reps: '12–15', rir: [3, 4], volume: [4, 6], descanso: '60–90 s',
      rotacao: ['A', 'B'],
      treinos: {
        A: { nome: 'Treino A', foco: 'Corpo inteiro', itens: [
          it('sentar-levantar', 2, [12, 15], 75, 1, { up: 'agachamento-goblet', upExp: 1 }),
          it('flexao-inclinada', 2, [10, 15], 75, 1),
          it('remada-baixa', 2, [12, 15], 75, 1),
          it('ponte-gluteo', 2, [12, 15], 60, 2),
          it('elevacao-lateral', 2, [12, 15], 60, 3),
          it('perdigueiro', 2, [6, 8], 45, 2)
        ] },
        B: { nome: 'Treino B', foco: 'Corpo inteiro', itens: [
          it('leg-press', 2, [12, 15], 75, 1),
          it('supino-halteres', 2, [12, 15], 75, 1),
          it('puxada-frente', 2, [12, 15], 75, 1),
          it('afundo', 2, [8, 10], 60, 2),
          it('panturrilha', 2, [12, 15], 45, 3),
          it('dead-bug', 2, [6, 8], 45, 2)
        ] }
      },
      cardioMeta: 150,
      cardio: {
        titulo: '150 min por semana de caminhada',
        texto: 'Some 30 min de caminhada em 5 dias da semana (pode ser em blocos de 10 min). Intensidade moderada: dá para conversar, mas não para cantar.',
        refs: ['oms', 'talk']
      }
    },
    saude: {
      id: 'saude', nome: 'Manter a Saúde', curto: 'Saúde',
      lema: 'O que a ciência recomenda para viver mais e melhor: força, cardio e constância.',
      para: 'Quem quer ficar forte e saudável, com 2 a 4 treinos por semana e sem passar o dia na academia.',
      dias: [2, 4], reps: '8–12', rir: [2, 3], volume: [6, 10], descanso: '90–120 s nos básicos, 60 s nos isolados',
      rotacao: ['A', 'B'],
      treinos: {
        A: { nome: 'Treino A', foco: 'Corpo inteiro', itens: [
          it('agachamento-goblet', 3, [8, 12], 105, 1, { up: 'agachamento-livre', upExp: 2 }),
          it('supino-halteres', 3, [8, 12], 105, 1),
          it('remada-unilateral', 3, [8, 12], 75, 1),
          it('terra-romeno', 2, [8, 12], 105, 2),
          it('elevacao-lateral', 2, [12, 15], 60, 3),
          it('prancha', 2, [20, 45], 45, 2, { t: 'tempo' })
        ] },
        B: { nome: 'Treino B', foco: 'Corpo inteiro', itens: [
          it('leg-press', 3, [10, 12], 105, 1),
          it('desenvolvimento', 3, [8, 12], 90, 1),
          it('puxada-frente', 3, [8, 12], 90, 1),
          it('elevacao-quadril', 2, [10, 12], 90, 2),
          it('rosca-direta', 2, [10, 15], 60, 3),
          it('triceps-polia', 2, [10, 15], 60, 3),
          it('dead-bug', 2, [6, 8], 45, 2)
        ] }
      },
      cardioMeta: 150,
      cardio: {
        titulo: '150–300 min por semana de cardio moderado',
        texto: 'Por exemplo: 30–45 min de caminhada rápida ou bike em 5 dias, ou 20 min depois de cada treino mais 2 caminhadas longas. Também vale 75–150 min de cardio vigoroso.',
        refs: ['oms', 'momma', 'talk']
      }
    },
    brutal: {
      id: 'brutal', nome: 'Foco Total — Brutalkill', curto: 'Brutalkill',
      lema: 'Volume alto, cargas pesadas e progressão semanal. Sem desculpa, com técnica.',
      para: 'Quem já tem alguma base (ou passa antes por 4 semanas de adaptação) e consegue treinar 4 a 5 vezes por semana.',
      dias: [4, 5], reps: '5–8 nos básicos, 8–20 nos acessórios', rir: [0, 2], volume: [10, 20], descanso: '2–3 min nos básicos, 60–90 s nos isolados',
      rotacao4: ['L1', 'U1', 'L2', 'U2'],
      rotacao5: ['L1', 'U1', 'L2', 'U2', 'D5'],
      treinos: {
        L1: { nome: 'Inferior 1', foco: 'Pernas — força', itens: [
          it('agachamento-livre', 4, [5, 8], 180, 1),
          it('terra-romeno', 3, [6, 10], 150, 1),
          it('leg-press', 3, [10, 12], 120, 2),
          it('mesa-flexora', 3, [10, 15], 75, 2),
          it('panturrilha', 4, [10, 15], 60, 3),
          it('prancha', 3, [30, 60], 45, 3, { t: 'tempo' })
        ] },
        U1: { nome: 'Superior 1', foco: 'Peito, costas e ombros — força', itens: [
          it('supino-reto', 4, [5, 8], 180, 1),
          it('remada-curvada', 4, [6, 10], 150, 1),
          it('desenvolvimento', 3, [8, 10], 120, 2),
          it('puxada-frente', 3, [8, 12], 105, 2),
          it('rosca-direta', 3, [10, 12], 60, 3),
          it('triceps-polia', 3, [10, 12], 60, 3)
        ] },
        L2: { nome: 'Inferior 2', foco: 'Pernas — volume', itens: [
          it('levantamento-terra', 3, [4, 6], 180, 1),
          it('agachamento-bulgaro', 3, [8, 12], 90, 1),
          it('elevacao-quadril', 3, [8, 12], 105, 2),
          it('cadeira-extensora', 3, [12, 15], 60, 2),
          it('mesa-flexora', 3, [12, 15], 60, 3),
          it('panturrilha', 3, [12, 15], 60, 3),
          it('dead-bug', 2, [8, 10], 45, 3)
        ] },
        U2: { nome: 'Superior 2', foco: 'Peito, costas e braços — volume', itens: [
          it('supino-halteres', 4, [8, 12], 120, 1),
          it('barra-fixa', 3, [6, 10], 120, 1),
          it('remada-unilateral', 3, [10, 12], 75, 2),
          it('elevacao-lateral', 4, [12, 20], 60, 2),
          it('flexao', 2, [8, 20], 75, 3),
          it('rosca-direta', 3, [12, 15], 60, 3),
          it('triceps-polia', 3, [12, 15], 60, 3)
        ] },
        D5: { nome: 'Dia 5', foco: 'Ombros, braços e condicionamento', itens: [
          it('desenvolvimento', 3, [10, 12], 90, 1),
          it('elevacao-lateral', 4, [15, 20], 60, 1),
          it('remada-baixa', 3, [10, 12], 75, 1),
          it('rosca-direta', 3, [10, 12], 60, 2),
          it('triceps-polia', 3, [10, 12], 60, 2),
          it('panturrilha', 3, [12, 15], 45, 3),
          it('prancha', 3, [45, 60], 45, 3, { t: 'tempo' })
        ], extra: 'Finalize com HIIT na bike: 8 tiros de 30 s forte com 90 s leve.' }
      },
      cardioMeta: 75,
      cardio: {
        titulo: '75 min por semana de cardio vigoroso',
        texto: 'O mínimo da OMS para cardio vigoroso: por exemplo, 3 HIIT de 25 min na bike (8–10 tiros de 30 s forte com 90 s leve, mais aquecimento e volta à calma), depois dos treinos de superiores ou em dias separados, nunca logo antes do treino de pernas. Nos outros dias, caminhe: 8–10 mil passos por dia.',
        refs: ['wilson', 'passos', 'oms']
      }
    }
  };

  /* ---------- cálculos ---------- */
  const r1 = (n) => Math.round(n * 10) / 10;

  function imc(p) { const h = p.altura / 100; return p.peso / (h * h); }
  function classeImc(v) {
    if (v < 18.5) return { rotulo: 'Abaixo do peso', nivel: 'alerta' };
    if (v < 25) return { rotulo: 'Peso adequado', nivel: 'ok' };
    if (v < 30) return { rotulo: 'Sobrepeso', nivel: 'alerta' };
    return { rotulo: 'Obesidade', nivel: 'perigo' };
  }
  function tmb(p) { return 10 * p.peso + 6.25 * p.altura - 5 * p.idade + (p.sexo === 'f' ? -161 : 5); }

  function nutricao(p) {
    const basal = tmb(p);
    const gasto = basal * (p.fator || 1.55);
    let meta = gasto;
    if (p.objetivo === 'perder') meta = Math.max(gasto * 0.8, basal);
    if (p.objetivo === 'ganhar') meta = gasto * 1.1;
    const i = imc(p);
    const h = p.altura / 100;
    const pesoRef = i > 30 ? 25 * h * h : p.peso;
    const gkg = p.objetivo === 'perder' ? 2.0 : 1.6;
    const faixa = p.objetivo === 'perder' ? [1.8, 2.2] : [1.6, 2.2];
    const ritmo = p.objetivo === 'perder' ? [0.005, 0.01] : p.objetivo === 'ganhar' ? [0.0025, 0.005] : null;
    return {
      tmb: Math.round(basal), gasto: Math.round(gasto), meta: Math.round(meta / 10) * 10,
      proteina: Math.round(pesoRef * gkg), faixa: faixa.map((f) => Math.round(pesoRef * f)),
      porRefeicao: Math.round(pesoRef * 0.4), pesoRef: r1(pesoRef), ajustado: i > 30,
      ritmoKg: ritmo ? ritmo.map((x) => r1(p.peso * x)) : null,
      gordura: [Math.round((meta * 0.2) / 9), Math.round((meta * 0.35) / 9)]
    };
  }

  function rce(p) { return p.cintura ? p.cintura / p.altura : null; }

  function parqSim(p) { return !!(p && p.parq && p.parq.some(Boolean)) || !!(p && p.gestante); }

  function recomendar(p) {
    const restr = parqSim(p) && !p.liberado;
    const nd = (p.diasSemana || []).length;
    if (restr) return { modo: 'leve', motivo: 'Você marcou "sim" em alguma pergunta de saúde. Comece pelo Leve e converse com um médico antes de aumentar a intensidade.' };
    if (p.idade >= 65) return { modo: p.experiencia >= 2 ? 'saude' : 'leve', motivo: 'Acima dos 65 anos a OMS recomenda força com equilíbrio. Comece controlado e evolua.' };
    if (p.experiencia === 0 && nd <= 2) return { modo: 'leve', motivo: 'Começando do zero e com 2 dias livres, o Leve cria o hábito sem dor exagerada.' };
    if (nd >= 4 && p.experiencia >= 1) return { modo: 'brutal', motivo: 'Você tem base e 4 ou mais dias livres: dá para encarar o Brutalkill.' };
    if (nd >= 4 && p.experiencia === 0) return { modo: 'saude', motivo: 'Mesmo com 4 dias livres, nas primeiras semanas o Saúde ensina a técnica. Depois você pode subir para o Brutalkill (ele já começa com 4 semanas de adaptação).' };
    return { modo: 'saude', motivo: 'Equilíbrio entre resultado e tempo: 2 a 4 treinos de corpo inteiro por semana.' };
  }

  function bloqueado(modo, p) {
    if (modo !== 'brutal') return null;
    if (parqSim(p) && !p.liberado) return 'Liberado só depois de avaliação médica (você marcou "sim" no questionário de saúde).';
    if ((p.diasSemana || []).length < 4) return 'Precisa de pelo menos 4 dias por semana. Ajuste seus dias no perfil.';
    return null;
  }

  /* ---------- fase, semana e nível ---------- */
  function sessoesNoModo(S) {
    return S.sessoes.filter((s) => s.modo === S.modo && (!S.inicioModo || s.data >= S.inicioModo));
  }

  function porSemana(S) {
    const m = MODOS[S.modo];
    const n = (S.perfil.diasSemana || []).length || m.dias[0];
    return Math.min(m.dias[1], Math.max(m.dias[0], n));
  }

  function rotacao(S) {
    const m = MODOS[S.modo];
    if (S.modo === 'brutal') return porSemana(S) >= 5 ? m.rotacao5 : m.rotacao4;
    return m.rotacao;
  }

  function nivelMax(exp, semana) {
    if (exp >= 2) return 3;
    if (exp === 1) return semana <= 4 ? 2 : 3;
    return semana <= 4 ? 1 : semana <= 12 ? 2 : 3;
  }

  function fase(S) {
    const feitas = sessoesNoModo(S).length;
    const ps = porSemana(S);
    const semana = Math.floor(feitas / ps) + 1;
    const exp = S.perfil.experiencia;
    const f = { semana, feitas, porSemana: ps, deload: false, adaptacao: false, rir: MODOS[S.modo].rir.slice(), texto: '' };
    if (S.modo === 'leve') {
      f.texto = 'Semana ' + semana + ' · aprender e criar o hábito';
    } else if (S.modo === 'saude') {
      f.texto = 'Semana ' + semana + ' · constância e progressão';
    } else {
      const adapt = exp <= 1 ? 4 : 0;
      if (semana <= adapt) {
        f.adaptacao = true;
        f.rir = [2, 3];
        f.texto = 'Adaptação · semana ' + semana + ' de ' + adapt;
      } else {
        const k = (semana - adapt - 1) % 5;
        const ciclo = Math.floor((semana - adapt - 1) / 5) + 1;
        f.cicloSemana = k + 1;
        f.ciclo = ciclo;
        f.rir = [[2, 3], [2, 2], [1, 2], [0, 1], [4, 4]][k];
        f.deload = k === 4;
        f.texto = f.deload ? 'Ciclo ' + ciclo + ' · semana 5 de 5 · semana leve (deload)' : 'Ciclo ' + ciclo + ' · semana ' + (k + 1) + ' de 5';
      }
    }
    return f;
  }

  /* ---------- montagem do treino ---------- */
  function trabalhoSeg(item, ex) {
    if (item.t === 'tempo') return (item.r[0] + item.r[1]) / 2;
    const reps = (item.r[0] + item.r[1]) / 2;
    return reps * 3.5 * (ex.lado ? 2 : 1);
  }

  function estimarMin(itens) {
    let s = 7 * 60;
    itens.forEach((x) => { s += x.series * (trabalhoSeg(x, x.ex) + x.descanso) + 40; });
    return Math.round(s / 60);
  }

  function escolherExercicio(item, S, semana) {
    const exp = S.perfil.experiencia;
    let id = item.ex;
    if (item.up && exp >= (item.upExp || 2)) id = item.up;
    if (item.up && item.upExp === 1 && exp === 0 && semana >= 5) id = item.up;
    if (S.trocas && S.trocas[id] && EX[S.trocas[id]]) return EX[S.trocas[id]]; // escolha do usuário vale
    const max = nivelMax(exp, semana);
    let ex = EX[id];
    let guarda = 0;
    while (ex && ex.nivel > max && ex.alt && guarda++ < 4) ex = EX[ex.alt];
    return ex;
  }

  function montarTreino(S, chave, faseAtual) {
    const m = MODOS[S.modo];
    const f = faseAtual || fase(S);
    const t = m.treinos[chave];
    let itens = t.itens.map((item) => {
      const ex = escolherExercicio(item, S, f.semana);
      let series = item.s;
      if (f.adaptacao) series = Math.min(series, ex.tipo === 'composto' ? 3 : 2);
      if (f.deload) series = Math.max(1, Math.ceil(series / 2));
      let rir = f.rir.slice();
      if (S.modo === 'brutal' && !f.deload && !f.adaptacao && ex.tipo === 'composto' && rir[0] < 1) rir = [1, 1];
      if (ex.tipo === 'core' || ex.tempo) rir = null;
      return {
        ex, exId: ex.id, original: item.ex, series, r: item.r.slice(), t: item.t || (ex.tempo ? 'tempo' : 'reps'),
        lado: !!ex.lado, descanso: item.d, p: item.p, rir
      };
    });
    const limite = S.perfil.duracao || 60;
    const cortados = [];
    const est = () => estimarMin(itens);
    for (let p = 3; p >= 2 && est() > limite; p--) {
      for (let i = itens.length - 1; i >= 0 && est() > limite && itens.length > 4; i--) {
        if (itens[i].p === p) cortados.push(itens.splice(i, 1)[0].ex.nome);
      }
      if (p === 3) itens.forEach((x) => { if (x.p >= 2 && x.series > 2 && est() > limite) x.series -= 1; });
    }
    return {
      chave, nome: t.nome, foco: t.foco, extra: t.extra || '', itens, cortados,
      estMin: est(), fase: f
    };
  }

  function proximo(S) {
    const rot = rotacao(S);
    const n = sessoesNoModo(S).length;
    return montarTreino(S, rot[n % rot.length]);
  }

  function todosTreinos(S) {
    const f = fase(S);
    return rotacao(S).filter((k, i, a) => a.indexOf(k) === i).map((k) => montarTreino(S, k, f));
  }

  /* Séries semanais por grupo muscular (principal = 1, secundário = 0,5) */
  function volumeSemanal(S) {
    const rot = rotacao(S), ps = porSemana(S), f = fase(S);
    const cont = {};
    GRUPOS.forEach(([k]) => { cont[k] = 0; });
    for (let i = 0; i < ps; i++) {
      const tr = montarTreino(S, rot[i % rot.length], f);
      tr.itens.forEach((x) => {
        for (const g in x.ex.vol) if (cont[g] != null) cont[g] += x.series * x.ex.vol[g];
      });
    }
    return GRUPOS.map(([k, nome]) => ({ id: k, nome, series: r1(cont[k]) }));
  }

  /* ---------- progressão (dupla progressão) ---------- */
  function historicoEx(S, exId) {
    const out = [];
    S.sessoes.forEach((s) => s.exercicios.forEach((e) => {
      if (e.id === exId && e.series.length) out.push({ data: s.data, series: e.series });
    }));
    return out.sort((a, b) => (a.data < b.data ? -1 : 1));
  }

  function e1rm(carga, reps) { return reps <= 0 || !carga ? 0 : carga * (1 + reps / 30); }

  function arred(x, passo) { return Math.round(x / passo) * passo; }

  function sugestao(S, item, deload) {
    const h = historicoEx(S, item.exId);
    const ex = item.ex;
    if (item.t === 'tempo') {
      if (!h.length) return { carga: null, texto: 'Segure ' + item.r[0] + '–' + item.r[1] + ' s com técnica perfeita.' };
      const ult = h[h.length - 1].series;
      const ok = ult.every((s) => s.reps >= item.r[1]);
      return { carga: null, texto: ok ? 'Bateu ' + item.r[1] + ' s em todas: aumente 10 s ou dificulte a posição.' : 'Tente passar de ' + Math.max.apply(null, ult.map((s) => s.reps)) + ' s.' };
    }
    if (!h.length) {
      return {
        carga: null,
        texto: ex.peso === 'corpo'
          ? 'Primeira vez: faça com técnica e pare com ' + (item.rir ? item.rir[0] + '–' + item.rir[1] : '2–3') + ' repetições sobrando.'
          : 'Primeira vez: comece leve. Ajuste a carga até terminar as reps com ' + (item.rir ? item.rir[0] + '–' + item.rir[1] : '2–3') + ' sobrando.'
      };
    }
    const ult = h[h.length - 1].series;
    const carga = Math.max.apply(null, ult.map((s) => s.carga || 0));
    const topo = ult.every((s) => s.reps >= item.r[1]);
    const abaixo = ult.some((s) => s.reps < item.r[0]);
    if (ex.peso === 'corpo' && !carga) {
      if (topo) return { carga: null, texto: 'Bateu ' + item.r[1] + ' reps em todas: hora de dificultar (veja "como progredir").' };
      return { carga: null, texto: 'Tente +1 repetição por série em relação à última vez.' };
    }
    if (deload) return { carga: arred(carga * 0.9, 0.5), texto: 'Semana leve: cerca de 10% menos carga e metade das séries.' };
    if (topo) {
      const passo = ex.equip.indexOf('halter') >= 0 ? 1 : 2.5;
      const inc = Math.max(passo, arred(carga * (ex.vol.quadriceps || ex.vol.posteriores || ex.vol.gluteos ? 0.05 : 0.025), passo));
      return { carga: arred(carga + inc, 0.5), texto: 'Bateu o topo das reps: suba para ' + fmtKg(arred(carga + inc, 0.5)) + ' e volte para ' + item.r[0] + ' reps.', subiu: true };
    }
    if (abaixo) return { carga, texto: 'Ficou abaixo de ' + item.r[0] + ' reps: mantenha ' + fmtKg(carga) + ' (ou reduza cerca de 5–10% se piorar).' };
    return { carga, texto: 'Mantenha ' + fmtKg(carga) + ' e tente +1 repetição por série.' };
  }

  function fmtKg(x) { return (Math.round(x * 10) / 10).toString().replace('.', ',') + ' kg'; }

  global.Programa = {
    MODOS, FATORES, EXPERIENCIA, OBJETIVOS, PARQ, GRUPOS,
    imc, classeImc, tmb, nutricao, rce, parqSim, recomendar, bloqueado,
    fase, porSemana, rotacao, proximo, montarTreino, todosTreinos, volumeSemanal,
    historicoEx, e1rm, sugestao, sessoesNoModo, fmtKg
  };
})(window);
