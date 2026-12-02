/* FOCO — referencias.js
   Base científica do app: o que cada escolha segue e de onde vem.
   Referências conferidas em dez/2026 (DOI e conclusão principal). */
(function (global) {
  'use strict';

  const REFS = {
    oms: { c: 'Bull FC, Al-Ansari SS, Biddle S, et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med. 2020;54(24):1451–1462.', doi: '10.1136/bjsports-2020-102955' },
    acsm26: { c: 'Currier BS, D’Souza AC, Singh MAF, et al. Resistance training prescription for muscle function, hypertrophy, and physical performance in healthy adults: an overview of reviews. Med Sci Sports Exerc. 2026;58(4):851–872. (Posicionamento ACSM)', doi: '10.1249/MSS.0000000000003897' },
    acsm09: { c: 'American College of Sports Medicine (Ratamess NA, Alvar BA, et al.). Progression models in resistance training for healthy adults. Med Sci Sports Exerc. 2009;41(3):687–708.', doi: '10.1249/MSS.0b013e3181915670' },
    garber: { c: 'Garber CE, Blissmer B, Deschenes MR, et al. Quantity and quality of exercise for developing and maintaining cardiorespiratory, musculoskeletal, and neuromotor fitness in apparently healthy adults. Med Sci Sports Exerc. 2011;43(7):1334–1359.', doi: '10.1249/MSS.0b013e318213fefb' },
    freq16: { c: 'Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy: a systematic review and meta-analysis. Sports Med. 2016;46(11):1689–1697.', doi: '10.1007/s40279-016-0543-8' },
    freq19: { c: 'Schoenfeld BJ, Grgic J, Krieger J. How many times per week should a muscle be trained to maximize muscle hypertrophy? A systematic review and meta-analysis. J Sports Sci. 2019;37(11):1286–1295.', doi: '10.1080/02640414.2018.1555906' },
    vol17: { c: 'Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass: a systematic review and meta-analysis. J Sports Sci. 2017;35(11):1073–1082.', doi: '10.1080/02640414.2016.1210197' },
    vol22: { c: 'Baz-Valle E, Balsalobre-Fernández C, Alix-Fages C, Santos-Concejero J. A systematic review of the effects of different resistance training volumes on muscle hypertrophy. J Hum Kinet. 2022;81:199–210.', doi: '10.2478/hukin-2022-0017' },
    carga17: { c: 'Schoenfeld BJ, Grgic J, Ogborn D, Krieger JW. Strength and hypertrophy adaptations between low- vs. high-load resistance training: a systematic review and meta-analysis. J Strength Cond Res. 2017;31(12):3508–3523.', doi: '10.1519/JSC.0000000000002200' },
    carga21: { c: 'Lopez P, Radaelli R, Taaffe DR, et al. Resistance training load effects on muscle hypertrophy and strength gain: systematic review and network meta-analysis. Med Sci Sports Exerc. 2021;53(6):1206–1216.', doi: '10.1249/MSS.0000000000002585' },
    rir16: { c: 'Zourdos MC, Klemp A, Dolan C, et al. Novel resistance training-specific rating of perceived exertion scale measuring repetitions in reserve. J Strength Cond Res. 2016;30(1):267–275.', doi: '10.1519/JSC.0000000000001049' },
    rir16b: { c: 'Helms ER, Cronin J, Storey A, Zourdos MC. Application of the repetitions in reserve-based rating of perceived exertion scale for resistance training. Strength Cond J. 2016;38(4):42–49.', doi: '10.1519/SSC.0000000000000218' },
    falha23: { c: 'Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ. Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy: a systematic review with meta-analysis. Sports Med. 2023;53(3):649–665.', doi: '10.1007/s40279-022-01784-y' },
    falha24: { c: 'Robinson ZP, Pelland JC, Remmert JF, et al. Exploring the dose–response relationship between estimated resistance training proximity to failure, strength gain, and muscle hypertrophy: a series of meta-regressions. Sports Med. 2024;54(9).', doi: '10.1007/s40279-024-02069-2' },
    desc16: { c: 'Schoenfeld BJ, Pope ZK, Benik FM, et al. Longer interset rest periods enhance muscle strength and hypertrophy in resistance-trained men. J Strength Cond Res. 2016;30(7):1805–1812.', doi: '10.1519/JSC.0000000000001272' },
    desc17: { c: 'Grgic J, Lazinica B, Mikulic P, Krieger JW, Schoenfeld BJ. The effects of short versus long inter-set rest intervals in resistance training on measures of muscle hypertrophy: a systematic review. Eur J Sport Sci. 2017;17(8):983–993.', doi: '10.1080/17461391.2017.1340524' },
    tempo15: { c: 'Schoenfeld BJ, Ogborn DI, Krieger JW. Effect of repetition duration during resistance training on muscle hypertrophy: a systematic review and meta-analysis. Sports Med. 2015;45(4):577–585.', doi: '10.1007/s40279-015-0304-0' },
    bell: { c: 'Bell L, Strafford BW, Coleman M, Androulakis Korakakis P, Nolan D. Integrating deloading into strength and physique sports training programmes: an international Delphi consensus approach. Sports Med Open. 2023;9:87.', doi: '10.1186/s40798-023-00633-0' },
    fradkin: { c: 'Fradkin AJ, Zazryn TR, Smoliga JM. Effects of warming-up on physical performance: a systematic review with meta-analysis. J Strength Cond Res. 2010;24(1):140–148.', doi: '10.1519/JSC.0b013e3181c643a0' },
    momma: { c: 'Momma H, Kawakami R, Honda T, Sawada SS. Muscle-strengthening activities are associated with lower risk and mortality in major non-communicable diseases: a systematic review and meta-analysis of cohort studies. Br J Sports Med. 2022;56(13):755–763.', doi: '10.1136/bjsports-2021-105061' },
    wilson: { c: 'Wilson JM, Marin PJ, Rhea MR, et al. Concurrent training: a meta-analysis examining interference of aerobic and resistance exercises. J Strength Cond Res. 2012;26(8):2293–2307.', doi: '10.1519/JSC.0b013e31823a3e2d' },
    talk: { c: 'Reed JL, Pipe AL. The talk test: a useful tool for prescribing and monitoring exercise intensity. Curr Opin Cardiol. 2014;29(5):475–480.', doi: '10.1097/HCO.0000000000000097' },
    passos: { c: 'Paluch AE, Bajpai S, Bassett DR, et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. Lancet Public Health. 2022;7(3):e219–e228.', doi: '10.1016/S2468-2667(21)00302-9' },
    mifflin: { c: 'Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241–247.', doi: '10.1093/ajcn/51.2.241' },
    frank05: { c: 'Frankenfield D, Roth-Yousey L, Compher C. Comparison of predictive equations for resting metabolic rate in healthy nonobese and obese adults: a systematic review. J Am Diet Assoc. 2005;105(5):775–789.', doi: '10.1016/j.jada.2005.02.005' },
    fao04: { c: 'FAO/WHO/UNU. Human energy requirements: report of a joint FAO/WHO/UNU expert consultation. Rome: FAO; 2004. (Food and Nutrition Technical Report Series, 1).', url: 'https://www.fao.org/4/y5686e/y5686e00.htm' },
    prot18: { c: 'Morton RW, Murphy KT, McKellar SR, et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. Br J Sports Med. 2018;52(6):376–384.', doi: '10.1136/bjsports-2017-097608' },
    issn17: { c: 'Jäger R, Kerksick CM, Campbell BI, et al. International Society of Sports Nutrition position stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.', doi: '10.1186/s12970-017-0177-8' },
    refeicao18: { c: 'Schoenfeld BJ, Aragon AA. How much protein can the body use in a single meal for muscle-building? Implications for daily protein distribution. J Int Soc Sports Nutr. 2018;15:10.', doi: '10.1186/s12970-018-0215-1' },
    helms14: { c: 'Helms ER, Aragon AA, Fitschen PJ. Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation. J Int Soc Sports Nutr. 2014;11:20.', doi: '10.1186/1550-2783-11-20' },
    iraki19: { c: 'Iraki J, Fitschen P, Espinar S, Helms E. Nutrition recommendations for bodybuilders in the off-season: a narrative review. Sports. 2019;7(7):154.', doi: '10.3390/sports7070154' },
    iom05: { c: 'Institute of Medicine. Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids (Macronutrients). Washington, DC: National Academies Press; 2005.', doi: '10.17226/10490' },
    sono: { c: 'Watson NF, Badr MS, Belenky G, et al. Recommended amount of sleep for a healthy adult: a joint consensus statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep. 2015;38(6):843–844.', doi: '10.5665/sleep.4716' },
    gollwitzer: { c: 'Gollwitzer PM, Sheeran P. Implementation intentions and goal achievement: a meta-analysis of effects and processes. Adv Exp Soc Psychol. 2006;38:69–119.', doi: '10.1016/S0065-2601(06)38002-1' },
    harkin: { c: 'Harkin B, Webb TL, Chang BPI, et al. Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. Psychol Bull. 2016;142(2):198–229.', doi: '10.1037/bul0000025' },
    lally: { c: 'Lally P, van Jaarsveld CHM, Potts HWW, Wardle J. How are habits formed: modelling habit formation in the real world. Eur J Soc Psychol. 2010;40(6):998–1009.', doi: '10.1002/ejsp.674' },
    parq: { c: 'Warburton DER, Jamnik VK, Bredin SSD, Gledhill N. The Physical Activity Readiness Questionnaire for Everyone (PAR-Q+) and electronic Physical Activity Readiness Medical Examination (ePARmed-X+). Health Fit J Can. 2011;4(2):3–23. Versão atual: The 2023 PAR-Q+. Health Fit J Can. 2023;16(1):46–49.', doi: '10.14288/hfjc.v16i1.839' },
    acog: { c: 'ACOG Committee Opinion No. 804: Physical activity and exercise during pregnancy and the postpartum period. Obstet Gynecol. 2020;135(4):e178–e188.', doi: '10.1097/AOG.0000000000003772' },
    rce: { c: 'Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012;13(3):275–286.', doi: '10.1111/j.1467-789X.2011.00952.x' },
    lesuer: { c: 'LeSuer DA, McCormick JH, Mayhew JL, Wasserstein RL, Arnold MD. The accuracy of prediction equations for estimating 1-RM performance in the bench press, squat, and deadlift. J Strength Cond Res. 1997;11(4):211–213.' }
  };

  // Cada bloco: o que o app faz e por quê. [ids] apontam para REFS.
  const SECOES = [
    {
      titulo: 'Como o treino é montado',
      itens: [
        { t: 'Quanto treinar (volume)', x: 'O ganho de massa muscular cresce com o número de séries por semana: 10 ou mais séries semanais por músculo rendem mais que poucas séries, e 12–20 é uma faixa razoável para quem já treina. Por isso o Leve fica em cerca de 4–6 séries por músculo na semana, o Saúde em cerca de 6–10 e o Brutalkill em 10–20, subindo aos poucos.', r: ['vol17', 'vol22', 'acsm26'] },
        { t: 'Quantas vezes por semana', x: 'Treinar cada músculo pelo menos 2 vezes por semana foi melhor que 1 vez. Com o mesmo volume, a frequência importa pouco: ela serve para dividir as séries sem sessões enormes. Para força, o ACSM recomenda 2 ou mais sessões por semana.', r: ['freq16', 'freq19', 'acsm26'] },
        { t: 'Carga e repetições', x: 'Cargas leves e pesadas dão hipertrofia parecida quando a série chega perto da falha; cargas mais altas dão mais força. Para força, o ACSM 2026 cita cargas de 80% do máximo ou mais. Por isso o Brutalkill usa 5–8 repetições nos exercícios básicos e o Leve usa 12–15, mais seguro para aprender.', r: ['carga17', 'carga21', 'acsm26'] },
        { t: 'Esforço: RIR (repetições de reserva)', x: 'RIR é quantas repetições ainda sobravam quando você parou a série. Chegar perto da falha importa para a hipertrofia; ir até a falha total traz ganho pequeno, quase nulo. O app pede RIR 3–4 no Leve, 2–3 no Saúde e 0–2 no Brutalkill, com falha só nos exercícios isolados.', r: ['rir16', 'rir16b', 'falha24', 'falha23'] },
        { t: 'Descanso entre séries', x: 'Descansar 2–3 min nos exercícios pesados favoreceu força e hipertrofia em pessoas treinadas; acima de 60 s já funciona na maioria dos casos. O cronômetro do app segue esses tempos.', r: ['desc16', 'desc17', 'acsm09'] },
        { t: 'Velocidade da repetição', x: 'Uma faixa ampla de duração por repetição dá resultado parecido; repetições muito lentas (mais de 10 s) rendem menos. A animação mostra cerca de 2 s na descida e cerca de 1 s na subida só para você manter o controle.', r: ['tempo15'] },
        { t: 'Progressão de carga', x: 'Treino progressivo é a base da recomendação do ACSM. O app usa a dupla progressão: quando você bate o topo da faixa de repetições em todas as séries, sobe a carga (cerca de 2,5–5%) e volta ao início da faixa; senão, tenta +1 repetição.', r: ['acsm26', 'acsm09'] },
        { t: 'Ordem dos exercícios', x: 'Exercícios que usam várias articulações (agachamento, supino, remada) vêm antes dos isolados.', r: ['acsm09'] },
        { t: 'Semana leve (deload)', x: 'No Brutalkill, depois de 4 semanas pesadas vem 1 semana com metade das séries e um pouco menos de carga. Deload é uma redução planejada do esforço para recuperar. A frequência exata vem da prática de treinadores, não de uma regra científica.', r: ['bell'] },
        { t: 'Aquecimento', x: 'Numa meta-análise, aquecer melhorou o desempenho em 79% dos critérios avaliados. Por isso todo treino começa com 5 min de cardio leve e séries de aproximação no primeiro exercício.', r: ['fradkin'] },
        { t: 'Iniciantes', x: 'Quem está começando faz 1–3 séries de 8–12 repetições (ou 10–15 se estiver muito destreinado), 2–3 vezes por semana. Exercícios mais técnicos (agachamento livre, terra, barra fixa) só entram depois de 4 a 12 semanas, conforme a sua experiência.', r: ['acsm09', 'garber'] }
      ]
    },
    {
      titulo: 'Saúde e cardio',
      itens: [
        { t: 'O mínimo da OMS', x: 'Adultos: 150–300 min por semana de atividade moderada (ou 75–150 min vigorosa) e fortalecimento muscular em 2 ou mais dias. Acima de 65 anos: atividade com equilíbrio e força em 3 ou mais dias.', r: ['oms'] },
        { t: 'Força protege a saúde', x: 'Em estudos de acompanhamento, 30–60 min por semana de treino de força se associaram a cerca de 10–20% menos risco de morte por todas as causas, doença cardiovascular e câncer.', r: ['momma'] },
        { t: 'Como saber se o cardio está moderado', x: 'Teste da fala: dá para conversar, mas não para cantar. Se não consegue falar frases, está vigoroso.', r: ['talk'] },
        { t: 'Passos por dia', x: 'Mais passos por dia se associaram a menor mortalidade, com o benefício se estabilizando por volta de 6–8 mil passos (60 anos ou mais) e 8–10 mil (abaixo de 60).', r: ['passos'] },
        { t: 'Cardio sem atrapalhar a musculação', x: 'Corrida atrapalhou mais o ganho de força e massa do que a bicicleta, e sessões longas e frequentes atrapalharam mais. No Brutalkill, o HIIT é na bike e longe do treino de pernas.', r: ['wilson'] },
        { t: 'Sono', x: 'Adultos precisam de 7 horas ou mais por noite. Sono curto prejudica a recuperação e o foco.', r: ['sono'] }
      ]
    },
    {
      titulo: 'Alimentação',
      itens: [
        { t: 'Gasto de energia', x: 'O metabolismo basal é calculado pela equação de Mifflin-St Jeor, a mais precisa entre as avaliadas, e multiplicado pelo fator de atividade da FAO/OMS. É uma estimativa: confira na balança por 2–3 semanas e ajuste cerca de 10% se o peso não andar como esperado.', r: ['mifflin', 'frank05', 'fao04'] },
        { t: 'Proteína', x: 'O benefício da proteína para a massa muscular se estabiliza perto de 1,6 g por kg por dia (com margem até cerca de 2,2). A ISSN recomenda 1,4–2,0 g/kg para quem treina, e em déficit calórico vale ficar mais alto. O app usa 1,6 g/kg para manter ou ganhar e 2,0 g/kg para perder gordura. Com IMC acima de 30, usa o peso equivalente a IMC 25 (ajuste prático).', r: ['prot18', 'issn17', 'helms14'] },
        { t: 'Proteína em cada refeição', x: 'Cerca de 0,4 g/kg por refeição, em pelo menos 4 refeições ao dia.', r: ['refeicao18'] },
        { t: 'Perder gordura', x: 'Perder cerca de 0,5–1% do peso por semana ajuda a preservar a massa magra. O app usa 20% abaixo do gasto, sem descer do metabolismo basal.', r: ['helms14'] },
        { t: 'Ganhar massa', x: 'Superávit moderado, para ganhar cerca de 0,25–0,5% do peso por semana. O app usa 10% acima do gasto.', r: ['iraki19'] },
        { t: 'Gorduras e carboidratos', x: 'Gorduras entre 20% e 35% das calorias; carboidratos entre 45% e 65%. O resto você distribui como preferir.', r: ['iom05'] }
      ]
    },
    {
      titulo: 'Foco e hábito',
      itens: [
        { t: 'Plano "quando e onde"', x: 'Decidir antes quando, onde e como você vai agir (intenção de implementação) teve efeito médio-grande no cumprimento de metas. Por isso o app pede os seus dias, horário e local de treino.', r: ['gollwitzer'] },
        { t: 'Registrar o progresso', x: 'Monitorar o progresso aumenta a chance de atingir a meta. Por isso cada série fica registrada e vira gráfico.', r: ['harkin'] },
        { t: 'Quanto tempo até virar hábito', x: 'No estudo, o tempo até um hábito ficar automático variou de 18 a 254 dias, em torno de 66 dias. Falhar um dia isolado não atrapalhou. A barra de 66 dias do app vem daí.', r: ['lally'] }
      ]
    },
    {
      titulo: 'Segurança',
      itens: [
        { t: 'Questionário de saúde (PAR-Q+)', x: 'As 7 perguntas gerais do PAR-Q+ (versão 2023). Qualquer "sim" pede avaliação médica antes de aumentar a intensidade; o Brutalkill fica bloqueado até você confirmar a liberação.', r: ['parq'] },
        { t: 'Gestação', x: 'Exercício na gestação é recomendado, com avaliação do obstetra antes de começar.', r: ['acog'] },
        { t: 'IMC e cintura', x: 'O IMC não separa gordura de músculo. A relação cintura/altura identifica risco cardiometabólico melhor que o IMC; abaixo de 0,5 é o valor de referência mais usado.', r: ['rce'] },
        { t: 'Força máxima estimada', x: 'O gráfico de progresso usa a fórmula de Epley para estimar 1 repetição máxima. Essas fórmulas acertam a tendência, mas erram o valor exato, principalmente no levantamento terra.', r: ['lesuer'] }
      ]
    }
  ];

  global.REFERENCIAS = { REFS, SECOES };
})(window);
