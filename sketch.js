
let telaAtual = "menu";
let botoes = [];

let etapaTutorial = 0;

let nivelAtual = 1;
let acertos = 0;

// Controle do tempo
let tempoTotal = 60;
let tempoRestante = 60;
let instanteInicio = 0;
let jogoEncerrado = false;

// Maior nível alcançado
let maiorNivel = 1;

let rodadaAtual = null;


let operadoresJogador = [];

let simboloSelecionado = null;

let historicoJogadas = [];

let feedbackVerificacao = "";

let rodadaConcluida = false;

// Efeitos sonoros
let somClique;
let somGameOver;
let somRespostaCerta;
let somRespostaErrada;


// Configurações de cada nível
let configuracoesNiveis = [
  {
    nome: "Fácil",
    quantidadeNumeros: 3,
    minimo: 1,
    maximo: 20,
    minimoOcultos: 1,
    maximoOcultos: 2
  },
  {
    nome: "Intermediário",
    quantidadeNumeros: 4,
    minimo: 1,
    maximo: 35,
    minimoOcultos: 2,
    maximoOcultos: 3
  },
  {
    nome: "Difícil",
    quantidadeNumeros: 5,
    minimo: 1,
    maximo: 50,
    minimoOcultos: 2,
    maximoOcultos: 3
  },
  {
    nome: "Avançado",
    quantidadeNumeros: 6,
    minimo: 1,
    maximo: 65,
    minimoOcultos: 2,
    maximoOcultos: 4
  }
];


// Cores do jogo
let verdeEscuro = "#426A48";
let verde = "#527B56";
let verdeClaro = "#E6EEDC";
let creme = "#FFF8E8";
let bege = "#F2E8D5";
let branco = "#FFFFFF";

// Configuração inicial
async function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Trebuchet MS");

  // Carrega os efeitos sonoros
  somClique = await loadSound("sounds/clique.wav");
  somGameOver = await loadSound("sounds/game over.wav");
  somRespostaCerta = await loadSound("sounds/resposta certa.wav");
  somRespostaErrada = await loadSound("sounds/resposta errada.mp3");

  console.log("Todos os efeitos sonoros foram carregados!");
}

// Desenha a tela atual
function draw() {
  background(creme);

  botoes = [];

  if (telaAtual === "menu") {
    desenharMenu();
  }

  else if (telaAtual === "tutorial") {
    desenharTutorial();
  }

else if (telaAtual === "jogo") {

  atualizarTempo();

  // Só desenha o jogo se o tempo ainda não acabou
  if (telaAtual === "jogo") {
    desenharJogo();
  }

}
  else if (telaAtual === "dicas") {
  desenharDicas();
}

  else if (telaAtual === "gameover") {
    desenharGameOver();
  }
}

// --------------------------------------------------
// FUNÇÕES GERAIS
// --------------------------------------------------

// Desenha um botão e registra sua ação
function desenharBotao(texto, x, y, largura, altura, acao, cor = verde) {
  let mouseSobre =
    mouseX > x &&
    mouseX < x + largura &&
    mouseY > y &&
    mouseY < y + altura;

  fill(mouseSobre ? verdeEscuro : cor);
  noStroke();
  rect(x, y, largura, altura, 12);

  fill(branco);
  textAlign(CENTER, CENTER);
  textSize(18);
  textStyle(BOLD);
  text(texto, x + largura / 2, y + altura / 2);
  textStyle(NORMAL);

  botoes.push({
    x: x,
    y: y,
    largura: largura,
    altura: altura,
    acao: acao
  });
}

// Desenha um bloco visual
function desenharBloco(texto, x, y, tamanho, cor = verdeClaro) {
  fill(cor);
  stroke("#C5D6BC");
  strokeWeight(2);
  rect(x, y, tamanho, tamanho, 10);

  noStroke();
  fill(verdeEscuro);
  textAlign(CENTER, CENTER);
  textSize(min(26, tamanho * 0.55));
  textStyle(BOLD);
  text(texto, x + tamanho / 2, y + tamanho / 2);
  textStyle(NORMAL);
}

// Título das telas
function desenharTitulo(texto, y) {
  fill(verdeEscuro);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(40);
  textStyle(BOLD);
  text(texto, width / 2, y);
  textStyle(NORMAL);
}


