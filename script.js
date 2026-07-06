const STORAGE_KEY = "daily-mod4-puzzle-v1";
const SIZE = 3;
const SCRAMBLE_MOVES = 20;

const gridEl = document.getElementById("grid");
const statusPill = document.getElementById("statusPill");
const messageEl = document.getElementById("message");
const tutorialOverlay = document.getElementById("tutorialOverlay");
const gameShell = document.getElementById("gameShell");
const startButton = document.getElementById("startButton");

let gameStarted = false;

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayKey() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function seededRandom(seed) {
  let value = seed;
  return function () {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function applyMove(grid, index) {
  const next = grid.slice();
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const positions = [index];

  if (row > 0) positions.push(index - SIZE);
  if (row < SIZE - 1) positions.push(index + SIZE);
  if (col > 0) positions.push(index - 1);
  if (col < SIZE - 1) positions.push(index + 1);

  for (const pos of positions) {
    next[pos] = (next[pos] + 1) % 4;
  }

  return next;
}

function buildSolvedGrid() {
  return Array(SIZE * SIZE).fill(0);
}

function scrambleGrid(seed) {
  let grid = buildSolvedGrid();
  const random = seededRandom(seed);

  for (let i = 0; i < SCRAMBLE_MOVES; i++) {
    const index = Math.floor(random() * (SIZE * SIZE));
    grid = applyMove(grid, index);
  }

  return grid;
}

function isSolved(grid) {
  return grid.every((value) => value === 0);
}

function createInitialState() {
  const date = todayKey();
  return {
    date,
    completed: false,
    grid: scrambleGrid(date.split("-").join(""))
  };
}

function loadOrCreateState() {
  const saved = loadState();
  const today = todayKey();

  if (saved && saved.date === today) {
    return saved;
  }

  return createInitialState();
}

let state = loadOrCreateState();
let locked = false;

function render() {
  gridEl.innerHTML = "";

  if (!gameStarted) {
    gameShell.classList.add("hidden");
    tutorialOverlay.classList.remove("hidden");
    return;
  }

  gameShell.classList.remove("hidden");
  tutorialOverlay.classList.add("hidden");

  if (state.completed || locked) {
    statusPill.textContent = "Completed for today";
    messageEl.textContent = "You have already completed today’s puzzle.";
  } else {
    statusPill.textContent = `Today: ${state.date}`;
    messageEl.textContent = "Click a cell to apply the mod-4 move.";
  }

  state.grid.forEach((value, index) => {
    const button = document.createElement("button");
    button.className = "cell";
    button.textContent = value;
    button.disabled = state.completed || locked;

    if (state.completed || locked) {
      button.classList.add("done");
    }

    button.addEventListener("click", () => {
      if (state.completed || locked) return;
      state.grid = applyMove(state.grid, index);
      saveState(state);
      render();

      if (isSolved(state.grid)) {
        state.completed = true;
        saveState(state);
        render();
      }
    });

    gridEl.appendChild(button);
  });
}

function init() {
  const saved = loadState();
  if (saved && saved.date === todayKey()) {
    state = saved;
    locked = saved.completed;
  } else {
    state = createInitialState();
    saveState(state);
    locked = false;
  }
  gameStarted = false;
  render();
}

startButton.addEventListener("click", (event) => {
  event.preventDefault();
  gameStarted = true;
  tutorialOverlay.classList.add("hidden");
  tutorialOverlay.style.display = "none";
  gameShell.classList.remove("hidden");
  render();
});

init();