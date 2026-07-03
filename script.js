/* =========================================================
   1. DOM ELEMENT REFERENCES
   ========================================================= */
const difficultySelect = document.getElementById("difficulty");
const rangeMinEl = document.getElementById("range-min");
const rangeMaxEl = document.getElementById("range-max");

const guessInput = document.getElementById("guess-input");
const submitButton = document.getElementById("submit-guess");
const errorMessage = document.getElementById("error-message");

const messageBox = document.getElementById("message-box");
const messageIcon = document.getElementById("message-icon");
const messageTitle = document.getElementById("message-title");
const messageSubtitle = document.getElementById("message-subtitle");

const attemptsRemainingEl = document.getElementById("attempts-remaining");
const attemptsHeartsContainer = document.getElementById("attempts-hearts");
const progressBarFill = document.getElementById("progress-bar-fill");

const guessHistoryList = document.getElementById("guess-history-list");
const guessHistoryEmpty = document.getElementById("guess-history-empty");

const currentAttemptCountEl = document.getElementById("current-attempt-count");
const bestScoreEl = document.getElementById("best-score");
const gamesPlayedEl = document.getElementById("games-played");
const gamesWonEl = document.getElementById("games-won");
const winRateEl = document.getElementById("win-rate");

const playAgainButton = document.getElementById("play-again");
const themeToggleButton = document.getElementById("theme-toggle");
const tipsText = document.getElementById("tips-text");

/* =========================================================
   2. GAME CONFIGURATION
   ========================================================= */
const DIFFICULTY_RANGES = {
  easy: { min: 1, max: 50 },
  medium: { min: 1, max: 100 },
  hard: { min: 1, max: 500 },
};

const MAX_ATTEMPTS = 10;

const RANDOM_TIPS = [
  "Try the middle numbers first. Keep going, you can do it! 💪",
  "Each guess should cut the range roughly in half.",
  "Already tried a number? I won't let you guess it twice.",
  "Watch the heart row — it shows exactly how many tries you have left.",
];

/* =========================================================
   3. GAME STATE
   ========================================================= */
let gameState = {
  secretNumber: null,
  attemptsUsed: 0,
  guessedNumbers: [],
  isGameOver: false,
  min: 1,
  max: 100,
};

/* =========================================================
   4. INITIALIZATION
   ========================================================= */
function initGame() {
  const range = DIFFICULTY_RANGES[difficultySelect.value];

  gameState = {
    secretNumber: generateSecretNumber(range.min, range.max),
    attemptsUsed: 0,
    guessedNumbers: [],
    isGameOver: false,
    min: range.min,
    max: range.max,
  };

  rangeMinEl.textContent = range.min;
  rangeMaxEl.textContent = range.max;

  guessInput.value = "";
  guessInput.min = range.min;
  guessInput.max = range.max;
  guessInput.placeholder = `Enter a number between ${range.min} and ${range.max}`;
  guessInput.disabled = false;
  submitButton.disabled = false;
  errorMessage.textContent = "";

  showMessage("💡", "Make a guess to start the game!", "I'm waiting for your number...", "default");

  guessHistoryList.innerHTML = "";
  guessHistoryEmpty.classList.remove("hidden");

  currentAttemptCountEl.textContent = "0";
  attemptsRemainingEl.textContent = MAX_ATTEMPTS;

  tipsText.textContent = RANDOM_TIPS[Math.floor(Math.random() * RANDOM_TIPS.length)];

  renderAttemptsHearts();
  updateProgressBar();
  loadStats();

  guessInput.focus();
}

function generateSecretNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* =========================================================
   5. VALIDATION
   ========================================================= */
function validateGuess(rawValue) {
  if (rawValue.trim() === "") {
    return { valid: false, message: "Please enter a number before guessing." };
  }

  const numericValue = Number(rawValue);

  if (Number.isNaN(numericValue)) {
    return { valid: false, message: "That's not a valid number." };
  }

  if (!Number.isInteger(numericValue)) {
    return { valid: false, message: "Please enter a whole number." };
  }

  if (numericValue < gameState.min || numericValue > gameState.max) {
    return {
      valid: false,
      message: `Please enter a number between ${gameState.min} and ${gameState.max}.`,
    };
  }

  if (gameState.guessedNumbers.includes(numericValue)) {
    return { valid: false, message: "You already tried that number." };
  }

  return { valid: true, value: numericValue };
}

/* =========================================================
   6. CORE GAME LOGIC
   ========================================================= */
function handleGuessSubmission() {
  if (gameState.isGameOver) return;

  const validation = validateGuess(guessInput.value);

  if (!validation.valid) {
    showError(validation.message);
    return;
  }

  errorMessage.textContent = "";
  const guess = validation.value;

  gameState.attemptsUsed += 1;
  gameState.guessedNumbers.push(guess);

  addGuessToHistory(guess);
  updateAttemptsDisplay();
  updateProgressBar();
  currentAttemptCountEl.textContent = gameState.attemptsUsed;

  if (guess === gameState.secretNumber) {
    handleWin();
  } else if (gameState.attemptsUsed >= MAX_ATTEMPTS) {
    handleLoss();
  } else if (guess < gameState.secretNumber) {
    showMessage("📈", "Too Low!", "Try a higher number.", "too-low");
  } else {
    showMessage("📉", "Too High!", "Try a lower number.", "too-high");
  }

  guessInput.value = "";
  guessInput.focus();
}

