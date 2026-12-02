/* FOCO — exercicios.js
   Banco de exercícios: instruções, músculos, nível e a animação de cada um.
   Poses: quadril [x,y]; torso = inclinação (0 em pé, + para a frente);
   mão/pé por alvo (mao, maoO = relativo ao ombro, maoQ = relativo ao quadril,
   tornozelo) ou por ângulos (braco, perna: 0 = para baixo, 90 = para a frente).
   O sufixo 2 indica o lado de trás (ou o esquerdo, na vista frontal). */
(function (global) {
  'use strict';

  const E = [
    /* ---------------- PERNAS ---------------- */
    {
      id: 'agachamento-livre', nome: 'Agachamento livre (barra)', grupo: 'Pernas', padrao: 'agachamento',
      tipo: 'composto', equip: 'barra', nivel: 2, alt: 'agachamento-goblet', peso: 'carga',
      musculos: { principais: ['Quadríceps', 'Glúteos'], secundarios: ['Adutores', 'Core', 'Lombar'] },
      vol: { quadriceps: 1, gluteos: 1, core: 0.5 },
      passos: [
        'Barra apoiada no alto das costas (trapézio), nunca no pescoço. Cotovelos apontando para baixo.',
        'Pés um pouco mais abertos que o quadril, pontas levemente para fora.',
        'Inspire, trave o abdômen e desça levando o quadril para trás e para baixo.',
        'Joelhos seguem a direção das pontas dos pés. Desça até onde as costas continuam retas (coxas paralelas ao chão ou um pouco abaixo).',
        'Suba empurrando o chão com o pé inteiro e solte o ar no fim.'
      ],
      erros: ['Joelhos caindo para dentro', 'Calcanhar saindo do chão', 'Lombar arredondando no fundo', 'Descer rápido, sem controle'],
      seguranca: 'Treine dentro do rack com os pinos de segurança na altura certa. Se falhar, desça e apoie a barra nos pinos.',
      respiracao: 'Inspire e trave antes de descer; solte o ar ao terminar a subida.',
      anim: {
        poses: {
          cima: { quadril: [107, 96], torso: 6, tornozelo: [112, 181], bracoRel: true, maoO: [-5, -3], cot: 'd' },
          baixo: { quadril: [90, 150], torso: 38, cabeca: -12, tornozelo: [112, 181], bracoRel: true, maoO: [-5, -3], cot: 'd' }
        },
        seq: [['cima', 0.8, 'Inspire e trave o abdômen'], ['baixo', 2, 'Desça: quadril para trás e para baixo'], ['baixo', 0.35, 'Fundo: costas retas, pé inteiro no chão'], ['cima', 1.2, 'Suba empurrando o chão']],
        props: [{ t: 'anilha', em: 'punho', r: 16 }],
        foco: ['quadriceps', 'gluteos']
      }
    },
    {
      id: 'agachamento-goblet', nome: 'Agachamento goblet (halter)', grupo: 'Pernas', padrao: 'agachamento',
      tipo: 'composto', equip: 'halteres', nivel: 1, peso: 'carga',
      musculos: { principais: ['Quadríceps', 'Glúteos'], secundarios: ['Adutores', 'Core'] },
      vol: { quadriceps: 1, gluteos: 1, core: 0.5 },
      passos: [
        'Segure um halter em pé, colado ao peito, com as duas mãos por baixo da cabeça do peso.',
        'Pés na largura dos ombros, pontas levemente para fora.',
        'Desça entre as pernas com o tronco o mais alto possível; cotovelos passam por dentro dos joelhos.',
        'Faça uma pausa curta no fundo e suba empurrando o chão.'
      ],
      erros: ['Afastar o halter do peito', 'Joelhos para dentro', 'Tirar o calcanhar do chão'],
      respiracao: 'Inspire ao descer; solte o ar ao subir.',
      progressao: 'Quando passar de uns 30 kg ou ficar fácil, é hora de aprender o agachamento livre.',
      anim: {
        poses: {
          cima: { quadril: [107, 96], torso: 4, tornozelo: [112, 181], bracoRel: true, braco: [35, 175] },
          baixo: { quadril: [92, 153], torso: 28, cabeca: -10, tornozelo: [112, 181], bracoRel: true, braco: [35, 175] }
        },
        seq: [['cima', 0.7, 'Halter colado ao peito'], ['baixo', 2, 'Desça entre as pernas, tronco alto'], ['baixo', 0.4, 'Pausa curta no fundo'], ['cima', 1.2, 'Suba empurrando o chão']],
        props: [{ t: 'halter', em: 'punho', o: 'v' }],
        foco: ['quadriceps', 'gluteos']
      }
    },
    {
      id: 'sentar-levantar', nome: 'Sentar e levantar do banco', grupo: 'Pernas', padrao: 'agachamento',
      tipo: 'composto', equip: 'peso do corpo', nivel: 1, peso: 'corpo',
      musculos: { principais: ['Quadríceps', 'Glúteos'], secundarios: ['Core'] },
      vol: { quadriceps: 1, gluteos: 1 },
      passos: [
        'Fique de costas para um banco ou caixa firme, mais ou menos na altura do joelho.',
        'Braços estendidos à frente para equilibrar.',
        'Desça devagar levando o quadril para trás até encostar no banco, sem se jogar.',
        'Incline o tronco um pouco à frente e levante empurrando o chão.'
      ],
      erros: ['Sentar de uma vez', 'Joelhos para dentro', 'Usar as mãos para levantar'],
      respiracao: 'Inspire ao descer; solte o ar ao levantar.',
      progressao: 'Quando fizer 15 com facilidade, segure um halter no peito (agachamento goblet).',
      anim: {
        poses: {
          cima: { quadril: [106, 96], torso: 3, tornozelo: [112, 181], braco: [80, 84] },
          baixo: { quadril: [84, 138], torso: 32, tornozelo: [112, 181], braco: [86, 90] }
        },
        seq: [['cima', 0.7, 'Braços à frente para equilibrar'], ['baixo', 2.2, 'Desça devagar até encostar no banco'], ['baixo', 0.5, 'Encoste sem relaxar'], ['cima', 1.3, 'Incline à frente e levante']],
        props: [{ t: 'caixa', x: 52, y: 144, w: 38 }],
        foco: ['quadriceps', 'gluteos']
      }
    },
    {
      id: 'leg-press', nome: 'Leg press 45°', grupo: 'Pernas', padrao: 'agachamento',
      tipo: 'composto', equip: 'máquina', nivel: 1, peso: 'carga',
      musculos: { principais: ['Quadríceps', 'Glúteos'], secundarios: ['Adutores', 'Posteriores de coxa'] },
      vol: { quadriceps: 1, gluteos: 1 },
      passos: [
        'Costas e quadril bem apoiados no encosto o tempo todo.',
        'Pés no meio da plataforma, na largura do quadril.',
        'Destrave e desça a plataforma devagar até onde o quadril continua colado no banco.',
        'Empurre com o pé inteiro, sem travar os joelhos no topo.'
      ],
      erros: ['Quadril saindo do banco no fundo (a lombar arredonda)', 'Travar os joelhos esticados', 'Joelhos para dentro'],
      seguranca: 'Ao terminar, sempre trave a plataforma nas alavancas laterais.',
      respiracao: 'Inspire ao descer a plataforma; solte o ar ao empurrar.',
      anim: {
        poses: {
          estendido: { quadril: [80, 146], torso: -55, cabeca: 10, tornozelo: [146, 96], joe: 'u', pe: -135, mao: [86, 148], cot: 'd' },
          flexionado: { quadril: [80, 146], torso: -55, cabeca: 10, tornozelo: [112, 130], joe: 'u', pe: -135, mao: [86, 148], cot: 'd' }
        },
        seq: [['estendido', 0.6, 'Costas e quadril colados no encosto'], ['flexionado', 2, 'Desça a plataforma controlando'], ['flexionado', 0.3, 'Sem tirar o quadril do banco'], ['estendido', 1.2, 'Empurre sem travar os joelhos']],
        props: [
          { t: 'trilho', a: [96, 158], b: [206, 48] },
          { t: 'estofado', a: [20, 115], b: [77, 155], w: 9 },
          { t: 'linha', pts: [[70, 158], [70, 186]], w: 5 },
          { t: 'plataforma', trilho: -45, len: 44 }
        ],
        foco: ['quadriceps', 'gluteos']
      }
    },
    {
      id: 'afundo', nome: 'Afundo com halteres (parado)', grupo: 'Pernas', padrao: 'unilateral',
      tipo: 'composto', equip: 'halteres', nivel: 1, peso: 'carga', lado: true,
      musculos: { principais: ['Quadríceps', 'Glúteos'], secundarios: ['Adutores', 'Posteriores de coxa', 'Core'] },
      vol: { quadriceps: 1, gluteos: 1 },
      passos: [
        'Dê um passo largo: um pé à frente e o outro atrás, apoiado na ponta.',
        'Tronco reto, halteres ao lado do corpo.',
        'Desça em linha reta até o joelho de trás quase tocar o chão.',
        'Suba empurrando com o pé da frente. Faça todas as repetições e troque de perna.'
      ],
      erros: ['Passo curto demais (o joelho da frente passa muito da ponta do pé)', 'Joelho da frente caindo para dentro', 'Tronco tombando para os lados'],
      respiracao: 'Inspire ao descer; solte o ar ao subir.',
      anim: {
        poses: {
          cima: { quadril: [102, 106], torso: 3, tornozelo: [138, 181], tornozelo2: [64, 173], joe2: 'd', pe2: 48, braco: [0, 2] },
          baixo: { quadril: [100, 141], torso: 5, tornozelo: [138, 181], tornozelo2: [64, 173], joe2: 'd', pe2: 48, braco: [0, 2] }
        },
        seq: [['cima', 0.6, 'Passo largo, tronco reto'], ['baixo', 1.8, 'Desça em linha reta'], ['baixo', 0.3, 'Joelho de trás quase no chão'], ['cima', 1.2, 'Suba com a força do pé da frente']],
        props: [{ t: 'halter', em: 'ambos', o: 'h' }],
        foco: ['quadriceps', 'gluteos']
      }
    },
    {
      id: 'agachamento-bulgaro', nome: 'Agachamento búlgaro', grupo: 'Pernas', padrao: 'unilateral',
      tipo: 'composto', equip: 'halteres e banco', nivel: 2, alt: 'afundo', peso: 'carga', lado: true,
      musculos: { principais: ['Quadríceps', 'Glúteos'], secundarios: ['Adutores', 'Core'] },
      vol: { quadriceps: 1, gluteos: 1 },
      passos: [
        'Peito do pé de trás apoiado num banco atrás de você.',
        'Pé da frente longe o bastante para o joelho não passar muito da ponta do pé.',
        'Desça o quadril em linha reta até a coxa da frente chegar perto do paralelo.',
        'Suba empurrando com o pé da frente; a perna de trás só dá equilíbrio.'
      ],
      erros: ['Pé da frente perto demais do banco', 'Empurrar com a perna de trás', 'Perder o equilíbrio por pressa'],
      respiracao: 'Inspire ao descer; solte o ar ao subir.',
      anim: {
        poses: {
          cima: { quadril: [110, 108], torso: 10, tornozelo: [146, 181], tornozelo2: [52, 134], joe2: 'd', pe2: -78, braco: [0, 0] },
          baixo: { quadril: [104, 146], torso: 18, tornozelo: [146, 181], tornozelo2: [52, 134], joe2: 'd', pe2: -78, braco: [0, 0] }
        },
        seq: [['cima', 0.6, 'Pé de trás no banco'], ['baixo', 1.9, 'Desça o quadril em linha reta'], ['baixo', 0.3, 'Coxa da frente perto do paralelo'], ['cima', 1.2, 'Suba com o pé da frente']],
        props: [{ t: 'banco', x: 12, y: 140, w: 50 }, { t: 'halter', em: 'ambos', o: 'h' }],
        foco: ['quadriceps', 'gluteos']
      }
    },
    {
      id: 'terra-romeno', nome: 'Levantamento terra romeno', grupo: 'Pernas', padrao: 'dobradica',
      tipo: 'composto', equip: 'barra ou halteres', nivel: 1, peso: 'carga',
      musculos: { principais: ['Posteriores de coxa', 'Glúteos'], secundarios: ['Lombar', 'Antebraço (pegada)'] },
      vol: { posteriores: 1, gluteos: 1 },
      passos: [
        'Em pé, barra (ou halteres) na frente das coxas, joelhos levemente dobrados.',
        'Leve o quadril para trás, como se fosse fechar uma porta com o bumbum.',
        'A barra desce rente às pernas e as costas ficam retas o tempo todo.',
        'Desça até sentir alongar atrás da coxa, em geral logo abaixo do joelho.',
        'Volte empurrando o quadril à frente e contraindo os glúteos.'
      ],
      erros: ['Arredondar as costas para descer mais', 'Dobrar demais os joelhos (vira agachamento)', 'Afastar a barra das pernas'],
      respiracao: 'Inspire antes de descer; solte o ar ao voltar.',
      progressao: 'Iniciante: comece com halteres ou com a barra vazia até o movimento ficar natural.',
      anim: {
        poses: {
          cima: { quadril: [106, 96], torso: 0, tornozelo: [110, 181], braco: [0, 0] },
          baixo: { quadril: [81, 105], torso: 70, cabeca: -8, tornozelo: [110, 181], braco: [-10, -10] }
        },
        seq: [['cima', 0.6, 'Joelhos levemente dobrados'], ['baixo', 2, 'Quadril para trás, barra rente às pernas'], ['baixo', 0.3, 'Alongou atrás da coxa? Pare aí'], ['cima', 1.2, 'Empurre o quadril à frente']],
        props: [{ t: 'anilha', em: 'punho', r: 19 }],
        foco: ['posterior', 'gluteos', 'lombar']
      }
    },
    {
      id: 'levantamento-terra', nome: 'Levantamento terra', grupo: 'Pernas', padrao: 'dobradica',
      tipo: 'composto', equip: 'barra', nivel: 3, alt: 'terra-romeno', peso: 'carga',
      musculos: { principais: ['Glúteos', 'Posteriores de coxa', 'Eretores da coluna'], secundarios: ['Quadríceps', 'Trapézio', 'Antebraço'] },
      vol: { gluteos: 1, posteriores: 1, quadriceps: 0.5, costas: 0.5 },
      passos: [
        'Barra sobre o meio do pé, canelas a uns 3 cm dela.',
        'Segure a barra logo por fora das pernas: quadril acima dos joelhos, ombros um pouco à frente da barra.',
        'Inspire, trave o abdômen e "tire a folga" da barra: braços esticados, costas firmes.',
        'Empurre o chão. A barra sobe rente às pernas até você ficar em pé.',
        'Desça pelo mesmo caminho: quadril para trás primeiro e, passando o joelho, dobre as pernas.'
      ],
      erros: ['Costas arredondadas', 'Barra longe do corpo', 'Puxar com os braços (cotovelos dobrados)', 'Jogar o tronco para trás no topo'],
      seguranca: 'Técnica antes de carga. Nas primeiras semanas, grave um vídeo de lado e compare com a animação.',
      respiracao: 'Inspire e trave antes de cada repetição; solte o ar no topo ou ao apoiar a barra.',
      anim: {
        poses: {
          chao: { quadril: [79, 134], torso: 58, cabeca: -15, tornozelo: [110, 181], braco: [-5, -5] },
          joelho: { quadril: [88, 108], torso: 52, cabeca: -10, tornozelo: [110, 181], braco: [-8, -8] },
          topo: { quadril: [107, 96], torso: -2, tornozelo: [110, 181], braco: [0, 0] }
        },
        seq: [['chao', 0.8, 'Barra no meio do pé, costas retas'], ['joelho', 0.7, 'Empurre o chão, barra rente às canelas'], ['topo', 0.7, 'Estenda quadril e joelhos juntos'], ['topo', 0.5, 'Topo: glúteos firmes, sem inclinar para trás'], ['joelho', 0.9, 'Desça: quadril para trás primeiro'], ['chao', 0.8, 'Passou o joelho? Dobre as pernas']],
        props: [{ t: 'anilha', em: 'punho', r: 21 }],
        foco: ['gluteos', 'posterior', 'lombar', 'costas']
      }
    },
    {
      id: 'elevacao-quadril', nome: 'Elevação de quadril (hip thrust)', grupo: 'Pernas', padrao: 'dobradica',
      tipo: 'composto', equip: 'barra e banco', nivel: 2, alt: 'ponte-gluteo', peso: 'carga',
      musculos: { principais: ['Glúteos'], secundarios: ['Posteriores de coxa', 'Quadríceps'] },
      vol: { gluteos: 1, posteriores: 0.5 },
      passos: [
        'Parte alta das costas (logo abaixo das escápulas) apoiada na borda do banco.',
        'Barra sobre a dobra do quadril, com uma almofada por baixo.',
        'Pés na largura do quadril; no topo, as canelas ficam na vertical.',
        'Suba o quadril até o tronco ficar alinhado com as coxas, queixo levemente recolhido.',
        'Segure 1 s contraindo os glúteos e desça controlando.'
      ],
      erros: ['Arquear a lombar no topo em vez de estender o quadril', 'Pés longe demais (puxa posterior) ou perto demais (puxa quadríceps)'],
      respiracao: 'Inspire embaixo; solte o ar ao subir.',
      anim: {
        poses: {
          baixo: { quadril: [104, 165], torso: -57, cabeca: 22, tornozelo: [152, 181], joe: 'u', maoQ: [0, -12], cot: 'u' },
          cima: { quadril: [112, 136], torso: -90, cabeca: 30, tornozelo: [152, 181], joe: 'u', maoQ: [0, -12], cot: 'u' }
        },
        seq: [['baixo', 0.6, 'Costas no banco, barra no quadril'], ['cima', 1.2, 'Suba até alinhar tronco e coxas'], ['cima', 0.8, 'Segure contraindo os glúteos'], ['baixo', 1.6, 'Desça controlando']],
        props: [{ t: 'banco', x: 12, y: 140, w: 52 }, { t: 'anilha', em: 'quadril', off: [2, -11], r: 19 }],
        foco: ['gluteos', 'posterior']
      }
    },
    {
      id: 'ponte-gluteo', nome: 'Ponte de glúteo', grupo: 'Pernas', padrao: 'dobradica',
      tipo: 'composto', equip: 'peso do corpo', nivel: 1, peso: 'corpo',
      musculos: { principais: ['Glúteos'], secundarios: ['Posteriores de coxa', 'Core'] },
      vol: { gluteos: 1, posteriores: 0.5 },
      passos: [
        'Deitado de costas, joelhos dobrados e pés apoiados no chão.',
        'Braços ao lado do corpo.',
        'Suba o quadril até ficar alinhado com joelhos e ombros.',
        'Segure 1–2 s no topo e desça devagar.'
      ],
      erros: ['Arquear a lombar', 'Empurrar com a ponta dos pés'],
      respiracao: 'Solte o ar ao subir; inspire ao descer.',
      progressao: 'Quando ficar fácil: faça com uma perna só ou com peso sobre o quadril (depois, o hip thrust).',
      anim: {
        poses: {
          baixo: { quadril: [100, 180], torso: -90, tornozelo: [134, 181], joe: 'u', braco: [90, 90] },
          cima: { quadril: [96, 160], torso: -114, cabeca: 24, tornozelo: [134, 181], joe: 'u', braco: [90, 90] }
        },
        seq: [['baixo', 0.6, 'Pés apoiados, braços ao lado'], ['cima', 1.2, 'Suba o quadril'], ['cima', 1.2, 'Segure 1–2 s'], ['baixo', 1.5, 'Desça devagar']],
        props: [{ t: 'tapete', x1: 20, x2: 176 }],
        foco: ['gluteos', 'posterior']
      }
    },
    {
      id: 'cadeira-extensora', nome: 'Cadeira extensora', grupo: 'Pernas', padrao: 'isolado-perna',
      tipo: 'isolado', equip: 'máquina', nivel: 1, peso: 'carga',
      musculos: { principais: ['Quadríceps'], secundarios: [] },
      vol: { quadriceps: 1 },
      passos: [
        'Ajuste o encosto para o joelho ficar alinhado com o eixo da máquina.',
        'Rolo apoiado logo acima do tornozelo.',
        'Estenda as pernas até quase esticar e segure 1 s.',
        'Desça devagar, sem deixar o peso bater.'
      ],
      erros: ['Dar tranco para subir', 'Tirar o quadril do banco'],
      respiracao: 'Solte o ar ao estender; inspire ao descer.',
      anim: {
        poses: {
          baixo: { quadril: [84, 132], torso: -12, perna: [88, -8], pe: 80, mao: [96, 136], cot: 'd' },
          cima: { quadril: [84, 132], torso: -12, perna: [88, 82], pe: 170, mao: [96, 136], cot: 'd' }
        },
        seq: [['baixo', 0.6, 'Costas apoiadas, rolo acima do tornozelo'], ['cima', 1.1, 'Estenda as pernas'], ['cima', 0.8, 'Segure 1 s em cima'], ['baixo', 1.8, 'Desça devagar']],
        props: [
          { t: 'banco', x: 56, y: 139, w: 70 },
          { t: 'estofado', a: [64, 82], b: [76, 136], w: 9 },
          { t: 'rolo', seg: ['joelho', 'tornozelo'], f: 0.86, lado: 1, dist: 8, r: 6, alavanca: 'joelho' }
        ],
        foco: ['quadriceps']
      }
    },
    {
      id: 'mesa-flexora', nome: 'Mesa flexora', grupo: 'Pernas', padrao: 'isolado-perna',
      tipo: 'isolado', equip: 'máquina', nivel: 1, peso: 'carga',
      musculos: { principais: ['Posteriores de coxa'], secundarios: ['Panturrilhas'] },
      vol: { posteriores: 1 },
      passos: [
        'Deite de bruços com os joelhos logo para fora da borda do banco.',
        'Rolo apoiado atrás do tornozelo, acima do calcanhar.',
        'Dobre os joelhos trazendo o rolo em direção ao glúteo.',
        'Desça controlando até quase esticar as pernas.'
      ],
      erros: ['Levantar o quadril do banco', 'Soltar o peso de uma vez'],
      respiracao: 'Solte o ar ao dobrar; inspire ao descer.',
      anim: {
        poses: {
          ini: { quadril: [104, 128], torso: 90, cabeca: -15, perna: [-90, -90], pe: 10, mao: [172, 150], cot: 'b' },
          fim: { quadril: [104, 128], torso: 90, cabeca: -15, perna: [-90, -172], pe: -80, mao: [172, 150], cot: 'b' }
        },
        seq: [['ini', 0.6, 'Joelhos fora do banco, quadril colado'], ['fim', 1.1, 'Dobre os joelhos trazendo o rolo'], ['fim', 0.5, 'Segure'], ['ini', 1.8, 'Desça controlando']],
        props: [
          { t: 'banco', x: 62, y: 134, w: 122 },
          { t: 'rolo', seg: ['joelho', 'tornozelo'], f: 0.84, lado: -1, dist: 7, r: 6, alavanca: 'joelho' }
        ],
        foco: ['posterior']
      }
    },
    {
      id: 'panturrilha', nome: 'Elevação de panturrilha em pé', grupo: 'Pernas', padrao: 'isolado-perna',
      tipo: 'isolado', equip: 'degrau ou máquina', nivel: 1, peso: 'carga',
      musculos: { principais: ['Panturrilhas'], secundarios: [] },
      vol: { panturrilha: 1 },
      passos: [
        'Ponta dos pés na borda de um degrau, calcanhares para fora.',
        'Segure em algo para ter equilíbrio.',
        'Desça o calcanhar até alongar bem e pare 1–2 s embaixo.',
        'Suba o máximo que conseguir na ponta dos pés e segure 1 s.'
      ],
      erros: ['Movimento curto e rápido, "quicando"', 'Dobrar os joelhos para ajudar'],
      respiracao: 'Respire de forma contínua, sem prender o ar.',
      anim: {
        poses: {
          baixo: { quadril: [109.5, 95], torso: 0, tornozelo: [111.5, 180], pe: 105, braco: [0, 0] },
          cima: { quadril: [111.7, 82.5], torso: 0, tornozelo: [113.7, 167.4], pe: 55, braco: [0, 0] }
        },
        seq: [['baixo', 0.8, 'Calcanhar abaixo do degrau: alongue'], ['cima', 1, 'Suba na ponta dos pés'], ['cima', 0.8, 'Segure 1 s'], ['baixo', 1.6, 'Desça até alongar bem']],
        props: [{ t: 'degrau', x: 119, y: 176, w: 60 }],
        foco: ['panturrilha']
      }
    },

    /* ---------------- PEITO E EMPURRAR ---------------- */
    {
      id: 'supino-reto', nome: 'Supino reto (barra)', grupo: 'Peito', padrao: 'empurrar-h',
      tipo: 'composto', equip: 'barra e banco', nivel: 2, alt: 'supino-halteres', peso: 'carga',
      musculos: { principais: ['Peitoral', 'Tríceps'], secundarios: ['Deltoide anterior'] },
      vol: { peito: 1, triceps: 0.5, ombros: 0.5 },
      passos: [
        'Deite com os olhos logo abaixo da barra e os pés firmes no chão.',
        'Pegada um pouco mais aberta que os ombros; junte as escápulas e mantenha o peito alto.',
        'Desça a barra controlando até tocar a parte baixa do peito, cotovelos a uns 45–70° do tronco.',
        'Empurre para cima e um pouco para trás, até a barra ficar sobre os ombros.'
      ],
      erros: ['Quicar a barra no peito', 'Cotovelos totalmente abertos (90°)', 'Tirar o quadril do banco'],
      seguranca: 'Use alguém para dar apoio ou um rack com pinos de segurança. Segure a barra com o polegar envolvendo-a (nada de pegada "falsa").',
      respiracao: 'Inspire na descida; solte o ar depois de passar a parte mais difícil da subida.',
      anim: {
        poses: {
          cima: { quadril: [110, 133], torso: -90, tornozelo: [150, 181], joe: 'u', mao: [66, 79], cot: 'd' },
          baixo: { quadril: [110, 133], torso: -90, tornozelo: [150, 181], joe: 'u', mao: [86, 119], cot: 'd' }
        },
        seq: [['cima', 0.6, 'Escápulas juntas, pés firmes'], ['baixo', 2, 'Desça até a parte baixa do peito'], ['baixo', 0.3, 'Toque leve, sem quicar'], ['cima', 1.1, 'Empurre para cima e um pouco para trás']],
        props: [{ t: 'banco', x: 24, y: 139, w: 112 }, { t: 'anilha', em: 'punho', r: 18 }],
        foco: ['peito', 'triceps', 'ombros']
      }
    },
    {
      id: 'supino-halteres', nome: 'Supino com halteres', grupo: 'Peito', padrao: 'empurrar-h',
      tipo: 'composto', equip: 'halteres e banco', nivel: 1, peso: 'carga',
      musculos: { principais: ['Peitoral', 'Tríceps'], secundarios: ['Deltoide anterior'] },
      vol: { peito: 1, triceps: 0.5, ombros: 0.5 },
      passos: [
        'Sente com os halteres sobre as coxas e deite levando-os junto ao peito.',
        'Escápulas juntas, pés firmes no chão.',
        'Desça os halteres ao lado do peito, cotovelos a uns 45–70° do tronco.',
        'Empurre para cima aproximando os halteres no topo, sem bater um no outro.'
      ],
      erros: ['Descer só até a metade', 'Abrir demais os cotovelos', 'Soltar os halteres de qualquer jeito no fim (desça-os até as coxas)'],
      respiracao: 'Inspire na descida; solte o ar ao empurrar.',
      anim: {
        poses: {
          cima: { quadril: [110, 133], torso: -90, tornozelo: [150, 181], joe: 'u', mao: [66, 80], cot: 'd' },
          baixo: { quadril: [110, 133], torso: -90, tornozelo: [150, 181], joe: 'u', mao: [84, 124], cot: 'd' }
        },
        seq: [['cima', 0.6, 'Escápulas juntas, pés firmes'], ['baixo', 2, 'Desça os halteres ao lado do peito'], ['baixo', 0.3, 'Alongue sem perder o controle'], ['cima', 1.1, 'Empurre e aproxime no topo']],
        props: [{ t: 'banco', x: 24, y: 139, w: 112 }, { t: 'halter', em: 'punho', o: 'ponta' }],
        foco: ['peito', 'triceps', 'ombros']
      }
    },
    {
      id: 'flexao', nome: 'Flexão de braço', grupo: 'Peito', padrao: 'empurrar-h',
      tipo: 'composto', equip: 'peso do corpo', nivel: 2, alt: 'flexao-inclinada', peso: 'corpo',
      musculos: { principais: ['Peitoral', 'Tríceps'], secundarios: ['Deltoide anterior', 'Core'] },
      vol: { peito: 1, triceps: 0.5, ombros: 0.5, core: 0.5 },
      passos: [
        'Mãos no chão um pouco mais abertas que os ombros.',
        'Corpo em linha reta da cabeça aos calcanhares: abdômen e glúteos contraídos.',
        'Desça o peito até perto do chão, cotovelos a uns 45° do tronco.',
        'Empurre o chão até estender os braços.'
      ],
      erros: ['Quadril caindo (a lombar afunda)', 'Quadril alto demais', 'Movimento curto'],
      respiracao: 'Inspire ao descer; solte o ar ao empurrar.',
      progressao: 'Se não conseguir 8 boas repetições, use a flexão inclinada.',
      anim: {
        poses: {
          cima: { quadril: [103, 143], torso: 70, cabeca: -5, tornozelo: [22, 171], pe: 20, mao: [150, 184], cot: 'b' },
          baixo: { quadril: [108, 169.5], torso: 88.3, cabeca: -5, tornozelo: [22, 171], pe: 3, mao: [150, 184], cot: 'b' }
        },
        seq: [['cima', 0.6, 'Corpo em linha reta'], ['baixo', 1.8, 'Desça o peito até perto do chão'], ['baixo', 0.2, ''], ['cima', 1, 'Empurre o chão']],
        props: [{ t: 'tapete', x1: 8, x2: 190 }],
        foco: ['peito', 'triceps', 'abdomen']
      }
    },
    {
      id: 'flexao-inclinada', nome: 'Flexão inclinada (mãos no banco)', grupo: 'Peito', padrao: 'empurrar-h',
      tipo: 'composto', equip: 'peso do corpo e banco', nivel: 1, peso: 'corpo',
      musculos: { principais: ['Peitoral', 'Tríceps'], secundarios: ['Deltoide anterior', 'Core'] },
      vol: { peito: 1, triceps: 0.5, ombros: 0.5, core: 0.5 },
      passos: [
        'Mãos na borda de um banco firme, um pouco mais abertas que os ombros.',
        'Corpo em linha reta, apoiado na ponta dos pés.',
        'Desça o peito até a borda do banco.',
        'Empurre até estender os braços.'
      ],
      erros: ['Quadril caindo', 'Cotovelos muito abertos'],
      respiracao: 'Inspire ao descer; solte o ar ao empurrar.',
      progressao: 'Quanto mais baixo o apoio, mais difícil. Evolua até a flexão no chão.',
      anim: {
        poses: {
          cima: { quadril: [92.5, 116.7], torso: 50, cabeca: -5, tornozelo: [26.6, 172], pe: 40, mao: [150, 137], cot: 'b' },
          baixo: { quadril: [108.4, 145.4], torso: 72, cabeca: -5, tornozelo: [26.6, 172], pe: 18, mao: [150, 137], cot: 'b' }
        },
        seq: [['cima', 0.6, 'Corpo em linha reta'], ['baixo', 1.8, 'Desça o peito até o banco'], ['baixo', 0.2, ''], ['cima', 1, 'Empurre até estender os braços']],
        props: [{ t: 'banco', x: 138, y: 140, w: 72 }],
        foco: ['peito', 'triceps']
      }
    },

    /* ---------------- OMBROS ---------------- */
    {
      id: 'desenvolvimento', nome: 'Desenvolvimento com halteres', grupo: 'Ombros', padrao: 'empurrar-v',
      tipo: 'composto', equip: 'halteres', nivel: 1, peso: 'carga',
      musculos: { principais: ['Deltoides', 'Tríceps'], secundarios: ['Trapézio', 'Core'] },
      vol: { ombros: 1, triceps: 0.5 },
      passos: [
        'Em pé (ou sentado com encosto), halteres na altura dos ombros, palmas para a frente.',
        'Abdômen e glúteos contraídos para não arquear a lombar.',
        'Empurre os halteres para cima até quase estender os braços, aproximando-os sobre a cabeça.',
        'Desça controlando até a altura das orelhas.'
      ],
      erros: ['Arquear a lombar', 'Descer pouco', 'Bater os halteres no topo'],
      respiracao: 'Inspire embaixo; solte o ar ao empurrar.',
      anim: {
        vista: 'frente', vb: [0, -24, 240, 214],
        poses: {
          baixo: { quadril: [120, 96], braco: [65, 178] },
          cima: { quadril: [120, 96], braco: [160, 172] }
        },
        seq: [['baixo', 0.6, 'Halteres na altura dos ombros'], ['cima', 1.2, 'Empurre para cima'], ['cima', 0.3, ''], ['baixo', 1.8, 'Desça controlando']],
        props: [{ t: 'halter', em: 'ambos', o: 'h' }],
        foco: ['ombros', 'triceps']
      }
    },
    {
      id: 'elevacao-lateral', nome: 'Elevação lateral', grupo: 'Ombros', padrao: 'isolado-ombro',
      tipo: 'isolado', equip: 'halteres', nivel: 1, peso: 'carga',
      musculos: { principais: ['Deltoide lateral'], secundarios: ['Trapézio'] },
      vol: { ombros: 1 },
      passos: [
        'Em pé, halteres ao lado do corpo, cotovelos levemente dobrados.',
        'Eleve os braços para os lados até a altura dos ombros, conduzindo pelos cotovelos.',
        'Faça uma pausa curta e desça devagar.'
      ],
      erros: ['Balançar o corpo para subir', 'Subir os ombros em direção às orelhas', 'Carga alta demais'],
      respiracao: 'Solte o ar ao subir; inspire ao descer.',
      anim: {
        vista: 'frente',
        poses: {
          baixo: { quadril: [120, 96], braco: [8, 12] },
          cima: { quadril: [120, 96], braco: [86, 94] }
        },
        seq: [['baixo', 0.6, 'Cotovelos levemente dobrados'], ['cima', 1.2, 'Eleve até a altura dos ombros'], ['cima', 0.3, ''], ['baixo', 2, 'Desça devagar']],
        props: [{ t: 'halter', em: 'ambos', o: 'ponta' }],
        foco: ['ombros']
      }
    },

    /* ---------------- COSTAS E PUXAR ---------------- */
    {
      id: 'remada-curvada', nome: 'Remada curvada (barra)', grupo: 'Costas', padrao: 'puxar-h',
      tipo: 'composto', equip: 'barra', nivel: 2, alt: 'remada-unilateral', peso: 'carga',
      musculos: { principais: ['Dorsais', 'Romboides e trapézio médio'], secundarios: ['Bíceps', 'Deltoide posterior', 'Lombar'] },
      vol: { costas: 1, biceps: 0.5, ombros: 0.5 },
      passos: [
        'Segure a barra com as palmas para baixo, um pouco mais aberta que os ombros.',
        'Incline o tronco à frente (uns 45–60°), joelhos levemente dobrados e costas retas.',
        'Puxe a barra em direção ao umbigo levando os cotovelos para trás.',
        'Desça controlando até estender os braços, sem mudar a inclinação do tronco.'
      ],
      erros: ['Levantar o tronco a cada repetição', 'Arredondar as costas', 'Dar impulso com o quadril'],
      respiracao: 'Solte o ar ao puxar; inspire ao descer.',
      anim: {
        poses: {
          baixo: { quadril: [86, 104], torso: 60, cabeca: -12, tornozelo: [110, 181], mao: [129, 136], cot: 'u' },
          cima: { quadril: [86, 104], torso: 60, cabeca: -12, tornozelo: [110, 181], mao: [116, 100], cot: 'u' }
        },
        seq: [['baixo', 0.6, 'Tronco inclinado, costas retas'], ['cima', 1, 'Puxe a barra até o umbigo'], ['cima', 0.4, 'Junte as escápulas'], ['baixo', 1.6, 'Desça controlando']],
        props: [{ t: 'anilha', em: 'punho', r: 19 }],
        foco: ['costas', 'biceps']
      }
    },
    {
      id: 'remada-unilateral', nome: 'Remada unilateral com halter (serrote)', grupo: 'Costas', padrao: 'puxar-h',
      tipo: 'composto', equip: 'halteres e banco', nivel: 1, peso: 'carga', lado: true,
      musculos: { principais: ['Dorsais', 'Romboides'], secundarios: ['Bíceps', 'Deltoide posterior'] },
      vol: { costas: 1, biceps: 0.5 },
      passos: [
        'Joelho e mão do mesmo lado apoiados no banco; a outra perna firme no chão.',
        'Costas retas e paralelas ao chão, halter pendurado sob o ombro.',
        'Puxe o halter em direção ao quadril, com o cotovelo junto ao corpo.',
        'Desça até estender o braço, sentindo alongar as costas.'
      ],
      erros: ['Girar o tronco para subir o peso', 'Puxar só com o braço, sem levar o cotovelo para trás'],
      respiracao: 'Solte o ar ao puxar; inspire ao descer.',
      anim: {
        poses: {
          baixo: { quadril: [92, 98], torso: 90, cabeca: -12, tornozelo: [100, 181], perna2: [0, -90], pe2: -95, mao: [142, 155], cot: 'u', mao2: [146, 142], cot2: 'b' },
          cima: { quadril: [92, 98], torso: 90, cabeca: -12, tornozelo: [100, 181], perna2: [0, -90], pe2: -95, mao: [120, 104], cot: 'u', mao2: [146, 142], cot2: 'b' }
        },
        seq: [['baixo', 0.6, 'Costas retas, braço estendido'], ['cima', 1, 'Leve o cotovelo para trás, rumo ao quadril'], ['cima', 0.4, ''], ['baixo', 1.6, 'Desça alongando as costas']],
        props: [{ t: 'banco', x: 42, y: 146, w: 122 }, { t: 'halter', em: 'punho', o: 'h' }],
        foco: ['costas', 'biceps']
      }
    },
    {
      id: 'remada-baixa', nome: 'Remada baixa (polia, sentado)', grupo: 'Costas', padrao: 'puxar-h',
      tipo: 'composto', equip: 'polia', nivel: 1, peso: 'carga',
      musculos: { principais: ['Dorsais', 'Romboides e trapézio médio'], secundarios: ['Bíceps', 'Deltoide posterior'] },
      vol: { costas: 1, biceps: 0.5 },
      passos: [
        'Sente com os pés apoiados e os joelhos levemente dobrados.',
        'Comece com os braços estendidos e o tronco um pouco à frente, sem arredondar.',
        'Puxe o triângulo até a barriga, levando os cotovelos para trás e juntando as escápulas.',
        'Volte devagar estendendo os braços.'
      ],
      erros: ['Jogar o tronco para trás para puxar', 'Encolher os ombros'],
      respiracao: 'Solte o ar ao puxar; inspire ao voltar.',
      anim: {
        poses: {
          ini: { quadril: [70, 156], torso: 15, cabeca: -5, tornozelo: [150, 150], joe: 'u', pe: 172, mao: [136, 128], cot: 'b' },
          fim: { quadril: [70, 156], torso: -5, tornozelo: [150, 150], joe: 'u', pe: 172, mao: [88, 134], cot: 'b' }
        },
        seq: [['ini', 0.6, 'Braços estendidos, coluna neutra'], ['fim', 1.1, 'Puxe até a barriga, cotovelos para trás'], ['fim', 0.4, 'Junte as escápulas'], ['ini', 1.6, 'Volte estendendo os braços']],
        props: [
          { t: 'caixa', x: 40, y: 162, w: 56 },
          { t: 'linha', pts: [[157, 116], [157, 186]], w: 6 },
          { t: 'polia', x: 204, y: 140 },
          { t: 'cabo', de: [204, 140], em: 'punho' }
        ],
        foco: ['costas', 'biceps']
      }
    },
    {
      id: 'puxada-frente', nome: 'Puxada na frente (pulldown)', grupo: 'Costas', padrao: 'puxar-v',
      tipo: 'composto', equip: 'polia', nivel: 1, peso: 'carga',
      musculos: { principais: ['Dorsais'], secundarios: ['Bíceps', 'Romboides', 'Deltoide posterior'] },
      vol: { costas: 1, biceps: 0.5 },
      passos: [
        'Ajuste o apoio para travar as coxas.',
        'Pegada com as palmas para a frente, um pouco mais aberta que os ombros.',
        'Puxe a barra até o alto do peito, levando os cotovelos para baixo e para trás.',
        'Suba controlando até estender os braços.'
      ],
      erros: ['Puxar atrás da nuca', 'Jogar o corpo para trás', 'Subida sem controle'],
      respiracao: 'Solte o ar ao puxar; inspire ao subir.',
      anim: {
        vista: 'frente',
        poses: {
          cima: { quadril: [120, 128], esc: { coxa: 0.3 }, perna: [30, 2], mao: [162, 24], cot: 'o' },
          baixo: { quadril: [120, 128], esc: { coxa: 0.3 }, perna: [30, 2], mao: [160, 70], cot: 'o' }
        },
        seq: [['cima', 0.6, 'Braços estendidos, peito alto'], ['baixo', 1.1, 'Puxe a barra até o alto do peito'], ['baixo', 0.4, 'Cotovelos para baixo e para trás'], ['cima', 1.7, 'Suba controlando']],
        props: [
          { t: 'linha', pts: [[94, 137], [146, 137]], w: 7, cls: 'b-estofado-l' },
          { t: 'caboFrente', de: [120, 0] },
          { t: 'barraFrente' }
        ],
        foco: ['costas', 'biceps']
      }
    },
    {
      id: 'barra-fixa', nome: 'Barra fixa (pull-up)', grupo: 'Costas', padrao: 'puxar-v',
      tipo: 'composto', equip: 'barra fixa', nivel: 3, alt: 'puxada-frente', peso: 'corpo',
      musculos: { principais: ['Dorsais'], secundarios: ['Bíceps', 'Romboides', 'Core'] },
      vol: { costas: 1, biceps: 0.5 },
      passos: [
        'Pendure-se com as palmas para a frente, um pouco mais aberto que os ombros.',
        'Ative as escápulas (ombros para baixo) antes de puxar.',
        'Puxe até o queixo passar a barra, com os cotovelos indo em direção às costelas.',
        'Desça até estender os braços, sem balançar.'
      ],
      erros: ['Meia repetição', 'Balançar o corpo para ganhar impulso'],
      respiracao: 'Solte o ar ao subir; inspire ao descer.',
      progressao: 'Ainda não faz 5? Use elástico de assistência ou a máquina graviton, ou faça só a descida lenta (3–5 s).',
      anim: {
        vista: 'frente', chao: false,
        poses: {
          baixo: { quadril: [120, 128], esc: { perna: 0.45 }, perna: [4, -14], mao: [152, 22], cot: 'o' },
          cima: { quadril: [120, 80], esc: { perna: 0.45 }, perna: [4, -14], mao: [152, 22], cot: 'o' }
        },
        seq: [['baixo', 0.7, 'Pendurado, ombros ativos'], ['cima', 1.2, 'Puxe até o queixo passar a barra'], ['cima', 0.3, ''], ['baixo', 1.8, 'Desça até estender os braços']],
        props: [{ t: 'barraFixa', y: 22, x1: 58, x2: 182, topo: 0 }],
        foco: ['costas', 'biceps']
      }
    },

    /* ---------------- BRAÇOS ---------------- */
    {
      id: 'rosca-direta', nome: 'Rosca direta', grupo: 'Braços', padrao: 'isolado-braco',
      tipo: 'isolado', equip: 'halteres', nivel: 1, peso: 'carga',
      musculos: { principais: ['Bíceps'], secundarios: ['Braquial', 'Antebraço'] },
      vol: { biceps: 1 },
      passos: [
        'Em pé, halteres ao lado do corpo, palmas para a frente.',
        'Cotovelos parados junto ao tronco.',
        'Suba os halteres dobrando os cotovelos, sem balançar o corpo.',
        'Desça devagar até estender os braços.'
      ],
      erros: ['Balançar o tronco', 'Cotovelos indo para a frente', 'Descida rápida'],
      respiracao: 'Solte o ar ao subir; inspire ao descer.',
      anim: {
        poses: {
          baixo: { quadril: [106, 96], torso: 0, tornozelo: [110, 181], braco: [2, 4] },
          cima: { quadril: [106, 96], torso: 0, tornozelo: [110, 181], braco: [8, 145] }
        },
        seq: [['baixo', 0.5, 'Cotovelos junto ao corpo'], ['cima', 1, 'Suba dobrando os cotovelos'], ['cima', 0.4, ''], ['baixo', 1.8, 'Desça devagar']],
        props: [{ t: 'halter', em: 'punho', o: 'ponta' }],
        foco: ['biceps']
      }
    },
    {
      id: 'triceps-polia', nome: 'Tríceps na polia', grupo: 'Braços', padrao: 'isolado-braco',
      tipo: 'isolado', equip: 'polia', nivel: 1, peso: 'carga',
      musculos: { principais: ['Tríceps'], secundarios: [] },
      vol: { triceps: 1 },
      passos: [
        'De frente para a polia alta, corda ou barra na mão, tronco levemente inclinado.',
        'Cotovelos colados ao lado do corpo.',
        'Estenda os cotovelos até os braços ficarem retos.',
        'Volte devagar até o antebraço passar um pouco da horizontal, sem mexer os cotovelos.'
      ],
      erros: ['Cotovelos indo para a frente e para trás', 'Usar o peso do corpo'],
      respiracao: 'Solte o ar ao estender; inspire ao voltar.',
      anim: {
        poses: {
          cima: { quadril: [104, 96], torso: 12, cabeca: -6, tornozelo: [108, 181], braco: [8, 120] },
          baixo: { quadril: [104, 96], torso: 12, cabeca: -6, tornozelo: [108, 181], braco: [8, 4] }
        },
        seq: [['cima', 0.5, 'Cotovelos colados ao corpo'], ['baixo', 1.1, 'Estenda os cotovelos'], ['baixo', 0.4, 'Braços retos, segure'], ['cima', 1.6, 'Volte devagar sem mexer os cotovelos']],
        props: [
          { t: 'linha', pts: [[174, 0], [174, 186]], w: 7 },
          { t: 'polia', x: 160, y: 12 },
          { t: 'cabo', de: [160, 12], em: 'punho' }
        ],
        foco: ['triceps']
      }
    },

    /* ---------------- CORE ---------------- */
    {
      id: 'prancha', nome: 'Prancha', grupo: 'Core', padrao: 'core',
      tipo: 'core', equip: 'peso do corpo', nivel: 1, peso: 'corpo', tempo: true,
      musculos: { principais: ['Abdômen (reto e transverso)'], secundarios: ['Oblíquos', 'Glúteos', 'Ombros'] },
      vol: { core: 1 },
      passos: [
        'Antebraços no chão, cotovelos embaixo dos ombros.',
        'Pés juntos na ponta, corpo em linha reta.',
        'Contraia abdômen e glúteos como se fosse levar um soco na barriga.',
        'Respire normalmente e segure o tempo pedido.'
      ],
      erros: ['Quadril caindo', 'Quadril alto demais', 'Prender a respiração'],
      respiracao: 'Respire curto e contínuo, sem soltar o abdômen.',
      progressao: 'Iniciante: comece com os joelhos apoiados.',
      anim: {
        poses: {
          joelhos: { quadril: [102.5, 167.5], torso: 72, cabeca: -8, perna: [-72, -90], pe: -100, braco: [0, 90] },
          prancha: { quadril: [100.5, 159], torso: 82, cabeca: -8, perna: [-82, -82], pe: 8, braco: [0, 90] }
        },
        seq: [['joelhos', 1, 'Antebraços e joelhos no chão'], ['prancha', 1, 'Suba: corpo em linha reta'], ['prancha', 3, 'Segure: abdômen e glúteos firmes, respire'], ['joelhos', 1, 'Desça e descanse']],
        props: [{ t: 'tapete', x1: 6, x2: 196 }],
        foco: ['abdomen', 'gluteos']
      }
    },
    {
      id: 'perdigueiro', nome: 'Perdigueiro (bird dog)', grupo: 'Core', padrao: 'core',
      tipo: 'core', equip: 'peso do corpo', nivel: 1, peso: 'corpo', lado: true,
      musculos: { principais: ['Core', 'Glúteos'], secundarios: ['Lombar', 'Ombros'] },
      vol: { core: 1, gluteos: 0.5 },
      passos: [
        'Em quatro apoios: mãos embaixo dos ombros, joelhos embaixo do quadril.',
        'Estenda um braço à frente e a perna oposta para trás, até a linha do tronco.',
        'Segure 2 s sem girar o quadril e volte devagar. Alterne os lados.'
      ],
      erros: ['Girar o quadril', 'Arquear a lombar levantando demais a perna'],
      respiracao: 'Solte o ar ao estender; inspire ao voltar.',
      anim: {
        poses: {
          base: { quadril: [90, 138], torso: 76, cabeca: -6, perna: [0, -90], pe: -100, mao: [138.5, 184], cot: 'b' },
          ext: { quadril: [90, 138], torso: 76, cabeca: -6, perna: [0, -90], pe: -100, perna2: [-94, -94], pe2: -95, braco: [96, 96], mao2: [138.5, 184], cot2: 'b' }
        },
        seq: [['base', 0.8, 'Mãos sob os ombros, joelhos sob o quadril'], ['ext', 1.4, 'Estenda braço e perna opostos'], ['ext', 1.6, 'Segure sem girar o quadril'], ['base', 1.2, 'Volte devagar e troque o lado']],
        props: [{ t: 'tapete', x1: 6, x2: 200 }],
        foco: ['abdomen', 'gluteos', 'lombar']
      }
    },
    {
      id: 'dead-bug', nome: 'Dead bug', grupo: 'Core', padrao: 'core',
      tipo: 'core', equip: 'peso do corpo', nivel: 1, peso: 'corpo', lado: true,
      musculos: { principais: ['Abdômen (transverso e reto)'], secundarios: ['Flexores do quadril'] },
      vol: { core: 1 },
      passos: [
        'Deitado de costas, braços apontando para o teto, quadril e joelhos dobrados a 90°.',
        'Cole a lombar no chão.',
        'Estenda um braço para trás e a perna oposta à frente, sem tirar a lombar do chão.',
        'Volte e troque o lado.'
      ],
      erros: ['Lombar descolando do chão', 'Fazer rápido demais'],
      respiracao: 'Solte o ar ao estender; inspire ao voltar.',
      anim: {
        poses: {
          base: { quadril: [130, 178], torso: -90, perna: [180, 90], pe: 170, braco: [180, 180] },
          ext: { quadril: [130, 178], torso: -90, perna: [96, 92], pe: 170, perna2: [180, 90], pe2: 170, braco: [180, 180], braco2: [265, 265] }
        },
        seq: [['base', 0.8, 'Lombar colada no chão'], ['ext', 1.6, 'Estenda braço e perna opostos, soltando o ar'], ['ext', 0.6, ''], ['base', 1.4, 'Volte e troque o lado']],
        props: [{ t: 'tapete', x1: 30, x2: 230 }],
        foco: ['abdomen']
      }
    },

    /* ---------------- CARDIO ---------------- */
    {
      id: 'caminhada', nome: 'Caminhada na esteira', grupo: 'Cardio', padrao: 'cardio',
      tipo: 'cardio', equip: 'esteira', nivel: 1, peso: 'corpo', tempo: true,
      musculos: { principais: ['Coração e pulmões'], secundarios: ['Pernas'] },
      vol: {},
      passos: [
        'Comece em ritmo leve por 2–3 minutos.',
        'Suba até um ritmo em que você ainda fala frases, mas não consegue cantar: isso é intensidade moderada.',
        'Postura alta, passos naturais, braços soltos. Evite se apoiar no painel.'
      ],
      erros: ['Segurar no corrimão o tempo todo', 'Começar forte demais'],
      respiracao: 'Respire pelo nariz e pela boca, sem prender.',
      anim: {
        poses: {
          p1: { quadril: [110, 99], torso: 4, perna: [24, 10], pe: 95, perna2: [-16, -40], pe2: 40, braco: [-18, -6], braco2: [22, 58] },
          p2: { quadril: [110, 96], torso: 4, perna: [2, -6], pe: 82, perna2: [16, -50], pe2: 40, braco: [0, 10], braco2: [0, 10] },
          p3: { quadril: [110, 99], torso: 4, perna: [-16, -40], pe: 40, perna2: [24, 10], pe2: 95, braco: [22, 58], braco2: [-18, -6] },
          p4: { quadril: [110, 96], torso: 4, perna: [16, -50], pe: 40, perna2: [2, -6], pe2: 82, braco: [0, 10], braco2: [0, 10] }
        },
        seq: [['p1', 0.32, 'Ritmo em que ainda dá para conversar'], ['p2', 0.32], ['p3', 0.32], ['p4', 0.32]],
        props: [{ t: 'esteira', x1: 52, x2: 172, yc: 100 }],
        foco: []
      }
    }
  ];

  const MAPA = {};
  E.forEach((e) => { MAPA[e.id] = e; });
  global.EXERCICIOS = E;
  global.EXERCICIOS_MAPA = MAPA;
})(window);
