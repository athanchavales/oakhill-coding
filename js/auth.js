/* Sign-in: 20 students with picture codes, 2 teachers with passwords.
   Folder version: the accounts travel inside index.html.
   Installed version: they come with the installer, and a teacher can load newer ones from a private logins file.
   Web version (GitHub): index.html has no accounts. A teacher loads them on each computer from a private logins file. */
const CODEPICS = ["⭐", "🍎", "🚗", "⚽", "🌙", "🔑", "🎵", "🌈", "🚀"];
const ls = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch (e) {
    return null;
  }
};
const pack = (o) => btoa(encodeURIComponent(JSON.stringify(o)));
const unpack = (s) => JSON.parse(decodeURIComponent(atob(s.trim())));
const DEF = unpack(document.getElementById("accounts").textContent);
/* logins made before version 1.2 don't list the website units, so add them once */
const addWeb = (a) => {
  if (a.people?.length && !a.aw) {
    a.units = { 9: [...new Set([...a.units[9], "web1"])], 10: [...new Set([...a.units[10], "web2"])] };
    a.aw = 1;
  }
  return a;
};
let ACC = addWeb(
  (() => {
    const a = ls("oakhill-accounts");
    return a?.rev > DEF.rev && a.people?.length ? a : DEF;
  })(),
);
const INSTALLED = document.documentElement.dataset.app === "installed";
const WEB = INSTALLED || !DEF.people.length; // logins are changed with a private logins file
if (window.oakhillApp) {
  // in the installed app, typing can stop working after a pop-up question unless the window is woken up
  const ask = window.confirm.bind(window);
  window.confirm = (t) => {
    const a = ask(t);
    window.oakhillApp.wake();
    return a;
  };
}
const changed = () =>
  WEB ? ACC.people.length > 0 && (ls("oakhill-saved") ?? DEF.rev) !== ACC.rev : ACC.rev > DEF.rev;
const AGAIN = WEB ? "Save a new logins file for the others." : "Save a new copy of the app for the others.";
const person = (id) => ACC.people.find((p) => p.id === id);
/* a student types their own name. It is kept on this computer, apart from the teacher's list */
const nameOf = (p) => (p.role === "s" && ls("oakhill-name-" + p.id)) || p.name;
const noName = (p) => p.role === "s" && /^Student \d+$/.test(nameOf(p));
let me = null, // who signed in
  who = "none"; // whose work is open. A teacher can open a student's work
try {
  me = person(sessionStorage.getItem("oakhill-me")) || null;
  who = me ? (me.role === "t" && person(sessionStorage.getItem("oakhill-who"))?.id) || me.id : "none";
} catch (e) {}
const teacherIn = () => me?.role === "t",
  peeking = () => teacherIn() && who !== me.id;