function atualizarTempo() {

  // Calcula quantos segundos já passaram
  let segundosPassados = floor(
    (millis() - instanteInicio) / 1000
  );

  // Atualiza o tempo restante
  tempoRestante = max(0, tempoTotal - segundosPassados);

  // Encerra a partida quando o tempo acaba
  if (tempoRestante <= 0) {
    encerrarJogo();
  }

}


function formatarTempo() {

  let minutos = floor(tempoRestante / 60);
  let segundos = tempoRestante % 60;

  // Adiciona zero à esquerda quando necessário
  let minutosFormatados = String(minutos).padStart(2, "0");
  let segundosFormatados = String(segundos).padStart(2, "0");

  return minutosFormatados + ":" + segundosFormatados;

}


function encerrarJogo() {

  // Impede que o encerramento seja executado repetidamente
  if (jogoEncerrado) {
    return;
  }

  jogoEncerrado = true;
  tempoRestante = 0;

  // Muda para a tela de Game Over
  telaAtual = "gameover";

  console.log("==============================");
  console.log("FIM DE JOGO");
  console.log("Total de acertos:", acertos);
  console.log("Maior nível alcançado:", maiorNivel);
  console.log("==============================");

}


function obterClassificacao() {

  if (acertos >= 15) {
    return "A";
  }

  else if (acertos >= 10) {
    return "B";
  }

  else if (acertos >= 5) {
    return "C";
  }

  else {
    return "D";
  }

}


// --------------------------------------------------
// TELA 1 - MENU PRINCIPAL
// --------------------------------------------------

function desenharMenu() {
  desenharTitulo("Minuto Matemático", height * 0.28);

  fill(verde);
  textAlign(CENTER, CENTER);
  textSize(18);
  text("Um desafio de lógica e matemática!", width / 2, height * 0.36);

  let larguraBotao = min(280, width * 0.75);
  let x = width / 2 - larguraBotao / 2;

  desenharBotao(
    "Iniciar jogo",
    x,
    height * 0.48,
    larguraBotao,
    55,
    iniciarJogo
  );

  desenharBotao(
    "Como jogar",
    x,
    height * 0.60,
    larguraBotao,
    55,
    abrirTutorial,
    verde
  );

  fill(verde);
  textSize(20);
  text("Resolva o máximo de expressões em 60 segundos!",
    width / 2, height * 0.85);
}

// --------------------------------------------------
// TELA 2 - TUTORIAL
// --------------------------------------------------

