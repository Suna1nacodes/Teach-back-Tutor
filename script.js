// ---------- Tiny helpers ----------
const $ = (id) => document.getElementById(id);
let topic = "";
let messages = []; // { role: "user" | "model", text }  (user = you, model = the kid)
let busy = false;

function showScreen(name) {
  for (const s of ["start", "chat", "map"]) $("screen-" + s).hidden = s !== name;
}
function showError(text) {
  $("error").textContent = text;
  $("error").hidden = !text;
}
function setBusy(on) {
  busy = on;
  for (const id of ["start-btn", "send-btn", "done-btn", "mic-btn"]) $(id).disabled = on;
}

// ---------- Talk to our server (api/chat.js) ----------
async function callApi(mode) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, topic, messages }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

// ---------- Chat bubbles ----------
function addBubble(role, text, extraClass) {
  const div = document.createElement("div");
  div.className = "bubble " + (role === "user" ? "you" : "kid") + (extraClass ? " " + extraClass : "");
  const who = document.createElement("span");
  who.className = "who";
  who.textContent = role === "user" ? "You" : "Curious kid";
  const body = document.createElement("span");
  body.textContent = text;
  div.append(who, body);
  $("chat").appendChild(div);
  $("chat").scrollTop = $("chat").scrollHeight;
  return div;
}

// ---------- Start ----------
async function startLesson() {
  showError("");
  topic = $("topic").value.trim();
  if (!topic) return showError("Type a topic first.");
  messages = [];
  $("chat").innerHTML = "";
  $("topic-label").textContent = "Teaching: " + topic;
  showScreen("chat");
  await kidTurn();
}

// The kid speaks (asks a question)
async function kidTurn() {
  setBusy(true);
  const thinking = addBubble("model", "thinking...", "thinking");
  try {
    const data = await callApi("chat");
    thinking.remove();
    messages.push({ role: "model", text: data.reply });
    addBubble("model", data.reply);
  } catch (e) {
    thinking.remove();
    showError(e.message);
  }
  setBusy(false);
  $("msg").focus();
}

// ---------- You explain ----------
async function sendMessage() {
  if (busy) return;
  showError("");
  const text = $("msg").value.trim();
  if (!text) return;
  $("msg").value = "";
  messages.push({ role: "user", text });
  addBubble("user", text);
  await kidTurn();
}

// ---------- Gap map ----------
function fillList(id, items, render) {
  const ul = $(id);
  ul.innerHTML = "";
  if (!items || !items.length) {
    const li = document.createElement("li");
    li.textContent = "Nothing here. Nice!";
    ul.appendChild(li);
    return;
  }
  for (const item of items) {
    const li = document.createElement("li");
    render(li, item);
    ul.appendChild(li);
  }
}

async function showGapMap() {
  showError("");
  const youCount = messages.filter((m) => m.role === "user").length;
  if (youCount < 2) return showError("Teach a little more first. Answer at least 2 questions.");
  setBusy(true);
  $("done-btn").textContent = "Building your map...";
  try {
    const map = await callApi("gapmap");
    $("score").textContent = String(map.score ?? "?");
    $("summary").textContent = map.summary || "";
    fillList("solid-list", map.solid, (li, t) => (li.textContent = t));
    fillList("shaky-list", map.shaky, (li, t) => {
      li.textContent = t.idea || "";
      if (t.correction) {
        const fix = document.createElement("span");
        fix.className = "fix";
        fix.textContent = "Better: " + t.correction;
        li.appendChild(fix);
      }
    });
    fillList("missing-list", map.missing, (li, t) => (li.textContent = t));
    fillList("practice-list", map.practice_questions, (li, t) => (li.textContent = t));
    showScreen("map");
  } catch (e) {
    showError(e.message);
  }
  $("done-btn").textContent = "Show my gap map";
  setBusy(false);
}

// ---------- Optional microphone (works in Chrome/Edge) ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  const rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = false;
  let listening = false;
  $("mic-btn").hidden = false;
  $("mic-btn").addEventListener("click", () => {
    if (listening) return rec.stop();
    rec.start();
  });
  rec.onstart = () => { listening = true; $("mic-btn").textContent = "Stop"; };
  rec.onend = () => { listening = false; $("mic-btn").textContent = "Speak"; };
  rec.onresult = (e) => {
    $("msg").value += (($("msg").value ? " " : "") + e.results[0][0].transcript);
  };
}

// ---------- Wire up buttons ----------
$("start-btn").addEventListener("click", startLesson);
$("topic").addEventListener("keydown", (e) => { if (e.key === "Enter") startLesson(); });
$("send-btn").addEventListener("click", sendMessage);
$("msg").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
$("done-btn").addEventListener("click", showGapMap);
$("again-btn").addEventListener("click", () => {
  messages = [];
  $("topic").value = "";
  showError("");
  showScreen("start");
});