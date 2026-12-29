const SRC = "<!doctype html>\n" + document.documentElement.outerHTML; // this file as it was opened, for making copies
/* Makes the course work: menu, lessons, code editor, checks, locks, saving, reading aloud and settings.
   Needs the lesson files and units.js to load first. */

let U = UNITS.game;

const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = (s) => E(s).replace(/\*\*(.+?)\*\*(?!\*)/g, "<b>$1</b>");
const E = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

let sim = 0;
const BLANK = () => ({ h: "", c: "", j: "" });
const simCard = () =>
  `<h2>Watch it run</h2><p>The computer reads the code in order. The gold part is what it is doing now.</p><div id="sim"></div>`;
const bit = (c, p) => {
  const i = c.indexOf(p);
  return E(c.slice(0, i)) + `<mark>${E(p)}</mark>` + E(c.slice(i + p.length));
};
function drawSim() {
  const x = JS[cur],
    el = $("#sim");
  if (!x || !el) return;
  const n = x.run.length,
    [ln, cap, , press] = x.run[sim],
    st = Object.assign(
      { btn: "TAP!", rot: 0, big: 1, bg: "" },
      x.at,
      ...x.run.slice(0, sim + 1).map((q) => q[2] || {}),
    ),
    last = sim === n - 1;
  el.innerHTML = `<div class="simg"><pre class="simc">${x.code.map((c, i) => `<span class="${i === ln ? "now" : ""}">${Array.isArray(ln) && ln[0] === i ? bit(c, ln[1]) : paint(c, x.t || "j").trimEnd()}</span>`).join("")}</pre>${x.t ? '<div class="simw" id="simw" role="img" aria-label="The page so far"></div>' : `<div class="simp" style="background:${st.bg || "midnightblue"}"><img src="${PIC["rocket.png"]}" alt="" style="rotate:${st.rot}deg;scale:${st.big}"><button type="button" id="simtap" class="${press ? "press" : ""}" ${press && !last ? "" : 'tabindex="-1"'}>${st.btn}</button><b>${E(st.score)}</b></div>`}${st.box != null ? `<div class="simb"><span>${x.box || "points"}</span><b>${st.box}</b></div>` : ""}</div>
 <div class="ask simt" role="status">${say(cap)}<p>${E(cap)}</p></div><div class="row"><button type="button" id="simprev" ${sim ? "" : "disabled"}>Go back</button><button type="button" id="simnext" class="${last ? "" : "go"}">${last ? "Watch again" : press ? "Press the button" : x.t ? "Next part" : "Next line"}</button></div>`;
  if (x.t)
    $("#simw").attachShadow({ mode: "open" }).innerHTML =
      `<style>:host{all:initial;display:block;color-scheme:light}.b{box-sizing:border-box;min-height:260px;height:100%;padding:8px 16px;background:#fff;color:#000;font:20px Times,serif;overflow-wrap:break-word}button{font-size:18px}img{max-width:100%}${st.c || ""}</style><div class="b">${pics(st.h || "")}</div>`;
}
const NM = { h: "HTML", c: "CSS", j: "JavaScript" },
  rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const blk = (s) => new RegExp("((?:^|[\\n}])\\s*" + rx(s) + "\\s*\\{)([^}]*)\\}"),
  prp = (p) => new RegExp("((?:^|[\\s;])" + p + "\\s*:\\s*)([^;}]*);?");

/* put one choice into the code: swap an old choice, or insert in the right place */
function put(s, k, code) {
  if (!s.o) return code;
  const v = s.o[k];
  if (s.css) {
    const [sel, p] = s.css,
      m = code.match(blk(sel));
    if (!m) return (code.trimEnd() + "\n" + `${sel} {\n  ${p}: ${v};\n}\n`).trimStart();
    const r = prp(p);
    let b = m[2];
    b = r.test(b)
      ? b.replace(r, (x, g) => g + v + ";")
      : b.trimEnd() + (/[^;\s]\s*$/.test(b) ? ";" : "") + `\n  ${p}: ${v};\n`;
    return code.replace(blk(sel), (x, g) => g + b + "}");
  }
  const t = v[1];
  if (s.fx && !s.re.test(code)) return s.fx(code);
  if (s.re.test(code)) {
    const n = s.f ? s.f(t) : t;
    return code.replace(s.re, (m, g) => (typeof g === "string" ? g : "") + n);
  }
  if (s.at) return s.at.test(code) ? code.replace(s.at, (m) => m + (s.sep ?? "\n") + t) : null;
  return (code.trimEnd() + "\n" + t + "\n").trimStart();
}
function isOk(s, code, i) {
  if (s.bk) return !!s.ok(code.j);
  if (s.pick) return !!S.pick;
  if (s.self) return !!S.tick[cur + "-" + (i ?? L[cur].s.indexOf(s))];
  const x = code[s.tab];
  if (s.css) {
    const m = x.match(blk(s.css[0])),
      q = m && m[2].match(prp(s.css[1]));
    return !!(q && q[2].trim());
  }
  return (s.ok || s.re).test(x);
}
const pre = (n, x) => {
  const o = { ...x };
  if (U.blocks && !o.j) o.j = toWs(CATCH.states[0]);
  for (const k in L[n]?.pre || {}) o[k] = L[n].pre[k](o[k]);
  return o;
};
let memo = [BLANK()];
function begin(n) {
  if (U.blocks) return { ...BLANK(), j: toWs(CATCH.states[n]) };
  if (U.id === "project") return starter();
  if (!memo[n]) memo[n] = finish(n - 1);
  return pre(n, memo[n]);
}
function finish(n) {
  if (U.blocks) return { ...BLANK(), j: toWs(CATCH.states[n + 1]) };
  if (U.id === "project") return starter();
  const x = begin(n);
  for (const s of L[n].s) x[s.tab] = put(s, 0, x[s.tab]) ?? x[s.tab];
  return x;
}

/* borrow another unit's lessons for a moment, for example to draw its finished page */
function using(id, f) {
  const keep = [U, L, T, JS, memo];
  [U, memo] = [UNITS[id], [BLANK()]];
  ({ L, T, JS } = U);
  const x = f();
  [U, L, T, JS, memo] = keep;
  return x;
}
const demoOf = (id) => (id === "project" ? { ...SPORTS } : using(id, () => finish(U.demo)));
const PICKS = [
  ["story", "A story", "🌙", () => using("story", () => finish(5))],
  ["quiz", "A quiz", "🔍", () => using("quiz", () => finish(3))],
  ["sports", "Sports Day", "🏃", () => ({ ...SPORTS })],
];
const starter = () => (PICKS.find((x) => x[0] === S.pick) || PICKS[0])[3]();

/* ---------- saving ----------
   Everything is kept in this browser, on this computer. Each player and each unit has its own place. */
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch (e) {
    return null;
  }
};
const store = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch (e) {
    return false;
  }
};
const mine = (k) => k + "-" + who;
let KEY, S;
function load() {
  KEY = mine(U.key);
  const d = read(KEY);
  S = { code: {}, done: {}, face: {}, lvl: "type", ...(d && typeof d === "object" ? d : {}) };
  if (S.lvl !== "more") S.lvl = "type";
  S.tick = S.tick || {};
  S.view = { size: 0, tint: "", space: 0, slow: 0, all: 0, ...(read(mine("oakhill-view")) || {}) };
}
load();
const save = () => {
  const { view, ...rest } = S;
  store(mine("oakhill-view"), view);
  store(KEY, rest);
};
/* a lesson opens when the one before is finished, or when a teacher unlocks it */
const isOpen = (i) =>
  i === 0 || person(who)?.role === "t" || !!S.done[i - 1] || !!S.done[i] || i <= (S.open || 0);
const nextUp = () =>
  S.done[L.length - 1]
    ? -1
    : Math.min(L.length - 1, Math.max(S.open || 0, ...Object.keys(S.done).map((k) => +k + 1), 0));
const mark = () => {
  if (L[cur].s.every((s, i) => isOk(s, code(), i))) {
    if (!S.done[cur]) S.when = { ...S.when, [cur]: Date.now() };
    S.done[cur] = 1;
    save();
  }
  return !!S.done[cur];
};
const LOCK =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="4" y="11" width="16" height="11" rx="2.500" fill="currentColor"/></svg>';
let card = 0,
  step = 0,
  cur = 0,
  phase = 0,
  tab = "h",
  hist = [],
  typing = 0,
  tick = 0,
  ansd = {};

/* ---------- preview ---------- */
const pics = (s) => s.replace(/src="([^"]+)"/g, (m, f) => (PIC[f] ? `src="${PIC[f]}"` : m));
const ST = "<scr" + "ipt>",
  EN = "</scr" + "ipt>";
