
const numberGrid = document.getElementById("numberGrid");
const selectedCount = document.getElementById("selectedCount");
const selectionHint = document.getElementById("selectionHint");

const clearButton = document.getElementById("clearButton");
const autoButton = document.getElementById("autoButton");
const drawButton = document.getElementById("drawButton");

const drawPlaceholder = document.getElementById("drawPlaceholder");
const resultBalls = document.getElementById("resultBalls");

const resultPanel = document.getElementById("resultPanel");
const matchCount = document.getElementById("matchCount");
const resultMessage = document.getElementById("resultMessage");

const myNumbers = document.getElementById("myNumbers");
const drawnNumbers = document.getElementById("drawnNumbers");

const againButton = document.getElementById("againButton");
const newPickButton = document.getElementById("newPickButton");

let selectedNumbers = [];
let drawnNumbersList = [];
let isDrawing = false;

function createNumberButtons() {
  numberGrid.innerHTML = "";

  for (let number = 1; number <= 45; number++) {
    const button = document.createElement("button");

    button.className = "number";
    button.textContent = number;
    button.type = "button";
    button.dataset.number = number;
    button.setAttribute("aria-label", `${number}번 선택`);

    button.addEventListener("click", () => toggleNumber(number));

    numberGrid.appendChild(button);
  }

  updateSelection();
}

function toggleNumber(number) {
  if (isDrawing) return;

  if (selectedNumbers.includes(number)) {
    selectedNumbers = selectedNumbers.filter(n => n !== number);
  } else {
    if (selectedNumbers.length >= 6) {
      selectionHint.textContent = "최대 6개까지만 선택할 수 있어!";
      return;
    }

    selectedNumbers.push(number);
  }

  selectedNumbers.sort((a, b) => a - b);
  updateSelection();
}

function updateSelection() {
  selectedCount.textContent = selectedNumbers.length;

  const buttons = numberGrid.querySelectorAll(".number");

  buttons.forEach(button => {
    const number = Number(button.dataset.number);
    const selected = selectedNumbers.includes(number);

    button.classList.toggle("selected", selected);
    button.disabled =
      isDrawing ||
      (!selected && selectedNumbers.length >= 6);
  });

  drawButton.disabled = selectedNumbers.length !== 6 || isDrawing;

  if (selectedNumbers.length === 6) {
    selectionHint.textContent = "선택 완료! 추첨을 시작해 봐.";
  } else {
    selectionHint.textContent =
      `${6 - selectedNumbers.length}개를 더 선택해 줘.`;
  }
}

function randomNumbers(count, max) {
  const numbers = Array.from(
    { length: max },
    (_, index) => index + 1
  );

  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  return numbers.slice(0, count).sort((a, b) => a - b);
}

function autoSelect() {
  if (isDrawing) return;

  selectedNumbers = randomNumbers(6, 45);
  updateSelection();
}

function clearSelection() {
  if (isDrawing) return;

  selectedNumbers = [];
  drawnNumbersList = [];

  resultPanel.hidden = true;
  resultBalls.innerHTML = "";
  drawPlaceholder.hidden = false;

  updateSelection();
}

function createBall(number, className = "") {
  const ball = document.createElement("div");
  ball.className = `ball ${className}`.trim();
  ball.textContent = number;
  return ball;
}

function createMiniBall(number, matched) {
  const ball = document.createElement("div");

  ball.className = "mini-ball";
  ball.textContent = number;

  if (matched) {
    ball.classList.add("matched");
  }

  return ball;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function drawLotto() {
  if (selectedNumbers.length !== 6 || isDrawing) return;

  isDrawing = true;
  updateSelection();

  resultPanel.hidden = true;
  resultBalls.innerHTML = "";
  drawPlaceholder.hidden = false;

  drawPlaceholder.querySelector("strong").textContent =
    "번호를 추첨하고 있어...";
  drawPlaceholder.querySelector("span").textContent =
    "잠시만 기다려 줘.";

  await sleep(650);

  drawnNumbersList = randomNumbers(6, 45);

  drawPlaceholder.hidden = true;

  for (const number of drawnNumbersList) {
    resultBalls.appendChild(createBall(number));
    await sleep(350);
  }

  showResult();

  isDrawing = false;
  updateSelection();
}

function showResult() {
  const matchedNumbers = selectedNumbers.filter(number =>
    drawnNumbersList.includes(number)
  );

  const count = matchedNumbers.length;

  matchCount.textContent = count;

  const messages = [
    "이번에는 아쉽게도 일치하는 번호가 없네. 다음 기회에!",
    "하나 맞았어! 다음에는 더 많이 맞을지도?",
    "두 개 일치! 조금씩 가까워지고 있어.",
    "세 개 일치! 꽤 흥미로운 결과야.",
    "네 개나 맞았어! 정말 드문 결과네.",
    "다섯 개 일치! 엄청난 가상 결과야!",
    "6개 전부 일치! 가상 추첨에서 완벽하게 맞혔어!"
  ];

  resultMessage.textContent = messages[count];

  myNumbers.innerHTML = "";
  drawnNumbers.innerHTML = "";

  selectedNumbers.forEach(number => {
    myNumbers.appendChild(
      createMiniBall(number, drawnNumbersList.includes(number))
    );
  });

  drawnNumbersList.forEach(number => {
    drawnNumbers.appendChild(
      createMiniBall(number, selectedNumbers.includes(number))
    );
  });

  resultPanel.hidden = false;
  resultPanel.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

function drawAgain() {
  if (selectedNumbers.length === 6) {
    drawLotto();
  }
}

function newPick() {
  clearSelection();

  document.querySelector(".selection-panel")?.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

autoButton.addEventListener("click", autoSelect);
clearButton.addEventListener("click", clearSelection);
drawButton.addEventListener("click", drawLotto);
againButton.addEventListener("click", drawAgain);
newPickButton.addEventListener("click", newPick);

createNumberButtons();
