/* FOCO — app.js
   Telas, navegação, modo foco (treino guiado), registro e progresso.
   Dados ficam só no aparelho (localStorage). */
(function () {
  'use strict';

  const EXL = window.EXERCICIOS, EX = window.EXERCICIOS_MAPA, P = window.Programa, R = window.REFERENCIAS;
  const CHAVE = 'foco.v1', CHAVE_SESSAO = 'foco.sessao';
  const NOMES_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (n, d) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 1 : d });
  const pad = (n) => String(n).padStart(2, '0');

  const svg = (d, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  const ICO = {
    casa: svg('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    plano: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4"/>'),
    halter: svg('<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>'),
    grafico: svg('<path d="M4 20V11M10 20V5M16 20v-7M2 20h20"/>'),
    usuario: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
    seta: svg('<path d="M9 6l6 6-6 6"/>'),
    voltar: svg('<path d="M15 6l-6 6 6 6"/>'),
    check: svg('<path d="M5 12l5 5 9-10"/>'),
    alerta: svg('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
    play: svg('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'),
    pause: svg('<path d="M8 5v14M16 5v14"/>'),
    fechar: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    troca: svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
    trofeu: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>'),
    relogio: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
    ciencia: svg('<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3"/><path d="M7.5 15h9"/>'),
    fogo: svg('<path d="M12 22c4 0 7-3 7-7 0-5-5-8-6-13-2 3-3 5-3 7-1-1-2-2-2-4-2 2-3 5-3 7 0 5 3 10 7 10z"/>'),
    balanca: svg('<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8.5 10a4.5 4.5 0 0 1 7 0"/><path d="M12 10l1.6-2.2"/>'),
    pulso: svg('<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>'),
    celular: svg('<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>'),
    download: svg('<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'),
    upload: svg('<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>')
  };
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="var(--acento)"/><path d="M6.5 16h19" stroke="#0b0d10" stroke-width="2.6" stroke-linecap="round"/><rect x="8.5" y="10" width="4" height="12" rx="1.4" fill="#0b0d10"/><rect x="19.5" y="10" width="4" height="12" rx="1.4" fill="#0b0d10"/></svg>';

  /* ---------- datas ---------- */
  function isoDia(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function deISO(s) { const a = s.slice(0, 10).split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }
  function hojeISO() { return isoDia(new Date()); }
  function segundaDe(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function fmtData(s) { const d = deISO(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2); }
  function fmtDur(seg) { seg = Math.max(0, Math.round(seg)); return Math.floor(seg / 60) + ':' + pad(seg % 60); }
  function saudacao() { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }

  /* ---------- estado ---------- */
  function padrao() {
    return { versao: 1, perfil: null, modo: null, inicioModo: null, sessoes: [], pesos: [], cardio: [], trocas: {}, config: { som: true, vibrar: true, tela: true }, criado: new Date().toISOString() };
  }
  function carregar() {
    try {
      const j = JSON.parse(localStorage.getItem(CHAVE));
      if (j && j.versao) { const s = Object.assign(padrao(), j); s.config = Object.assign(padrao().config, j.config || {}); return s; }
    } catch (e) { /* dados corrompidos: começa do zero */ }
    return padrao();
  }
  let S = carregar();
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { toast('Não consegui salvar: armazenamento cheio ou bloqueado.'); }
  }

  /* ---------- utilidades de interface ---------- */
  let toastT = null;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function aviso(tipo, html) {
    const ic = tipo === 'info' ? ICO.info : ICO.alerta;
    return '<div class="aviso ' + tipo + '">' + ic + '<div>' + html + '</div></div>';
  }
  function seg(nome, ops, val, multi, lista) {
    return '<div class="seg' + (lista ? ' lista-op' : '') + '" role="' + (multi ? 'group' : 'radiogroup') + '">' + ops.map((o, i) => {
      const id = nome + '-' + i;
      const chk = multi ? (val || []).map(String).includes(String(o.v)) : String(val) === String(o.v);
      return '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + nome + '" id="' + id + '" value="' + esc(o.v) + '"' + (chk ? ' checked' : '') + '><label for="' + id + '">' + esc(o.rotulo) + '</label>';
    }).join('') + '</div>';
  }
  const valRadio = (nome) => { const e = $('input[name="' + nome + '"]:checked'); return e ? e.value : null; };
  const valCheck = (nome) => $$('input[name="' + nome + '"]:checked').map((e) => e.value);
  function descTexto(s) { return s >= 120 ? (s % 60 ? nf(s / 60) + ' min' : s / 60 + ' min') : s + ' s'; }
  function prescricao(x) {
    const reps = x.t === 'tempo' ? x.r[0] + '–' + x.r[1] + ' s' : x.r[0] + '–' + x.r[1] + (x.lado ? ' reps/lado' : ' reps');
    let t = x.series + ' × ' + reps;
    if (x.rir) t += ' · RIR ' + (x.rir[0] === x.rir[1] ? x.rir[0] : x.rir[0] + '–' + x.rir[1]);
    return t + ' · descanso ' + descTexto(x.descanso);
  }

  /* ---------- bonecos vivos (para limpar ao trocar de tela) ---------- */
  const vivos = new Set();
  function limparEm(el) {
    vivos.forEach((b) => { if (!el || el.contains(b.svg)) { b.destruir(); vivos.delete(b); } });
  }
  function miniBoneco(alvo, ex) {
    const b = new window.Boneco(alvo, ex, {});
    vivos.add(b);
    b.quandoVisivel();
    return b;
  }
  function palco(alvo, ex, op) {
    op = op || {};
    alvo.innerHTML = '<div class="palco"><span class="vista-tag">' + (ex.anim.vista === 'frente' ? 'Vista de frente' : 'Vista de lado') +
      '</span><div class="palco-svg"></div><div class="palco-controles"><div class="fase" aria-live="polite"></div>' +
      '<div class="linha-btns"><button type="button" class="btn btn-ico" data-a="vel" aria-label="Alternar câmera lenta">1×</button>' +
      '<button type="button" class="btn btn-ico" data-a="play" aria-label="Pausar animação">' + ICO.pause + '</button></div></div></div>';
    const faseEl = $('.fase', alvo);
    const b = new window.Boneco($('.palco-svg', alvo), ex, { aoFase: (t) => { faseEl.textContent = t; } });
    vivos.add(b);
    faseEl.textContent = b.rotulo(0);
    b.iniciar();
    $('[data-a="play"]', alvo).onclick = (e) => {
      const rodando = b.alternar();
      e.currentTarget.innerHTML = rodando ? ICO.pause : ICO.play;
      e.currentTarget.setAttribute('aria-label', rodando ? 'Pausar animação' : 'Continuar animação');
    };
    $('[data-a="vel"]', alvo).onclick = (e) => {
      const lento = b.vel === 1;
      b.velocidade(lento ? 0.5 : 1);
      e.currentTarget.textContent = lento ? '½×' : '1×';
    };
    if (op.semControles) $('.palco-controles', alvo).style.display = 'none';
    return b;
  }

  /* ---------- navegação ---------- */
  const main = $('#tela');
  const ROTAS = {
    inicio: telaInicio, perfil: telaPerfil, modo: telaModo, hoje: telaHoje, plano: telaPlano,
    exercicios: telaExercicios, progresso: telaProgresso, ajustes: telaAjustes, ciencia: telaCiencia
  };
  const ABAS = [['hoje', 'Hoje', ICO.casa], ['plano', 'Plano', ICO.plano], ['exercicios', 'Exercícios', ICO.halter], ['progresso', 'Progresso', ICO.grafico], ['ajustes', 'Perfil', ICO.usuario]];

  function montarCasca() {
    $('#topo').innerHTML = '<a class="marca" href="#hoje" aria-label="FOCO, início">' + LOGO + '<span>FOCO</span></a><a class="selo-modo" id="selo-modo" href="#plano"></a>';
    $('#abas').innerHTML = ABAS.map(([r, n, i]) => '<a href="#' + r + '" data-r="' + r + '">' + i + '<span>' + n + '</span></a>').join('');
  }

  function atualizarCasca(rota) {
    document.body.dataset.modo = S.modo || 'saude';
    const selo = $('#selo-modo');
    if (S.modo) { selo.textContent = P.MODOS[S.modo].curto; selo.hidden = false; } else selo.hidden = true;
    const semAbas = !S.perfil || !S.modo || ['inicio', 'perfil', 'modo'].includes(rota) && !(S.perfil && S.modo);
    document.body.classList.toggle('sem-abas', semAbas);
    $$('#abas a').forEach((a) => {
      if (a.dataset.r === rota) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  let rotaAtual = null;
  function navegar() {
    fecharModal();
    limparEm(main);
    let rota = location.hash.slice(1).split('?')[0] || 'hoje';
    if (!ROTAS[rota]) rota = 'hoje';
    if (!S.perfil && !['inicio', 'perfil', 'ciencia'].includes(rota)) rota = 'inicio';
    else if (S.perfil && !S.modo && !['modo', 'perfil', 'ciencia'].includes(rota)) rota = 'modo';
    rotaAtual = rota;
    atualizarCasca(rota);
    ROTAS[rota]();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  function ir(rota) { if (location.hash === '#' + rota) navegar(); else location.hash = rota; }

  /* =========================================================
     TELA: boas-vindas
     ========================================================= */
  function telaInicio() {
    if (S.perfil) return ir('hoje');
    main.innerHTML =
      '<section class="inicio-hero"><p class="rotulo">Seu treino, do jeito certo</p>' +
      '<h1>Treine com <em>foco</em>.<br>Guiado por ciência.</h1>' +
      '<div class="inicio-anim" id="hero-anim"></div>' +
      '<ul class="lista-check">' +
      ['Treino montado com seus dados e o seu tempo livre', 'Três modos: Leve, Manter a Saúde e Foco Total (Brutalkill)', 'Animação de cada exercício para você copiar o movimento', 'Cronômetro de descanso, registro de cargas e progressão automática', 'Tudo baseado em diretrizes e meta-análises, com as fontes no app']
        .map((t) => '<li>' + ICO.check + '<span>' + t + '</span></li>').join('') +
      '</ul><button class="btn btn-primario btn-grande" id="comecar">Montar meu treino</button>' +
      '<p class="mini" style="margin-top:14px">Seus dados ficam só neste aparelho. Este app não substitui avaliação médica nem o acompanhamento de um profissional de educação física (CREF).</p></section>';
    palco($('#hero-anim'), EX['agachamento-goblet']);
    $('#comecar').onclick = () => ir('perfil');
  }

  /* =========================================================
     TELA: perfil (assistente em 3 passos)
     ========================================================= */
  let rascunho = null, passoPerfil = 1;
  function perfilPadrao() {
    return { nome: '', sexo: 'm', idade: '', altura: '', peso: '', cintura: '', experiencia: 0, fator: 1.55, objetivo: 'manter', diasSemana: [1, 3, 5], horario: '19:00', local: '', duracao: 60, parq: [false, false, false, false, false, false, false], gestante: false, liberado: false };
  }
  function telaPerfil() {
    if (!rascunho) { rascunho = JSON.parse(JSON.stringify(S.perfil || perfilPadrao())); passoPerfil = 1; }
    const r = rascunho;
    const novo = !S.perfil;
    let h = '<p class="rotulo">' + (novo ? 'Passo ' + passoPerfil + ' de 3' : 'Editar perfil · passo ' + passoPerfil + ' de 3') + '</p>' +
      '<div class="passos-form">' + [1, 2, 3].map((i) => '<span class="' + (i <= passoPerfil ? 'on' : '') + '"></span>').join('') + '</div>';
    if (passoPerfil === 1) {
      h += '<h1>Sobre você</h1><p class="sub">Esses dados calculam seu gasto de energia e ajustam o treino.</p><form id="f" novalidate>' +
        '<div class="campo"><label for="nome">Como quer ser chamado? <span class="mini">(opcional)</span></label><input type="text" id="nome" maxlength="30" autocomplete="given-name" value="' + esc(r.nome) + '"></div>' +
        '<div class="campo"><span class="lab">Sexo biológico</span>' + seg('sexo', [{ v: 'm', rotulo: 'Masculino' }, { v: 'f', rotulo: 'Feminino' }], r.sexo) + '<p class="dica">Usado só na fórmula do metabolismo.</p></div>' +
        '<div class="grade2"><div class="campo"><label for="idade">Idade</label><input type="number" id="idade" inputmode="numeric" min="16" max="90" value="' + esc(r.idade) + '"></div>' +
        '<div class="campo"><label for="altura">Altura (cm)</label><input type="number" id="altura" inputmode="numeric" min="130" max="220" value="' + esc(r.altura) + '"></div></div>' +
        '<div class="grade2"><div class="campo"><label for="peso">Peso (kg)</label><input type="number" id="peso" inputmode="decimal" step="0.1" min="35" max="250" value="' + esc(r.peso) + '"></div>' +
        '<div class="campo"><label for="cintura">Cintura (cm) <span class="mini">(opcional)</span></label><input type="number" id="cintura" inputmode="decimal" step="0.5" min="50" max="200" value="' + esc(r.cintura) + '"><p class="dica">Na altura do umbigo, sem apertar.</p></div></div>' +
        '<div id="erro"></div><div class="linha-btns">' + (novo ? '' : '<button type="button" class="btn" id="cancelar">Cancelar</button>') + '<button class="btn btn-primario btn-grande" type="submit">Continuar</button></div></form>';
    } else if (passoPerfil === 2) {
      h += '<h1>Sua saúde</h1><p class="sub">As 7 perguntas gerais do PAR-Q+, o questionário internacional de prontidão para atividade física.</p><form id="f" novalidate><div class="parq">' +
        P.PARQ.map((q, i) => '<div class="parq-item"><p>' + esc(q) + '</p>' + seg('parq' + i, [{ v: 'n', rotulo: 'Não' }, { v: 's', rotulo: 'Sim' }], r.parq[i] ? 's' : 'n') + '</div>').join('') +
        (r.sexo === 'f' ? '<div class="parq-item"><p>Você está grávida ou teve bebê nos últimos 6 meses?</p>' + seg('gest', [{ v: 'n', rotulo: 'Não' }, { v: 's', rotulo: 'Sim' }], r.gestante ? 's' : 'n') + '</div>' : '') +
        '</div><div id="parq-alerta" style="margin-top:14px"></div><div id="erro"></div>' +
        '<div class="linha-btns" style="margin-top:14px"><button type="button" class="btn" id="voltar">Voltar</button><button class="btn btn-primario btn-grande" type="submit">Continuar</button></div></form>';
    } else {
      h += '<h1>Sua rotina</h1><p class="sub">Defina quando e onde vai treinar. Combinar isso antes aumenta muito a chance de cumprir.</p><form id="f" novalidate>' +
        '<div class="campo"><span class="lab">Experiência com musculação</span>' + seg('exp', P.EXPERIENCIA, r.experiencia, false, true) + '</div>' +
        '<div class="campo"><span class="lab">Objetivo</span>' + seg('obj', P.OBJETIVOS, r.objetivo) + '</div>' +
        '<div class="campo"><span class="lab">Dias que você vai treinar</span>' + seg('dias', ORDEM_SEMANA.map((d) => ({ v: d, rotulo: NOMES_DIA[d] })), r.diasSemana, true) + '<p class="dica">Leve: 2–3 dias · Saúde: 2–4 · Brutalkill: 4–5.</p></div>' +
        '<div class="grade2"><div class="campo"><label for="horario">Horário</label><input type="time" id="horario" value="' + esc(r.horario) + '"></div>' +
        '<div class="campo"><label for="duracao">Tempo por treino</label><select id="duracao">' + [30, 45, 60, 75, 90].map((m) => '<option value="' + m + '"' + (Number(r.duracao) === m ? ' selected' : '') + '>' + m + ' min</option>').join('') + '</select></div></div>' +
        '<div class="campo"><label for="local">Onde? <span class="mini">(nome da academia)</span></label><input type="text" id="local" maxlength="40" value="' + esc(r.local) + '" placeholder="Ex.: Academia do bairro"></div>' +
        '<div class="campo"><span class="lab">Seu dia a dia fora da academia</span>' + seg('fator', P.FATORES, r.fator, false, true) + '</div>' +
        '<div id="erro"></div><div class="linha-btns"><button type="button" class="btn" id="voltar">Voltar</button><button class="btn btn-primario btn-grande" type="submit">' + (novo ? 'Ver os modos' : 'Salvar') + '</button></div></form>';
    }
    main.innerHTML = h;
    const f = $('#f');
    const voltar = $('#voltar');
    if (voltar) voltar.onclick = () => { coletarPerfil(); passoPerfil--; telaPerfil(); window.scrollTo(0, 0); };
    const cancelar = $('#cancelar');
    if (cancelar) cancelar.onclick = () => { rascunho = null; ir('ajustes'); };
    if (passoPerfil === 2) {
      const atualizarAlerta = () => {
        coletarPerfil();
        const sim = rascunho.parq.some(Boolean) || rascunho.gestante;
        $('#parq-alerta').innerHTML = sim
          ? aviso('alerta', '<p><b>Procure um médico antes de aumentar a intensidade.</b> Você pode começar pelo modo Leve. O Brutalkill só fica disponível com liberação médica.</p>' +
            '<label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" id="liberado"' + (rascunho.liberado ? ' checked' : '') + ' style="width:22px;height:22px"> Já tenho liberação médica para treinar</label>')
          : '';
        const lib = $('#liberado');
        if (lib) lib.onchange = () => { rascunho.liberado = lib.checked; };
      };
      $$('input[type=radio]', f).forEach((i) => i.addEventListener('change', atualizarAlerta));
      atualizarAlerta();
    }
    f.onsubmit = (e) => {
      e.preventDefault();
      coletarPerfil();
      const erro = validarPerfil(passoPerfil);
      if (erro) { $('#erro').innerHTML = aviso('perigo', '<p>' + esc(erro) + '</p>'); return; }
      if (passoPerfil < 3) { passoPerfil++; telaPerfil(); window.scrollTo(0, 0); return; }
      const eraNovo = !S.perfil;
      const p = rascunho;
      S.perfil = {
        nome: p.nome.trim(), sexo: p.sexo, idade: Number(p.idade), altura: Number(p.altura), peso: Number(p.peso),
        cintura: p.cintura ? Number(p.cintura) : null, experiencia: Number(p.experiencia), fator: Number(p.fator), objetivo: p.objetivo,
        diasSemana: p.diasSemana.map(Number), horario: p.horario, local: p.local.trim(), duracao: Number(p.duracao),
        parq: p.parq.slice(), gestante: !!p.gestante, liberado: !!p.liberado
      };
      if (!S.pesos.length || S.pesos[S.pesos.length - 1].kg !== S.perfil.peso) S.pesos.push({ dia: hojeISO(), kg: S.perfil.peso });
      if (S.modo && P.bloqueado(S.modo, S.perfil)) { S.modo = null; }
      salvar();
      rascunho = null;
      if (eraNovo || !S.modo) ir('modo'); else { toast('Perfil salvo. Treino atualizado.'); ir('hoje'); }
    };
  }
  function coletarPerfil() {
    const r = rascunho;
    if (!r) return;
    if (passoPerfil === 1) {
      r.nome = $('#nome').value; r.sexo = valRadio('sexo') || 'm';
      r.idade = $('#idade').value; r.altura = $('#altura').value; r.peso = $('#peso').value; r.cintura = $('#cintura').value;
      if (r.sexo !== 'f') r.gestante = false;
    } else if (passoPerfil === 2) {
      r.parq = P.PARQ.map((q, i) => valRadio('parq' + i) === 's');
      if ($('input[name="gest"]')) r.gestante = valRadio('gest') === 's';
      if (!r.parq.some(Boolean) && !r.gestante) r.liberado = false;
    } else {
      r.experiencia = Number(valRadio('exp') || 0); r.objetivo = valRadio('obj') || 'manter';
      r.diasSemana = valCheck('dias').map(Number); r.horario = $('#horario').value; r.duracao = $('#duracao').value;
      r.local = $('#local').value; r.fator = Number(valRadio('fator') || 1.55);
    }
  }
  function validarPerfil(passo) {
    const r = rascunho;
    if (passo === 1) {
      const idade = Number(r.idade), alt = Number(r.altura), peso = Number(r.peso);
      if (!idade || idade < 16 || idade > 90) return 'Informe uma idade entre 16 e 90 anos. Abaixo de 16, treine com orientação de um profissional.';
      if (!alt || alt < 130 || alt > 220) return 'Informe a altura em centímetros (ex.: 175).';
      if (!peso || peso < 35 || peso > 250) return 'Informe o peso em kg (ex.: 78,5).';
      if (r.cintura && (Number(r.cintura) < 50 || Number(r.cintura) > 200)) return 'A cintura deve ficar entre 50 e 200 cm (ou deixe em branco).';
    }
    if (passo === 3) {
      if (r.diasSemana.length < 2) return 'Escolha pelo menos 2 dias por semana. A OMS recomenda força em 2 ou mais dias.';
      if (r.objetivo === 'perder') {
        const i = P.imc({ peso: Number(r.peso), altura: Number(r.altura) });
        if (i < 18.5) return 'Seu IMC está abaixo de 18,5. Perder peso não é indicado: escolha "Manter" ou "Ganhar massa".';
      }
    }
    return null;
  }

  /* =========================================================
     TELA: escolha do modo
     ========================================================= */
  function telaModo() {
    const p = S.perfil;
    const rec = P.recomendar(p);
    let escolhido = S.modo || (P.bloqueado(rec.modo, p) ? 'saude' : rec.modo);
    const fatos = (m) => '<div class="fatos"><div><b>' + m.dias[0] + '–' + m.dias[1] + '</b><span>dias/sem</span></div><div><b>' + m.reps.split(' ')[0] + '</b><span>reps</span></div><div><b>' + m.volume[0] + '–' + m.volume[1] + '</b><span>séries/músc.</span></div></div>';
    main.innerHTML = '<p class="rotulo">' + (S.modo ? 'Trocar de modo' : 'Último passo') + '</p><h1>Escolha o modo</h1>' +
      aviso('info', '<p><b>Recomendado para você: ' + esc(P.MODOS[rec.modo].nome) + '.</b> ' + esc(rec.motivo) + '</p>') +
      '<div class="modos">' + ['brutal', 'saude', 'leve'].map((k) => {
        const m = P.MODOS[k], trava = P.bloqueado(k, p);
        return '<button type="button" class="modo-cartao' + (trava ? ' travado' : '') + '" data-m="' + k + '" aria-pressed="' + (escolhido === k) + '"' + (trava ? ' aria-disabled="true"' : '') + '>' +
          (rec.modo === k ? '<span class="rec">Recomendado</span>' : '') +
          '<div class="nome">' + esc(m.nome) + '</div><p style="margin:6px 0 4px">' + esc(m.lema) + '</p><p class="mini" style="margin:0">' + esc(m.para) + '</p>' + fatos(m) +
          '<p class="mini" style="margin:10px 0 0">Esforço: RIR ' + m.rir[0] + '–' + m.rir[1] + ' · Descanso: ' + esc(m.descanso) + '</p>' +
          (trava ? '<p class="mini" style="margin:8px 0 0;color:var(--alerta)">' + esc(trava) + '</p>' : '') + '</button>';
      }).join('') + '</div>' +
      '<div style="margin-top:18px" class="linha-btns">' + (S.modo ? '<button class="btn" id="cancelar">Cancelar</button>' : '') + '<button class="btn btn-primario btn-grande" id="confirmar">Começar com este modo</button></div>' +
      '<p class="mini" style="margin-top:12px">Por que esses números? Veja <a href="#ciencia">a base científica</a>.</p>';
    const marcar = () => $$('.modo-cartao').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === escolhido)));
    $$('.modo-cartao').forEach((b) => {
      b.onclick = () => {
        const trava = P.bloqueado(b.dataset.m, p);
        if (trava) { toast(trava); return; }
        escolhido = b.dataset.m; marcar();
        document.body.dataset.modo = escolhido;
      };
    });
    document.body.dataset.modo = escolhido;
    const c = $('#cancelar');
    if (c) c.onclick = () => ir('plano');
    $('#confirmar').onclick = () => {
      if (S.modo && S.modo !== escolhido && P.sessoesNoModo(S).length && !confirm('Trocar de modo recomeça o ciclo na semana 1. Seu histórico de treinos continua salvo. Trocar?')) return;
      if (S.modo !== escolhido) { S.modo = escolhido; S.inicioModo = new Date().toISOString(); }
      salvar();
      ir('hoje');
    };
  }

  /* =========================================================
     TELA: hoje
     ========================================================= */
  const DICAS = [
    'Pare a série com as repetições de reserva pedidas (RIR). Chegar perto da falha é o que conta.',
    'Bateu o topo das repetições em todas as séries? Na próxima vez, suba a carga.',
    'Dormir 7 horas ou mais acelera a recuperação e melhora o foco.',
    'Divida a proteína em 4 refeições: cerca de 0,4 g por kg em cada uma.',
    'Faltou um dia? Tudo bem. Para o hábito, o que conta é voltar no próximo.',
    'Cardio moderado: dá para conversar, mas não para cantar.',
    'Aqueça 5 minutos antes de começar: o desempenho melhora.',
    'Anote cada série. Ver o progresso ajuda a manter o foco.',
    'Técnica antes de carga. Na dúvida, grave um vídeo de lado e compare com a animação.',
    'Nos exercícios pesados, descanse 2–3 minutos. Pressa aqui rouba repetições.',
    'Celular no modo foco: só cronômetro e registro durante o treino.'
  ];

  function sessoesDaSemana() {
    const ini = isoDia(segundaDe(new Date()));
    return S.sessoes.filter((s) => s.dia >= ini);
  }
  function habito() {
    const primeira = S.sessoes.length ? S.sessoes[0].dia : null;
    const dias = primeira ? Math.floor((deISO(hojeISO()) - deISO(primeira)) / 86400000) + 1 : 0;
    const alvo = S.modo ? P.porSemana(S) : 2;
    let seq = 0;
    let ini = segundaDe(new Date());
    const conta = (a, b) => S.sessoes.filter((s) => s.dia >= isoDia(a) && s.dia < isoDia(b)).length;
    const prox = (d) => { const x = new Date(d); x.setDate(x.getDate() + 7); return x; };
    if (conta(ini, prox(ini)) >= alvo) seq++;
    for (let i = 0; i < 260; i++) {
      const fim = ini; ini = new Date(ini); ini.setDate(ini.getDate() - 7);
      if (primeira && isoDia(fim) <= primeira) break;
      if (conta(ini, fim) >= alvo) seq++; else break;
    }
    return { dias, seq, alvo };
  }

  function sessaoPendente() {
    try { const j = JSON.parse(localStorage.getItem(CHAVE_SESSAO)); return j && j.modo === S.modo ? j : null; } catch (e) { return null; }
  }

  const DIA_LONGO = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function proximoDiaPlano() {
    const dias = S.perfil.diasSemana || [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      if (dias.includes(d.getDay())) return i === 1 ? 'amanhã' : DIA_LONGO[d.getDay()];
    }
    return '';
  }
  function cardioDaSemana() {
    const ini = isoDia(segundaDe(new Date()));
    return (S.cardio || []).filter((c) => c.dia >= ini).reduce((a, c) => a + c.min, 0);
  }
  function iniciarProximo() {
    localStorage.removeItem(CHAVE_SESSAO);
    abrirFoco(P.proximo(S).chave);
  }

  /* Tela inicial (hub): pensada para o celular, com uma ação principal por vez. */
  function telaHoje() {
    const p = S.perfil, m = P.MODOS[S.modo];
    const tr = P.proximo(S), f = tr.fase;
    const nut = P.nutricao(p);
    const pend = sessaoPendente();
    const feitas = sessoesDaSemana();
    const hab = habito();
    const hoje = hojeISO(), hojeD = new Date().getDay();
    const treinouHoje = S.sessoes.filter((s) => s.dia === hoje).pop();
    const diaDeTreino = p.diasSemana.includes(hojeD);
    const diasFeitos = new Set(feitas.map((s) => deISO(s.dia).getDay()));
    const diasCardio = new Set((S.cardio || []).filter((c) => c.dia >= isoDia(segundaDe(new Date()))).map((c) => deISO(c.dia).getDay()));
    const cardioMin = cardioDaSemana(), cardioMeta = m.cardioMeta;
    const proxDia = proximoDiaPlano();
    const data = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const ico = (i, px) => i.replace('<svg', '<svg style="width:' + (px || 18) + 'px;height:' + (px || 18) + 'px"');

    let h = '<div class="hub-topo"><div><p class="rotulo" style="margin:0">' + esc(saudacao()) + (p.nome ? ', ' + esc(p.nome) : '') + '</p>' +
      '<p class="hub-data">' + esc(data.charAt(0).toUpperCase() + data.slice(1)) + '</p></div></div>';
    if (P.parqSim(p) && !p.liberado) h += aviso('alerta', '<p>Você marcou "sim" no questionário de saúde. Procure um médico antes de aumentar a intensidade.</p>');

    // Cartão principal: muda conforme o momento do dia
    const minis = (itens) => '<div class="hero-minis">' + itens.slice(0, 4).map((x, k) =>
      '<button type="button" data-mini="' + k + '" aria-label="Ver ' + esc(x.ex.nome) + '"><div class="mini-anim"></div>' +
      (k === 3 && itens.length > 4 ? '<span class="mais">+' + (itens.length - 4) + '</span>' : '') + '</button>').join('') + '</div>';
    const metaTreino = '<div class="hero-meta"><span class="chip">' + ico(ICO.relogio, 15) + '≈ ' + tr.estMin + ' min</span><span class="chip">' + tr.itens.length + ' exercícios</span><span class="chip">' + tr.itens.reduce((a, x) => a + x.series, 0) + ' séries</span></div>';
    if (pend) {
      const feitasP = (pend.reg || []).reduce((a, r) => a + r.series.length, 0);
      h += '<section class="hero"><p class="rotulo">Treino em andamento</p><h2>' + esc(pend.nome) + '</h2>' +
        '<p class="sub">Começou às ' + new Date(pend.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + feitasP + ' séries feitas</p>' +
        '<button class="btn btn-primario btn-grande" id="continuar">' + ico(ICO.play, 20) + 'Continuar treino</button>' +
        '<button class="btn btn-fantasma" id="descartar" style="width:100%;margin-top:8px">Descartar este treino</button></section>';
    } else if (treinouHoje) {
      const n = treinouHoje.exercicios.reduce((a, e) => a + e.series.length, 0);
      h += '<section class="hero hero-feito"><div class="hero-ok">' + ico(ICO.check, 30) + '</div><p class="rotulo">Treino de hoje feito</p><h2>' + esc(treinouHoje.nome.split(' · ')[0]) + '</h2>' +
        '<p class="sub">' + treinouHoje.duracaoMin + ' min · ' + n + ' séries. Agora é recuperar: proteína, água e sono.</p>' +
        '<div class="hero-proximo">Próximo: <b>' + esc(tr.nome) + '</b> · ' + esc(tr.foco) + (proxDia ? ' · <b>' + esc(proxDia) + '</b>' : '') + '</div></section>';
    } else if (!diaDeTreino) {
      h += '<section class="hero hero-descanso"><p class="rotulo">Hoje é descanso</p><h2>Recuperar também faz crescer</h2>' +
        '<p class="sub">Uma caminhada leve de 20–30 min ajuda o cardio da semana sem atrapalhar o treino.</p>' +
        '<button class="btn btn-primario btn-grande" id="cardio-hero">' + ico(ICO.pulso, 20) + 'Registrar cardio</button>' +
        '<button class="btn btn-fantasma" id="treinar-mesmo" style="width:100%;margin-top:8px">Treinar mesmo assim: ' + esc(tr.nome) + '</button>' +
        (proxDia ? '<div class="hero-proximo">Próximo treino: <b>' + esc(proxDia) + '</b> · ' + esc(tr.nome) + '</div>' : '') + '</section>';
    } else {
      h += '<section class="hero"><p class="rotulo">Treino de hoje</p><h2>' + esc(tr.nome) + '</h2><p class="sub" style="margin:0">' + esc(tr.foco) + '</p>' +
        metaTreino + minis(tr.itens) +
        (f.deload ? '<p class="hero-nota">' + ico(ICO.info, 16) + 'Semana leve: metade das séries e cerca de 10% menos carga.</p>' : '') +
        (f.adaptacao ? '<p class="hero-nota">' + ico(ICO.info, 16) + 'Adaptação: menos séries para aprender a técnica.</p>' : '') +
        '<button class="btn btn-primario btn-grande" id="iniciar">' + ico(ICO.play, 20) + 'Começar treino</button>' +
        '<div class="hero-rodape"><span>' + esc(f.texto) + '</span><a href="#plano">Ver treino</a></div></section>';
    }

    // Semana + números rápidos
    const pctCardio = Math.min(100, Math.round((cardioMin / cardioMeta) * 100));
    const pctHab = Math.min(100, Math.round((hab.dias / 66) * 100));
    h += '<section class="cartao hub-semana"><div class="semana">' + ORDEM_SEMANA.map((d) => {
      const cls = ['dia', p.diasSemana.includes(d) ? 'plan' : '', diasFeitos.has(d) ? 'feito' : '', !diasFeitos.has(d) && diasCardio.has(d) ? 'cardio' : '', d === hojeD ? 'hoje' : ''].join(' ');
      const dentro = diasFeitos.has(d) ? ICO.check : diasCardio.has(d) ? ICO.pulso : '';
      return '<div class="' + cls + '"><div class="b">' + dentro + '</div><span>' + NOMES_DIA[d] + '</span></div>';
    }).join('') + '</div>' +
      '<div class="hub-stats">' +
      '<a class="hub-stat" href="#progresso"><span class="l">Treinos</span><span class="v">' + feitas.length + '<small>/' + P.porSemana(S) + '</small></span><span class="barra"><i style="width:' + Math.min(100, (feitas.length / P.porSemana(S)) * 100) + '%"></i></span></a>' +
      '<button type="button" class="hub-stat" id="stat-cardio"><span class="l">Cardio</span><span class="v">' + cardioMin + '<small>/' + cardioMeta + '</small></span><span class="barra"><i style="width:' + pctCardio + '%"></i></span></button>' +
      '<a class="hub-stat" href="#progresso"><span class="l">Sequência</span><span class="v">' + hab.seq + '<small> sem</small></span><span class="barra"><i style="width:' + pctHab + '%"></i></span></a>' +
      '</div><p class="mini hub-habito">' + ico(ICO.fogo, 14) + (hab.dias ? 'Hábito: dia ' + Math.min(hab.dias, 999) + (hab.dias <= 66 ? ' de 66' : ' · formado') : 'Hábito: o dia 1 de 66 começa no primeiro treino') + '</p></section>';

    // Ações rápidas
    h += '<div class="hub-acoes">' +
      '<button type="button" class="acao" id="acao-peso">' + ICO.balanca + '<b>Registrar peso</b><span>' + (S.pesos.length ? 'Último: ' + nf(S.pesos[S.pesos.length - 1].kg) + ' kg' : 'Pese-se de manhã') + '</span></button>' +
      '<button type="button" class="acao" id="acao-cardio">' + ICO.pulso + '<b>Registrar cardio</b><span>' + cardioMin + ' de ' + cardioMeta + ' min na semana</span></button>' +
      '</div>';

    // Instalar na tela inicial do celular
    if (podeInstalar()) {
      h += '<section class="cartao instalar"><div class="linha-info"><div>' + ico(ICO.celular, 26) + '</div><div style="flex:1"><b>Coloque o FOCO na tela inicial</b>' +
        '<p class="mini" style="margin:2px 0 0">' + (pedidoInstalar ? 'Abre como app, em tela cheia, e funciona sem internet.' : 'No Safari: toque em Compartilhar e depois em <b>Adicionar à Tela de Início</b>.') + '</p></div></div>' +
        '<div class="linha-btns" style="margin-top:12px">' + (pedidoInstalar ? '<button class="btn btn-primario" id="instalar">Instalar</button>' : '') + '<button class="btn" id="instalar-nao">' + (pedidoInstalar ? 'Agora não' : 'Entendi') + '</button></div></section>';
    }

    // Alimentação e dica
    h += '<a class="cartao linha-info hub-nutri" href="#plano"><div><p class="rotulo" style="margin:0">Alimentação de hoje</p>' +
      '<p style="margin:2px 0 0"><b class="num">' + nf(nut.meta, 0) + ' kcal</b> · <b class="num">' + nut.proteina + ' g</b> de proteína <span class="mini">(' + nut.porRefeicao + ' g por refeição)</span></p></div><span class="seta">' + ICO.seta + '</span></a>';
    const dica = DICAS[Math.floor(Date.now() / 86400000) % DICAS.length];
    h += '<section class="cartao"><p class="rotulo">Dica do dia</p><p style="margin:0">' + esc(dica) + '</p><p class="mini" style="margin:8px 0 0"><a href="#ciencia">De onde vem isso?</a></p></section>';
    main.innerHTML = h;

    // Ligações
    const ini = $('#iniciar');
    if (ini) ini.onclick = iniciarProximo;
    const mesmo = $('#treinar-mesmo');
    if (mesmo) mesmo.onclick = iniciarProximo;
    $$('[data-mini]').forEach((b) => {
      const x = tr.itens[Number(b.dataset.mini)];
      miniBoneco($('.mini-anim', b), x.ex);
      b.onclick = () => abrirExercicio(x.exId, { item: x, aoTrocar: navegar });
    });
    if (pend) {
      $('#continuar').onclick = () => abrirFoco(pend.chave, pend);
      $('#descartar').onclick = () => { if (confirm('Descartar o treino em andamento? As séries dele não serão salvas.')) { localStorage.removeItem(CHAVE_SESSAO); navegar(); } };
    }
    $('#acao-peso').onclick = abrirFolhaPeso;
    $('#acao-cardio').onclick = abrirFolhaCardio;
    $('#stat-cardio').onclick = abrirFolhaCardio;
    const ch = $('#cardio-hero');
    if (ch) ch.onclick = abrirFolhaCardio;
    const inst = $('#instalar');
    if (inst) inst.onclick = async () => {
      const ev = pedidoInstalar; pedidoInstalar = null;
      ev.prompt();
      try { await ev.userChoice; } catch (e) { /* ignora */ }
      navegar();
    };
    const naoInst = $('#instalar-nao');
    if (naoInst) naoInst.onclick = () => { S.config.semInstalar = true; salvar(); navegar(); };

    // Atalhos do ícone do app: #hoje?acao=treinar | peso | cardio
    const acao = (location.hash.split('?')[1] || '').match(/acao=(\w+)/);
    if (acao) {
      history.replaceState(null, '', '#hoje');
      if (acao[1] === 'treinar') { if (pend) abrirFoco(pend.chave, pend); else iniciarProximo(); }
      else if (acao[1] === 'peso') abrirFolhaPeso();
      else if (acao[1] === 'cardio') abrirFolhaCardio();
    }
  }

  /* ---------- instalar como app ---------- */
  let pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedidoInstalar = e;
    if (rotaAtual === 'hoje' && !S.config.semInstalar) navegar();
  });
  window.addEventListener('appinstalled', () => { pedidoInstalar = null; S.config.semInstalar = true; salvar(); });
  function emModoApp() { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
  function podeInstalar() {
    if (S.config.semInstalar || emModoApp()) return false;
    return !!pedidoInstalar || /iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  /* ---------- folhas rápidas (peso e cardio) ---------- */
  function abrirFolha(html, depois) {
    modal._volta = document.activeElement;
    modal.innerHTML = '<div class="modal-caixa folha" role="dialog" aria-modal="true" aria-labelledby="folha-titulo"><div class="puxador"></div>' + html + '</div>';
    modal.classList.add('aberto');
    if (depois) depois();
  }

  function abrirFolhaPeso() {
    const ult = S.pesos.length ? S.pesos[S.pesos.length - 1].kg : S.perfil.peso;
    abrirFolha('<div class="modal-topo"><h2 id="folha-titulo" style="margin:0">Registrar peso</h2><button class="btn btn-ico" data-fechar aria-label="Fechar">' + ICO.fechar + '</button></div>' +
      '<div class="numero-grande"><button type="button" class="btn" data-passo="-0.1" aria-label="Menos 100 gramas">−</button>' +
      '<label class="sr" for="peso-hoje">Peso de hoje em kg</label><input id="peso-hoje" type="text" inputmode="decimal" value="' + esc(String(ult).replace('.', ',')) + '"><span class="un">kg</span>' +
      '<button type="button" class="btn" data-passo="0.1" aria-label="Mais 100 gramas">+</button></div>' +
      '<p class="mini" style="text-align:center">De manhã, em jejum, depois do banheiro. Olhe a tendência da semana, não o número do dia.</p>' +
      '<button class="btn btn-primario btn-grande" id="salvar-peso">Salvar peso</button>', () => {
      const inp = $('#peso-hoje');
      $$('[data-passo]', modal).forEach((b) => {
        b.onclick = () => {
          const v = parseFloat(String(inp.value).replace(',', '.')) || ult;
          inp.value = String(Math.round((v + Number(b.dataset.passo)) * 10) / 10).replace('.', ',');
        };
      });
      $('[data-fechar]', modal).onclick = fecharModal;
      $('#salvar-peso').onclick = () => {
        const v = parseFloat(String(inp.value).replace(',', '.'));
        if (!v || v < 30 || v > 300) { toast('Informe o peso em kg, por exemplo 78,4.'); return; }
        const d = hojeISO(), i = S.pesos.findIndex((x) => x.dia === d);
        if (i >= 0) S.pesos[i].kg = v; else S.pesos.push({ dia: d, kg: v });
        S.pesos.sort((a, b) => (a.dia < b.dia ? -1 : 1));
        S.perfil.peso = v;
        salvar(); fecharModal(); toast('Peso salvo: ' + nf(v) + ' kg'); navegar();
      };
    });
  }

  function abrirFolhaCardio() {
    const m = P.MODOS[S.modo];
    const tipos = [{ v: 'caminhada', rotulo: 'Caminhada' }, { v: 'bike', rotulo: 'Bike' }, { v: 'corrida', rotulo: 'Corrida' }, { v: 'hiit', rotulo: 'HIIT' }, { v: 'outro', rotulo: 'Outro' }];
    const minutos = [10, 15, 20, 30, 45, 60].map((v) => ({ v, rotulo: v + ' min' }));
    abrirFolha('<div class="modal-topo"><h2 id="folha-titulo" style="margin:0">Registrar cardio</h2><button class="btn btn-ico" data-fechar aria-label="Fechar">' + ICO.fechar + '</button></div>' +
      '<p class="mini">Esta semana: <b>' + cardioDaSemana() + ' de ' + m.cardioMeta + ' min</b>. ' + esc(m.cardio.titulo) + '.</p>' +
      '<div class="campo"><span class="lab">O que você fez?</span>' + seg('c-tipo', tipos, S.modo === 'brutal' ? 'hiit' : 'caminhada') + '</div>' +
      '<div class="campo"><span class="lab">Quanto tempo?</span>' + seg('c-min', minutos, 30) + '</div>' +
      '<p class="mini">Moderado: dá para conversar, mas não para cantar. Vigoroso: só frases curtas.</p>' +
      '<button class="btn btn-primario btn-grande" id="salvar-cardio">Salvar cardio</button>', () => {
      $('[data-fechar]', modal).onclick = fecharModal;
      $('#salvar-cardio').onclick = () => {
        const min = Number(valRadio('c-min') || 0);
        if (!min) { toast('Escolha quantos minutos.'); return; }
        S.cardio = S.cardio || [];
        S.cardio.push({ dia: hojeISO(), min, tipo: valRadio('c-tipo') || 'outro' });
        salvar(); fecharModal();
        const total = cardioDaSemana();
        toast(total >= m.cardioMeta ? 'Meta de cardio da semana batida: ' + total + ' min!' : 'Cardio salvo: ' + total + ' de ' + m.cardioMeta + ' min na semana.');
        navegar();
      };
    });
  }

  /* =========================================================
     TELA: plano
     ========================================================= */
  let abaPlano = null;
  function telaPlano() {
    const p = S.perfil, m = P.MODOS[S.modo];
    const treinos = P.todosTreinos(S);
    const f = treinos[0].fase;
    if (!abaPlano || !treinos.find((t) => t.chave === abaPlano)) abaPlano = P.proximo(S).chave;
    const nut = P.nutricao(p);
    const i = P.imc(p), ci = P.classeImc(i), rce = P.rce(p);
    let h = '<p class="rotulo">Seu plano</p><h1 class="titulo-modo">' + esc(m.nome) + '</h1><p class="sub">' + esc(m.lema) + '</p>' +
      '<div class="chips" style="margin-bottom:16px"><span class="chip acento">' + esc(f.texto) + '</span><span class="chip">' + P.porSemana(S) + ' treinos/semana</span><span class="chip">até ' + p.duracao + ' min</span></div>';
    h += '<section class="cartao"><div class="abas-treino" role="tablist">' + treinos.map((t) =>
      '<button class="chip" role="tab" data-t="' + t.chave + '" aria-pressed="' + (t.chave === abaPlano) + '" aria-selected="' + (t.chave === abaPlano) + '">' + esc(t.nome) + '</button>').join('') + '</div><div id="treino-aba"></div></section>';
    h += '<section class="cartao"><div class="cartao-cab"><div><p class="rotulo">Volume semanal</p><h3>Séries por músculo na semana</h3></div></div><div id="vol"></div>' +
      '<p class="mini" style="margin:10px 0 0">Séries de exercícios principais contam 1; quando o músculo só ajuda, conta ½. Faixa do modo: ' + m.volume[0] + '–' + m.volume[1] + ' séries.</p></section>';
    h += '<section class="cartao"><p class="rotulo">Cardio</p><h3>' + esc(m.cardio.titulo) + '</h3><p style="margin:0">' + esc(m.cardio.texto) + '</p></section>';
    h += '<section class="cartao"><p class="rotulo">Alimentação</p><div class="grade2">' +
      '<div class="stat"><div class="v">' + nf(nut.tmb, 0) + '</div><div class="u">kcal/dia</div><div class="l">Metabolismo basal</div></div>' +
      '<div class="stat"><div class="v">' + nf(nut.gasto, 0) + '</div><div class="u">kcal/dia</div><div class="l">Gasto estimado</div></div>' +
      '<div class="stat"><div class="v">' + nf(nut.meta, 0) + '</div><div class="u">kcal/dia</div><div class="l">Sua meta</div></div>' +
      '<div class="stat"><div class="v">' + nut.proteina + ' g</div><div class="u">faixa ' + nut.faixa[0] + '–' + nut.faixa[1] + ' g</div><div class="l">Proteína/dia</div></div></div>' +
      '<ul class="mini" style="margin:12px 0 0;padding-left:18px">' +
      '<li>Proteína: cerca de ' + nut.porRefeicao + ' g por refeição, em 4 refeições.</li>' +
      '<li>Gorduras: ' + nut.gordura[0] + '–' + nut.gordura[1] + ' g por dia (20–35% das calorias). O resto, carboidratos.</li>' +
      (nut.ritmoKg ? '<li>Ritmo esperado: ' + (p.objetivo === 'perder' ? 'perder' : 'ganhar') + ' ' + nf(nut.ritmoKg[0]) + '–' + nf(nut.ritmoKg[1]) + ' kg por semana. Se em 2–3 semanas o peso não andar, ajuste a meta em cerca de 10%.</li>' : '<li>Para manter: se o peso subir ou descer por 2–3 semanas seguidas, ajuste a meta em cerca de 10%.</li>') +
      (nut.ajustado ? '<li>Com IMC acima de 30, a proteína foi calculada sobre ' + nf(nut.pesoRef) + ' kg (peso equivalente a IMC 25).</li>' : '') +
      '</ul></section>';
    h += '<section class="cartao"><p class="rotulo">Seus números</p><div class="grade2">' +
      '<div class="stat"><div class="v">' + nf(i) + '</div><div class="u">' + esc(ci.rotulo) + '</div><div class="l">IMC</div></div>' +
      (rce ? '<div class="stat"><div class="v">' + nf(rce, 2) + '</div><div class="u">' + (rce < 0.5 ? 'abaixo de 0,5 (bom)' : 'acima de 0,5: atenção') + '</div><div class="l">Cintura / altura</div></div>'
        : '<div class="stat"><div class="v">—</div><div class="u">informe a cintura no perfil</div><div class="l">Cintura / altura</div></div>') +
      '</div><p class="mini" style="margin:10px 0 0">O IMC não separa gordura de músculo; a relação cintura/altura indica melhor o risco à saúde.</p></section>';
    h += '<div class="linha-btns"><button class="btn" id="trocar-modo">' + ICO.troca + 'Trocar modo</button><a class="btn" href="#ciencia">' + ICO.ciencia + 'Por que assim?</a></div>';
    main.innerHTML = h;

    const mostrarAba = () => {
      const t = treinos.find((x) => x.chave === abaPlano);
      const alvo = $('#treino-aba');
      limparEm(alvo);
      alvo.innerHTML = '<p class="sub" style="margin-bottom:12px">' + esc(t.foco) + ' · ≈ ' + t.estMin + ' min</p><div class="lista-ex">' +
        t.itens.map((x, k) => '<button class="item-ex" data-k="' + k + '"><div class="mini-anim"></div><div><div class="nome"><span class="ordem">' + (k + 1) + '</span>' + esc(x.ex.nome) + '</div><div class="det">' + esc(prescricao(x)) + '</div>' +
          (x.exId !== x.original ? '<div class="det" style="color:var(--acento)">' + (S.trocas[x.original] ? 'Trocado por você' : 'Versão mais simples por enquanto') + '</div>' : '') + '</div><span class="seta">' + ICO.seta + '</span></button>').join('') + '</div>' +
        (t.extra ? aviso('info', '<p>' + esc(t.extra) + '</p>').replace('class="aviso', 'style="margin-top:12px" class="aviso') : '') +
        (t.cortados.length ? '<p class="mini" style="margin-top:12px">Para caber em ' + p.duracao + ' min ficaram de fora: ' + esc(t.cortados.join(', ')) + '. Aumente o tempo no perfil para incluir.</p>' : '');
      $$('.item-ex', alvo).forEach((b) => {
        const x = t.itens[Number(b.dataset.k)];
        miniBoneco($('.mini-anim', b), x.ex);
        b.onclick = () => abrirExercicio(x.exId, { item: x });
      });
    };
    $$('[data-t]').forEach((b) => {
      b.onclick = () => {
        abaPlano = b.dataset.t;
        $$('[data-t]').forEach((o) => { o.setAttribute('aria-pressed', String(o === b)); o.setAttribute('aria-selected', String(o === b)); });
        mostrarAba();
      };
    });
    mostrarAba();
    graficoVolume($('#vol'), P.volumeSemanal(S), m.volume);
    $('#trocar-modo').onclick = () => ir('modo');
  }

  /* Barras horizontais: séries semanais por músculo, com a faixa do modo ao fundo */
  function graficoVolume(alvo, dados, faixa) {
    const max = Math.max(faixa[1] * 1.3, ...dados.map((d) => d.series)) || 1;
    alvo.innerHTML = '<div class="vol" role="table" aria-label="Séries por semana por músculo">' + dados.map((d) => {
      const fora = d.series < faixa[0] ? 'abaixo da faixa' : d.series > faixa[1] ? 'acima da faixa' : 'dentro da faixa';
      return '<div class="vol-linha" role="row" title="' + esc(d.nome + ': ' + nf(d.series) + ' séries/semana (' + fora + ' ' + faixa[0] + '–' + faixa[1] + ')') + '">' +
        '<span class="nome" role="rowheader">' + esc(d.nome) + '</span>' +
        '<div class="vol-trilho" role="cell"><span class="vol-faixa" style="left:' + (faixa[0] / max) * 100 + '%;width:' + ((faixa[1] - faixa[0]) / max) * 100 + '%"></span>' +
        '<span class="vol-barra" style="width:' + (d.series / max) * 100 + '%"></span></div>' +
        '<span class="v" role="cell">' + nf(d.series) + '</span></div>';
    }).join('') + '</div><div class="legenda"><span><i style="background:var(--acento)"></i>Seu plano</span><span><i style="background:var(--sup3)"></i>Faixa do modo</span></div>';
  }

  /* =========================================================
     TELA: exercícios (biblioteca)
     ========================================================= */
  let filtroGrupo = 'Todos';
  function telaExercicios() {
    const grupos = ['Todos'].concat(EXL.map((e) => e.grupo).filter((g, i, a) => a.indexOf(g) === i));
    main.innerHTML = '<p class="rotulo">Biblioteca</p><h1>Exercícios</h1><p class="sub">Toque para ver a animação, o passo a passo e os erros comuns.</p>' +
      '<div class="filtros" role="group" aria-label="Filtrar por grupo">' + grupos.map((g) => '<button class="chip" data-g="' + esc(g) + '" aria-pressed="' + (g === filtroGrupo) + '">' + esc(g) + '</button>').join('') + '</div>' +
      '<div class="lista-ex" id="lista"></div>';
    const lista = () => {
      const alvo = $('#lista');
      limparEm(alvo);
      const itens = EXL.filter((e) => filtroGrupo === 'Todos' || e.grupo === filtroGrupo);
      alvo.innerHTML = itens.map((e) => '<button class="item-ex" data-id="' + e.id + '"><div class="mini-anim"></div><div><div class="nome">' + esc(e.nome) + '</div><div class="det">' +
        esc(e.musculos.principais.join(', ')) + ' · ' + esc(e.equip) + '</div><div class="det">' + ['Iniciante', 'Intermediário', 'Avançado'][e.nivel - 1] + '</div></div><span class="seta">' + ICO.seta + '</span></button>').join('');
      $$('.item-ex', alvo).forEach((b) => {
        miniBoneco($('.mini-anim', b), EX[b.dataset.id]);
        b.onclick = () => abrirExercicio(b.dataset.id);
      });
    };
    $$('[data-g]').forEach((b) => {
      b.onclick = () => { filtroGrupo = b.dataset.g; $$('[data-g]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); lista(); };
    });
    lista();
  }

  /* =========================================================
     MODAL: detalhes do exercício
     ========================================================= */
  const modal = $('#modal');
  function fecharModal() {
    if (!modal.classList.contains('aberto')) return;
    limparEm(modal);
    modal.classList.remove('aberto');
    modal.innerHTML = '';
    if (modal._volta) { try { modal._volta.focus(); } catch (e) { /* ignora */ } }
  }
  modal.addEventListener('click', (e) => { if (e.target === modal) fecharModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharModal(); });

  function abrirExercicio(id, op) {
    op = op || {};
    const ex = EX[id];
    modal._volta = document.activeElement;
    const item = op.item;
    let h = '<div class="modal-caixa" role="dialog" aria-modal="true" aria-labelledby="m-titulo"><div class="puxador"></div>' +
      '<div class="modal-topo"><div><p class="rotulo">' + esc(ex.grupo) + ' · ' + ['Iniciante', 'Intermediário', 'Avançado'][ex.nivel - 1] + '</p><h2 id="m-titulo" style="margin:0">' + esc(ex.nome) + '</h2></div>' +
      '<button class="btn btn-ico" id="m-fechar" aria-label="Fechar">' + ICO.fechar + '</button></div>' +
      '<div id="m-palco"></div>' +
      '<div class="chips" style="margin:12px 0">' + ex.musculos.principais.map((m) => '<span class="chip acento">' + esc(m) + '</span>').join('') +
      ex.musculos.secundarios.map((m) => '<span class="chip">' + esc(m) + '</span>').join('') + '</div>' +
      '<p class="mini" style="margin-top:-4px">Em destaque na animação: músculos principais.</p>';
    if (item) h += '<div class="dica-carga" style="margin:6px 0 14px"><b>No seu treino:</b> ' + esc(prescricao(item)) + '</div>';
    h += '<h3>Como fazer</h3><ol class="lista-num">' + ex.passos.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ol>' +
      '<h3>Erros comuns</h3><ul class="lista-x">' + ex.erros.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
      '<p><b>Respiração:</b> ' + esc(ex.respiracao) + '</p>' +
      (ex.seguranca ? aviso('alerta', '<p><b>Segurança:</b> ' + esc(ex.seguranca) + '</p>') : '') +
      (ex.progressao ? aviso('info', '<p><b>Como progredir:</b> ' + esc(ex.progressao) + '</p>') : '');
    if (item && !op.semTroca) {
      const alts = EXL.filter((e) => e.padrao === ex.padrao && e.id !== ex.id && e.tipo !== 'cardio');
      if (alts.length) {
        h += '<h3 style="margin-top:6px">Trocar exercício</h3><p class="mini">Aparelho ocupado ou ausente? Troque por outro do mesmo movimento. A troca vale para os próximos treinos.</p><div class="chips" id="m-alts">' +
          alts.map((e) => '<button class="chip" data-alt="' + e.id + '">' + ICO.troca.replace('<svg', '<svg style="width:15px;height:15px"') + esc(e.nome) + '</button>').join('') + '</div>' +
          (S.trocas[item.original] ? '<button class="btn btn-fantasma" id="m-restaurar" style="margin-top:10px">Voltar ao original (' + esc(EX[item.original].nome) + ')</button>' : '');
      }
    }
    h += '</div>';
    modal.innerHTML = h;
    modal.classList.add('aberto');
    palco($('#m-palco'), ex);
    $('#m-fechar').onclick = fecharModal;
    $('#m-fechar').focus({ preventScroll: true });
    $$('[data-alt]', modal).forEach((b) => {
      b.onclick = () => {
        S.trocas[item.original] = b.dataset.alt;
        if (b.dataset.alt === item.original) delete S.trocas[item.original];
        salvar(); fecharModal(); toast('Trocado por ' + EX[b.dataset.alt].nome + '.');
        if (op.aoTrocar) op.aoTrocar(); else navegar();
      };
    });
    const rest = $('#m-restaurar');
    if (rest) rest.onclick = () => { delete S.trocas[item.original]; salvar(); fecharModal(); toast('Exercício original de volta.'); if (op.aoTrocar) op.aoTrocar(); else navegar(); };
  }

  /* =========================================================
     MODO FOCO: treino guiado
     ========================================================= */
  const foco = $('#foco');
  let F = null, relogio = null, travaTela = null, audio = null;

  function bip(freq, dur, vol) {
    if (!S.config.som) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = freq || 880;
      g.gain.setValueAtTime(vol || 0.25, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (dur || 0.15));
      o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + (dur || 0.15));
    } catch (e) { /* sem áudio */ }
  }
  function vibrar(p) { if (S.config.vibrar && navigator.vibrate) navigator.vibrate(p); }
  async function manterTela() {
    if (!S.config.tela || !('wakeLock' in navigator)) return;
    try { travaTela = await navigator.wakeLock.request('screen'); } catch (e) { travaTela = null; }
  }
  document.addEventListener('visibilitychange', () => { if (F && document.visibilityState === 'visible') manterTela(); });

  function salvarFoco() {
    if (!F) return;
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ chave: F.chave, nome: F.tr.nome + ' · ' + F.tr.foco, modo: S.modo, inicio: F.inicio, idx: F.idx, serie: F.serie, etapa: F.etapa === 'descanso' ? 'serie' : F.etapa, reg: F.reg, aquec: F.aquec }));
  }

  function abrirFoco(chave, retomar) {
    const tr = P.montarTreino(S, chave);
    F = {
      chave, tr, inicio: retomar ? retomar.inicio : Date.now(),
      idx: retomar ? retomar.idx : -1, serie: retomar ? retomar.serie : 0,
      etapa: retomar ? retomar.etapa : 'aquecimento',
      reg: retomar ? retomar.reg : tr.itens.map((x) => ({ id: x.exId, series: [] })),
      aquec: retomar ? retomar.aquec : 0
    };
    // se o treino mudou (troca de exercício), realinha os registros
    if (F.reg.length !== tr.itens.length || F.reg.some((r, i) => r.id !== tr.itens[i].exId)) {
      F.reg = tr.itens.map((x) => { const v = F.reg.find((r) => r.id === x.exId); return v || { id: x.exId, series: [] }; });
    }
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { audio = null; }
    foco.classList.add('aberto');
    document.body.style.overflow = 'hidden';
    manterTela();
    salvarFoco();
    clearInterval(relogio);
    relogio = setInterval(tique, 250);
    desenharFoco();
  }

  function fecharFoco() {
    clearInterval(relogio); relogio = null;
    limparEm(foco);
    foco.classList.remove('aberto');
    foco.innerHTML = '';
    document.body.style.overflow = '';
    if (travaTela) { travaTela.release().catch(() => {}); travaTela = null; }
    F = null;
    navegar();
  }

  function totalSeries() { return F.tr.itens.reduce((a, x) => a + x.series, 0); }
  function seriesFeitas() { return F.reg.reduce((a, r) => a + r.series.length, 0); }

  function topoFoco() {
    const pct = Math.round((seriesFeitas() / totalSeries()) * 100);
    const n = F.idx < 0 ? 'Aquecimento' : 'Exercício ' + (F.idx + 1) + ' de ' + F.tr.itens.length;
    return '<div class="foco-topo"><button class="btn btn-ico" id="f-sair" aria-label="Sair do treino">' + ICO.fechar + '</button>' +
      '<div class="foco-progresso"><div class="barra"><i style="width:' + pct + '%"></i></div><div class="mini"><span>' + n + '</span><span class="num" id="f-tempo">' + fmtDur((Date.now() - F.inicio) / 1000) + '</span></div></div></div>';
  }

  function desenharFoco() {
    limparEm(foco);
    if (F.etapa === 'aquecimento') return focoAquecimento();
    if (F.etapa === 'descanso') return focoDescanso();
    if (F.etapa === 'fim') return focoFim();
    return focoSerie();
  }

  function ligarSair() {
    $('#f-sair').onclick = () => {
      if (F.etapa === 'fim') { fecharFoco(); return; }
      if (confirm('Sair do treino? Ele fica salvo e você continua depois pela tela Hoje.')) { salvarFoco(); fecharFoco(); }
    };
  }

  function primeiroComposto() {
    return F.tr.itens.find((x) => x.ex.tipo === 'composto' && x.ex.peso === 'carga');
  }

  function focoAquecimento() {
    const pc = primeiroComposto();
    let aprox = '';
    if (pc) {
      const s = P.sugestao(S, pc, F.tr.fase.deload);
      aprox = s.carga
        ? 'No ' + esc(pc.ex.nome) + ': 1 série com cerca de 50% (' + P.fmtKg(Math.round(s.carga * 0.5 * 2) / 2) + ') × 8 e 1 série com cerca de 75% (' + P.fmtKg(Math.round(s.carga * 0.75 * 2) / 2) + ') × 3, antes das séries válidas.'
        : 'No ' + esc(pc.ex.nome) + ': 2 séries leves de aproximação (uma bem leve × 8, outra média × 3) antes das séries válidas.';
    }
    const dur = 300;
    foco.innerHTML = topoFoco() + '<div class="foco-corpo"><p class="rotulo">Antes de começar</p><h2>Aquecimento · 5 min</h2><div id="f-palco"></div>' +
      '<p style="margin-top:12px">Caminhada rápida ou bike, aumentando o ritmo aos poucos até ficar levemente ofegante.</p>' +
      (aprox ? aviso('info', '<p><b>Séries de aproximação:</b> ' + aprox + '</p>') : '') +
      '<div class="descanso"><div class="anel" style="width:min(52vw,200px)"><svg viewBox="0 0 120 120"><circle class="fundo" cx="60" cy="60" r="52" fill="none" stroke-width="10"/><circle class="frente" id="a-arco" cx="60" cy="60" r="52" fill="none" stroke-width="10" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><div class="tempo"><b id="a-tempo" style="font-size:44px">' + fmtDur(dur - F.aquec) + '</b><span>aquecimento</span></div></div>' +
      '<button class="btn" id="a-play">' + (F.aqRodando ? 'Pausar' : 'Iniciar cronômetro') + '</button></div></div>' +
      '<div class="foco-rodape"><button class="btn btn-primario btn-grande" id="a-ok">Ir para o 1º exercício</button></div>';
    palco($('#f-palco'), EX.caminhada);
    ligarSair();
    $('#a-play').onclick = (e) => {
      F.aqRodando = !F.aqRodando;
      F.aqUlt = Date.now();
      e.currentTarget.textContent = F.aqRodando ? 'Pausar' : 'Continuar';
    };
    $('#a-ok').onclick = () => { F.aqRodando = false; F.idx = 0; F.serie = 0; F.etapa = 'serie'; salvarFoco(); desenharFoco(); };
  }

  function itemAtual() { return F.tr.itens[F.idx]; }

  function focoSerie() {
    const x = itemAtual(), reg = F.reg[F.idx];
    const sug = P.sugestao(S, x, F.tr.fase.deload);
    const ult = reg.series[reg.series.length - 1];
    const carga = ult ? ult.carga : sug.carga;
    const tempo = x.t === 'tempo';
    const repsPad = ult ? ult.reps : tempo ? x.r[0] : x.r[1];
    const rirPad = ult && ult.rir != null ? ult.rir : x.rir ? x.rir[0] : null;
    const usaCarga = x.ex.peso === 'carga';
    foco.innerHTML = topoFoco() + '<div class="foco-corpo"><p class="rotulo">' + esc(x.ex.grupo) + (x.lado ? ' · cada lado' : '') + '</p><h2>' + esc(x.ex.nome) + '</h2>' +
      '<div id="f-palco"></div>' +
      '<div class="serie-info"><div><div class="grande">Série ' + (F.serie + 1) + '<span class="mini"> de ' + x.series + '</span></div>' +
      '<div class="sub">' + (tempo ? 'Segure ' + x.r[0] + '–' + x.r[1] + ' s' : x.r[0] + '–' + x.r[1] + (x.lado ? ' reps por lado' : ' repetições')) +
      (x.rir ? ' · pare com ' + (x.rir[0] === x.rir[1] ? x.rir[0] : x.rir[0] + '–' + x.rir[1]) + ' sobrando' : '') + '</div></div>' +
      '<div class="pontos-serie" aria-hidden="true">' + Array.from({ length: x.series }, (v, k) => '<i class="' + (k < F.serie ? 'feito' : k === F.serie ? 'atual' : '') + '"></i>').join('') + '</div></div>' +
      '<div class="dica-carga">' + esc(sug.texto) + '</div>' +
      '<div class="ajuste">' +
      (usaCarga ? contador('carga', 'Carga (kg)', carga == null ? '' : carga, 'decimal') : '<div class="contador"><div class="lab">Carga</div><div style="padding:14px 0;font-weight:800">Peso do corpo</div></div>') +
      contador('reps', tempo ? 'Segundos' : (x.lado ? 'Reps por lado' : 'Repetições'), repsPad, 'numeric') + '</div>' +
      (tempo ? '<button class="btn" id="f-cron" style="width:100%;margin-top:10px">' + ICO.relogio + 'Iniciar cronômetro</button>' : '') +
      (x.rir ? '<div class="rir-escolha"><div class="lab mini" style="margin-bottom:6px;font-weight:800">Quantas repetições ainda sobravam? (RIR)</div>' +
        seg('rir', [0, 1, 2, 3, 4].map((v) => ({ v, rotulo: v === 4 ? '4+' : String(v) })), rirPad) + '</div>' : '') +
      '<div class="linha-btns" style="margin-top:14px"><button class="btn btn-fantasma" id="f-como">' + ICO.info + 'Como fazer</button><button class="btn btn-fantasma" id="f-pular">Pular exercício</button></div>' +
      '</div><div class="foco-rodape"><button class="btn btn-primario btn-grande" id="f-feita">' + ICO.check + 'Série feita</button></div>';
    palco($('#f-palco'), x.ex);
    ligarSair();
    ligarContadores();
    $('#f-como').onclick = () => abrirExercicio(x.exId, { item: x, semTroca: true });
    $('#f-pular').onclick = () => {
      if (!confirm('Pular ' + x.ex.nome + '?')) return;
      avancarExercicio();
    };
    const cron = $('#f-cron');
    if (cron) {
      let ini = null, t = null;
      cron.onclick = () => {
        if (!ini) {
          ini = Date.now(); bip(660, 0.12);
          cron.innerHTML = ICO.pause + 'Parar · <span class="num">0 s</span>';
          t = setInterval(() => {
            const s = Math.floor((Date.now() - ini) / 1000);
            cron.innerHTML = ICO.pause + 'Parar · <span class="num">' + s + ' s</span>';
            $('#v-reps').value = s;
            if (s === x.r[0]) { bip(880, 0.15); vibrar(120); }
          }, 250);
        } else {
          clearInterval(t); $('#v-reps').value = Math.floor((Date.now() - ini) / 1000); ini = null;
          cron.innerHTML = ICO.relogio + 'Iniciar de novo'; bip(520, 0.2);
        }
      };
    }
    $('#f-feita').onclick = () => {
      const c = usaCarga ? parseFloat(String($('#v-carga').value).replace(',', '.')) : null;
      const r = parseInt($('#v-reps').value, 10);
      if (!r || r < 1) { toast(tempo ? 'Informe quantos segundos você segurou.' : 'Informe quantas repetições você fez.'); return; }
      if (usaCarga && (isNaN(c) || c < 0)) { toast('Informe a carga em kg (pode ser 0).'); return; }
      const rir = x.rir ? Number(valRadio('rir')) : null;
      reg.series.push({ carga: usaCarga ? c : null, reps: r, rir: x.rir ? rir : null });
      vibrar(40);
      F.serie++;
      const acabouEx = F.serie >= x.series;
      const acabouTudo = acabouEx && F.idx >= F.tr.itens.length - 1;
      if (acabouTudo) { F.etapa = 'fim'; salvarFoco(); desenharFoco(); return; }
      iniciarDescanso(x.descanso);
    };
  }

  function contador(id, lab, val, modo) {
    return '<div class="contador"><label class="lab" for="v-' + id + '">' + lab + '</label><div class="linha">' +
      '<button type="button" class="btn" data-menos="' + id + '" aria-label="Diminuir">−</button>' +
      '<input id="v-' + id + '" type="text" inputmode="' + modo + '" value="' + esc(val === '' ? '' : String(val).replace('.', ',')) + '" autocomplete="off">' +
      '<button type="button" class="btn" data-mais="' + id + '" aria-label="Aumentar">+</button></div></div>';
  }
  function ligarContadores() {
    const passo = (id) => (id === 'carga' ? (F && itemAtual() && itemAtual().ex.equip.indexOf('halter') >= 0 ? 1 : 2.5) : 1);
    const mudar = (id, s) => {
      const inp = $('#v-' + id);
      let v = parseFloat(String(inp.value).replace(',', '.'));
      if (isNaN(v)) v = 0;
      v = Math.max(0, Math.round((v + s * passo(id)) * 10) / 10);
      inp.value = String(v).replace('.', ',');
    };
    $$('[data-menos]', foco).forEach((b) => { b.onclick = () => mudar(b.dataset.menos, -1); });
    $$('[data-mais]', foco).forEach((b) => { b.onclick = () => mudar(b.dataset.mais, 1); });
  }

  function iniciarDescanso(seg) {
    F.etapa = 'descanso';
    F.descFim = Date.now() + seg * 1000;
    F.descTotal = seg;
    F.ultBip = null;
    salvarFoco();
    desenharFoco();
  }

  function proximaEtapaTexto() {
    const x = itemAtual();
    if (F.serie < x.series) return { titulo: 'Série ' + (F.serie + 1) + ' de ' + x.series, ex: x };
    const n = F.tr.itens[F.idx + 1];
    return { titulo: 'Próximo exercício', ex: n };
  }

  function focoDescanso() {
    const prox = proximaEtapaTexto();
    const C = 2 * Math.PI * 52;
    foco.innerHTML = topoFoco() + '<div class="foco-corpo"><div class="descanso"><p class="rotulo">Descanse</p>' +
      '<div class="anel"><svg viewBox="0 0 120 120"><circle class="fundo" cx="60" cy="60" r="52" fill="none" stroke-width="9"/><circle class="frente" id="d-arco" cx="60" cy="60" r="52" fill="none" stroke-width="9" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg>' +
      '<div class="tempo" aria-live="off"><b id="d-tempo">' + fmtDur(F.descTotal) + '</b><span>de ' + fmtDur(F.descTotal) + '</span></div></div>' +
      '<div class="linha-btns" style="width:100%"><button class="btn" id="d-menos">−15 s</button><button class="btn" id="d-mais">+15 s</button></div>' +
      '<div class="proximo-box cartao" style="margin-top:16px"><p class="rotulo">A seguir</p><h3>' + esc(prox.titulo) + (prox.ex && prox.titulo === 'Próximo exercício' ? ': ' + esc(prox.ex.ex.nome) : '') + '</h3>' +
      (prox.ex ? '<p class="mini" style="margin:0">' + esc(prescricao(prox.ex)) + '</p><div id="d-palco" style="margin-top:10px"></div>' : '') + '</div></div></div>' +
      '<div class="foco-rodape"><button class="btn btn-primario btn-grande" id="d-pular">Pular descanso</button></div>';
    if (prox.ex) palco($('#d-palco'), prox.ex.ex, { semControles: true });
    ligarSair();
    $('#d-mais').onclick = () => { F.descFim += 15000; F.descTotal += 15; };
    $('#d-menos').onclick = () => { F.descFim = Math.max(Date.now(), F.descFim - 15000); };
    $('#d-pular').onclick = fimDescanso;
    tique();
  }

  function fimDescanso() {
    const x = itemAtual();
    if (F.serie >= x.series) { avancarExercicio(); return; }
    F.etapa = 'serie'; salvarFoco(); desenharFoco();
  }
  function avancarExercicio() {
    if (F.idx >= F.tr.itens.length - 1) { F.etapa = 'fim'; salvarFoco(); desenharFoco(); return; }
    F.idx++; F.serie = 0; F.etapa = 'serie'; salvarFoco(); desenharFoco();
  }

  function tique() {
    if (!F) return;
    const t = $('#f-tempo');
    if (t) t.textContent = fmtDur((Date.now() - F.inicio) / 1000);
    if (F.etapa === 'aquecimento' && F.aqRodando) {
      const agora = Date.now();
      F.aquec += (agora - (F.aqUlt || agora)) / 1000; F.aqUlt = agora;
      const rest = Math.max(0, 300 - F.aquec);
      const el = $('#a-tempo'), arco = $('#a-arco');
      if (el) el.textContent = fmtDur(rest);
      if (arco) arco.setAttribute('stroke-dashoffset', String(326.7 * (1 - rest / 300)));
      if (rest <= 0) { F.aqRodando = false; bip(880, 0.4); vibrar([200, 100, 200]); const b = $('#a-play'); if (b) b.textContent = 'Concluído'; }
    }
    if (F.etapa === 'descanso') {
      const rest = (F.descFim - Date.now()) / 1000;
      const el = $('#d-tempo'), arco = $('#d-arco');
      const C = 2 * Math.PI * 52;
      if (el) el.textContent = fmtDur(Math.ceil(Math.max(0, rest)));
      if (arco) arco.setAttribute('stroke-dashoffset', String(C * (1 - Math.max(0, rest) / F.descTotal)));
      const s = Math.ceil(rest);
      if (s <= 3 && s >= 1 && F.ultBip !== s) { F.ultBip = s; bip(660, 0.1); }
      if (rest <= 0) { bip(990, 0.45, 0.3); vibrar([250, 120, 250]); fimDescanso(); }
    }
  }

  function focoFim() {
    const dur = Math.round((Date.now() - F.inicio) / 60000);
    const series = seriesFeitas();
    let volume = 0;
    const recordes = [];
    F.reg.forEach((r) => {
      const ex = EX[r.id];
      r.series.forEach((s) => { if (s.carga) volume += s.carga * s.reps * (ex.lado ? 2 : 1); });
      if (ex.peso !== 'carga' || !r.series.length) return;
      const melhor = Math.max.apply(null, r.series.map((s) => P.e1rm(s.carga, s.reps)));
      const hist = P.historicoEx(S, r.id);
      const antes = hist.length ? Math.max.apply(null, hist.map((h) => Math.max.apply(null, h.series.map((s) => P.e1rm(s.carga, s.reps))))) : 0;
      if (antes > 0 && melhor > antes) recordes.push(ex.nome);
    });
    foco.innerHTML = topoFoco() + '<div class="foco-corpo"><div class="fim-treino"><div class="trofeu">' + ICO.trofeu + '</div>' +
      '<h2>' + (S.modo === 'brutal' ? 'Treino destruído.' : 'Treino concluído!') + '</h2><p class="sub">' + esc(F.tr.nome + ' · ' + F.tr.foco) + '</p>' +
      '<div class="grade3" style="margin:18px 0">' +
      '<div class="stat"><div class="v">' + dur + '</div><div class="u">min</div><div class="l">Duração</div></div>' +
      '<div class="stat"><div class="v">' + series + '</div><div class="u">de ' + totalSeries() + '</div><div class="l">Séries</div></div>' +
      '<div class="stat"><div class="v">' + nf(volume / 1000) + '</div><div class="u">toneladas</div><div class="l">Volume</div></div></div>' +
      (recordes.length ? '<p class="recorde">' + ICO.trofeu.replace('<svg', '<svg style="width:18px;height:18px;display:inline;vertical-align:-3px;margin-right:4px"') + 'Novo recorde em: ' + esc(recordes.join(', ')) + '</p>' : '') +
      '<p class="mini">Agora: água, proteína na próxima refeição e boa noite de sono.</p></div></div>' +
      '<div class="foco-rodape"><button class="btn btn-primario btn-grande" id="fim-salvar">Salvar treino</button></div>';
    ligarSair();
    $('#f-sair').onclick = () => { if (confirm('Sair sem salvar este treino?')) { localStorage.removeItem(CHAVE_SESSAO); fecharFoco(); } };
    bip(784, 0.15); setTimeout(() => bip(988, 0.25), 160);
    $('#fim-salvar').onclick = () => {
      const exs = F.reg.filter((r) => r.series.length);
      if (!exs.length) { localStorage.removeItem(CHAVE_SESSAO); fecharFoco(); return; }
      S.sessoes.push({
        id: Date.now().toString(36), data: new Date(F.inicio).toISOString(), dia: isoDia(new Date(F.inicio)), modo: S.modo, chave: F.chave,
        nome: F.tr.nome + ' · ' + F.tr.foco, semana: F.tr.fase.semana, duracaoMin: dur, exercicios: exs
      });
      S.sessoes.sort((a, b) => (a.data < b.data ? -1 : 1));
      salvar();
      localStorage.removeItem(CHAVE_SESSAO);
      toast(recordes.length ? 'Treino salvo. Recorde batido!' : 'Treino salvo. Bom trabalho!');
      fecharFoco();
    };
  }

  /* =========================================================
     TELA: progresso
     ========================================================= */
  let exProgresso = null;
  function telaProgresso() {
    const hab = habito();
    const total = S.sessoes.length;
    const series = S.sessoes.reduce((a, s) => a + s.exercicios.reduce((b, e) => b + e.series.length, 0), 0);
    let volume = 0;
    S.sessoes.forEach((s) => s.exercicios.forEach((e) => e.series.forEach((x) => { if (x.carga) volume += x.carga * x.reps * (EX[e.id] && EX[e.id].lado ? 2 : 1); })));
    const comCarga = EXL.filter((e) => e.peso === 'carga' && P.historicoEx(S, e.id).some((h) => h.series.some((x) => x.carga > 0)));
    if (!exProgresso || !comCarga.find((e) => e.id === exProgresso)) exProgresso = comCarga.length ? comCarga[0].id : null;
    let h = '<p class="rotulo">Sua evolução</p><h1>Progresso</h1>' +
      '<div class="grade2" style="margin-bottom:14px"><div class="stat"><div class="v">' + total + '</div><div class="l">Treinos feitos</div></div>' +
      '<div class="stat"><div class="v">' + hab.seq + '</div><div class="l">Semanas seguidas na meta</div></div>' +
      '<div class="stat"><div class="v">' + series + '</div><div class="l">Séries registradas</div></div>' +
      '<div class="stat"><div class="v">' + nf(volume / 1000) + '<span class="u"> t</span></div><div class="l">Volume levantado</div></div></div>';
    h += '<section class="cartao"><div class="cartao-cab"><div><p class="rotulo">Força</p><h3>Força estimada (1RM)</h3></div></div>' +
      (comCarga.length ? '<div class="campo"><label class="sr" for="sel-ex">Exercício</label><select id="sel-ex">' + comCarga.map((e) => '<option value="' + e.id + '"' + (e.id === exProgresso ? ' selected' : '') + '>' + esc(e.nome) + '</option>').join('') + '</select></div><div id="g-forca"></div>' +
        '<p class="mini" style="margin:8px 0 0">Estimativa pela fórmula de Epley com a melhor série de cada treino. Serve para ver a tendência, não o valor exato.</p>'
        : '<p class="vazio">Registre séries com carga para ver sua força subir aqui.</p>') + '</section>';
    h += '<section class="cartao"><div class="cartao-cab"><div><p class="rotulo">Corpo</p><h3>Peso corporal (kg)</h3></div></div>' +
      '<form id="f-peso" class="linha-btns" style="margin-bottom:12px"><label class="sr" for="novo-peso">Peso de hoje (kg)</label><input id="novo-peso" type="text" inputmode="decimal" placeholder="Peso de hoje (kg)" style="flex:1 1 140px"><button class="btn btn-primario" type="submit">Registrar</button></form>' +
      '<div id="g-peso"></div><p class="mini" style="margin:8px 0 0">Pese-se de manhã, em jejum, 1 a 3 vezes por semana. Olhe a tendência, não o dia.</p></section>';
    h += '<section class="cartao"><div class="cartao-cab"><div><p class="rotulo">Cardio</p><h3>Minutos por semana</h3></div><button class="btn" id="add-cardio">' + ICO.pulso + 'Registrar</button></div><div id="g-cardio"></div></section>';
    h += '<section class="cartao"><p class="rotulo">Histórico</p>' + (total ? '<div id="hist"></div>' : '<p class="vazio">Nenhum treino salvo ainda. O primeiro é o mais importante.</p>') + '</section>';
    main.innerHTML = h;
    graficoCardio($('#g-cardio'));
    $('#add-cardio').onclick = abrirFolhaCardio;

    if (comCarga.length) {
      const desenharForca = () => {
        const hist = P.historicoEx(S, exProgresso);
        const pts = hist.map((x) => {
          let melhor = null;
          x.series.forEach((s) => { const v = P.e1rm(s.carga, s.reps); if (!melhor || v > melhor.v) melhor = { v, s }; });
          return melhor && melhor.v > 0 ? { t: deISO(x.data.slice(0, 10)), y: Math.round(melhor.v * 10) / 10, det: P.fmtKg(melhor.s.carga) + ' × ' + melhor.s.reps } : null;
        }).filter(Boolean);
        graficoLinha($('#g-forca'), pts, { unidade: 'kg', nome: 'Força estimada', colDet: 'Melhor série' });
      };
      $('#sel-ex').onchange = (e) => { exProgresso = e.target.value; desenharForca(); };
      desenharForca();
    }
    const desenharPeso = () => {
      const pts = S.pesos.map((p) => ({ t: deISO(p.dia), y: p.kg, det: fmtData(p.dia) }));
      graficoLinha($('#g-peso'), pts, { unidade: 'kg', nome: 'Peso', colDet: 'Data', remover: (i) => { S.pesos.splice(i, 1); salvar(); desenharPeso(); } });
    };
    desenharPeso();
    $('#f-peso').onsubmit = (e) => {
      e.preventDefault();
      const v = parseFloat(String($('#novo-peso').value).replace(',', '.'));
      if (!v || v < 30 || v > 300) { toast('Informe o peso em kg, por exemplo 78,4.'); return; }
      const d = hojeISO();
      const i = S.pesos.findIndex((p) => p.dia === d);
      if (i >= 0) S.pesos[i].kg = v; else S.pesos.push({ dia: d, kg: v });
      S.pesos.sort((a, b) => (a.dia < b.dia ? -1 : 1));
      S.perfil.peso = v;
      salvar(); $('#novo-peso').value = ''; desenharPeso(); toast('Peso registrado. Metas de alimentação atualizadas.');
    };
    if (total) historico($('#hist'));
  }

  /* Minutos de cardio nas últimas 8 semanas, com a meta do modo marcada */
  function graficoCardio(alvo) {
    const meta = P.MODOS[S.modo].cardioMeta;
    const semanas = [];
    let ini = segundaDe(new Date());
    for (let i = 0; i < 8; i++) {
      const fim = new Date(ini); fim.setDate(fim.getDate() + 7);
      const a = isoDia(ini), b = isoDia(fim);
      semanas.unshift({ rot: pad(ini.getDate()) + '/' + pad(ini.getMonth() + 1), min: (S.cardio || []).filter((c) => c.dia >= a && c.dia < b).reduce((s, c) => s + c.min, 0) });
      ini = new Date(ini); ini.setDate(ini.getDate() - 7);
    }
    if (!semanas.some((s) => s.min)) { alvo.innerHTML = '<p class="vazio">Registre caminhada, bike ou HIIT aqui ou na tela Hoje.</p>'; return; }
    const max = Math.max(meta * 1.3, ...semanas.map((s) => s.min));
    alvo.innerHTML = '<div class="vol" role="table" aria-label="Minutos de cardio por semana">' + semanas.map((s) =>
      '<div class="vol-linha" role="row" title="' + esc('Semana de ' + s.rot + ': ' + s.min + ' min (meta ' + meta + ' min)') + '"><span class="nome" role="rowheader">' + s.rot + '</span>' +
      '<div class="vol-trilho" role="cell"><span class="vol-barra" style="width:' + (s.min / max) * 100 + '%"></span><span class="vol-meta" style="left:' + (meta / max) * 100 + '%"></span></div>' +
      '<span class="v" role="cell">' + s.min + '</span></div>').join('') + '</div>' +
      '<div class="legenda"><span><i style="background:var(--acento)"></i>Minutos na semana</span><span><i style="background:var(--txt2);width:3px;height:12px"></i>Meta do modo: ' + meta + ' min</span></div>';
  }

  function historico(alvo) {
    const lista = S.sessoes.slice().reverse().slice(0, 40);
    alvo.innerHTML = lista.map((s) => {
      const n = s.exercicios.reduce((a, e) => a + e.series.length, 0);
      return '<details class="ciencia-item"><summary><b>' + fmtData(s.dia) + '</b> · ' + esc(s.nome) + ' · ' + s.duracaoMin + ' min · ' + n + ' séries</summary>' +
        '<table class="tabela"><thead><tr><th>Exercício</th><th>Séries (kg × reps)</th></tr></thead><tbody>' +
        s.exercicios.map((e) => '<tr><td>' + esc(EX[e.id] ? EX[e.id].nome : e.id) + '</td><td>' + e.series.map((x) => (x.carga != null ? nf(x.carga) + '×' : '') + x.reps + (x.rir != null ? ' @' + x.rir : '')).join(' · ') + '</td></tr>').join('') +
        '</tbody></table><button class="btn btn-perigo" data-apagar="' + s.id + '" style="margin-top:10px">Apagar este treino</button></details>';
    }).join('');
    $$('[data-apagar]', alvo).forEach((b) => {
      b.onclick = () => {
        if (!confirm('Apagar este treino do histórico? Não dá para desfazer.')) return;
        S.sessoes = S.sessoes.filter((s) => s.id !== b.dataset.apagar);
        salvar(); navegar(); toast('Treino apagado.');
      };
    });
  }

  /* Gráfico de linha com uma série: linha 2px, pontos de 8px, mira e dica ao passar o dedo, tabela. */
  function passoBonito(bruto) {
    const p = Math.pow(10, Math.floor(Math.log10(bruto)));
    const f = bruto / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function graficoLinha(alvo, pts, op) {
    if (!pts.length) { alvo.innerHTML = '<p class="vazio">Sem dados ainda.</p>'; return; }
    const W = 640, H = 230, m = { l: 46, r: 70, t: 18, b: 30 };
    const xs = pts.map((p) => +p.t), ys = pts.map((p) => p.y);
    let x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    if (x0 === x1) { x0 -= 3 * 86400000; x1 += 3 * 86400000; }
    let y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    const folga = (y1 - y0) * 0.2 || Math.max(1, y1 * 0.04);
    y0 -= folga; y1 += folga;
    const passo = passoBonito((y1 - y0) / 4);
    y0 = Math.floor(y0 / passo) * passo; y1 = Math.ceil(y1 / passo) * passo;
    const X = (t) => m.l + ((t - x0) / (x1 - x0)) * (W - m.l - m.r);
    const Y = (v) => m.t + (1 - (v - y0) / (y1 - y0)) * (H - m.t - m.b);
    const fmtX = (t) => { const d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
    let g = '';
    for (let v = y0; v <= y1 + 1e-9; v += passo) {
      g += '<line class="grade-l" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/>' +
        '<text class="eixo-t" x="' + (m.l - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + nf(v) + '</text>';
    }
    const marcasX = pts.length >= 3 ? [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]] : pts;
    marcasX.forEach((p, i) => {
      const anc = i === 0 ? 'start' : i === marcasX.length - 1 ? 'end' : 'middle';
      g += '<text class="eixo-t" x="' + X(+p.t).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (marcasX.length === 1 ? 'middle' : anc) + '">' + fmtX(+p.t) + '</text>';
    });
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(+p.t).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    const ult = pts[pts.length - 1];
    g += '<path class="linha-s" d="' + d + '"/>' + pts.map((p) => '<circle class="ponto" r="4" cx="' + X(+p.t).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '"/>').join('') +
      '<text class="rotulo-v" x="' + (X(+ult.t) + 10).toFixed(1) + '" y="' + (Y(ult.y) + 4).toFixed(1) + '">' + nf(ult.y) + ' ' + op.unidade + '</text>' +
      '<line class="mira" id="mira" y1="' + m.t + '" y2="' + (H - m.b) + '" style="display:none"/>' +
      '<rect class="alvo-hover" x="' + m.l + '" y="0" width="' + (W - m.l - m.r) + '" height="' + H + '"/>';
    alvo.innerHTML = '<div class="grafico"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(op.nome + ': ' + pts.length + ' registros, último ' + nf(ult.y) + ' ' + op.unidade) + '">' + g + '</svg><div class="dica-graf" role="presentation"></div></div>' +
      '<details><summary>Ver tabela</summary><table class="tabela"><thead><tr><th>Data</th><th>' + esc(op.colDet) + '</th><th class="n">' + esc(op.nome) + '</th>' + (op.remover ? '<th></th>' : '') + '</tr></thead><tbody>' +
      pts.map((p, i) => '<tr><td>' + fmtX(+p.t) + '</td><td>' + esc(p.det) + '</td><td class="n">' + nf(p.y) + ' ' + op.unidade + '</td>' + (op.remover ? '<td class="n"><button class="btn btn-perigo" style="min-height:34px;padding:0 10px" data-rm="' + i + '" aria-label="Apagar registro">✕</button></td>' : '') + '</tr>').slice().reverse().join('') +
      '</tbody></table></details>';
    const caixa = $('.grafico', alvo), svgEl = $('svg', caixa), dica = $('.dica-graf', caixa), mira = $('#mira', caixa);
    const mostrar = (ev) => {
      const r = svgEl.getBoundingClientRect();
      const xv = ((ev.clientX - r.left) / r.width) * W;
      let k = 0, best = Infinity;
      pts.forEach((p, i) => { const dd = Math.abs(X(+p.t) - xv); if (dd < best) { best = dd; k = i; } });
      const p = pts[k], px = X(+p.t), py = Y(p.y);
      mira.setAttribute('x1', px); mira.setAttribute('x2', px); mira.style.display = '';
      dica.innerHTML = '<b>' + nf(p.y) + ' ' + op.unidade + '</b>' + esc(fmtX(+p.t) + ' · ' + p.det);
      dica.style.left = (px / W) * 100 + '%'; dica.style.top = (py / H) * 100 + '%'; dica.style.display = 'block';
    };
    const esconder = () => { dica.style.display = 'none'; mira.style.display = 'none'; };
    const alvoH = $('.alvo-hover', caixa);
    alvoH.addEventListener('pointermove', mostrar);
    alvoH.addEventListener('pointerdown', mostrar);
    alvoH.addEventListener('pointerleave', esconder);
    if (op.remover) $$('[data-rm]', alvo).forEach((b) => { b.onclick = () => { if (confirm('Apagar este registro?')) op.remover(Number(b.dataset.rm)); }; });
  }

  /* =========================================================
     TELA: perfil e ajustes
     ========================================================= */
  function telaAjustes() {
    const p = S.perfil, m = P.MODOS[S.modo];
    main.innerHTML = '<p class="rotulo">Você</p><h1>' + esc(p.nome || 'Perfil') + '</h1>' +
      '<section class="cartao"><div class="grade2">' +
      '<div class="stat"><div class="v">' + p.idade + '</div><div class="l">anos</div></div>' +
      '<div class="stat"><div class="v">' + p.altura + '</div><div class="l">cm</div></div>' +
      '<div class="stat"><div class="v">' + nf(p.peso) + '</div><div class="l">kg</div></div>' +
      '<div class="stat"><div class="v" style="font-size:18px">' + esc(m.curto) + '</div><div class="l">modo</div></div></div>' +
      '<div class="linha-btns" style="margin-top:14px"><button class="btn" id="editar">Editar perfil</button><button class="btn" id="modo">Trocar modo</button></div></section>' +
      '<section class="cartao"><p class="rotulo">Durante o treino</p>' +
      toggle('som', 'Som no fim do descanso', S.config.som) + toggle('vibrar', 'Vibrar no fim do descanso', S.config.vibrar) + toggle('tela', 'Manter a tela ligada', S.config.tela) + '</section>' +
      '<section class="cartao"><p class="rotulo">Seus dados</p><p class="mini">Tudo fica salvo só neste aparelho, no navegador. Faça um backup de vez em quando ou para passar para outro celular.</p>' +
      '<div class="linha-btns"><button class="btn" id="exportar">' + ICO.download + 'Exportar backup</button><label class="btn" for="importar">' + ICO.upload + 'Importar backup</label><input type="file" id="importar" accept="application/json,.json" class="sr"></div>' +
      '<button class="btn btn-perigo" id="apagar" style="margin-top:12px;width:100%">Apagar todos os dados</button></section>' +
      '<section class="cartao"><p class="rotulo">Sobre</p><p>FOCO monta o treino com base em diretrizes da OMS e do ACSM e em meta-análises sobre volume, carga, esforço e descanso.</p>' +
      '<a class="btn" href="#ciencia" style="width:100%">' + ICO.ciencia + 'Ver a base científica e as referências</a>' +
      '<p class="mini" style="margin-top:12px">Este app não substitui avaliação médica nem o acompanhamento de um profissional de educação física (CREF). Sentiu dor aguda, tontura ou falta de ar fora do normal? Pare e procure atendimento.</p></section>';
    $('#editar').onclick = () => { rascunho = null; ir('perfil'); };
    $('#modo').onclick = () => ir('modo');
    $$('[data-cfg]').forEach((c) => { c.onchange = () => { S.config[c.dataset.cfg] = c.checked; salvar(); }; });
    $('#exportar').onclick = () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'foco-backup-' + hojeISO() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $('#importar').onchange = (e) => {
      const arq = e.target.files[0];
      if (!arq) return;
      const leitor = new FileReader();
      leitor.onload = () => {
        try {
          const j = JSON.parse(leitor.result);
          if (!j || !j.versao || !Array.isArray(j.sessoes)) throw new Error('formato');
          if (!confirm('Importar este backup? Os dados atuais deste aparelho serão substituídos.')) return;
          S = Object.assign(padrao(), j); salvar(); toast('Backup importado.'); ir('hoje'); navegar();
        } catch (err) { toast('Arquivo inválido: não é um backup do FOCO.'); }
      };
      leitor.readAsText(arq);
    };
    $('#apagar').onclick = () => {
      if (!confirm('Apagar perfil, plano e todo o histórico deste aparelho?')) return;
      if (!confirm('Tem certeza? Não dá para desfazer. Exporte um backup antes, se quiser.')) return;
      localStorage.removeItem(CHAVE); localStorage.removeItem(CHAVE_SESSAO);
      S = padrao(); rascunho = null; ir('inicio');
    };
  }
  function toggle(id, rotulo, val) {
    return '<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;font-weight:700">' + esc(rotulo) +
      '<input type="checkbox" data-cfg="' + id + '"' + (val ? ' checked' : '') + ' style="width:24px;height:24px;accent-color:var(--acento)"></label>';
  }

  /* =========================================================
     TELA: ciência
     ========================================================= */
  function telaCiencia() {
    const usados = {};
    let n = 0;
    R.SECOES.forEach((s) => s.itens.forEach((i) => i.r.forEach((id) => { if (!usados[id]) usados[id] = ++n; })));
    let h = '<button class="btn btn-fantasma" id="voltar-c" style="margin-bottom:8px">' + ICO.voltar + 'Voltar</button><p class="rotulo">Base científica</p><h1>Por que o treino é assim</h1>' +
      '<p class="sub">Cada número do app segue uma diretriz oficial ou uma revisão de estudos. Os números entre colchetes levam à referência.</p>';
    R.SECOES.forEach((s) => {
      h += '<section class="cartao"><h2>' + esc(s.titulo) + '</h2>' + s.itens.map((i) => '<div class="ciencia-item"><h3>' + esc(i.t) + '</h3><p style="margin:0">' + esc(i.x) + '</p>' +
        '<div class="refs-mini">' + i.r.map((id) => '<a href="#ref-' + id + '" data-ref="' + id + '">[' + usados[id] + ']</a>').join('') + '</div></div>').join('') + '</section>';
    });
    h += '<section class="cartao"><h2>Referências</h2>' + Object.keys(usados).sort((a, b) => usados[a] - usados[b]).map((id) => {
      const r = R.REFS[id];
      const link = r.doi ? 'https://doi.org/' + r.doi : r.url;
      return '<div class="ref" id="ref-' + id + '"><b>[' + usados[id] + ']</b> ' + esc(r.c) + (link ? ' <a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(r.doi ? 'doi:' + r.doi : 'link') + '</a>' : '') + '</div>';
    }).join('') + '<p class="mini" style="margin-top:12px">Referências conferidas em dezembro de 2026. Recomendações de saúde mudam com novos estudos.</p></section>';
    main.innerHTML = h;
    $('#voltar-c').onclick = () => { if (history.length > 1) history.back(); else ir(S.perfil ? 'hoje' : 'inicio'); };
    $$('[data-ref]').forEach((a) => {
      a.onclick = (e) => { e.preventDefault(); const alvo = document.getElementById('ref-' + a.dataset.ref); if (alvo) { alvo.scrollIntoView({ behavior: 'smooth', block: 'center' }); alvo.classList.add('ativo'); } };
    });
  }

  /* ---------- início ---------- */
  montarCasca();
  window.addEventListener('hashchange', navegar);
  navegar();
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]sw=1/.test(location.search);
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !local) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
})();
