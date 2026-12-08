const els = {
  board: document.getElementById("board"),
  words: document.getElementById("words"),
  hint: document.getElementById("hint"),
  timer: document.getElementById("timer"),
  liveWpm: document.getElementById("live-wpm"),
  liveAcc: document.getElementById("live-acc"),
  result: document.getElementById("result"),
  rWpm: document.getElementById("r-wpm"),
  rAcc: document.getElementById("r-acc"),
  rChars: document.getElementById("r-chars"),
  rBest: document.getElementById("r-best"),
  again: document.getElementById("again"),
  durationBtns: document.querySelectorAll(".durations button"),
};

const WORD_COUNT = 120;
let duration = 30;
let state;

function randomWords(n) {
  return Array.from({ length: n }, () => WORDS[Math.floor(Math.random() * WORDS.length)]);
}

function reset() {
  clearInterval(state?.intervalId);
  state = {
    words: randomWords(WORD_COUNT),
    wordIndex: 0,
    typed: "",           // what the user typed for the current word
    history: [],         // typed strings for finished words
    correct: 0,
    wrong: 0,
    started: false,
    finished: false,
    startTime: 0,
    intervalId: null,
  };
  els.timer.textContent = duration;
  els.liveWpm.textContent = 0;
  els.liveAcc.textContent = 100;
  els.result.classList.add("hidden");
  els.board.classList.remove("hidden");
  els.hint.classList.remove("hidden");
  renderWords();
  els.board.focus();
}

function renderWords() {
  els.words.innerHTML = "";
  state.words.forEach((word, i) => {
    const w = document.createElement("span");
    w.className = "word";
    const typed = i < state.wordIndex ? state.history[i] : i === state.wordIndex ? state.typed : "";
    for (let c = 0; c < Math.max(word.length, typed.length); c++) {
      const ch = document.createElement("span");
      ch.className = "char";
      if (c < word.length) {
        ch.textContent = word[c];
        if (c < typed.length) ch.classList.add(typed[c] === word[c] ? "ok" : "bad");
      } else {
        ch.textContent = typed[c];
        ch.classList.add("extra");
      }
      if (i === state.wordIndex && c === typed.length) ch.classList.add("caret");
      w.appendChild(ch);
    }
    if (i === state.wordIndex) {
      w.classList.add("current");
      if (typed.length >= word.length) w.classList.add("caret-end");
    }
    if (i < state.wordIndex && state.history[i] !== word) w.classList.add("missed");
    els.words.appendChild(w);
  });
  scrollToCurrent();
}

function scrollToCurrent() {
  const current = els.words.querySelector(".current");
  if (!current) return;
  const lineHeight = current.offsetHeight + 8;
  const offset = Math.max(0, current.offsetTop - lineHeight);
  els.words.style.transform = `translateY(${-offset}px)`;
}

function elapsedMinutes() {
  return Math.max((Date.now() - state.startTime) / 60000, 1 / 600);
}

function wpm() {
  return Math.round(state.correct / 5 / elapsedMinutes());
}

function accuracy() {
  const total = state.correct + state.wrong;
  return total === 0 ? 100 : Math.round((state.correct / total) * 100);
}

function start() {
  state.started = true;
  state.startTime = Date.now();
  els.hint.classList.add("hidden");
  state.intervalId = setInterval(() => {
    const left = Math.max(0, duration - Math.floor((Date.now() - state.startTime) / 1000));
    els.timer.textContent = left;
    els.liveWpm.textContent = wpm();
    els.liveAcc.textContent = accuracy();
    if (left === 0) finish();
  }, 200);
}

function finish() {
  clearInterval(state.intervalId);
  state.finished = true;
  const finalWpm = Math.round(state.correct / 5 / (duration / 60));
  const key = `typing-best-${duration}`;
  let best = 0;
  try { best = Number(localStorage.getItem(key)) || 0; } catch {}
  if (finalWpm > best) {
    best = finalWpm;
    try { localStorage.setItem(key, best); } catch {}
  }
  els.rWpm.textContent = finalWpm;
  els.rAcc.textContent = accuracy();
  els.rChars.textContent = `${state.correct}/${state.wrong}`;
  els.rBest.textContent = best;
  els.board.classList.add("hidden");
  els.result.classList.remove("hidden");
  els.again.focus();
}

function handleKey(e) {
  if (e.key === "Tab") {
    e.preventDefault();
    reset();
    return;
  }
  if (state.finished || e.ctrlKey || e.metaKey || e.altKey) return;

  const word = state.words[state.wordIndex];

  if (e.key === "Backspace") {
    e.preventDefault();
    state.typed = state.typed.slice(0, -1);
  } else if (e.key === " ") {
    e.preventDefault();
    if (state.typed.length === 0) return;
    if (state.typed === word) state.correct += 1; // count the space as a correct keystroke
    else state.wrong += 1;
    state.history.push(state.typed);
    state.typed = "";
    state.wordIndex += 1;
    if (state.wordIndex >= state.words.length) {
      state.words.push(...randomWords(WORD_COUNT));
    }
  } else if (e.key.length === 1) {
    e.preventDefault();
    if (!state.started) start();
    const pos = state.typed.length;
    if (pos < 20) {
      state.typed += e.key;
      if (word[pos] === e.key) state.correct += 1;
      else state.wrong += 1;
    }
  } else {
    return;
  }
  renderWords();
}

els.board.addEventListener("keydown", handleKey);
document.addEventListener("keydown", (e) => {
  if (e.key === "Tab" && document.activeElement !== els.board) {
    e.preventDefault();
    reset();
  }
});
els.board.addEventListener("click", () => els.board.focus());
els.again.addEventListener("click", reset);
els.durationBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    duration = Number(btn.dataset.time);
    els.durationBtns.forEach((b) => b.classList.toggle("active", b === btn));
    reset();
  })
);

reset();