function desenharTutorial() {
  desenharTitulo("Como jogar", height * 0.12);

  let larguraPainel = min(600, width * 0.88);
  let alturaPainel = min(300, height * 0.48);

  let x = width / 2 - larguraPainel / 2;
  let y = height * 0.23;

  fill(verdeClaro);
  noStroke();
  rect(x, y, larguraPainel, alturaPainel, 18);

  let titulos = [
    "1. Complete a expressão",
    "2. Escolha os símbolos",
    "3. Verifique sua resposta"
  ];

  let textos = [
    "Você receberá uma expressão matemática\ncom alguns espaços vazios.\n\nSeu objetivo é completar a igualdade.",
    "Clique em um símbolo disponível\nna bandeja e depois clique\nno espaço onde deseja colocá-lo.",
    "Quando terminar, clique em Verificar.\n\nSe estiver correto, você poderá\navançar para a próxima rodada."
  ];

  fill(verdeEscuro);
  textAlign(CENTER, CENTER);

  textSize(23);
  textStyle(BOLD);
  text(titulos[etapaTutorial], width / 2, y + 55);

  textStyle(NORMAL);
  textSize(17);
  text(textos[etapaTutorial], width / 2, y + 155);

  // Exemplo visual
if (etapaTutorial === 0) {
  let inicio = width / 2 - 127;

  desenharBloco("8", inicio, y + alturaPainel - 75, 42);
  desenharBloco("?", inicio + 53, y + alturaPainel - 75, 42, bege);
  desenharBloco("10", inicio + 106, y + alturaPainel - 75, 42);
  desenharBloco("?", inicio + 159, y + alturaPainel - 75, 42, bege);
  desenharBloco("2", inicio + 212, y + alturaPainel - 75, 42);
}

  if (etapaTutorial === 1) {
    let inicio = width / 2 - 120;
    let simbolos = ["+", "−", "×", "÷", "="];

    for (let i = 0; i < simbolos.length; i++) {
      desenharBloco(simbolos[i], inicio + i * 50, y + alturaPainel - 75, 40);
    }
  }

  if (etapaTutorial === 2) {
    let inicio = width / 2 - 115;
    let simbolos = ["8", "=", "10", "−", "2"];

    for (let i = 0; i < simbolos.length; i++) {
      desenharBloco(simbolos[i], inicio + i * 48, y + alturaPainel - 75, 40);
    }
  }

// Botões de navegação

// Botão de dicas (apenas na terceira etapa)
if (etapaTutorial === 2) {
  let larguraBotaoDicas = min(180, width * 0.50);

  desenharBotao(
    "Dicas",
    width / 2 - larguraBotaoDicas / 2,
    height * 0.75,
    larguraBotaoDicas,
    45,
    abrirDicas,
    "#789477"
  );
}

// Botão para pular tutorial
let larguraBotao = min(220, width * 0.38);

desenharBotao(
  "Pular tutorial",
  width / 2 - larguraBotao / 2,
  height * 0.91,
  larguraBotao,
  45,
  voltarMenu,
  "#789477"
);

// Botão voltar
if (etapaTutorial > 0) {
  desenharBotao(
    "Voltar",
    width * 0.08,
    height * 0.75,
    min(120, width * 0.25),
    45,
    voltarEtapaTutorial,
    "#789477"
  );
}

// Botão continuar/concluir
desenharBotao(
  etapaTutorial === 2 ? "Concluir" : "Continuar",
  width - width * 0.08 - min(120, width * 0.25),
  height * 0.75,
  min(120, width * 0.25),
  45,
  avancarTutorial
);
}

// --------------------------------------------------
// TELA DE DICAS
// --------------------------------------------------

function desenharDicas() {

  desenharTitulo("Dicas", height * 0.13);

  let larguraPainel = min(650, width * 0.88);
  let alturaPainel = min(390, height * 0.58);

  let x = width / 2 - larguraPainel / 2;
  let y = height * 0.22;

  fill(verdeClaro);
  noStroke();
  rect(x, y, larguraPainel, alturaPainel, 18);

  fill(verdeEscuro);
  textAlign(CENTER, CENTER);

  textSize(20);
  textStyle(BOLD);

  text("1. Números inteiros", width / 2, y + 55);

  textStyle(NORMAL);
  textSize(17);

  text(
    "Não haverá números decimais nas expressões.",
    width / 2,
    y + 95
  );

  textSize(20);
  textStyle(BOLD);

  text("2. Ordem das operações", width / 2, y + 150);

  textStyle(NORMAL);
  textSize(17);

  text(
    "Multiplicações e divisões são resolvidas\n" +
    "antes de adições e subtrações.",
    width / 2,
    y + 195
  );

  textSize(20);
  textStyle(BOLD);

  text("3. Mais de uma solução", width / 2, y + 260);

  textStyle(NORMAL);
  textSize(17);

  text(
    "Algumas expressões podem ter\n" +
    "mais de uma solução válida.",
    width / 2,
    y + 305
  );

  // Botão para voltar ao tutorial
  let larguraBotao = min(220, width * 0.75);

  desenharBotao(
    "Voltar ao tutorial",
    width / 2 - larguraBotao / 2,
    height * 0.85,
    larguraBotao,
    50,
    voltarTutorial
  );

}

function voltarTutorial() {
  etapaTutorial = 2;
  telaAtual = "tutorial";
}

// --------------------------------------------------
// TELA 3 - JOGO
// --------------------------------------------------


function obterLayoutExpressao() {
  let quantidadeBlocos = rodadaAtual.numeros.length * 2 - 1;

  let tamanho = min(
    48,
    (width * 0.84 - (quantidadeBlocos - 1) * 6) / quantidadeBlocos
  );

  let espaco = tamanho + 6;

  let inicio = width / 2 -
    (quantidadeBlocos * espaco - 6) / 2;

  let posicoes = [];

  for (let i = 0; i < quantidadeBlocos; i++) {
    posicoes.push({
      x: inicio + i * espaco,
      y: height * 0.39 + 30,
      tamanho: tamanho
    });
  }

  return posicoes;
}


