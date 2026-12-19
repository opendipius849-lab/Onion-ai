const logEl = document.getElementById("log");
const form = document.getElementById("form");
const input = document.getElementById("input");
const micBtn = document.getElementById("micBtn");

document.querySelectorAll("nav button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("nav button").forEach((b) => b.classList.remove("on"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("on"));
    btn.classList.add("on");
    document.getElementById(btn.dataset.panel).classList.add("on");
  });
});

function add(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + role;
  div.textContent = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

function speak(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function reply(raw) {
  const t = raw.trim();
  const q = t.toLowerCase().replace(/^diva[, ]*/, "");
  const now = new Date();
  let out;
  if (!q) out = "Still here.";
  else if (/hello|hi|hey/.test(q)) out = "Diva online. Talk, or open Play for Peel Protocol.";
  else if (/time/.test(q)) out = "Local time " + now.toLocaleTimeString() + ".";
  else if (/date|day/.test(q)) out = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + ".";
  else if (/game|play|peel/.test(q)) out = "Switch to Play. Catch gold cores, dodge rust. I keep score.";
  else if (/who|name/.test(q)) out = "Diva. Onion OS. Not Jarvis — close enough in spirit.";
  else if (/help/.test(q)) out = "Ask time, date, the game, or just talk. Mic if this browser allows it.";
  else out = "Logged: “" + t + "”. I stay on this page — no silent hold on your Itel.";
  add("diva", out);
  speak(out);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const t = input.value;
  if (!t.trim()) return;
  add("you", t);
  input.value = "";
  reply(t);
});

add("diva", "Rebuilt. I am Diva. Talk here, or tap Play for Peel Protocol.");

let rec;
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  rec = new SR();
  rec.lang = "en-US";
  rec.onresult = (ev) => {
    const t = ev.results[0][0].transcript;
    add("you", t);
    reply(t);
  };
}

micBtn.addEventListener("click", () => {
  if (!rec) {
    add("diva", "No speech engine in this browser. Type.");
    return;
  }
  rec.start();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