function handleWin() {
  gameState.isGameOver = true;
  showMessage(
    "🎉",
    "Correct! You got it!",
    `You guessed it in ${gameState.attemptsUsed} attempt${gameState.attemptsUsed === 1 ? "" : "s"}!`,
    "correct"
  );
  disableInput();
  recordGameEnd(true);
  playAgainButton.classList.remove("hidden");
}

function handleLoss() {
  gameState.isGameOver = true;
  showMessage("😢", "Game Over!", `The number was ${gameState.secretNumber}.`, "over");
  disableInput();
  recordGameEnd(false);
  playAgainButton.classList.remove("hidden");
}

function disableInput() {
  guessInput.disabled = true;
  submitButton.disabled = true;
}

/* =========================================================
   7. DISPLAY / UI HELPER FUNCTIONS
   ========================================================= */
function showError(message) {
  errorMessage.textContent = message;
  guessInput.classList.add("shake");
  setTimeout(() => guessInput.classList.remove("shake"), 400);
}

// Updates the icon + title + subtitle inside the message box
function showMessage(icon, title, subtitle, type) {
  messageIcon.textContent = icon;
  messageTitle.textContent = title;
  messageSubtitle.textContent = subtitle;

  messageBox.className = "message-box"; // reset state classes
  if (type !== "default") {
    messageBox.classList.add(`state-${type}`);
  }
}

function addGuessToHistory(guess) {
  guessHistoryEmpty.classList.add("hidden");
  const listItem = document.createElement("li");
  listItem.textContent = guess;
  guessHistoryList.appendChild(listItem);
}

// Builds one heart per MAX_ATTEMPTS
function renderAttemptsHearts() {
  attemptsHeartsContainer.innerHTML = "";
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const heart = document.createElement("span");
    heart.classList.add("heart", "filled");
    heart.textContent = "♥";
    attemptsHeartsContainer.appendChild(heart);
  }
}

// Un-fills hearts left-to-right as attempts are used, and updates the big number
function updateAttemptsDisplay() {
  const remaining = MAX_ATTEMPTS - gameState.attemptsUsed;
  attemptsRemainingEl.textContent = remaining;

  const hearts = attemptsHeartsContainer.querySelectorAll(".heart");
  hearts.forEach((heart, index) => {
    heart.classList.toggle("filled", index < remaining);
  });
}

function updateProgressBar() {
  const remaining = MAX_ATTEMPTS - gameState.attemptsUsed;
  const percentRemaining = (remaining / MAX_ATTEMPTS) * 100;
  progressBarFill.style.width = `${percentRemaining}%`;
}

/* =========================================================
   8. STATS (Local Storage): best score, games played/won
   ========================================================= */
const STORAGE_KEYS = {
  bestScore: "guessTheNumberBestScore",
  gamesPlayed: "guessTheNumberGamesPlayed",
  gamesWon: "guessTheNumberGamesWon",
  theme: "guessTheNumberTheme",
};

function loadStats() {
  const bestScore = localStorage.getItem(STORAGE_KEYS.bestScore);
  const gamesPlayed = Number(localStorage.getItem(STORAGE_KEYS.gamesPlayed)) || 0;
  const gamesWon = Number(localStorage.getItem(STORAGE_KEYS.gamesWon)) || 0;

  bestScoreEl.textContent = bestScore ? `${bestScore} attempts` : "--";
  gamesPlayedEl.textContent = gamesPlayed;
  gamesWonEl.textContent = gamesWon;
  winRateEl.textContent = calculateWinRate(gamesPlayed, gamesWon);
}

function calculateWinRate(gamesPlayed, gamesWon) {
  if (gamesPlayed === 0) return "0%";
  return `${Math.round((gamesWon / gamesPlayed) * 100)}%`;
}

// Called once a game ends (win or loss) — updates all persisted stats
function recordGameEnd(didWin) {
  const gamesPlayed = (Number(localStorage.getItem(STORAGE_KEYS.gamesPlayed)) || 0) + 1;
  localStorage.setItem(STORAGE_KEYS.gamesPlayed, gamesPlayed);

  let gamesWon = Number(localStorage.getItem(STORAGE_KEYS.gamesWon)) || 0;

  if (didWin) {
    gamesWon += 1;
    localStorage.setItem(STORAGE_KEYS.gamesWon, gamesWon);

    const savedBest = localStorage.getItem(STORAGE_KEYS.bestScore);
    if (!savedBest || gameState.attemptsUsed < Number(savedBest)) {
      localStorage.setItem(STORAGE_KEYS.bestScore, gameState.attemptsUsed);
    }
  }

  loadStats();
}

/* =========================================================
   9. DARK / LIGHT MODE TOGGLE
   ========================================================= */
function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const newTheme = isDark ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", newTheme);
  themeToggleButton.textContent = newTheme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(STORAGE_KEYS.theme, newTheme);
}

function loadSavedTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  if (savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    themeToggleButton.textContent = "🌙";
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    themeToggleButton.textContent = "☀️";
  }
}

/* =========================================================
   10. EVENT LISTENERS
   ========================================================= */
submitButton.addEventListener("click", handleGuessSubmission);

guessInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleGuessSubmission();
  }
});

playAgainButton.addEventListener("click", initGame);
difficultySelect.addEventListener("change", initGame);
themeToggleButton.addEventListener("click", toggleTheme);

/* =========================================================
   11. START THE GAME
   ========================================================= */
loadSavedTheme();
initGame();