function interagirComJogo() {

  if (rodadaConcluida) {
    return;
  }

  // Verifica se o jogador clicou na bandeja
  let bandeja = ["+", "-", "×", "÷", "="];

  let inicioBandeja = width / 2 - 120;
  let yBandeja = height * 0.63;

  for (let i = 0; i < bandeja.length; i++) {

    let x = inicioBandeja + i * 50;

    if (
      mouseX >= x &&
      mouseX <= x + 42 &&
      mouseY >= yBandeja &&
      mouseY <= yBandeja + 42
    ) {

      simboloSelecionado = bandeja[i];
      return;
    }
  }

  // Verifica se o jogador clicou em um bloco da expressão
  let posicoes = obterLayoutExpressao();

  let indiceBloco = 0;

  for (let i = 0; i < rodadaAtual.numeros.length; i++) {

    // Pula o bloco do número
    indiceBloco++;

    if (i < rodadaAtual.operadores.length) {

      let posicao = posicoes[indiceBloco];

      if (
        mouseX >= posicao.x &&
        mouseX <= posicao.x + posicao.tamanho &&
        mouseY >= posicao.y &&
        mouseY <= posicao.y + posicao.tamanho
      ) {

        // Não permite alterar operadores visíveis
        if (!rodadaAtual.ocultos[i]) {
          return;
        }

        // Guarda o estado anterior para desfazer
        historicoJogadas.push([...operadoresJogador]);

        if (simboloSelecionado !== null) {

          // Coloca ou substitui o símbolo
          operadoresJogador[i] = simboloSelecionado;

          simboloSelecionado = null;

        } else {

          // Remove o símbolo colocado
          operadoresJogador[i] = null;

        }

        feedbackVerificacao = "";

        return;
      }

      indiceBloco++;
    }
  }

}


function desfazerJogada() {

  if (historicoJogadas.length > 0 && !rodadaConcluida) {

    operadoresJogador = historicoJogadas.pop();

    simboloSelecionado = null;

    feedbackVerificacao = "";
  }

}


function reiniciarRodada() {

  if (rodadaConcluida) {
    return;
  }

  prepararInteracaoRodada();

}


function verificarResposta() {

  if (rodadaConcluida) {
    return;
  }

  // Verifica se todos os espaços foram preenchidos
  for (let i = 0; i < operadoresJogador.length; i++) {

    if (operadoresJogador[i] === null) {

      feedbackVerificacao = "Preencha todos os espaços!";

      return;
    }

  }

  // Verifica a expressão completa
  let correta = validarExpressaoCompleta(
    rodadaAtual.numeros,
    operadoresJogador
  );

  if (correta) {

    rodadaConcluida = true;

    acertos++;

    feedbackVerificacao = "Resposta correta! Muito bem!";

  } else {

    feedbackVerificacao = "Resposta incorreta. Tente novamente!";

  }

}


function proximaRodada() {

  if (!rodadaConcluida) {
    return;
  }

  // Atualiza o nível a cada 5 acertos
  nivelAtual = min(4, floor(acertos / 5) + 1);
  maiorNivel = max(maiorNivel, nivelAtual);

  // Reinicia o cronômetro da nova rodada
  tempoRestante = tempoTotal;
  instanteInicio = millis();

  // Gera uma nova expressão
  rodadaAtual = gerarRodada();

  prepararInteracaoRodada();

  mostrarRespostaNoConsole();

}


