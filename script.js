// ---- State ----
let minutes = 0, seconds = 0;    // the time the user sets
let selected = "minutes";        // which unit the arrows edit: "minutes" or "seconds"
let elapsed = 0;                 // whole seconds passed (what the screen shows)
let elapsedMs = 0;               // real milliseconds passed before the current run
let startedAt = 0;               // clock time when the current run began
let mode = "desc";               // "desc" counts down, "asc" counts up
let intervalId = null;
let view = "timer";              // "timer" or "clock"
let clockId = null;

// ---- Elements ----
const $ = id => document.getElementById(id);
const display = $("display"), mm = $("mm"), ss = $("ss");
const labels = $("labels"), alertBox = $("alert");
const startBtn = $("startBtn"), resetBtn = $("resetBtn");
const modeLabel = $("modeLabel");
const titleInput = $("title");

const pad = n => String(n).padStart(2, "0");
const total = () => minutes * 60 + seconds;
const isRunning = () => intervalId !== null;

// ---- Rendering ----
function render() {
  const shown = mode === "desc" ? total() - elapsed : elapsed;
  mm.textContent = pad(Math.floor(shown / 60));
  ss.textContent = pad(shown % 60);
  mm.classList.toggle("selected", selected === "minutes" && !isRunning());
  ss.classList.toggle("selected", selected === "seconds" && !isRunning());
  labels.textContent = isRunning() ? "" : "Editing: " + selected;
}

function pulse() {
  display.classList.remove("pulse");
  void display.offsetWidth;            // restart the animation
  display.classList.add("pulse");
}

// ---- Timer control ----
function tick() {
  // Work out the time from the clock, so it stays correct
  // even if the browser slows this timer down.
  const ms = elapsedMs + (Date.now() - startedAt);
  const secs = Math.min(Math.floor(ms / 1000), total());
  if (secs !== elapsed) { elapsed = secs; render(); }
  if (elapsed >= total()) finish();
}
function start() {
  if (isRunning() || total() === 0) return;
  if (elapsed >= total()) { elapsed = 0; elapsedMs = 0; }   // restart after finishing
  alertBox.classList.remove("on");
  startedAt = Date.now();
  intervalId = setInterval(tick, 200);   // check often so the display never lags
  startBtn.textContent = "Pause";
  render();
}
function pause() {
  if (isRunning()) elapsedMs += Date.now() - startedAt;   // keep the exact time so far
  clearInterval(intervalId);
  intervalId = null;
  startBtn.textContent = "Start";
  render();
}
function finish() { pause(); alertBox.classList.add("on"); }
function reset() {
  pause();
  elapsed = 0; elapsedMs = 0;
  minutes = 0; seconds = 0;          // clear the time you set
  selected = "minutes";
  titleInput.value = "";
  alertBox.classList.remove("on");
  render();
  pulse();
}

function setMode(m) {
  mode = m;
  document.querySelectorAll("[data-act=desc],[data-act=asc]").forEach(b => b.classList.toggle("on", b.dataset.act === m));
  modeLabel.textContent = m === "desc" ? "Descending" : "Ascending";
  render();
  pulse();
}

// ---- Editing the time ----
function adjust(direction, big) {
  if (isRunning()) return;
  const amount = direction * (big ? 10 : 1);
  let m = minutes, sec = seconds;
  if (selected === "minutes") m = Math.min(99, Math.max(0, m + amount));
  else sec = Math.min(59, Math.max(0, sec + amount));
  minutes = m; seconds = sec;
  elapsed = 0; elapsedMs = 0;
  alertBox.classList.remove("on");
  render();
  pulse();
}

function select(unit) {
  selected = unit;
  render();
  pulse();
}

// ---- Clock view ----
const clockTime = $("clockTime"), clockDate = $("clockDate");
function renderClock() {
  const now = new Date();
  clockTime.textContent = now.toLocaleTimeString([], { hourCycle: "h23" });
  clockDate.textContent = now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
}
function toggleView() {
  view = view === "timer" ? "clock" : "timer";
  document.body.dataset.view = view;
  clockBtn.textContent = view === "clock" ? "Timer" : "Clock";
  if (view === "clock") {
    renderClock();
    clockId = setInterval(renderClock, 1000);
    modeLabel.textContent = "Current time";
  } else {
    clearInterval(clockId);
    clockId = null;
    modeLabel.textContent = mode === "desc" ? "Descending" : "Ascending";
    render();
  }
}

// ---- Events ----
startBtn.addEventListener("click", () => (isRunning() ? pause() : start()));
resetBtn.addEventListener("click", reset);
mm.addEventListener("click", () => select("minutes"));
ss.addEventListener("click", () => select("seconds"));

document.addEventListener("keydown", e => {
  if (e.target === titleInput) {               // typing a title: shortcuts are off
    if (e.key === "Enter" || e.key === "Escape") titleInput.blur();
    return;
  }
  if (e.key.toLowerCase() === "c" && !e.metaKey && !e.ctrlKey) { toggleView(); return; }
  // In clock view the timer keys are off, unless the red Time’s Up screen is showing
  if (view === "clock" && !alertBox.classList.contains("on")) {
    if (e.code === "Space") e.preventDefault();
    return;
  }
  if (e.key === "ArrowLeft")  { e.preventDefault(); select("minutes"); }
  else if (e.key === "ArrowRight") { e.preventDefault(); select("seconds"); }
  else if (e.key === "ArrowUp")    { e.preventDefault(); adjust(1, e.shiftKey); }
  else if (e.key === "ArrowDown")  { e.preventDefault(); adjust(-1, e.shiftKey); }
  else if (e.code === "Space") {
    e.preventDefault();
    if (document.activeElement) document.activeElement.blur();   // stop a focused button from also reacting
    if (!e.repeat) { isRunning() ? pause() : start(); }
  }
  else if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) { reset(); }
  else if (e.key.toLowerCase() === "d" && !e.metaKey && !e.ctrlKey) { setMode("desc"); }
  else if (e.key.toLowerCase() === "a" && !e.metaKey && !e.ctrlKey) { setMode("asc"); }
});

// ---- Touch controls (phones and tablets) ----
const clockBtn = $("clockBtn");
let holdTimer = null, holdRepeat = null;
function stopHold() {
  clearTimeout(holdTimer);
  clearInterval(holdRepeat);
  holdTimer = holdRepeat = null;
}
function startHold(direction) {
  stopHold();
  adjust(direction, false);                     // one step right away
  holdTimer = setTimeout(() => {                // then keep going while held
    holdRepeat = setInterval(() => adjust(direction, false), 90);
  }, 400);
}
document.querySelectorAll("[data-act]").forEach(b => {
  const act = b.dataset.act;
  b.addEventListener("contextmenu", e => e.preventDefault());
  if (act === "up" || act === "down") {
    const dir = act === "up" ? 1 : -1;
    b.addEventListener("pointerdown", e => { e.preventDefault(); startHold(dir); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(t => b.addEventListener(t, stopHold));
  } else {
    b.addEventListener("click", () => {
      if (act === "left") select("minutes");
      else if (act === "right") select("seconds");
      else if (act === "desc") setMode("desc");
      else if (act === "asc") setMode("asc");
      else if (act === "clock") toggleView();
    });
  }
});

// Stop the browser from clicking a focused button when Space is released
document.addEventListener("keyup", e => { if (e.code === "Space" && e.target !== titleInput) e.preventDefault(); });

alertBox.addEventListener("click", reset);   // click the red screen to go back to the timer

render();