/* in the website lessons, links and forms say what they would do, and stay on the practice page */
const GUARD =
  'addEventListener("click",(e)=>{const a=e.target.closest("a,area");if(!a)return;const h=a.getAttribute("href")||"";if(h.startsWith("#"))return;e.preventDefault();note("This link goes to: "+h)});addEventListener("submit",(e)=>{if(e.defaultPrevented)return;e.preventDefault();note("The form would be sent now.")});function note(t){let n=document.getElementById("oh-note");if(!n){n=document.createElement("div");n.id="oh-note";n.style="position:fixed;left:8px;right:8px;bottom:8px;background:#f4bd3a;color:#1d1600;padding:10px 14px;border-radius:10px;font:16px Verdana";document.documentElement.append(n)}n.textContent=t;clearTimeout(note.t);note.t=setTimeout(()=>n.remove(),4000)}';
const page = (y, safe) =>
  ((x) =>
    '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width">\n<title>My page</title>\n<style>\n' +
    (safe ? ":root{color-scheme:light}" : "") +
    x.c +
    "</style>\n</head>\n<body>\n" +
    pics(x.h) +
    (U.kit && x.j.trim() ? ST + U.kit + EN + "\n" : "") +
    (safe && U.award ? ST + GUARD + EN : "") +
    (safe
      ? ST +
        'onerror=(m)=>{parent.postMessage({muddle:String(m)},"*")};addEventListener("load",()=>{const b=document.body,send=()=>{const h=Math.ceil(b.getBoundingClientRect().bottom+scrollY+20);document.documentElement.style.overflow=h>2600?"auto":"hidden";parent.postMessage({fit:h,id:' +
        safe +
        '},"*")};new ResizeObserver(send).observe(b)})' +
        EN
      : "") +
    ST +
    "\n" +
    x.j +
    EN +
    "\n</body>\n</html>")(U.blocks ? gamePage(y.j) : y);
/* shrink a preview so the whole page fits its box. A new page may grow again; while it runs it only shrinks */
function size(f, z) {
  f._z = z;
  f.style.width = f.style.height = 100 / z + "%";
  f.style.transform = z < 1 ? `scale(${z})` : "";
}
const boxes = new ResizeObserver((q) =>
  q.forEach(({ target: b }) => {
    const f = b.firstChild;
    if (f?._h && b.clientHeight) size(f, Math.max(0.3, Math.min(1, b.clientHeight / f._h)));
  }),
);
function show(f, x, id = U.id) {
  if (!f.parentElement.classList.contains("fit")) {
    const b = document.createElement("div");
    b.className = "fit";
    f.replaceWith(b);
    b.append(f);
    boxes.observe(b);
  }
  f._new = true;
  f._id = (f._id || 0) + 1;
  f.srcdoc = using(id, () => page(x, f._id));
}
addEventListener("message", (e) => {
  const h = +e.data?.fit;
  if (!h) return;
  const f = $$(".fit iframe").find((q) => q.contentWindow === e.source);
  if (!f || e.data.id !== f._id || !f.parentElement.clientHeight) return;
  f._h = h;
  const z = Math.max(0.3, Math.min(1, f.parentElement.clientHeight / h));
  if (f._new || z < (f._z || 1) - 0.002) {
    f._new = false;
    size(f, z);
  }
});
addEventListener("message", (e) => {
  const f = $("#view"),
    m = $("#msg");
  if (f && m && e.source === f.contentWindow && e.data?.muddle) {
    m.hidden = false;
    m.textContent =
      "Something in the JavaScript needs fixing. Check your brackets, speech marks and spelling. You can press Undo.";
  }
});

/* ---------- reading aloud ---------- */
const canSpeak = "speechSynthesis" in window;
if (!canSpeak) document.body.classList.add("nospeech");
const say = (t) =>
  `<button class="say" type="button" aria-label="Read aloud" data-say="${E(t.replace(/\*\*(.+?)\*\*(?!\*)/g, "$1"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9zM15.500 8.500a5 5 0 010 7l1.400 1.400a7 7 0 000-9.800zM18.300 5.700a9 9 0 010 12.600l1.400 1.400a11 11 0 000-15.400z"/></svg></button>`;
function speak(t) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "en-GB";
  u.rate = S.view.slow ? 0.6 : 0.9;
  speechSynthesis.speak(u);
}
const TICK =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="#1d1600" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FACES = [
  ["Got it", "M30 58Q50 80 70 58"],
  ["Nearly", "M32 64H68"],
  ["Need help", "M32 70Q50 54 68 70"],
];
const face = (i) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#10271d" stroke-width="4"/><circle cx="35" cy="40" r="6" fill="#10271d"/><circle cx="65" cy="40" r="6" fill="#10271d"/><path d="${FACES[i][1]}" fill="none" stroke="#10271d" stroke-width="6" stroke-linecap="round"/></svg>`;