function desenharJogo() {
  desenharTitulo("Minuto Matemático", height * 0.09);

  // Informações superiores
  let larguraPainel = min(150, width * 0.38);

  let configuracao = configuracoesNiveis[nivelAtual - 1];

  // Painel do nível
  fill(verdeClaro);
  noStroke();

  rect(
    width / 2 - larguraPainel - 10,
    height * 0.17,
    larguraPainel,
    65,
    12
  );

  fill(verdeEscuro);
  textAlign(CENTER, CENTER);
  textSize(16);

  text(
    "Nível " + nivelAtual,
    width / 2 - larguraPainel / 2 - 10,
    height * 0.20
  );

  textSize(13);

  text(
    configuracao.nome,
    width / 2 - larguraPainel / 2 - 10,
    height * 0.25
  );

  // Painel do cronômetro
  fill(verdeClaro);

  rect(
    width / 2 + 10,
    height * 0.17,
    larguraPainel,
    65,
    12
  );

  fill(verdeEscuro);
  textSize(13);

  text(
    "TEMPO RESTANTE",
    width / 2 + larguraPainel / 2 + 10,
    height * 0.195
  );

  textSize(25);

text(
  formatarTempo(),
  width / 2 + larguraPainel / 2 + 10,
  height * 0.24
);

  // Contador de acertos
  fill(verdeEscuro);
  textSize(18);

  text(
    "✓  " + acertos + " acertos",
    width / 2,
    height * 0.32
  );


  // Área da expressão
  fill(verdeClaro);
  noStroke();
  rect(width * 0.05, height * 0.39, width * 0.90, 110, 15);


 
  // Expressão matemática gerada
  let posicoes = obterLayoutExpressao();

  let indiceBloco = 0;

  for (let i = 0; i < rodadaAtual.numeros.length; i++) {

    // Desenha o número
    let posicao = posicoes[indiceBloco];

    desenharBloco(
      String(rodadaAtual.numeros[i]),
      posicao.x,
      posicao.y,
      posicao.tamanho,
      verdeClaro
    );

    indiceBloco++;

    // Desenha o operador seguinte
    if (i < rodadaAtual.operadores.length) {

      posicao = posicoes[indiceBloco];

      let operador = operadoresJogador[i];
      let corBloco = verdeClaro;

      if (rodadaAtual.ocultos[i]) {

        if (operador === null) {
          operador = "?";
          corBloco = bege;

        } else {
          corBloco = "#B9DDB5";
        }

      }

      desenharBloco(
        operador,
        posicao.x,
        posicao.y,
        posicao.tamanho,
        corBloco
      );

      indiceBloco++;
    }
  }

  // Bandeja de símbolos
  fill(verdeEscuro);
  textSize(17);
  text("Símbolos disponíveis", width / 2, height * 0.59);


let bandeja = ["+", "-", "×", "÷", "="];

let inicioBandeja = width / 2 - 120;

for (let i = 0; i < bandeja.length; i++) {

  let x = inicioBandeja + i * 50;
  let y = height * 0.63;

  let selecionado = simboloSelecionado === bandeja[i];

  fill(selecionado ? verdeEscuro : verdeClaro);

  stroke(selecionado ? verdeEscuro : "#C5D6BC");
  strokeWeight(selecionado ? 4 : 2);

  rect(x, y, 42, 42, 10);

  noStroke();

  fill(selecionado ? branco : verdeEscuro);
  textAlign(CENTER, CENTER);
  textSize(26);
  textStyle(BOLD);

  text(bandeja[i], x + 21, y + 21);

  textStyle(NORMAL);
}


  // Botões de ação

  // Mensagem de feedback
  if (feedbackVerificacao !== "") {

    fill(rodadaConcluida ? verde : "#B94A48");

    textAlign(CENTER, CENTER);
    textSize(16);

    text(
      feedbackVerificacao,
      width / 2,
      height * 0.72
    );

  }

  let larguraBotao = min(280, width * 0.75);

  if (rodadaConcluida) {

    desenharBotao(
      "Próxima rodada",
      width / 2 - larguraBotao / 2,
      height * 0.76,
      larguraBotao,
      50,
      proximaRodada
    );

  } else {

    desenharBotao(
      "Verificar resposta",
      width / 2 - larguraBotao / 2,
      height * 0.76,
      larguraBotao,
      50,
      verificarResposta
    );

  }

  desenharBotao(
    "Desfazer",
    width / 2 - larguraBotao / 2,
    height * 0.84,
    larguraBotao,
    40,
    desfazerJogada,
    "#789477"
  );

  desenharBotao(
    "Reiniciar rodada",
    width / 2 - larguraBotao / 2,
    height * 0.91,
    larguraBotao,
    40,
    reiniciarRodada,
    "#789477"
  );

}

// --------------------------------------------------
// TELA 4 - GAME OVER
// --------------------------------------------------


