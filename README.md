# FOCO — treino guiado por ciência

App web para começar na academia do jeito certo. Você informa seus dados (idade, altura, peso, experiência, dias livres), responde o questionário de saúde PAR-Q+ e escolhe um dos 3 modos:

| Modo | Para quem | Dias/semana | Reps | Esforço (RIR) | Séries por músculo/semana |
|---|---|---|---|---|---|
| **Treino Leve** | começando do zero, 65+, alguma restrição | 2–3 | 12–15 | 3–4 | 4–6 |
| **Manter a Saúde** | ficar forte e saudável sem morar na academia | 2–4 | 8–12 | 2–3 | 6–10 |
| **Foco Total — Brutalkill** | quem tem base e treina 4–5×/semana | 4–5 | 5–8 nos básicos | 0–2 | 10–20 |

O que o app faz:

- Monta o treino (corpo inteiro A/B ou superior/inferior) dentro do tempo que você tem.
- Mostra **cada exercício animado**, com os músculos trabalhados em destaque, passo a passo, erros comuns e respiração.
- **Modo foco** durante o treino: série atual, carga sugerida, registro de carga/reps/RIR, cronômetro de descanso com som e vibração, tela sempre ligada.
- **Progressão automática** (dupla progressão): bateu o topo das reps em todas as séries, o app manda subir a carga.
- Brutalkill com 4 semanas de adaptação para iniciantes e semana leve (deload) a cada ciclo de 5.
- **Tela inicial feita para o celular:** um cartão do dia que muda sozinho (treino de hoje, dia de descanso, treino já feito ou treino em andamento), a semana com treinos e cardio, e botões grandes para registrar peso e cardio em dois toques.
- Meta de cardio por semana: 150 min no Leve e no Saúde, 75 min de cardio vigoroso no Brutalkill (OMS).
- Calorias (Mifflin-St Jeor × fator de atividade FAO/OMS), proteína por dia e por refeição.
- Gráficos de força estimada, peso corporal e minutos de cardio por semana, semanas na meta e barra de hábito de 66 dias.
- Tela **Ciência** com o porquê de cada número e as referências (OMS 2020, ACSM 2026, meta-análises).
- Funciona offline e pode ser instalado no celular (PWA). Os dados ficam só no aparelho.

## Publicar no GitHub Pages (grátis)

1. Crie um repositório no GitHub (ex.: `foco-treino`), público.
2. Envie todo o conteúdo desta pasta para a raiz do repositório:
   ```powershell
   cd E:\treino-app
   git init
   git add .
   git commit -m "FOCO: primeira versão"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/foco-treino.git
   git push -u origin main
   ```
   (Ou, sem git: no site do GitHub, **Add file → Upload files** e arraste os arquivos e pastas.)
3. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Em 1–2 minutos o app fica em `https://SEU-USUARIO.github.io/foco-treino/`.

### Instalar no celular

- **Android (Chrome):** abra o endereço → menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone (Safari):** abra o endereço → botão Compartilhar → **Adicionar à Tela de Início**.

O próprio app também mostra um botão **Instalar** na tela inicial quando o celular permite.

Depois da primeira abertura, funciona sem internet na academia. No Android, segure o ícone do FOCO para os atalhos **Treinar**, **Peso** e **Cardio**.

## Rodar no computador

Precisa de Python 3:

```powershell
python E:\treino-app\tools\servidor.py
```

Abra `http://localhost:8765`. Para ver todas as poses das animações lado a lado: `http://localhost:8765/tools/poses.html` (aceita `?ex=id1,id2&cols=2`).

## Atualizar uma versão publicada

O app guarda os arquivos no celular para funcionar offline. Ao mudar algo:

1. Troque `VERSAO` em `sw.js` (ex.: `foco-v2`).
2. Troque o `?v=3` dos arquivos em `index.html` pelo número seguinte.
3. Publique. O celular baixa a versão nova na próxima abertura.

## Seus dados

Tudo fica no `localStorage` do navegador do aparelho; nada é enviado para servidor. Em **Perfil → Exportar backup** você salva um arquivo `.json` e pode importar em outro celular.

## Estrutura

```
index.html              casca do app
css/estilo.css          visual (tema escuro, cor muda conforme o modo)
js/boneco.js            motor da animação: esqueleto, cinemática inversa e corpo desenhado em SVG
js/exercicios.js        30 exercícios: instruções, músculos, nível e poses da animação
js/programa.js          cálculos (IMC, gasto, proteína), os 3 modos e a progressão
js/referencias.js       base científica e referências
js/app.js               telas, modo foco, registro, gráficos e backup
sw.js, manifest.webmanifest, icons/   funcionamento offline e instalação
tools/                  servidor local e visualizador de poses
```

### Adicionar um exercício

Em `js/exercicios.js`, copie um exercício parecido e ajuste as poses. Cada pose usa:

- `quadril: [x, y]` e `torso` (inclinação: 0 em pé, positivo para a frente);
- mãos por alvo (`mao`, `maoO` relativo ao ombro, `maoQ` relativo ao quadril) ou por ângulos (`braco: [braço, antebraço]`);
- pés por alvo (`tornozelo`) ou por ângulos (`perna: [coxa, canela]`);
- ângulos: 0 = para baixo, 90 = para a frente, 180 = para cima; sufixo `2` = lado de trás.

`seq` define a ordem das poses, a duração de cada fase e o texto que aparece na tela. Confira o resultado em `tools/poses.html`.

## Aviso

O FOCO não substitui avaliação médica nem o acompanhamento de um profissional de educação física (CREF). Se responder "sim" a alguma pergunta do PAR-Q+, procure um médico antes de aumentar a intensidade. Dor aguda, tontura ou falta de ar fora do normal: pare e procure atendimento.
