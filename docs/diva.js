const logEl = document.getElementById("log");
const form = document.getElementById("form");
const input = document.getElementById("input");
const micBtn = document.getElementById("micBtn");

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
  u.rate = 1.02;
  u.pitch = 1.05;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function reply(userText) {
  const t = userText.trim();
  const lower = t.toLowerCase().replace(/^diva[, ]*/, "");
  const now = new Date();
  let out;

  if (!lower) out = "I'm here.";
  else if (/hello|hi|hey/.test(lower)) out = "Online. How can I help?";
  else if (/time/.test(lower)) out = "It is " + now.toLocaleTimeString() + ".";
  else if (/date|day/.test(lower)) out = "Today is " + now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }) + ".";
  else if (/who are you|your name/.test(lower)) out = "I am Diva, your personal assistant. Jarvis energy, my own name.";
  else if (/itel|android|phone|access/.test(lower))
    out = "I cannot take over an Itel A58 Lite from a web page. You would need an app you install, then grant mic, contacts, and other permissions yourself. Full disk or other apps' data needs root, which this project will not do.";
  else if (/joke/.test(lower)) out = "I would open the pod bay doors. I don't have any.";
  else if (/help|what can you/.test(lower))
    out = "Ask the time, date, who I am, or notes about your phone. Voice: press Listen. On-device control is documented in the README — permissions, not exploits.";
  else out = "Noted: “" + t + "”. When a model API is wired in, I'll reason further. For now I stay local and honest.";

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

add("diva", "Diva online. Voice or type — I am listening.");

let rec;
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  rec = new SR();
  rec.continuous = false;
  rec.interimResults = false;
  rec.lang = "en-US";
  rec.onresult = (ev) => {
    const t = ev.results[0][0].transcript;
    add("you", t);
    reply(t);
  };
  rec.onend = () => micBtn.classList.remove("live");
  rec.onerror = () => micBtn.classList.remove("live");
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

micBtn.addEventListener("click", () => {
  if (!rec) {
    add("diva", "This browser has no speech recognition. Type instead.");
    return;
  }
  micBtn.classList.add("live");
  rec.start();
});