function desenharGameOver() {

  desenharTitulo("Fim de jogo!", height * 0.18);

  // Painel principal
  let larguraPainel = min(500, width * 0.84);
  let alturaPainel = 240;

  let x = width / 2 - larguraPainel / 2;
  let y = height * 0.27;

  fill(verdeClaro);
  noStroke();

  rect(
    x,
    y,
    larguraPainel,
    alturaPainel,
    18
  );

  fill(verdeEscuro);
  textAlign(CENTER, CENTER);

  // Mensagem de encerramento
  textSize(22);
  text(
    "Sua partida terminou!",
    width / 2,
    y + 40
  );

  // Total de expressões resolvidas
  textSize(20);
  text(
    "Expressões resolvidas: " + acertos,
    width / 2,
    y + 90
  );

  // Classificação
  textSize(20);
  text(
    "Classificação: " + obterClassificacao(),
    width / 2,
    y + 135
  );

  // Maior nível alcançado
  let nomeMaiorNivel = configuracoesNiveis[maiorNivel - 1].nome;

  textSize(18);
  text(
    "Maior nível: " + maiorNivel + " - " + nomeMaiorNivel,
    width / 2,
    y + 180
  );

  // Botões
  let larguraBotao = min(280, width * 0.75);

  desenharBotao(
    "Jogar novamente",
    width / 2 - larguraBotao / 2,
    height * 0.68,
    larguraBotao,
    50,
    iniciarJogo
  );

  desenharBotao(
    "Voltar ao menu",
    width / 2 - larguraBotao / 2,
    height * 0.79,
    larguraBotao,
    50,
    voltarMenu,
    "#789477"
  );

}



function avaliarExpressao(numeros, operadores) {

  // Verifica se a quantidade de operadores está correta
  if (numeros.length !== operadores.length + 1) {
    return null;
  }

  let valores = [numeros[0]];
  let operadoresRestantes = [];

  // Primeira passagem: multiplicação e divisão
  for (let i = 0; i < operadores.length; i++) {

    let operador = operadores[i];
    let proximoNumero = numeros[i + 1];

    if (operador === "×") {

      valores[valores.length - 1] *= proximoNumero;

    }

    else if (operador === "÷") {

      // Não permite divisão por zero
      if (proximoNumero === 0) {
        return null;
      }

      let resultado = valores[valores.length - 1] / proximoNumero;

      // Não permite resultados decimais
      if (!Number.isInteger(resultado)) {
        return null;
      }

      valores[valores.length - 1] = resultado;

    }

    else if (operador === "+" || operador === "-") {

      operadoresRestantes.push(operador);
      valores.push(proximoNumero);

    }

    else {
      return null;
    }
  }

  // Segunda passagem: adição e subtração
  let resultadoFinal = valores[0];

  for (let i = 0; i < operadoresRestantes.length; i++) {

    if (operadoresRestantes[i] === "+") {
      resultadoFinal += valores[i + 1];
    }

    else if (operadoresRestantes[i] === "-") {
      resultadoFinal -= valores[i + 1];
    }

  }

  return resultadoFinal;
}


function validarExpressaoCompleta(numeros, operadores) {

  // Procura a posição do sinal de igualdade
  let posIgual = operadores.indexOf("=");

  // Verifica se existe exatamente um sinal de igualdade
  if (posIgual === -1) {
    return false;
  }

  if (operadores.lastIndexOf("=") !== posIgual) {
    return false;
  }

  // Separa os números e operadores dos dois lados
  let numerosEsquerda = numeros.slice(0, posIgual + 1);
  let operadoresEsquerda = operadores.slice(0, posIgual);

  let numerosDireita = numeros.slice(posIgual + 1);
  let operadoresDireita = operadores.slice(posIgual + 1);

  // Calcula os dois lados
  let resultadoEsquerdo = avaliarExpressao(
    numerosEsquerda,
    operadoresEsquerda
  );

  let resultadoDireito = avaliarExpressao(
    numerosDireita,
    operadoresDireita
  );

  // Verifica se os resultados são válidos e iguais
  if (resultadoEsquerdo === null || resultadoDireito === null) {
    return false;
  }

  return resultadoEsquerdo === resultadoDireito;
}


