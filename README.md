# Corre, Tropa!

Jogo de corrida 3D no navegador, com visual 16 bits, feito para o nosso grupo de amigos. A inspiração principal é o **Pepsiman** (PS1): fases com começo e fim, corrida automática, movimento livre pela rua e história absurda entre as fases. O Subway Surfers foi a referência da primeira versão.

**Para jogar:** baixe o [`jogo.html`](jogo.html) e abra com dois cliques. É um arquivo só e funciona sem internet.

## A ideia

- Na tela de seleção, cada personagem é alguém do grupo: Moreira, Souza, Richard, Nathan, Abel e Endrew. Os bordões e as piadas são nossos.
- História, "O Churras Que Nunca Sai": o churras do Endrew vive sendo prometido e nunca acontece. Hoje vai.
- As piadas são carinhosas. Ficam de fora política, religião, sexualidade e saúde, porque o arquivo pode circular fora do grupo.

| Fase | O que acontece |
|---|---|
| 1. Pega o Caramelo! | O vira-lata roubou a linguiça e foge na sua frente |
| 2. Corre na Feira | Buscar pamonha entre barracas, varais e galinhas |
| 3. BR do Carvão | Caminhões na contramão, pneus e vacas na pista |
| 4. A Grande Pamonha | O letreiro gigante se solta e você foge de frente para a câmera |

## Controles

| | Teclado | Toque |
|---|---|---|
| Andar (8 direções) | Setas ou WASD | Arrastar o dedo |
| Pular | Espaço, Z ou K | Botão Pula |
| Deslizar | X, C, J ou Shift | Botão Desliza |
| Pausar | P ou Esc | Botão II |
| Som | M | Botão no menu |

Para cima acelera e para baixo freia. Na fuga da fase 4 a câmera inverte, e os lados seguem o que se vê na tela.

## Como mexer

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```
npm install
npm run build     # gera o jogo.html
npm run watch     # gera de novo a cada alteração em fonte/
npm run testar    # um robô joga as 4 fases (precisa do Edge ou do Chrome)
```

**Não edite o `jogo.html`:** ele é gerado, e o próximo build apaga o que você mudou. Edite `fonte/`, rode o build e inclua o `jogo.html` novo no commit.

| Quero mudar | Onde |
|---|---|
| Nome, cor, título, bordões e acessório | `PERSONAGENS`, no começo de `fonte/pagina.html` |
| Falas da história | `HISTORIA`, logo abaixo |
| Aparência da interface | CSS de `fonte/pagina.html` |
| Tamanho, velocidade, cores e obstáculos de cada fase | `FASES`, no começo de `fonte/jogo.js` |
| Como os obstáculos são distribuídos | `montar()`, em `fonte/jogo.js` |
| Pulo, velocidade lateral e gravidade | `PULO`, `LATERAL` e `GRAV`, em `fonte/jogo.js` |
| Regras de colisão e vidas | `passo()` e `cair()`, em `fonte/jogo.js` |
| Músicas | `MUS`, em `fonte/jogo.js` |
| Bonecos, animações, objetos e prédios | `fonte/arte.js` |
| Tamanho da área de colisão dos objetos | `DIM`, em `fonte/arte.js` |
| Filtro 16 bits (pixels, cores, contorno) | `Filtro16`, em `fonte/arte.js` |

## Como funciona por dentro

- **Tecnologia:** JavaScript puro com three.js. Não há imagens, modelos nem áudios: tudo é desenhado e tocado por código. O esbuild junta tudo no HTML.
- **O mundo é que anda.** O personagem fica em `z = 0` e os objetos vêm até ele. `J` guarda o estado da partida, e `J.dist` é a distância percorrida.
- **Simulação e desenho são separados.** `passo()` roda 120 vezes por segundo, `desenhar()` uma vez por quadro.
- **As fases são sempre iguais.** O gerador usa uma semente fixa, para dar para decorar. Mudar a ordem dos sorteios em `montar()` muda a fase inteira.
- **As curvas são só visuais.** Um shader entorta o que está longe; a colisão acontece em linha reta.
- **Visual 16 bits:** a cena é desenhada com cerca de 248 pixels no lado menor da tela. Depois um shader reduz as cores, aplica o pontilhado e faz o contorno.
- **O progresso** fica no `localStorage` (`tropa2.progresso`). Para liberar as fases sem jogar, cole no console: `localStorage['tropa2.progresso'] = '{"fase":3,"notas":{}}'` e recarregue.
- **Para testar uma fase direto:** `__jogo.iniciar(3)` no console abre a fase 4 (a contagem começa em 0).

## Situação atual

As 4 fases têm começo, meio e fim, e o robô termina todas. Ainda falta:

- [ ] Testar em celulares de verdade. Até aqui só foi simulado, e no iPhone o arquivo pode não abrir direto do WhatsApp.
- [ ] Ajustar a dificuldade com gente jogando.
- [ ] Deixar os bonecos parecidos com cada um. Cabelo, pele e acessórios ainda são chute.

Ideias soltas, nada decidido:

- Um poder por personagem: o áudio do Richard empurra obstáculos, a enquete do Souza sorteia um bônus, o Nathan quebra cavaletes, o Abel usa jet ski no turbo, o Endrew atrai pamonhas e o argumento do Moreira segura uma batida.
- Mais fases e um modo infinito.

## Créditos

[three.js](https://threejs.org) (licença MIT) e a fonte [Jersey 10](https://github.com/scfried/soft-type-jersey) (SIL Open Font License 1.1). O código foi escrito com ajuda do Claude Code.