/* Year 9 work towards Level 1 and Year 10 towards Level 2. A teacher can change it for one student */
const levelOf = (id) => {
  const p = person(id);
  if (!p || p.role === "t") return U.award || 1;
  return ls("oakhill-level-" + id) || (p.y === 9 ? 1 : 2);
};
const unitsOf = (id) => {
  const p = person(id);
  if (!p) return [];
  if (p.role === "t") return Object.keys(UNITS);
  return ACC.units[p.y].map((u) => (UNITS[u].award ? "web" + levelOf(id) : u)).filter((u, i, a) => a.indexOf(u) === i);
};
const allowed = () => unitsOf(who);
/* read a logins file, and check every part before using it */
function readLogins(text) {
  try {
    const f = JSON.parse(text);
    if (f.kind !== "oakhill-logins") return null;
    const a = unpack(f.data),
      str = (x, re) => typeof x === "string" && re.test(x),
      ok = (p) =>
        str(p.name, /^.{1,20}$/su) &&
        str(p.pic, /^[^<>&"'\w\s]{1,8}$/) &&
        (p.role === "t"
          ? str(p.id, /^t\d$/) && str(p.salt, /^[0-9a-f]{8,64}$/) && str(p.hash, /^[0-9a-f]{64}$/)
          : p.role === "s" &&
            [9, 10].includes(p.y) &&
            str(p.id, /^y(9|10)-\d{1,2}$/) &&
            p.code?.length === 3 &&
            p.code.every((n) => CODEPICS[n] && Number.isInteger(n)));
    if (
      !(a.rev > 0) ||
      !Array.isArray(a.people) ||
      a.people.length > 60 ||
      !a.people.every(ok) ||
      !a.people.some((p) => p.role === "t")
    )
      return null;
    if (new Set(a.people.map((p) => p.id)).size !== a.people.length) return null;
    const units = {};
    for (const y of [9, 10])
      if (!(units[y] = (a.units?.[y] || []).filter((u) => Object.hasOwn(UNITS, u))).length) return null;
    return {
      rev: a.rev,
      aw: a.aw ? 1 : 0,
      units,
      people: a.people.map(({ id, role, y, name, pic, code, salt, hash }) => ({
        id,
        role,
        y,
        name,
        pic,
        code,
        salt,
        hash,
      })),
    };
  } catch (e) {
    return null;
  }
}
function loadLogins(file, tell) {
  const rd = new FileReader();
  rd.onerror = () => tell("That file could not be opened. Try again.");
  rd.onload = () => {
    const a = readLogins(rd.result);
    if (!a) return tell("That is not a logins file. Look for Oak-Hill-Logins.json.");
    if (a.rev < DEF.rev)
      return tell("This file is older than the app. Save a new logins file, and use that.");
    if (a.rev < ACC.rev && !confirm("This file is older than the logins on this computer. Use it anyway?"))
      return;
    if (!store("oakhill-accounts", a))
      return tell("This browser will not keep the logins. Ask IT to allow this site to save data.");
    store("oakhill-saved", a.rev);
    ACC = addWeb(a);
    if (me && person(me.id)) {
      me = person(me.id);
      classPage();
      tell("The new logins are ready on this computer.");
    } else signOut();
  };
  rd.readAsText(file);
}
function saveFile(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
const withNames = () => ({ ...ACC, people: ACC.people.map((p) => ({ ...p, name: nameOf(p) })) });
const picker = (label, cls) =>
  `<button type="button" data-pickfile="1" class="${cls}">${label}</button><input type="file" id="loginfile" accept=".json,application/json" aria-label="Logins file" hidden>`;
function keepAcc() {
  ACC = { ...ACC, rev: Date.now() };
  me = me && person(me.id);
  return store("oakhill-accounts", ACC);
}
/* password check: SHA-256, repeated */
function sha(bytes) {
  const K = sha.K,
    H = [...sha.H],
    n = bytes.length,
    m = new Uint8Array(((n + 72) >> 6) << 6),
    v = new DataView(m.buffer),
    w = new Int32Array(64);
  m.set(bytes);
  m[n] = 128;
  v.setUint32(m.length - 4, n * 8);
  const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 64; i++)
      w[i] =
        i < 16
          ? v.getInt32(o + i * 4)
          : (w[i - 16] +
              (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3)) +
              w[i - 7] +
              (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10))) |
            0;
    let [a, b, c1, d, e, f, g, h1] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h1 + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0,
        t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c1) ^ (b & c1))) | 0;
      [h1, g, f, e, d, c1, b, a] = [g, f, e, (d + t1) | 0, c1, b, a, (t1 + t2) | 0];
    }
    [a, b, c1, d, e, f, g, h1].forEach((x, i) => (H[i] = (H[i] + x) | 0));
  }
  const out = new DataView(new ArrayBuffer(32));
  H.forEach((x, i) => out.setInt32(i * 4, x));
  return new Uint8Array(out.buffer);
}
{
  const P = [],
    fr = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0;
  for (let i = 2; P.length < 64; i++) if (P.every((p) => i % p)) P.push(i);
  sha.K = P.map((p) => fr(Math.cbrt(p)));
  sha.H = P.slice(0, 8).map((p) => fr(Math.sqrt(p)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
function hashPw(pw, salt) {
  const s = new TextEncoder().encode(salt);
  let x = sha(new TextEncoder().encode(salt + pw));
  for (let i = 0; i < 8000; i++) {
    const y = new Uint8Array(x.length + s.length);
    y.set(x);
    y.set(s, x.length);
    x = sha(y);
  }
  return hex(x);
}
const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(12)));
function newCode(y) {
  const used = ACC.people.filter((p) => p.y === y).map((p) => p.code.join());
  for (;;) {
    const a = [];
    while (a.length < 3) {
      const n = crypto.getRandomValues(new Uint8Array(1))[0] % 9;
      if (!a.includes(n)) a.push(n);
    }
    if (!used.includes(a.join())) return a;
  }
}

/* ---------- the sign-in page ---------- */
let si = { step: "class" },
  misses = 0,
  waitTill = 0;
const picsOf = (a) => a.map((i) => CODEPICS[i]).join(" ");
function signin(msg = "") {
  const box = $("#sibox"),
    back = '<button type="button" data-si="back">Back</button>',
    note1 = `<p class="simsg" id="simsg" role="status">${E(msg)}</p>`;
  if (!ACC.people.length)
    box.innerHTML = `<h1>This computer is not ready yet</h1><p>Students: ask your teacher.</p><h2 style="margin-top:32px">Teachers</h2><p>Open your private logins file, <b>Oak-Hill-Logins.json</b>. You do this once on each computer.</p><p>Open it from a USB stick or your own drive. Don’t leave a copy on this computer.</p><p>${picker("Open the logins file", "go")}</p>${note1}`;
  else if (si.step === "class")
    box.innerHTML = `<div class="ask">${say("Sign in. Which class are you in?")}<h1>Which class are you in?</h1></div><div class="sibig"><button type="button" class="go" data-si="9">Year 9</button><button type="button" class="go" data-si="10">Year 10</button><button type="button" data-si="t">Teacher</button></div>${note1}`;
  else if (si.step === "name") {
    const p = person(who),
      now = noName(p) ? "" : nameOf(p);
    box.innerHTML = `<div class="ask">${say("What is your first name? Type it in the box, then press Save.")}<h1>${p.pic} What is your first name?</h1></div><form id="nameform"><label for="myname">Type your first name</label><div class="row"><input id="myname" value="${E(now)}" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false"><button class="go">Save</button></div></form>${note1}<button type="button" data-skip="1">${now ? "Keep my name" : "Skip for now"}</button>`;
    $("#myname").focus();
  } else if (si.step === "person") {
    const list = ACC.people.filter((p) => (si.y === "t" ? p.role === "t" : p.y === si.y));
    box.innerHTML = `<div class="ask">${say("Who are you? Pick your animal.")}<h1>${si.y === "t" ? "Teacher sign in" : `Year ${si.y}. Who are you?`}</h1></div><div class="sipeople">${list.map((p) => `<button type="button" data-person="${p.id}"><span>${p.pic}</span>${E(nameOf(p))}</button>`).join("")}</div>${back}`;
  } else {
    const p = person(si.id);
    if (p.role === "t") {
      box.innerHTML = `<h1>${p.pic} ${E(nameOf(p))}</h1><form id="pwform"><label for="pw">Password</label><div class="row"><input type="password" id="pw" autocomplete="off"><button class="go">Sign in</button></div></form>${note1}${back}`;
      $("#pw").focus();
    } else {
      box.innerHTML = `<div class="ask">${say("Tap your three secret pictures.")}<h1>${p.pic} ${E(nameOf(p))}</h1></div><p>Tap your three secret pictures, in order.</p><div class="sidots" role="img" aria-label="${si.code.length} of 3 pictures tapped">${[0, 1, 2].map((i) => `<i class="${i < si.code.length ? "on" : ""}"></i>`).join("")}</div><div class="sipad">${CODEPICS.map((c, i) => `<button type="button" data-code="${i}">${c}</button>`).join("")}</div>${note1}${back}`;
    }
  }
}
function enterAs(id) {
  const units1 = allowed(),
    last = read(mine("oakhill-last"));
  enter(units1.includes(last) ? last : units1[0]);
  look();
}
function setSession() {
  try {
    if (me) {
      sessionStorage.setItem("oakhill-me", me.id);
      sessionStorage.setItem("oakhill-who", who);
    } else ["oakhill-me", "oakhill-who"].forEach((k) => sessionStorage.removeItem(k));
  } catch (e) {}
}
const goTo1 = (h1) => (location.hash === h1 ? route() : (location.hash = h1));
function signedIn(p) {
  me = p;
  who = p.id;
  misses = 0;
  si = { step: noName(p) ? "name" : "class" };
  setSession();
  store(mine("oakhill-seen"), Date.now());
  enterAs(who);
  goTo1(p.role === "t" ? "#class" : "#units");
}
function signOut() {
  $$("dialog[open]").forEach((d) => d.close());
  me = null;
  who = "none";
  si = { step: "class" };
  setSession();
  enter("catch");
  look();
  goTo1("#units");
}
/* open a student's work, or go back to your own */
function openAs(id, to = "#units") {
  if (!teacherIn()) return;
  who = id;
  setSession();
  enterAs(id);
  goTo1(id === me.id ? "#class" : to);
}
function chrome1() {
  document.body.dataset.role = me?.role || "";
  document.body.dataset.stu = me && person(who).role === "s" ? "1" : "";
  $("#outbtn").innerHTML = me ? `<span aria-hidden="true">${me.pic}</span> Sign out` : "";
  $("#outbtn").setAttribute("aria-label", me ? `${nameOf(me)}. Sign out` : "Sign out");
  $("#peek").hidden = !peeking();
  if (peeking())
    $("#peekn").textContent =
      `You have opened ${person(who).pic} ${nameOf(person(who))}’s work. Changes are saved as theirs.`;
}

/* ---------- My class (teachers only) ---------- */
let ctab = 9;
const cellUnit = (id, u) => (UNITS[u].award ? "web" + levelOf(id) : u);
const workOf = (id, u) => ls(UNITS[u].key + "-" + id);
const doneOf = (id, u) => UNITS[u].L.filter((x, i) => workOf(id, u)?.done?.[i]).length;
const day = (t1) =>
  t1 ? new Date(t1).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "Not yet";
const FOLDERCOPY = `<h2 style="margin-top:36px">Copy the app to the other computers</h2><p>Names, codes and passwords are kept inside the app file. After you change any of them, make a new copy and use it to replace <b>index.html</b> on each computer. Students’ work on those computers stays.</p><button type="button" id="mkcopy" class="go">Save a new copy of the app</button><p id="copymsg" role="status"></p>`;
const WEBCOPY = () =>
  `<h2 style="margin-top:36px">Logins on the other computers</h2><p>Names, secret pictures and passwords are kept ${INSTALLED ? "inside the app" : "in a private file, not on the website"}. After you change any of them, save a new logins file. Then sign in as a teacher on each computer and open it here. Students’ work stays.</p><div class="row"><button type="button" id="mklogins" class="go">Save a new logins file</button>${picker("Open a logins file", "")}</div><p id="copymsg" role="status"></p><p><b>Keep this file private.</b> ${INSTALLED ? "" : "Don’t upload it to GitHub. "}Don’t leave it on a student computer.</p>`;
function classPage() {
  if (!teacherIn()) return;
  $("#ctabs").innerHTML = [
    [9, "Year 9"],
    [10, "Year 10"],
    ["aw", "Gateway awards"],
    ["set", WEB ? "Teachers and logins" : "Teachers and copies"],
  ]
    .map(
      ([k, n]) =>
        `<button type="button" data-ctab="${k}" class="${k === ctab ? "go" : ""}" aria-pressed="${k === ctab}">${n}</button>`,
    )
    .join("");
  $("#cnew").hidden = !changed();
  if (WEB)
    $("#cnew").innerHTML =
      "<b>You have made changes on this computer.</b> To use them on the other computers, go to Teachers and logins, and save a new logins file.";
  if (ctab === "set") {
    $("#cbody").innerHTML = `<h2>Teachers</h2>${ACC.people
      .filter((p) => p.role === "t")
      .map(
        (p) =>
          `<div class="tch"><span class="big">${p.pic}</span><label>Name<br><input data-name="${p.id}" value="${E(nameOf(p))}" maxlength="20"></label><form data-pw="${p.id}"><label>New password, 8 letters or more<br><input type="password" autocomplete="new-password" minlength="8" maxlength="60" required></label><button>Change password</button></form></div>`,
      )
      .join("")}<p id="setmsg" role="status" class="like" hidden></p>
${WEB ? WEBCOPY() : FOLDERCOPY}`;
    return;
  }
  if (ctab === "aw") return awardClass();
  const us = Object.values(UNITS),
    on = ACC.units[ctab],
    list = ACC.people.filter((p) => p.y === ctab);
  $("#cbody").innerHTML =
    `<p>This shows work done on <b>this computer</b>. Students type their own first name when they sign in. You can change it here.</p>
<div class="ctable"><table><thead><tr><th>Student</th><th>Name</th><th>Secret pictures</th>${on.map((u) => `<th>${E(UNITS[u].name)}</th>`).join("")}<th>Last here</th><th></th></tr></thead><tbody>${list
      .map(
        (p) =>
          `<tr><td class="big">${p.pic}</td><td><input data-name="${p.id}" value="${E(nameOf(p))}" maxlength="20" aria-label="Name for ${p.pic}"></td><td><span class="code">${picsOf(p.code)}</span> <button type="button" data-recode="${p.id}">New</button></td>${on.map((u) => `<td>${doneOf(p.id, cellUnit(p.id, u))} of ${UNITS[cellUnit(p.id, u)].L.length}</td>`).join("")}<td>${day(ls("oakhill-seen-" + p.id))}</td><td><div class="row"><button type="button" data-open="${p.id}">Open work</button><button type="button" data-openpf="${p.id}">Portfolio</button><button type="button" data-openaw="${p.id}">Award</button><button type="button" data-opencert="${p.id}">Certificate${ls("oakhill-cert-" + p.id) ? " ✓" : ""}</button><button type="button" data-clear="${p.id}">Clear</button></div></td></tr>`,
      )
      .join("")}</tbody></table></div>
<div class="row" style="margin-top:20px"><button type="button" id="cards1" class="go">Print login cards</button></div>
<h2 style="margin-top:36px">Units for Year ${ctab}</h2><div class="row cunits">${us.map((u) => `<label><input type="checkbox" data-cu="${u.id}" ${on.includes(u.id) ? "checked" : ""}> ${u.n}. ${E(u.name)}</label>`).join("")}</div><p id="cumsg" role="status"></p>
<h2 style="margin-top:36px">Open lessons for the whole class</h2><p>This works on this computer. For one student, press Open work, then use the Teacher guide.</p><div class="row"><label for="cou">Unit</label><select id="cou">${on.map((u) => `<option value="${u}">${E(UNITS[u].name)}</option>`).join("")}</select><label for="col">Open up to</label><select id="col"></select><button type="button" id="cogo">Open for all 10</button><span id="comsg" role="status"></span></div>`;
  lessonsFor();
}
const lessonsFor = () =>
  ($("#col").innerHTML = UNITS[$("#cou").value].L.map(
    (l, i) => `<option value="${i}">${i ? `Lesson ${i + 1}: ${E(l.t)}` : "Lesson 1 only"}</option>`,
  ).join(""));
function appCopy() {
  const tag = '<script type="application/json" id="accounts">',
    a = SRC.indexOf(tag) + tag.length,
    b = SRC.indexOf("</" + "script>", a);
  return SRC.slice(0, a) + pack(withNames()) + SRC.slice(b);
}
const cardsHtml = (y) =>
  `<div class="cardtop"><img src="images/logo-green.png" alt="Oak Hill School"><div><h1>Year ${y} login cards</h1><p>Cut these out. Keep a copy somewhere safe.</p></div></div><div class="cards">${ACC.people
    .filter((p) => p.y === y)
    .map(
      (p) =>
        `<div class="lcard"><span class="an">${p.pic}</span><div><b>${E(nameOf(p))}</b><br>Year ${y}<div class="cd">${p.code.map((i, n) => `<span>${CODEPICS[i]}<small>${n + 1}</small></span>`).join("")}</div></div></div>`,
    )
    .join("")}</div>`;

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.pickfile && (teacherIn() || !ACC.people.length)) return $("#loginfile").click();
  if (b.id === "outbtn") return signOut();
  if (d.si) {
    si =
      d.si === "back"
        ? si.step === "code"
          ? { step: "person", y: si.y }
          : { step: "class" }
        : { step: "person", y: d.si === "t" ? "t" : +d.si };
    return signin();
  }
  if (b.id === "rename" && me && person(who).role === "s") {
    si = { step: "name" };
    return route();
  }
  if (d.skip) {
    si = { step: "class" };
    return goTo1("#units");
  }
  if (d.person) {
    si = { step: "code", id: d.person, y: si.y, code: [] };
    return signin();
  }
  if (d.code) {
    si.code.push(+d.code);
    if (si.code.length < 3) {
      signin();
      return $(`[data-code="${d.code}"]`).focus();
    }
    const p = person(si.id);
    if (p.code.join() === si.code.join()) return signedIn(p);
    si.code = [];
    return signin("Not quite. Have another go, or ask your teacher.");
  }
  if (!teacherIn()) return;
  if (b.id === "peekx") openAs(me.id);
  if (d.ctab) {
    ctab = +d.ctab || d.ctab;
    classPage();
  }
  if (d.open) openAs(d.open);
  if (d.openaw) openAs(d.openaw, "#award" + (d.c ? "-" + d.c : ""));
  if (d.openpf) openAs(d.openpf, "#portfolio");
  if (d.opencert) openAs(d.opencert, "#certificate");
  if (d.recode) {
    const p = person(d.recode);
    if (!confirm(`Give ${nameOf(p)} new secret pictures? The old ones will stop working on this computer.`))
      return;
    p.code = newCode(p.y);
    keepAcc();
    classPage();
  }
  if (d.clear) {
    const p = person(d.clear);
    if (
      !confirm(
        `Clear all of ${nameOf(p)}’s work, website, award evidence, portfolio, certificate and typed name, on this computer? This cannot be undone.`,
      )
    )
      return;
    for (const k of [
      ...Object.values(UNITS).map((u) => u.key),
      "oakhill-view",
      "oakhill-last",
      "oakhill-seen",
      "oakhill-name",
      "oakhill-pf",
      "oakhill-cert",
      "oakhill-level",
      "oakhill-award-1",
      "oakhill-award-2",
      "oakhill-site-1",
      "oakhill-site-2",
    ])
      localStorage.removeItem(k + "-" + p.id);
    db.clear(p.id).catch(() =>
      alert("The portfolio could not be cleared. Close the app, open it and try again."),
    );
    classPage();
  }
  if (b.id === "cards1") {
    $("#cards").innerHTML = cardsHtml(ctab);
    // wait for the logo, then print
    $("#cards img")
      .decode()
      .catch(() => {})
      .then(() => print());
  }
  if (b.id === "cogo") {
    const u = $("#cou").value,
      n = +$("#col").value;
    for (const p of ACC.people.filter((p) => p.y === ctab))
      store(UNITS[u].key + "-" + p.id, {
        code: {},
        done: {},
        face: {},
        lvl: "type",
        ...(workOf(p.id, u) || {}),
        open: n,
      });
    $("#comsg").textContent = n
      ? `Lessons 1 to ${n + 1} are open for Year ${ctab}.`
      : "Lessons open one at a time.";
  }
  if (b.id === "mklogins") {
    saveFile(
      "Oak-Hill-Logins.json",
      JSON.stringify({
        kind: "oakhill-logins",
        note: "Private. For teachers only.",
        data: pack(withNames()),
      }),
      "application/json",
    );
    store("oakhill-saved", ACC.rev);
    $("#cnew").hidden = true;
    $("#copymsg").textContent =
      "Saved in Downloads as Oak-Hill-Logins.json. Move it to your USB stick or your own drive.";
  }
  if (b.id === "mkcopy") {
    saveFile("index.html", appCopy(), "text/html");
    $("#copymsg").textContent =
      "Saved in Downloads as index.html. Don’t open it there. Put it in the app folder on each computer, in place of the old one. If the name has a number in it, such as (1), take the number out.";
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "pwform") {
    const p = person(si.id);
    if (Date.now() < waitTill)
      return signin(`Too many tries. Wait ${Math.ceil((waitTill - Date.now()) / 1000)} seconds.`);
    if (hashPw($("#pw").value, p.salt) === p.hash) return signedIn(p);
    if (++misses % 5 === 0) waitTill = Date.now() + 30000;
    return signin("That password is not right.");
  }
  if (e.target.id === "nameform" && me) {
    const v = $("#myname").value.replace(/\s+/g, " ").trim();
    if (!v) return signin("Type your name first, or press Skip for now.");
    store(mine("oakhill-name"), v[0].toUpperCase() + v.slice(1));
    si = { step: "class" };
    return goTo1("#units");
  }
  const id = e.target.dataset.pw;
  if (id && teacherIn()) {
    const p = person(id),
      pw = e.target.querySelector("input").value;
    p.salt = newSalt();
    p.hash = hashPw(pw, p.salt);
    keepAcc();
    classPage();
    $("#setmsg").hidden = false;
    $("#setmsg").textContent = `${nameOf(p)}’s password is changed on this computer. ${AGAIN}`;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "loginfile" && (teacherIn() || !ACC.people.length)) {
    const f = e.target.files[0];
    e.target.value = "";
    if (f)
      loadLogins(f, (msg) => {
        const el = $("#copymsg") || $("#simsg");
        if (el) el.textContent = msg;
      });
    return;
  }
  if (!teacherIn()) return;
  const d = e.target.dataset;
  if (d.name) {
    const p = person(d.name),
      v = e.target.value.trim();
    if (v) {
      p.name = v;
      localStorage.removeItem("oakhill-name-" + p.id);
    }
    e.target.value = nameOf(p);
    keepAcc();
    $("#cnew").hidden = false;
  }
  if (d.cu) {
    const now = Object.keys(UNITS).filter((u) => $(`[data-cu="${u}"]`).checked);
    if (!now.length) {
      e.target.checked = true;
      return ($("#cumsg").textContent = "Each class needs at least one unit.");
    }
    ACC.units = { ...ACC.units, [ctab]: now };
    keepAcc();
    classPage();
  }
  if (e.target.id === "cou") lessonsFor();
});
/* a teacher who walks away is signed out after 15 minutes */
let seen = Date.now();
for (const t1 of ["pointerdown", "keydown", "pointermove", "wheel"])
  addEventListener(t1, () => (seen = Date.now()), { passive: true });
setInterval(() => teacherIn() && Date.now() - seen > 9e5 && signOut(), 2e4);