function gerarExpressaoAleatoria(quantidadeNumeros, maximo) {

  let numeros = [];
  let operadores = ["+", "-", "×", "÷"];

  // Sorteia os números
  for (let i = 0; i < quantidadeNumeros; i++) {
    numeros.push(floor(random(1, maximo + 1)));
  }

  // Sorteia as operações
  let operacoes = [];

  for (let i = 0; i < quantidadeNumeros - 1; i++) {
    operacoes.push(random(operadores));
  }

  // Sorteia a posição da igualdade
  let posIgual = floor(random(quantidadeNumeros - 1));

  operacoes[posIgual] = "=";

  // Separa os dois lados da igualdade
  let numerosEsquerda = numeros.slice(0, posIgual + 1);
  let operadoresEsquerda = operacoes.slice(0, posIgual);

  let numerosDireita = numeros.slice(posIgual + 1);
  let operadoresDireita = operacoes.slice(posIgual + 1);

  // Calcula os resultados
  let resultadoEsquerdo = avaliarExpressao(
    numerosEsquerda,
    operadoresEsquerda
  );

  let resultadoDireito = avaliarExpressao(
    numerosDireita,
    operadoresDireita
  );

  // Verifica se a igualdade é verdadeira
  if (
    resultadoEsquerdo !== null &&
    resultadoDireito !== null &&
    resultadoEsquerdo === resultadoDireito
  ) {
    return {
      numeros: numeros,
      operadores: operacoes
    };
  }

  return null;
}


function gerarLadoEquivalente(quantidadeNumeros, maximo, alvo) {

  let numeros = [alvo];
  let operadores = [];

  let restantes = quantidadeNumeros - 1;

  // Quando sobrar uma posição, utiliza ×1 ou ÷1
  if (restantes % 2 === 1) {

    numeros.push(1);

    if (random() < 0.5) {
      operadores.push("×");
    } else {
      operadores.push("÷");
    }

    restantes--;
  }

  // Utiliza pares de operações que se anulam
  while (restantes > 0) {

    let numero = floor(random(1, maximo + 1));

    if (random() < 0.5) {

      operadores.push("+");
      numeros.push(numero);

      operadores.push("-");
      numeros.push(numero);

    } else {

      operadores.push("-");
      numeros.push(numero);

      operadores.push("+");
      numeros.push(numero);

    }

    restantes -= 2;
  }

  return {
    numeros: numeros,
    operadores: operadores
  };
}


function gerarExpressaoGarantida(quantidadeNumeros, maximo) {

  // Sorteia quantos números ficarão no lado esquerdo
  let quantidadeEsquerda = floor(
    random(1, quantidadeNumeros)
  );

  // O restante ficará no lado direito
  let quantidadeDireita = quantidadeNumeros - quantidadeEsquerda;

  // Sorteia um resultado para os dois lados
  let alvo = floor(random(1, maximo + 1));

  // Gera os dois lados equivalentes
  let esquerda = gerarLadoEquivalente(
    quantidadeEsquerda,
    maximo,
    alvo
  );

  let direita = gerarLadoEquivalente(
    quantidadeDireita,
    maximo,
    alvo
  );

  return {
    numeros: esquerda.numeros.concat(direita.numeros),

    operadores: esquerda.operadores.concat(
      ["="],
      direita.operadores
    )
  };
}


function gerarRodada() {

  let configuracao = configuracoesNiveis[nivelAtual - 1];

  let expressao = null;

  // Tenta encontrar uma expressão aleatória válida
  for (let i = 0; i < 5000; i++) {

    expressao = gerarExpressaoAleatoria(
      configuracao.quantidadeNumeros,
      configuracao.maximo
    );

    if (expressao !== null) {
      break;
    }

  }

  // Se não encontrar, cria uma expressão garantida
  if (expressao === null) {

    expressao = gerarExpressaoGarantida(
      configuracao.quantidadeNumeros,
      configuracao.maximo
    );

  }

  // Sorteia quantos símbolos serão ocultados
  let quantidadeOcultos = floor(
    random(
      configuracao.minimoOcultos,
      configuracao.maximoOcultos + 1
    )
  );

  // Cria uma lista com as posições dos operadores
  let posicoes = [];

  for (let i = 0; i < expressao.operadores.length; i++) {
    posicoes.push(i);
  }

  // Embaralha as posições
  for (let i = posicoes.length - 1; i > 0; i--) {

    let j = floor(random(i + 1));

    let temporario = posicoes[i];
    posicoes[i] = posicoes[j];
    posicoes[j] = temporario;

  }

  // Marca os símbolos que ficarão escondidos
  let ocultos = [];

  for (let i = 0; i < expressao.operadores.length; i++) {
    ocultos.push(false);
  }

  for (let i = 0; i < quantidadeOcultos; i++) {
    ocultos[posicoes[i]] = true;
  }

  return {
    numeros: expressao.numeros,
    operadores: expressao.operadores,
    ocultos: ocultos
  };
}


