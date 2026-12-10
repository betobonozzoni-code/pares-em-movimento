const transports = [
  { id: "bicicleta", name: "Bicicleta", image: "assets/images/bicycle.png" },
  { id: "onibus", name: "Ônibus", image: "assets/images/bus.png" },
  { id: "trem", name: "Trem", image: "assets/images/train.png" },
  { id: "aviao", name: "Avião", image: "assets/images/airplane.png" },
  { id: "barco", name: "Barco à vela", image: "assets/images/sailboat.png" },
  { id: "carro", name: "Carro", image: "assets/images/car.png" },
];

const board = document.querySelector("#board");
const cardCountSelect = document.querySelector("#card-count");
const startButton = document.querySelector("#start-button");
const movesOutput = document.querySelector("#moves");
const timerOutput = document.querySelector("#timer");
const message = document.querySelector("#game-message");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerId = null;
let gameStarted = false;

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secondsPart = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${secondsPart}`;
}

function updateStats() {
  movesOutput.textContent = String(moves);
  timerOutput.textContent = formatTime(seconds);
}

function makeCard(transport, index) {
  const card = document.createElement("button");
  card.className = "memory-card";
  card.type = "button";
  card.dataset.transport = transport.id;
  card.setAttribute("aria-label", `Carta ${index + 1}, fechada`);

  const inner = document.createElement("span");
  inner.className = "card-inner";

  const back = document.createElement("span");
  back.className = "card-face card-back";
  back.setAttribute("aria-hidden", "true");
  const front = document.createElement("span");
  front.className = "card-face card-front";
  front.setAttribute("aria-hidden", "true");
  const image = document.createElement("img");
  image.className = "transport-image";
  image.src = transport.image;
  image.alt = "";
  const name = document.createElement("span");
  name.className = "transport-name";
  name.textContent = transport.name;
  front.append(image, name);

  inner.append(back, front);
  card.append(inner);
  card.addEventListener("click", () => flipCard(card, transport));
  return card;
}

function startTimer() {
  window.clearInterval(timerId);
  seconds = 0;
  updateStats();
  timerId = window.setInterval(() => {
    seconds += 1;
    updateStats();
  }, 1000);
}

function startGame() {
  const cardCount = Number(cardCountSelect.value);
  const pairCount = cardCount / 2;
  const chosenTransports = shuffle(transports).slice(0, pairCount);
  const deck = shuffle(chosenTransports.flatMap((transport) => [transport, transport]));

  window.clearInterval(timerId);
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  gameStarted = true;
  board.replaceChildren();
  board.dataset.count = String(cardCount);
  deck.forEach((transport, index) => board.append(makeCard(transport, index)));
  startButton.textContent = "Recomeçar";
  message.textContent = `Encontre os ${pairCount} pares de meios de transporte.`;
  startTimer();
}

function flipCard(card, transport) {
  if (!gameStarted || lockBoard || card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

  card.classList.add("is-flipped");
  card.setAttribute("aria-label", transport.name);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves += 1;
  updateStats();
  lockBoard = true;

  if (firstCard.dataset.transport === secondCard.dataset.transport) {
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    firstCard.disabled = true;
    secondCard.disabled = true;
    matchedPairs += 1;
    message.textContent = `Par encontrado: ${transport.name}!`;
    resetTurn();
    checkForWin();
    return;
  }

  message.textContent = "Não formou par. Tente novamente!";
  window.setTimeout(() => {
    firstCard.classList.remove("is-flipped");
    secondCard.classList.remove("is-flipped");
    firstCard.setAttribute("aria-label", "Carta fechada");
    secondCard.setAttribute("aria-label", "Carta fechada");
    resetTurn();
  }, 900);
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function checkForWin() {
  const totalPairs = Number(cardCountSelect.value) / 2;
  if (matchedPairs !== totalPairs) return;

  window.clearInterval(timerId);
  gameStarted = false;
  startButton.textContent = "Jogar novamente";
  message.textContent = `Tabuleiro completo em ${moves} tentativas e ${formatTime(seconds)}. Escolha outro nível ou jogue de novo!`;
}

startButton.addEventListener("click", startGame);
cardCountSelect.addEventListener("change", () => {
  window.clearInterval(timerId);
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  gameStarted = false;
  board.replaceChildren();
  delete board.dataset.count;
  updateStats();
  startButton.textContent = "Começar";
  message.textContent = `Nível alterado para ${cardCountSelect.value} cartas. Clique em Começar para iniciar.`;
});