/* ---------- code colouring ---------- */
function paint(s, t) {
  const r =
    t === "h"
      ? /(<\/?[a-z][a-z0-9]*|\/?>)|("[^"]*")/gi
      : t === "c"
        ? /([.#]?[\w:-]+(?=\s*\{))|([\w-]+(?=\s*:))/g
        : /\b(const|let|function|if|else)\b|("[^"]*")/g;
  let o = "",
    i = 0;
  for (const m of s.matchAll(r)) {
    o +=
      E(s.slice(i, m.index)) +
      `<i class="${m[1] ? (t === "j" ? "k" : "t") : t === "c" ? "k" : "s"}">${E(m[0])}</i>`;
    i = m.index + m[0].length;
  }
  return o + E(s.slice(i)) + "\n";
}

/* ---------- editor ---------- */
/* a lesson opens with the student's own latest page; only lesson 1 starts blank */
function carry(n) {
  let k = n - 1;
  while (k >= 0 && !S.code["l" + k]) k--;
  if (k < 0 && U.id === "project") return starter();
  let x = k < 0 ? BLANK() : { ...S.code["l" + k] };
  for (let i = k + 1; i <= n; i++) x = pre(i, x);
  return x;
}
function gaps() {
  const g = (U.need || []).filter(([n, t, q]) => cur >= n && !q.test(code()[t])),
    el = $("#gap");
  if (!el) return;
  el.hidden = !g.length;
  const h = g.length
    ? '<p style="margin:0 0 8px"><b>Your page still needs:</b></p><ul style="margin:0 0 10px">' +
      g.map((x) => `<li>${E(x[3])} (<a href="#lesson-${x[4]}">Lesson ${x[4]}</a>)</li>`).join("") +
      '</ul><p style="margin:0">Go back and type it, or press “Use a ready-made page”.</p>'
    : "";
  if (el.innerHTML !== h) el.innerHTML = h;
}
const slot = () => "l" + cur;
const fresh = () => carry(cur);
const code = () => S.code[slot()] || fresh();
const tabsFor = () => U.tabs(cur);
const blockEd = () => `<div><div id="bk"></div>
<div class="row tools"><button type="button" id="undo">Undo</button><button type="button" id="reset">Start again</button>${cur > 0 ? '<button type="button" id="ready">Use a ready-made game</button>' : ""}</div>
<p class="bin">To take a block out, drag it back to the grey box on the left.</p><p id="msg" role="status" hidden></p></div><div class="view"><h3>Your game</h3><iframe id="view" title="Your game, live" sandbox="allow-scripts allow-forms"></iframe></div>`;
const editor = () =>
  U.blocks
    ? blockEd()
    : `<div><div id="gap" hidden></div><div class="tabs" id="tabs">${tabsFor()
        .map((t) => `<button type="button" data-tab="${t}">${NM[t]}</button>`)
        .join("")}</div>
<div class="ed"><pre id="paint" aria-hidden="true"></pre><textarea id="src" aria-label="Your code" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off"></textarea></div>
<div class="keys" aria-label="Code keys">${["<", ">", "/", '"', "=", "{", "}", "(", ")", ";", "#"].map((k) => `<button type="button" data-key="${E(k)}">${E(k)}</button>`).join("")}</div>${U.emoji ? `<div class="keys emo" aria-label="Picture keys">${U.emoji.map((k) => `<button type="button" data-key="${k}">${k}</button>`).join("")}</div>` : ""}
<div class="row tools"><button type="button" id="undo">Undo</button><button type="button" id="reset">Start again</button>${cur > 0 ? '<button type="button" id="ready">Use a ready-made page</button>' : ""}</div>
<p id="msg" role="status" hidden></p></div><div class="view"><h3>Your page</h3><iframe id="view" title="Your page, live" sandbox="allow-scripts allow-forms"></iframe></div>`;
let deb;
/* ---------- block editor ---------- */
let ws = null,
  pics2 = [],
  lastGame = "";
const LOOKS = {
  renderer: "zelos",
  sounds: false,
  media: "data:image/gif;base64,R0lGODlhAQABAAAAACw=#/",
  collapse: false,
  comments: false,
  disable: false,
};
function dropBlocks() {
  [ws, ...pics2].forEach((w) => w?.dispose());
  ws = null;
  pics2 = [];
}
/* draw the small pictures of blocks that can be seen now */
function drawPics() {
  $$(".bpic").forEach((el) => {
    const s = L[cur].s[+el.dataset.b],
      list = s?.show || s?.same;
    if (!list || !el.clientWidth || el.firstChild) return;
    const w = Blockly.inject(el, {
      ...LOOKS,
      readOnly: true,
      zoom: { startScale: 0.7 },
      move: { scrollbars: false, drag: false, wheel: false },
    });
    Blockly.serialization.workspaces.load(JSON.parse(toWs([list])), w);
    let box = w.getBlocksBoundingBox(),
      z = Math.min(0.7, (el.clientWidth - 24) / (box.right - box.left));
    w.setScale(z);
    el.style.height = (box.bottom - box.top) * z + 24 + "px";
    Blockly.svgResize(w);
    w.translate(12 - box.left * z, 12 - box.top * z);
    pics2.push(w);
  });
}
function startBlocks() {
  dropBlocks();
  drawPics();
  ws = Blockly.inject($("#bk"), {
    ...LOOKS,
    toolbox: boxFor(cur),
    trashcan: false,
    zoom: { startScale: 0.68, wheel: false, pinch: true },
    move: { scrollbars: true, drag: true, wheel: true },
  });
  loadBlocks(code().j);
  ws.addChangeListener((e) => {
    if (e.isUiEvent || !ws || ws.isDragging()) return;
    const j = JSON.stringify(Blockly.serialization.workspaces.save(ws));
    if (j === code().j) return;
    S.code[slot()] = { ...code(), j };
    save();
    $$(".hint").forEach((x) => (x.innerHTML = ""));
    fill();
  });
}
function loadBlocks(j) {
  Blockly.Events.disable();
  try {
    Blockly.serialization.workspaces.load(JSON.parse(j), ws);
  } catch (e) {
    Blockly.serialization.workspaces.load(JSON.parse(toWs(CATCH.states[0])), ws);
  }
  Blockly.Events.enable();
  ws.clearUndo();
  ws.scroll(16, 10);
}
/* lessons with an example page have no editor */
function fillBlocks(force) {
  if (!$("#bk")) return;
  marks();
  const g = JSON.stringify(hats(code().j));
  if (force || g !== lastGame) show($("#view"), code());
  lastGame = g;
}
function fill(run = true) {
  if (U.blocks) return fillBlocks();
  const s = $("#src");
  if (!s) return;
  const x = code();
  if (s.value !== x[tab]) s.value = x[tab];
  $("#paint").innerHTML = paint(x[tab], tab);
  $$("[data-tab]").forEach((b) => {
    b.classList.toggle("on", b.dataset.tab === tab);
    b.setAttribute("aria-pressed", b.dataset.tab === tab);
  });
  $("#undo").disabled = !hist.length;
  marks();
  if (run) {
    $("#msg").hidden = true;
    show($("#view"), x);
  }
}
function marks() {
  if (!U.blocks) gaps();
  L[cur].s.forEach((s, i) => {
    const t = $("#tk" + i);
    if (t) {
      const k = isOk(s, code(), i);
      t.classList.toggle("done", k);
      t.setAttribute("aria-label", k ? "Done" : "Not done yet");
      const b = $("#sk" + i);
      if (b) {
        b.classList.toggle("ok", k);
        b.setAttribute("aria-label", `Step ${i + 1}${k ? ", done" : ""}`);
      }
      const w = $("#ok" + i),
        h = !k;
      if (w.hidden !== h || !w.innerHTML) {
        w.hidden = h;
        const last = i === L[cur].s.length - 1;
        w.innerHTML = `<b>${s.self ? "Well done!" : "Well done. It works!"}</b>${last ? '<button type="button" data-ph="3">Next: Check</button>' : S.view.all ? "" : `<button type="button" data-step="${i + 1}">Next step</button>`}`;
      }
      const hb = $("#hb" + i);
      if (hb) hb.hidden = k;
      const sf = $("#sf" + i);
      if (sf) sf.textContent = k ? "Take the tick away" : "I have done this";
      if (k && $("#hint" + i)) $("#hint" + i).innerHTML = "";
    }
  });
}
function note(t) {
  const m = $("#msg");
  m.textContent = t;
  m.hidden = false;
}
function push() {
  hist.push({ ...code() });
  if (hist.length > 60) hist.shift();
}
function setCode(x) {
  push();
  S.code[slot()] = x;
  if (U.blocks) loadBlocks(x.j);
  typing = 0;
  save();
  fill();
}

/* ---------- show my mistake: line the example up with the student's closest code ---------- */
function lcs(a, b) {
  const n = a.length,
    m = b.length,
    d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let k = m - 1; k >= 0; k--)
      d[i][k] = a[i] === b[k] ? d[i + 1][k + 1] + 1 : Math.max(d[i + 1][k], d[i][k + 1]);
  const A = new Set(),
    B = new Set();
  let i = 0,
    k = 0;
  while (i < n && k < m) {
    if (a[i] === b[k] && d[i][k] === d[i + 1][k + 1] + 1) {
      A.add(i++);
      B.add(k++);
    } else if (d[i + 1][k] >= d[i][k + 1]) i++;
    else k++;
  }
  return { n: d[0][0], A, B };
}
const gold = (t, ok) => {
  let o = "",
    run = "";
  const end = () => {
    if (run) o += `<mark>${E(run)}</mark>`;
    run = "";
  };
  [...t].forEach((c, i) => {
    if (ok.has(i) || c === "\n") {
      end();
      o += E(c);
    } else run += c;
  });
  end();
  return o;
};
function mistake(i) {
  if (L[cur].s[i].bk)
    return `<div class="ask" style="margin:0 0 10px">${say(L[cur].s[i].hint)}<p style="margin:8px 0">${E(L[cur].s[i].hint)}</p></div>`;
  const s = L[cur].s[i],
    a = snippet(s),
    k = a.split("\n").length,
    ls = code()[s.tab].split("\n");
  let best = null;
  for (let w = 1; w <= k + 1; w++)
    for (let x = 0; x + w <= ls.length; x++) {
      const b = ls
        .slice(x, x + w)
        .join("\n")
        .trim();
      if (!b) continue;
      const m = lcs(a, b),
        v = s.sep === "" ? m.n / a.length : (2 * m.n) / (a.length + b.length);
      if (!best || v > best.v) best = { v, b, m };
    }
  const where = whereOf(s),
    box = (t, c = "") =>
      `<div class="ask" style="margin:0 0 10px">${say(t)}<p style="margin:8px 0">${E(t)}</p></div>${c ? `<pre class="eg">${c}</pre>` : ""}`;
  if (!best || best.v < 0.5) return box(`I can’t see this code yet. Type the example. ${where}`);
  if (best.m.A.size < a.length) return box("Nearly there. Check the gold parts.", gold(a, best.m.A));
  if (s.sep !== "" && best.m.B.size < best.b.length)
    return box("You have something extra. Take out the gold parts.", gold(best.b, best.m.B));
  return box(`Your code looks right. Check it is in the right place. ${where}`);
}

/* ---------- lesson phases ---------- */
const PI = [
  '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  '<path d="M8 9a4 4 0 118 0c0 3-4 3-4 6"/><path d="M12 19.500v.1"/>',
  '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
  '<path d="M4 13l5 5L20 6"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4 8 0M9 9.500v.1M15 9.500v.1"/>',
  '<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 22l5-3 5 3-1.500-8"/>',
];
const PH5 = [
  ["Spark", 5],
  ["Question", 5],
  ["Make", 25],
  ["Check", 5],
  ["Reflect", 5],
];
/* the website units have a second session, for the Gateway award */
let PH = PH5;
const PHA = [...PH5, ["My award", 45]];
const lookOf = (l) => (l.look === "done" ? finish(U.demo) : l.look);
const snippet = (s) => {
  if (!s.css) return s.o[0][1].trim();
  const [a, p] = s.css,
    line = `${p}: ${s.o[0]};`;
  return blk(a).test(carry(cur).c) || L[cur].s.find((z) => z.css && z.css[0] === a) !== s
    ? line
    : `${a} {\n  ${line}\n}`;
};
const whereOf = (s) =>
  s.css
    ? snippet(s).includes("{")
      ? "At the bottom of the CSS."
      : `Inside ${s.css[0]}, before the closing }.`
    : s.where || "At the bottom.";
function stepHtml2(s, i) {
  const y = T[cur].y[i];
  return `<div class="step" ${S.view.all || i === step ? "" : "hidden"}><div class="hd"><span class="tick" id="tk${i}" role="img">${TICK}</span><b>${E(s.q)}</b>${say(s.q + " " + s.note + (y ? " " + y : ""))}</div><p>${E(s.note)}</p>${s.bk ? `<div class="bpic" data-b="${i}"></div>` : ""}${s.pick ? `<div class="row" style="margin-bottom:12px">${PICKS.map((x) => `<button type="button" data-pick="${x[0]}" class="${S.pick === x[0] ? "go" : ""}" aria-pressed="${S.pick === x[0]}"><span style="font-size:28px">${x[2]}</span>${x[1]}</button>`).join("")}</div>` : ""}<div class="well" id="ok${i}" role="status" hidden></div>${s.bk ? `<div class="hint" id="hint${i}" role="status"></div><button type="button" id="hb${i}" data-hint="${i}" style="margin-bottom:12px">Help me</button><p class="ex"><b>What it does:</b> ${M(y)}</p>` : s.pick ? "" : `<button type="button" id="sf${i}" data-self="${i}"></button>`}</div>`;
}
function stepHtml(s, i) {
  if (s.bk || s.self) return stepHtml2(s, i);
  const lab = s.o.map((o) => (s.css ? o : o[0])),
    ideas = lab.length > 1 && (s.css || s.o.every((o) => o[1].includes(o[0]))) ? lab.slice(1) : [],
    gap = s.sep === "" ? " Leave a space first." : "";
  return (
    `<div class="step" ${S.view.all || i === step ? "" : "hidden"}><div class="hd"><span class="tick" id="tk${i}" role="img">${TICK}</span><b>${E(s.q)}</b>${say(s.q + " " + whereOf(s) + gap + (ideas.length ? " You could change it to: " + ideas.join(", or ") + "." : "") + (JS[cur] ? " In plain English: " + JS[cur].en[i] + " " : " What it does: ") + T[cur].y[i])}</div><p>${E(whereOf(s))}${gap} Type this in ${NM[s.tab]}:</p><pre class="eg">${paint(snippet(s), s.tab).trimEnd()}</pre>${s.same ? `<p style="margin:0 0 8px"><b>With blocks, it was:</b></p><div class="bpic" data-b="${i}"></div>` : ""}<div class="well" id="ok${i}" role="status" hidden></div><div class="hint" id="hint${i}" role="status"></div><button type="button" id="hb${i}" data-hint="${i}" style="margin-bottom:12px">Show my mistake</button><p class="ex">${JS[cur] ? `<b>In plain English:</b> ${E(JS[cur].en[i])}<br>` : "<b>What it does:</b> "}${M(T[cur].y[i])}</p>` +
    (ideas.length
      ? `<div class="row ideas"><span>Or change it to:</span>${ideas.map((l) => `<span class="idea">${s.css && /color|background/.test(s.css[1]) ? `<span class="sw" style="background:${l}"></span>` : PIC[l + ".png"] ? `<img src="${PIC[l + ".png"]}" alt="">` : ""}${E(l)}</span>`).join("")}</div>`
      : "") +
    "</div>"
  );
}
function stage() {
  const l = L[cur],
    el = $("#stage");
  PH = U.award ? PHA : PH5;
  if (phase >= PH.length) phase = 0;
  $("#lesson").classList.toggle("wide", phase === 2 && !l.look);
  $("#lt").textContent = `${cur + 1}. ${l.t}`;
  $("#ph").innerHTML = PH.map(
    ([n, m], i) =>
      `<button type="button" data-ph="${i}" ${i === phase ? 'aria-current="step"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${PI[i]}</svg>${n}<small>${m} min</small></button>`,
  ).join("");
  const end = (n) =>
      `<div class="end">${phase ? `<button type="button" data-ph="${phase - 1}">Back</button>` : `<a class="btn" href="#${U.parts ? "home" : partOf(cur).id}">All ${U.parts ? "" : l.p + " "}lessons</a>`}${n}</div>`,
    next = end(
      `<button type="button" class="go" data-ph="${phase + 1}">Next: ${PH[phase + 1]?.[0]}</button>`,
    );
  if (phase === 0) {
    el.innerHTML = `<div class="ask">${say(l.goal + " " + l.spark)}<div><h2>${E(l.goal)}</h2><p style="margin-top:10px">${E(l.spark)}</p></div></div><div class="two"><div><h3>Before</h3><iframe id="f1" title="Page before this lesson" sandbox="allow-scripts allow-forms"></iframe></div><div><h3>After</h3><iframe id="f2" title="Page after this lesson" sandbox="allow-scripts allow-forms"></iframe></div></div>${next}`;
    if (U.id === "project") {
      const three = cur === 0;
      $(".two", el).outerHTML = three
        ? `<div class="trio3">${PICKS.map((x, i) => `<div><h3>${x[1]}</h3><iframe id="f${i}" title="${x[1]}" sandbox="allow-scripts allow-forms"></iframe></div>`).join("")}</div>`
        : `<div class="two"><div><h3>Your project so far</h3><iframe id="f1" title="Your project so far" sandbox="allow-scripts allow-forms"></iframe></div></div>`;
      if (three) PICKS.forEach((x, i) => show($("#f" + i), x[3]()));
      else show($("#f1"), code());
    } else if (l.look) {
      $(".two", el).outerHTML =
        `<div class="lookbox"><iframe id="f1" title="${l.look === "done" ? "The finished practice page" : "An example to look at"}" sandbox="allow-scripts allow-forms"></iframe></div>`;
      show($("#f1"), lookOf(l));
    } else {
      show($("#f1"), begin(cur));
      show($("#f2"), finish(cur));
    }
  }
  if (phase === 1) {
    const q = l.quiz,
      tx = q[1].map((o) =>
        o
          .replace(/<br>/g, ", ")
          .replace(/<[^>]+>|&nbsp;/g, "")
          .replace("#", "hash")
          .replace(/^!$/, "exclamation mark")
          .replace(/^\?$/, "question mark"),
      ),
      t = T[cur],
      [hd, ...ps] = t.a;
    const C = [
      `<div class="ask">${say(hd + ". " + ps.join(" "))}<h2>${E(hd)}</h2></div>${ps.map((x) => `<p>${M(x)}</p>`).join("")}<div class="like" style="max-width:680px">${say(t.l)}<p>${M(t.l)}</p></div>`,
      t.p && partsHtml(t),
      `<div class="ask">${say(q[0] + " " + tx.map((x, i) => `${i + 1}: ${x}.`).join(" "))}<h2>${E(q[0])}</h2></div><div class="opts">${q[1].map((o, i) => `<button type="button" data-ans="${i}"><span>${o}</span></button>`).join("")}</div><div id="why" role="status"></div>`,
      `<h2>New words</h2><div class="ww">${l.w.map(word).join("")}</div>`,
      t.d.length &&
        `<details class="know" style="margin:0" open><summary>Know more</summary><div class="ask">${say(t.d.join(" "))}<ul>${t.d.map((x) => `<li>${M(x)}</li>`).join("")}</ul></div></details>`,
    ].filter(Boolean);
    if (JS[cur]) C.splice(1, 0, simCard());
    sim = 0;
    const n = C.length,
      all = S.view.all;
    el.innerHTML = all
      ? C.map((x) => `<div style="margin-bottom:40px">${x}</div>`).join("") + next
      : `<div class="pos" role="group" aria-label="Cards">${C.map((x, i) => `<button type="button" data-card="${i}" aria-label="Card ${i + 1} of ${n}" ${i === card ? 'aria-current="step"' : ""}>${i + 1}</button>`).join("")}</div><div class="card">${C[card]}</div><div class="end">${card ? `<button type="button" data-card="${card - 1}">Back</button>` : '<button type="button" data-ph="0">Back</button>'}${card < n - 1 ? `<button type="button" class="go" data-card="${card + 1}">Next</button>` : '<button type="button" class="go" data-ph="2">Next: Make</button>'}</div>`;
    if (ansd[cur] != null && $("#why")) answer(ansd[cur]);
    drawSim();
  }
  if (phase === 2) {
    if (step > l.s.length || (step === l.s.length && S.lvl !== "more")) step = 0;
    tab = (l.s[step] || l.s.at(-1)).tab;
    hist = [];
    typing = 0;
    el.innerHTML = `<div class="make"><div><div class="row" style="margin-bottom:20px" role="group" aria-label="How to work">${[
      ["type", U.blocks ? "Make it" : U.id === "project" ? "My project" : l.look ? "Try it" : "Type it"],
      ["more", "Go further"],
    ]
      .map(
        ([k, t]) =>
          `<button type="button" data-lvl="${k}" class="${S.lvl === k ? "go" : ""}" aria-pressed="${S.lvl === k}">${t}</button>`,
      )
      .join(
        "",
      )}</div>${S.view.all ? "" : `<div class="pos" role="group" aria-label="Steps">${l.s.map((x, i) => `<button type="button" id="sk${i}" data-step="${i}" aria-label="Step ${i + 1}" ${i === step ? 'aria-current="step"' : ""}>${i + 1}</button>`).join("")}${S.lvl === "more" ? `<button type="button" data-step="3" aria-label="Go further" ${step === 3 ? 'aria-current="step"' : ""}>+</button>` : ""}</div>`}${l.s.map(stepHtml).join("")}${S.lvl === "more" ? `<div class="step" ${S.view.all || step === 3 ? "" : "hidden"}><div class="hd"><b>Go further: ${E(l.x[0])}</b>${say(l.x[0])}</div>${l.x[1] ? `<pre class="eg">${E(l.x[1])}</pre>` : ""}</div>` : ""}</div><div class="work ${U.blocks ? "bw" : ""}">${
      l.look
        ? `<div class="view" style="grid-column:1/-1"><h3>Look at this${l.look2 ? '<button type="button" id="look2" style="margin-left:auto">Show the tidy page</button>' : ""}</h3><iframe id="view" title="An example to look at" sandbox="allow-scripts allow-forms"></iframe></div>`
        : editor()
    }</div></div>${next}`;
    if (l.look) {
      dropBlocks();
      show($("#view"), lookOf(l));
      marks();
    } else if (U.blocks) {
      startBlocks();
      fillBlocks(true);
    } else {
      dropBlocks();
      drawPics();
      fill();
    }
  }
  if (phase === 3) {
    const x = code(),
      k = l.s.map((s, i) => isOk(s, x, i)),
      all = k.every(Boolean);
    mark();
    el.innerHTML = `<div class="ask">${say(all ? (l.look ? "All done." : "Everything works. Try it out.") : "Some steps are not finished yet.")}<h2>${all ? (U.id === "project" || l.look ? "All done!" : "Everything works!") : `${k.filter(Boolean).length} of 3 steps ${U.id === "project" || l.look ? "done" : "work"}`}</h2></div><div class="two chkg"><div><ul class="chk">${l.s.map((s, i) => `<li><span class="tick ${k[i] ? "done" : ""}" role="img" aria-label="${k[i] ? "Done" : "Not done yet"}">${TICK}</span>${E(s.q.replace(" Then press your button!", ""))}</li>`).join("")}</ul>${all ? "" : `<button type="button" data-ph="2">${l.look ? "Go back and finish" : "Go back and fix it"}</button>`}</div><iframe id="f1" title="Your page" sandbox="allow-scripts allow-forms"></iframe></div>${next}`;
    show($("#f1"), l.look ? lookOf(l) : x);
  }
  if (phase === 4) {
    const fin = mark();
    el.innerHTML = `<div class="ask">${say("How did it go? Tap a face: got it, nearly, or need help.")}<h2>How did it go?</h2></div><div class="row face">${FACES.map((f, i) => `<button type="button" data-face="${i}" class="${S.face[cur] === i ? "on" : ""}" aria-pressed="${S.face[cur] === i}">${face(i)}${f[0]}</button>`).join("")}</div><div class="ask" style="margin-top:32px">${say(l.look ? "Tell someone one thing you found out." : "Show someone what you made. Tell them one thing you did.")}<p style="font-size:20px;margin:8px 0">${l.look ? "Tell someone one thing you found out." : "Show someone what you made. Tell them one thing you did."}</p></div><div class="row"><button type="button" id="keepbtn">Save my work</button></div>${fin ? "" : `<div class="like" style="margin-top:20px">${say("The next lesson is locked. Get all three ticks to open it.")}<p>${LOCK} The next lesson is locked. Get all three ticks to open it.</p></div>`}${end(!fin ? '<button type="button" class="go" data-ph="2">Go back and finish</button>' : U.award ? '<button type="button" class="go" data-ph="5">Next: My award</button>' : cur < L.length - 1 ? `<a class="btn go" href="#lesson-${cur + 2}">Next lesson</a>` : '<a class="btn go" href="#home">Finish</a>')}`;
  }
  if (phase === 5) {
    const w = l.aw,
      fin = mark(),
      text = "Now do it for your award. " + w.do.join(" ");
    el.innerHTML = `<div class="ask">${say(text)}<h2>Now do it for your award</h2></div><ol class="awdo">${w.do.map((x) => `<li>${E(x)}</li>`).join("")}</ol><div class="row">${w.c.map((c) => `<a class="btn go" href="#award-${c}${w.tool ? "-" + w.tool : ""}">Open ${c}: ${E(AWARDS[U.award].c.find((x) => x.id === c).t)}</a>`).join("")}${w.site ? '<a class="btn" href="#site">Open My website</a>' : ""}</div><p style="margin-top:24px">This takes one lesson or more. You can come back to it at any time.</p>${end(!fin ? '<button type="button" class="go" data-ph="2">Go back and finish the steps</button>' : cur < L.length - 1 ? `<a class="btn go" href="#lesson-${cur + 2}">Next lesson</a>` : '<a class="btn go" href="#award">My award</a>')}`;
  }
}
function answer(i) {
  const q = L[cur].quiz,
    y = i === q[2] || q[2] < 0;
  ansd[cur] = i;
  $$("[data-ans]").forEach((b) => {
    const k = +b.dataset.ans;
    b.classList.toggle("yes", y && k === i);
    b.classList.toggle("no", !y && k === i);
  });
  $("#why").innerHTML =
    `<div class="ask">${say(y ? "Yes. " + q[3] : "Good try. Have another go.")}<p style="font-size:20px;margin:8px 0">${y ? "<b>Yes.</b> " + E(q[3]) : "Good try. Have another go."}</p></div>`;
}
const partsHtml = (t) =>
  `<div class="parts"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:10px"><b>The code, part by part</b>${say(t.p.map((x) => x[1]).join(" "))}</div><pre>${t.p.map((x, i) => `<span class="c${i % 4}">${E(x[0])}</span>`).join("")}</pre><dl>${t.p.map((x, i) => `<dt><code class="c${i % 4}">${E(x[0].trim())}</code></dt><dd>${M(x[1])}</dd>`).join("")}</dl></div>`;
const word = ([w, m, x]) =>
  `<div>${say(w.replace(">=", "greater than or equal to") + ". " + m)}<div><h3>${E(w)}</h3><p>${E(m)}</p><code>${E(x)}</code></div></div>`;

/* ---------- other views ---------- */
const GAMEPARTS = [
  {
    id: "html",
    p: "HTML",
    t: "HTML puts things on the page",
    d: [
      "HTML is the words, pictures, lists and buttons.",
      "You will put the hero, food and baddie on the page. It will look plain for now.",
    ],
  },
  {
    id: "css",
    p: "CSS",
    t: "CSS makes it look good",
    d: [
      "CSS is the colours, sizes, spaces and shapes.",
      "You will take your plain page and give it a style.",
    ],
  },
  {
    id: "javascript",
    p: "JavaScript",
    t: "JavaScript makes it work",
    d: [
      "JavaScript is the instructions. It makes things happen.",
      "You will move the hero, catch the food, count the score and win.",
    ],
  },
];
let PARTS = GAMEPARTS;
const of = (p) => L.map((l, i) => i).filter((i) => L[i].p === p),
  done = (p) => of(p).filter((i) => S.done[i]).length;
const partOf = (i) => PARTS.find((q) => q.p === L[i].p);
const row = (i) => {
  const l = L[i];
  return !isOpen(i)
    ? `<li><span class="lk"><span class="num">${LOCK}</span><span><b>${i + 1}. ${E(l.t)}</b><br>Locked</span></span></li>`
    : `<li><a href="#lesson-${i + 1}"><span class="num ${S.done[i] ? "done" : ""}">${i + 1}</span><span><b>${E(l.t)}</b>${S.done[i] ? "<br>Finished" : ""}</span></a></li>`;
};
function goOn(el) {
  const n = nextUp();
  el.textContent = n < 0 ? U.last : (n ? "Carry on: lesson " : "Start lesson ") + (n + 1);
  el.href = n < 0 ? "#lesson-" + L.length : "#lesson-" + (n + 1);
}
function home() {
  $("#ht").textContent = U.title;
  $("#hd").innerHTML = U.text.map((x) => `<p>${E(x)}</p>`).join("");
  $("#hsay").innerHTML = say(U.title + ". " + U.text.join(" "));
  goOn($("#cont"));
  show($("#demo"), demoOf(U.id));
  if (U.parts) {
    $("#list").innerHTML = `<h2>Lessons</h2><ol class="les">${L.map((l, i) => row(i)).join("")}</ol>`;
    return;
  }
  $("#list").innerHTML =
    `<h2>Three parts, one game</h2><div class="trio">${PARTS.map((q) => `<a href="#${q.id}"><iframe title="" tabindex="-1" sandbox="allow-scripts allow-forms"></iframe><div class="tx"><h3>${q.p}</h3><p>${q.t.replace(q.p + " ", "").replace(/^./, (c) => c.toUpperCase())}.</p><p><b>${done(q.p)} of ${of(q.p).length} lessons finished</b></p></div></a>`).join("")}</div>`;
  $$("#list iframe").forEach((f, i) => show(f, finish(of(PARTS[i].p).at(-1))));
}
/* ---------- the front page: every unit, and who is playing ---------- */
const doneIn = (id) => {
  const u = UNITS[id],
    d = read(mine(u.key));
  return u.L.filter((x, i) => d?.done?.[i]).length;
};
function units() {
  const last = read(mine("oakhill-last"));
  const p = person(who),
    mayUse = allowed();
  $("#hello").textContent = `Hello, ${nameOf(p)}!`;
  $("#hellop").textContent = p.pic;
  $("#mypf").hidden = p.role !== "s";
  $("#myaw").hidden = $("#mysite").hidden = p.role !== "s" || !mayUse.some((u) => UNITS[u].award);
  $("#mycert").hidden = !ls("oakhill-cert-" + who);
  $("#rename").hidden = p.role !== "s";
  $("#rename").textContent = noName(p) ? "Type my name" : "Change my name";
  $("#resume").innerHTML = mayUse.includes(last)
    ? `<a class="btn go" href="#home" data-unit="${last}">Carry on: ${E(UNITS[last].title)}</a>`
    : `<a class="btn go" href="#home" data-unit="${mayUse[0]}">Start: ${E(UNITS[mayUse[0]].title)}</a>`;
  const yearOf = (u) => (p.role === "s" ? p.y : u.year);
  $("#ulist").innerHTML = [9, 10]
    .filter((y) => mayUse.some((u) => yearOf(UNITS[u]) === y))
    .map(
      (y) =>
        `<h2>Year ${y}</h2><div class="trio us">${Object.values(UNITS)
          .filter((u) => yearOf(u) === y && mayUse.includes(u.id))
          .map(
            (u) =>
              `<a href="#home" data-unit="${u.id}"><iframe title="" tabindex="-1" sandbox="allow-scripts allow-forms" data-for="${u.id}"></iframe><div class="tx"><h3>${u.n}. ${E(u.title)}</h3><p>${u.how}. ${u.L.length} lessons.${u.award ? ` Gateway Level ${u.award}.` : ""}</p><div class="bar" role="img" aria-label="${doneIn(u.id)} of ${u.L.length} lessons finished"><i style="width:${(100 * doneIn(u.id)) / u.L.length}%"></i></div><p><b>${doneIn(u.id)} of ${u.L.length} finished</b></p></div></a>`,
          )
          .join("")}</div>`,
    )
    .join("");
  $$("#ulist iframe").forEach((f) => show(f, demoOf(f.dataset.for), f.dataset.for));
}
function enter(id) {
  if (!UNITS[id]) return;
  U = UNITS[id];
  ({ L, T, JS } = U);
  PARTS = U.parts || GAMEPARTS;
  memo = [BLANK()];
  load();
  cur = phase = card = step = 0;
  hist = [];
  ansd = {};
  S.own = 1;
  document.body.dataset.u = id;
  $("#navl").innerHTML =
    `<a href="#home">${E(U.name)}</a>` +
    (U.parts ? "" : PARTS.map((q) => `<a href="#${q.id}">${q.p}</a>`).join("")) +
    '<a href="#words">Word wall</a>';
}
function part(id) {
  const k = PARTS.findIndex((q) => q.id === id),
    q = PARTS[k],
    ix = of(q.p),
    nx = PARTS[k + 1],
    pv = PARTS[k - 1],
    n = nextUp();
  $("#pt").textContent = q.t;
  $("#pd").innerHTML = q.d.map((x) => `<p>${E(x)}</p>`).join("");
  $("#pgo").innerHTML =
    say(q.t + ". " + q.d.join(" ")) +
    (ix.includes(n)
      ? '<a class="btn go"></a>'
      : isOpen(ix[0])
        ? ""
        : `<p style="margin:0">Finish the ${pv.p} lessons to open this part.</p>`);
  const g = $("#pgo .go");
  if (g) goOn(g);
  show($("#pdemo"), finish(ix.at(-1)));
  $("#plist").innerHTML = `<ol class="les">${ix.map(row).join("")}</ol>`;
  $("#pwords").innerHTML = ix
    .flatMap((i) => L[i].w)
    .map(word)
    .join("");
  $("#pend").innerHTML =
    `<a class="btn" href="#${pv ? pv.id : "home"}">Back: ${pv ? pv.p : "Home"}</a>${nx ? `<a class="btn go" href="#${nx.id}">Next: ${nx.p}</a>` : '<a class="btn go" href="#home">Home</a>'}`;
}
function teacher() {
  $("#tu").textContent = `Year ${U.year}: ${U.title}`;
  $("#tplan").textContent = U.plan;
  $("#tlen").textContent = U.award
    ? `${L.length} lessons, with two 45-minute sessions in each: ${L.length} weeks at two sessions a week.`
    : `${L.length} lessons of 45 minutes: ${L.length / 2} weeks at two lessons a week.`;
  $("#tpick").innerHTML = Object.values(UNITS)
    .map(
      (u) =>
        `<button type="button" data-tu="${u.id}" class="${u === U ? "go" : ""}" aria-pressed="${u === U}">${u.n}. ${E(u.name)}</button>`,
    )
    .join("");
  const p = person(who);
  $("#twho").textContent = p.pic + " " + nameOf(p);
  $("#tself").hidden = p.role !== "t";
  $("#tone").hidden = p.role === "t";
  $("#open").innerHTML =
    '<option value="0">Only finished lessons</option>' +
    L.map((l, i) => (i ? `<option value="${i}">Lesson ${i + 1}: ${E(l.t)}</option>` : "")).join("");
  $("#open").value = S.open || 0;
  $("#opened").textContent = "";
  $("#plans").innerHTML = L.map(
    (l, i) =>
      `<details><summary>${i + 1}. ${E(l.t)} (${l.p})</summary><dl><dt>Goal</dt><dd>${E(l.goal)}</dd><dt>Spark: ask</dt><dd>${E(l.spark)}</dd><dt>Teach</dt><dd>${T[i].a.slice(1).map(M).join(" ")}</dd><dt>Compare</dt><dd>${M(T[i].l)}</dd>${T[i].act ? `<dt>Act it out</dt><dd>${E(T[i].act)}</dd>` : ""}${JS[i] ? `<dt>Act it out</dt><dd>${E(JS[i].act)}</dd><dt>Say the code</dt><dd>${JS[i].en.map((x, k) => `${k + 1}. ${E(x)}`).join("<br>")}</dd>` : ""}<dt>Question</dt><dd>${E(l.quiz[0])} ${E(l.quiz[3])}</dd><dt>Make</dt><dd>${l.s.map((s) => E(s.q)).join(" ")}</dd>${l.s[0].o ? `<dt>Code used</dt><dd><pre class="eg">${E(l.s.map((s) => (s.css ? `${s.css[0]} { ${s.css[1]}: ${s.o[0]}; }` : s.o[0][1].trim())).join("\n"))}</pre></dd>` : l.s[0].bk ? `<dt>Blocks used</dt><dd>${BY[i].map((b) => E(BK[b][1].replace(/%\d/g, "…"))).join("<br>")}</dd>` : ""}<dt>Go further</dt><dd>${E(l.x[0])}${l.x[1] ? ` <code>${E(l.x[1])}</code>` : ""}</dd>${l.aw ? `<dt>My award</dt><dd><b>${l.aw.c.join(" and ")}.</b> ${l.aw.do.map(E).join(" ")}</dd>` : ""}${T[i].d.length ? `<dt>Know more</dt><dd>${T[i].d.map(M).join(" ")}</dd>` : ""}<dt>Watch for</dt><dd>${E(l.watch)}</dd><dt>Words</dt><dd>${l.w.map((w) => E(w[0])).join(", ")}</dd></dl></details>`,
  ).join("");
  $("#log").innerHTML = L.map(
    (l, i) =>
      `<div><span class="num ${S.done[i] ? "done" : ""}">${i + 1}</span>${S.done[i] ? "Finished" : "Not yet"}<br>${S.face[i] != null ? face(S.face[i]) + "<br>" + FACES[S.face[i]][0] : ""}</div>`,
  ).join("");
}

function route(keep) {
  const k = location.hash.slice(1) || "units",
    m = k.match(/^lesson-(\d+)$/),
    blocked = m && L[m[1] - 1] && !isOpen(m[1] - 1),
    v =
      !me || si.step === "name"
        ? "signin"
        : (k === "class" && teacherIn()) ||
            (["portfolio", "certificate"].includes(k) && person(who).role === "s")
          ? k
          : k === "site" || /^award(-|$)/.test(k)
            ? k.split("-")[0]
          : k === "teacher" && !teacherIn()
            ? "units"
            : m && L[m[1] - 1] && !blocked
              ? "lesson"
              : (blocked && !U.parts) || (!U.parts && PARTS.some((q) => q.id === k))
                ? "part"
                : ["words", "teacher", "units"].includes(k)
                  ? k
                  : "home";
  if (canSpeak) speechSynthesis.cancel();
  stopTimer();
  stopRec(true);
  dropBlocks();
  $("#stage").innerHTML = "";
  $("#navl").hidden = ["units", "teacher", "class", "signin", "portfolio", "certificate", "award", "site"].includes(v);
  chrome1();
  $$("main").forEach((x) => (x.hidden = x.id !== v));
  $$("nav a").forEach((a) => {
    const on =
      a.hash ===
      "#" +
        (["signin", "class", "portfolio", "award"].includes(v)
          ? v
          : v === "site"
            ? "award"
          : v === "certificate"
            ? "portfolio"
            : v === "lesson" || blocked
              ? U.parts
                ? "home"
                : partOf(m[1] - 1).id
              : v === "part"
                ? k
                : v);
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  if (v === "lesson") {
    cur = m[1] - 1;
    if (keep !== true) phase = card = step = 0;
    stage();
  }
  $("#locked").hidden = $("#locked2").hidden = !blocked;
  if (blocked)
    $("#locked p").textContent = $("#locked2 p").textContent =
      `Lesson ${m[1]} is locked. Finish Lesson ${nextUp() + 1} first.`;
  if (v === "signin") {
    $("#locked").hidden = $("#locked2").hidden = true;
    signin();
    return scrollTo(0, 0);
  }
  if (v === "portfolio") {
    $("#pfbody").innerHTML = "";
    portfolioPage();
  }
  if (v === "certificate") certPage();
  if (v === "award") awardPage(k);
  if (v === "site") sitePage();
  if (v === "class") classPage();
  if (v === "units") units();
  if (v === "home") home();
  if (v === "home" || v === "lesson") store(mine("oakhill-last"), U.id);
  if (v === "part") part(blocked ? partOf(m[1] - 1).id : k);
  if (v === "teacher") teacher();
  if (v === "words")
    $("#wall").innerHTML = PARTS.map(
      (q) =>
        `${U.parts ? "" : `<h2>${q.p}</h2>`}<div class="ww" style="margin-bottom:44px">${of(q.p)
          .flatMap((i) => L[i].w)
          .map(word)
          .join("")}</div>`,
    ).join("");
  scrollTo(0, 0);
  if (blocked) $(U.parts ? "#locked2" : "#locked").scrollIntoView({ block: "center" });
}

/* ---------- timer ---------- */
function stopTimer() {
  clearInterval(tick);
  tick = 0;
  $("#time").hidden = true;
  $("#timer").textContent = "Start timer";
}
$("#timer").onclick = () => {
  if (tick) return stopTimer();
  const all = PH[phase][1] * 60e3,
    t0 = Date.now(),
    draw = () => {
      const left = Math.max(0, all - (Date.now() - t0));
      $("#time i").style.width = (left / all) * 100 + "%";
      $("#timer").textContent = left ? `${Math.ceil(left / 6e4)} min left. Stop` : "Time is up";
      if (!left) {
        clearInterval(tick);
      }
    };
  $("#time").hidden = false;
  tick = setInterval(draw, 1000);
  draw();
};

/* ---------- events ---------- */
document.addEventListener("click", async (e) => {
  const go = e.target.closest("a[data-unit]");
  if (go) {
    if (!allowed().includes(go.dataset.unit)) return e.preventDefault();
    enter(go.dataset.unit);
  }
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.say) return canSpeak && speak(d.say);
  if (/^sim/.test(b.id)) {
    const n = JS[cur].run.length,
      pr = JS[cur].run[sim][3];
    if (b.id === "simtap" && !pr) return;
    sim = b.id === "simprev" ? Math.max(0, sim - 1) : (sim + 1) % n;
    drawSim();
    $(b.id === "simprev" && sim ? "#simprev" : "#simnext").focus({ preventScroll: true });
    return;
  }
  if (d.tu && teacherIn()) {
    enter(d.tu);
    teacher();
  }
  if (d.pick) {
    const old = S.pick;
    if (d.pick !== old) {
      if (
        Object.keys(S.code).length &&
        !confirm("Start again with a new project? Your changes to this one will be lost.")
      )
        return;
      S.pick = d.pick;
      S.code = { l0: starter() };
      hist = [];
      save();
    }
    stage();
  }
  if (d.self) {
    const k = cur + "-" + d.self;
    S.tick[k] ? delete S.tick[k] : (S.tick[k] = 1);
    if (U.award) S.code[slot()] = code();
    save();
    marks();
    mark();
  }
  if (d.hint) {
    $("#hint" + d.hint).innerHTML = mistake(+d.hint);
    return;
  }
  if (d.card) {
    card = +d.card;
    stage();
    scrollTo(0, 0);
  }
  if (d.step) {
    step = +d.step;
    if (U.blocks) return (stage(), scrollTo(0, Math.min(scrollY, $("#stage").offsetTop)));
    const H = hist;
    stage();
    hist = H;
    fill(false);
    scrollTo(0, Math.min(scrollY, $("#stage").offsetTop));
  }
  if (d.set) {
    const [k, v] = d.set.split(":");
    S.view[k] = k === "tint" ? v : +v;
    save();
    look();
    if (!$("#lesson").hidden) {
      const H = hist,
        t = tab;
      stage();
      if (phase === 2) {
        tab = t;
        hist = H;
        fill();
      }
    }
  }
  if (d.ph) {
    if (+d.ph === 1 && phase !== 1) card = 0;
    if (+d.ph === 2 && phase !== 2)
      step = Math.max(
        0,
        L[cur].s.findIndex((s, i) => !isOk(s, code(), i)),
      );
    phase = +d.ph;
    stopTimer();
    stage();
    scrollTo(0, 0);
  }
  if (d.ans) answer(+d.ans);
  if (d.lvl) {
    S.lvl = d.lvl;
    save();
    const y = scrollY,
      t = tab,
      H = hist;
    stage();
    tab = t;
    hist = H;
    fill();
    scrollTo(0, y);
  }
  if (d.face) {
    S.face[cur] = +d.face;
    save();
    stage();
  }
  if (d.tab) {
    tab = d.tab;
    fill(false);
  }
  if (d.key) {
    const s = $("#src");
    s.focus();
    s.setRangeText(d.key, s.selectionStart, s.selectionEnd, "end");
    typed();
  }
  if (b.id === "look2") {
    const tidy = b.textContent.includes("tidy");
    show($("#view"), tidy ? L[cur].look2 : L[cur].look);
    b.textContent = tidy ? "Show the messy page" : "Show the tidy page";
    return;
  }
  if (b.id === "undo" && U.blocks) return ws?.undo(false);
  if (b.id === "undo" && hist.length) {
    S.code[slot()] = hist.pop();
    typing = 0;
    save();
    fill();
  }
  if (b.id === "reset") {
    setCode(fresh());
    note(
      cur > 0
        ? "Back to how it was before this lesson. Press Undo to get your work back."
        : "Back to the start. Press Undo to get your work back.",
    );
  }
  if (b.id === "ready") {
    setCode({ ...begin(cur) });
    note("This has everything from the earlier lessons in it. Press Undo to get your own work back.");
  }
  if (b.id === "keepbtn") openWork();
  if (b.id === "wipe" || b.id === "wipe0") {
    const o = b.id === "wipe";
    $("#wipe").hidden = o;
    $("#wipe2").hidden = $("#wipe0").hidden = !o;
  }
  if (b.id === "wipe2") {
    S = { code: {}, done: {}, face: {}, tick: {}, lvl: "type", view: S.view };
    ansd = {};
    save();
    $("#wipe").hidden = false;
    $("#wipe2").hidden = $("#wipe0").hidden = true;
    teacher();
  }
});
/* ---------- My work: save to a file on the student's computer, and open it again ----------
   The file is the student's own page, so it opens and plays by itself.
   Their code, ticks and faces are tucked inside it, so the course can carry on from it. */
const wk = $("#mywork"),
  wmsg = $("#workmsg");
let downloads = null, // only used online, inside Claude
  waiting = null;
const online = !!window.claude?.use;
if (online)
  window.claude
    .use("downloads")
    .then((d) => {
      downloads = d;
      drawWork();
    })
    .catch(() => {});
const lastDone = () =>
  Math.max(
    -1,
    ...Object.keys(S.code)
      .map((k) => +k.slice(1))
      .filter((n) => n >= 0 && n < L.length),
  );
/* does this browser really keep work? */
const keeps = () => {
  try {
    localStorage.setItem(KEY + "-test", "1");
    localStorage.removeItem(KEY + "-test");
    return true;
  } catch (e) {
    return false;
  }
};
function workFile() {
  const n = lastDone(),
    data = JSON.stringify({
      course: U.key,
      tick: S.tick,
      pick: S.pick,
      code: S.code,
      done: S.done,
      face: S.face,
      lvl: S.lvl,
      open: S.open || 0,
    }),
    html = page(S.code["l" + n]),
    i = html.lastIndexOf("</body>");
  return {
    name: `${U.file}-lesson-${n + 1}.html`,
    text:
      html.slice(0, i) +
      '<script type="application/json" id="course-work">' +
      data.replace(/</g, "\\u003c") +
      EN +
      "\n" +
      html.slice(i),
  };
}
/* read a saved file, keeping only what the course expects */
function readWork(text) {
  const m = text.match(/<script type="application\/json" id="course-work">([\s\S]*?)<\/script>/);
  if (!m) return null;
  let d;
  try {
    d = JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
  if (d?.course !== U.key) return null;
  const o = { code: {}, done: {}, face: {}, lvl: d.lvl === "more" ? "more" : "type", own: 1, tick: {} };
  if (PICKS.some((x) => x[0] === d.pick)) o.pick = d.pick;
  for (const k in d.tick || {}) if (/^\d{1,2}-\d$/.test(k)) o.tick[k] = 1;
  o.open = Math.min(L.length - 1, Math.max(0, Math.floor(+d.open) || 0));
  for (let i = 0; i < L.length; i++) {
    const c = d.code?.["l" + i];
    if (c && ["h", "c", "j"].every((k) => typeof c[k] === "string"))
      o.code["l" + i] = { h: c.h, c: c.c, j: c.j };
    if (d.done?.[i]) o.done[i] = 1;
    if ([0, 1, 2].includes(d.face?.[i])) o.face[i] = d.face[i];
  }
  return Object.keys(o.code).length ? o : null;
}
const tell = (t) => {
  wmsg.hidden = !t;
  wmsg.textContent = t;
};
function drawWork() {
  const any = lastDone() >= 0,
    can = !online || downloads;
  $("#worksave").disabled = !any || !can;
  $("#workwhy").textContent = !can
    ? "Saving a file is not ready on this page. Your work still saves in this browser."
    : any
      ? `This puts your work from “${U.title}” in a file. You can open it on its own, or use it to carry on.`
      : `There is no work to save yet in “${U.title}”.`;
  $("#workauto").textContent = keeps()
    ? "Your work also saves by itself on this computer."
    : "This computer is not keeping your work. Save a file before you finish.";
}
function openWork() {
  waiting = null;
  $("#worksure").hidden = true;
  $("#workfile").value = "";
  tell("");
  drawWork();
  wk.showModal();
}
async function saveWork() {
  const f = workFile();
  try {
    if (online) await downloads.save({ filename: f.name, data: f.text });
    else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([f.text], { type: "text/html" }));
      a.download = f.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
    tell(`Saved as ${f.name}. Look in your Downloads folder.`);
  } catch (e) {
    tell(
      e?.code === "declined"
        ? "Not saved. Press the button to try again."
        : "The file could not be saved here. Your work is still on this computer.",
    );
  }
}
function useWork(o) {
  S = { ...o, view: S.view };
  ansd = {};
  hist = [];
  save();
  waiting = null;
  wk.close();
  location.hash === "#home" || !location.hash ? route() : (location.hash = "#home");
}
$("#workbtn").onclick = openWork;
$("#workx").onclick = () => wk.close();
wk.onclick = (e) => {
  if (e.target === wk) wk.close();
};
$("#worksave").onclick = saveWork;
$("#workopen").onclick = () => $("#workfile").click();
$("#workfile").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  $("#worksure").hidden = true;
  if (!f) return;
  const o = f.size < 3e6 ? readWork(await f.text()) : null;
  if (!o) return tell(`That is not saved work from “${U.title}”. Look for a file called ${U.file}.`);
  if (lastDone() < 0) return useWork(o);
  waiting = o;
  tell("");
  $("#worksure").hidden = false;
};
$("#workyes").onclick = () => waiting && useWork(waiting);
$("#workno").onclick = () => {
  waiting = null;
  $("#worksure").hidden = true;
};
const mv = $("#myview");
function look() {
  const v = S.view,
    R = document.documentElement;
  v.tint ? (R.dataset.tint = v.tint) : delete R.dataset.tint;
  R.dataset.size = v.size;
  v.space ? (R.dataset.space = 1) : delete R.dataset.space;
  const g = (t, k, o) =>
    `<h3>${t}</h3><div class="row">${o.map(([n, x, c]) => `<button type="button" data-set="${k}:${x}" aria-pressed="${String(v[k]) === String(x)}">${c ? `<span class="tn" style="background:${c}"></span>` : ""}${n}</button>`).join("")}</div>`;
  const f = document.activeElement?.dataset?.set;
  $("#vopts").innerHTML =
    g("Text size", "size", [
      ["Normal", 0],
      ["Big", 1],
      ["Very big", 2],
    ]) +
    g("Background", "tint", [
      ["Normal", ""],
      ["Cream", "cream", "#fff5d9"],
      ["Blue", "blue", "#dcecf8"],
      ["Pink", "pink", "#fbe3ea"],
      ["Mint", "mint", "#dff1e4"],
      ["Dark", "dark", "#0c1f17"],
    ]) +
    g("Space between words", "space", [
      ["Normal", 0],
      ["More space", 1],
    ]) +
    (canSpeak
      ? g("Reading voice", "slow", [
          ["Normal", 0],
          ["Slow", 1],
        ])
      : "") +
    g("On the page", "all", [
      ["One thing at a time", 0],
      ["Show everything", 1],
    ]);
  if (f) $(`[data-set="${f}"]`)?.focus();
}
$("#viewbtn").onclick = () => {
  look();
  mv.showModal();
};
$("#viewx").onclick = () => mv.close();
mv.onclick = (e) => {
  if (e.target === mv) mv.close();
};
look();
const help = $("#help"),
  shut = () => {
    if (canSpeak) speechSynthesis.cancel();
  };
$("#helpbtn").onclick = () => {
  help.showModal();
  $(".hb").scrollTop = 0;
  $(".hb").focus();
};
$("#helpx").onclick = () => help.close();
help.onclick = (e) => {
  if (e.target === help) help.close();
};
help.onclose = shut;
$("#open").onchange = (e) => {
  S.open = +e.target.value;
  save();
  $("#opened").textContent = S.open ? `Lessons 1 to ${S.open + 1} are open.` : "Lessons open one at a time.";
};
function typed() {
  const s = $("#src"),
    a = s.selectionStart,
    v = s.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  if (v !== s.value) {
    s.value = v;
    s.setSelectionRange(a, a);
  }
  if (!typing) push();
  clearTimeout(typing);
  typing = setTimeout(() => (typing = 0), 1500);
  S.code[slot()] = { ...code(), [tab]: v };
  save();
  $$(".hint").forEach((x) => (x.innerHTML = ""));
  fill(false);
  clearTimeout(deb);
  deb = setTimeout(() => $("#view") && fill(), 500);
}
/* no copy, cut, paste or drop: students type the code */
for (const t of ["paste", "drop", "copy", "cut"])
  document.addEventListener(
    t,
    (e) => {
      e.preventDefault();
      if (e.target.id === "src") note("Copy and paste are off. Type the code yourself.");
    },
    true,
  );
document.addEventListener(
  "beforeinput",
  (e) => {
    if (/insertFrom(Paste|Drop|Yank)/.test(e.inputType)) e.preventDefault();
  },
  true,
);
document.addEventListener("input", (e) => {
  if (e.target.id === "src" && !e.isComposing) typed();
});
document.addEventListener("compositionend", (e) => {
  if (e.target.id === "src") typed();
});
me ? enterAs(who) : (enter("catch"), look());
addEventListener("hashchange", route);
if (!keeps()) $("#nokeep").hidden = false;
const boot = (d) => {
  if (d?.phase != null) {
    phase = d.phase;
    route(true);
  } else route();
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ phase }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
/* speaker buttons in Help read each section */
$$("#help details").forEach((d) => {
  const t = [...d.querySelectorAll("tbody tr, li")]
    .map((x) => [...(x.cells || [x])].map((c) => c.textContent.trim()).join(": "))
    .join(". ");
  d.querySelector("summary").insertAdjacentHTML("afterend", say(t));
});