function prepararInteracaoRodada() {

  operadoresJogador = [];

  for (let i = 0; i < rodadaAtual.operadores.length; i++) {

    if (rodadaAtual.ocultos[i]) {
      operadoresJogador.push(null);
    } else {
      operadoresJogador.push(rodadaAtual.operadores[i]);
    }

  }

  simboloSelecionado = null;
  historicoJogadas = [];
  feedbackVerificacao = "";
  rodadaConcluida = false;
}


function mostrarRespostaNoConsole() {

  let configuracao = configuracoesNiveis[nivelAtual - 1];

  // Monta a expressão matemática completa
  let partesExpressao = [];

  for (let i = 0; i < rodadaAtual.numeros.length; i++) {

    partesExpressao.push(rodadaAtual.numeros[i]);

    if (i < rodadaAtual.operadores.length) {
      partesExpressao.push(rodadaAtual.operadores[i]);
    }

  }

  let expressaoCompleta = partesExpressao.join(" ");

  // Identifica os operadores que foram ocultados
  let simbolosOcultos = [];

  for (let i = 0; i < rodadaAtual.ocultos.length; i++) {

    if (rodadaAtual.ocultos[i]) {

      simbolosOcultos.push({
        espaco: i + 1,
        resposta: rodadaAtual.operadores[i]
      });

    }

  }

  // Exibe as informações no console
  console.log("==================================");
  console.log("NOVA RODADA");
  console.log("Nível:", nivelAtual, "-", configuracao.nome);
  console.log("Expressão completa:", expressaoCompleta);
  console.log("Números:", rodadaAtual.numeros);
  console.log("Operadores:", rodadaAtual.operadores);
  console.log("Símbolos ocultos:", simbolosOcultos);

  console.log(
    "Expressão válida:",
    validarExpressaoCompleta(
      rodadaAtual.numeros,
      rodadaAtual.operadores
    )
  );

  console.log("==================================");

}



// --------------------------------------------------
// NAVEGAÇÃO ENTRE TELAS
// --------------------------------------------------




function iniciarJogo() {

  // Reinicia os dados da partida
  nivelAtual = 1;
  acertos = 0;
  maiorNivel = 1;

  tempoTotal = 60;
  tempoRestante = 60;

  jogoEncerrado = false;

  // Gera a primeira expressão
  rodadaAtual = gerarRodada();

  // Prepara a interação do jogador
  prepararInteracaoRodada();

  // Exibe a resposta no console
  mostrarRespostaNoConsole();

  // Inicia a contagem do tempo
  instanteInicio = millis();

  // Inicia a partida
  telaAtual = "jogo";
}


function abrirTutorial() {
  etapaTutorial = 0;
  telaAtual = "tutorial";
}

function abrirDicas() {
  telaAtual = "dicas";
}

function voltarMenu() {
  telaAtual = "menu";
}

function avancarTutorial() {
  if (etapaTutorial < 2) {
    etapaTutorial++;
  } else {
    voltarMenu();
  }
}

function voltarEtapaTutorial() {
  if (etapaTutorial > 0) {
    etapaTutorial--;
  }
}

// Detecta os cliques nos botões

function mousePressed() {

  userStartAudio();

  // Primeiro verifica se algum botão foi clicado
  for (let i = 0; i < botoes.length; i++) {

    let b = botoes[i];

    if (
      mouseX > b.x &&
      mouseX < b.x + b.largura &&
      mouseY > b.y &&
      mouseY < b.y + b.altura
    ) {

      b.acao();

      return;
    }

  }

  // Se nenhum botão foi clicado, verifica a interação com o jogo
  if (telaAtual === "jogo") {
    interagirComJogo();
  }

}


// Ajusta o canvas ao tamanho da janela
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
