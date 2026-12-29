/* The student portfolio (voice, pictures, notes and saved work) and the Oak Hill certificate.
   Everything stays on this computer. Voice and pictures are kept in the browser's database, IndexedDB. */
const PF = [
  {
    id: "idea",
    t: "My idea",
    q: "What are you making? Who is it for?",
    tip: "Say who will use it, and what they will like about it.",
  },
  {
    id: "plan",
    t: "My plan",
    q: "What will it look like? What will you do first?",
    tip: "Add a photo of your drawing or picture cards.",
  },
  {
    id: "make",
    t: "What I made",
    q: "Add your work. What code did you use?",
    tip: "Choose a lesson, then press Add this work. You can add more than one.",
  },
  {
    id: "test",
    t: "Test and fix",
    q: "Who tried it? What did you fix?",
    tip: "Add your work before you fix it, and again after.",
  },
  {
    id: "learn",
    t: "What I learned",
    q: "What went well? What would you change next time?",
    tip: "Tell us one thing you are proud of.",
  },
];
const MAXSAY = 120; // seconds in one recording

/* ---------- the database ---------- */
const db = {
  open() {
    return (db.p ??= new Promise((ok, no) => {
      const r = indexedDB.open("oakhill-portfolio", 1);
      r.onupgradeneeded = () =>
        r.result.createObjectStore("items", { keyPath: "id", autoIncrement: true }).createIndex("who", "who");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ((db.p = null), no(r.error));
    }));
  },
  async run(mode, f) {
    const d = await db.open();
    return new Promise((ok, no) => {
      const t = d.transaction("items", mode),
        r = f(t.objectStore("items"));
      t.oncomplete = () => ok(r?.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  },
  add: (x) => db.run("readwrite", (s) => s.add(x)),
  del: (id) => db.run("readwrite", (s) => s.delete(id)),
  of: (id) => db.run("readonly", (s) => s.index("who").getAll(id)),
  async clear(id) {
    for (const x of await db.of(id)) await db.del(x.id);
  },
};
const longDay = (t1) =>
  new Date(t1).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const seenBy = (id) => ls("oakhill-pf-" + id) || {};
let pfUrls = [],
  rec = null,
  pfTurn = 0;

/* ---------- the portfolio page ---------- */
const worksOf = (id) =>
  Object.values(UNITS).flatMap((u) => {
    const c1 = workOf(id, u.id)?.code || {};
    return u.L.map((l, i) => i)
      .filter((i) => c1["l" + i])
      .map((i) => ({ u, i }));
  });
function itemHtml(x) {
  const by = `<span class="pfby">${longDay(x.at)}${x.by ? ". Added by " + E(x.by) : ""}</span>`,
    bin = `<button type="button" data-pfdel="${x.id}">Take out</button>`;
  let body = "";
  if (x.kind === "note") body = `<p>${E(x.text)}</p>`;
  if (x.kind === "voice" || x.kind === "pic") {
    const url = URL.createObjectURL(new Blob([x.data], { type: x.type }));
    pfUrls.push(url);
    body =
      x.kind === "voice"
        ? `<audio controls src="${url}"></audio>`
        : `<img src="${url}" alt="Picture added on ${longDay(x.at)}">`;
  }
  if (x.kind === "site")
    body = `<p><b>${E(x.title)}</b><br>${x.files.filter((f) => f.n.endsWith(".html")).length} pages</p><button type="button" data-pfopen="${x.id}">Look at it</button>`;
  if (x.kind === "work")
    body = `<p><b>${E(x.title)}</b></p><button type="button" data-pfopen="${x.id}">Look at it</button>`;
  return `<li class="pfi pf-${x.kind}">${body}<div class="row">${by}${bin}</div></li>`;
}
async function portfolioPage(msg = "") {
  stopRec(true);
  const id = who,
    p = person(id),
    turn = ++pfTurn;
  let items = [];
  try {
    items = await db.of(id);
  } catch (e) {
    msg = "This computer cannot keep a portfolio. Ask your teacher.";
  }
  if (turn !== pfTurn || who !== id) return;
  pfUrls.forEach((x) => URL.revokeObjectURL(x));
  pfUrls = [];
  const seen = seenBy(id),
    works = worksOf(id);
  $("#pfname").textContent = peeking() ? `${nameOf(p)}’s portfolio` : "My portfolio";
  $("#pfmsg").textContent = msg;
  $("#pfcert").innerHTML = ls("oakhill-cert-" + id)
    ? `<a class="btn go" href="#certificate">${peeking() ? "See the certificate" : "See my certificate"}</a>`
    : "";
  $("#pfbody").innerHTML = PF.map((s, n) => {
    const mineOf = items.filter((x) => x.sec === s.id),
      k = seen[s.id];
    return `<section class="pfs" id="pf-${s.id}"><div class="ask">${say(`${s.t}. ${s.q} ${s.tip}`)}<div><h2>${n + 1}. ${s.t}</h2><p><b>${s.q}</b><br>${s.tip}</p></div></div>
<ul class="pfl">${mineOf.map(itemHtml).join("")}</ul>
${
  ["make", "test"].includes(s.id)
    ? works.length
      ? `<div class="row"><label for="pw-${s.id}">My work</label><select id="pw-${s.id}">${works
          .toReversed()
          .map(
            ({ u, i }) =>
              `<option value="${u.id}:${i}">${E(u.name)}, lesson ${i + 1}: ${E(u.L[i].t)}</option>`,
          )
          .join(
            "",
          )}</select><button type="button" class="go" data-pfwork="${s.id}">Add this work</button></div>`
      : "<p>Do a lesson first. Then you can add your work here.</p>"
    : ""
}
<div class="row"><button type="button" data-pfsay="${s.id}">🎤 Say it</button><button type="button" data-pfpic="${s.id}">📷 Add a picture</button><button type="button" data-pftype="${s.id}">✏️ Type it</button></div>
<div class="pfnow" id="now-${s.id}" role="status"></div>
${k ? `<p class="like pfseen">✓ Seen by ${E(k.by)}, ${longDay(k.at)}${k.note ? `<br>“${E(k.note)}”` : ""}</p>` : ""}
${peeking() ? `<form class="pft" data-pfsign="${s.id}"><label>Teacher’s note (you can leave this empty)<br><input maxlength="300" value="${E(k?.note || "")}"></label><button>${k ? "Update" : "Mark as seen"}</button>${k ? `<button type="button" data-pfunsee="${s.id}">Take the mark away</button>` : ""}</form>` : ""}</section>`;
  }).join("");
}
async function addItem(x, msg) {
  try {
    await db.add({ who, at: Date.now(), by: peeking() ? me.name : "", ...x });
    if (/^a\d/.test(x.sec)) return await awardRefresh(msg);
    await portfolioPage(msg);
    $("#pf-" + x.sec).scrollIntoView({ block: "nearest" });
  } catch (e) {
    $("#now-" + x.sec).textContent = "That could not be saved. This computer may be full. Ask your teacher.";
  }
}

/* recording */
function stopRec(drop) {
  if (!rec) return;
  rec.drop = drop;
  clearInterval(rec.tick);
  if (rec.r.state !== "inactive") rec.r.stop();
  rec.stream.getTracks().forEach((t1) => t1.stop());
  rec = null;
}
async function startRec(sec) {
  stopRec(true);
  const box = $("#now-" + sec);
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    box.textContent = "The microphone is not working. Ask your teacher, or type it.";
    return;
  }
  if (!box.isConnected) return stream.getTracks().forEach((t1) => t1.stop());
  if (canSpeak) speechSynthesis.cancel();
  const type = ["audio/webm;codecs=opus", "audio/mp4"].find((x) => MediaRecorder.isTypeSupported(x)) || "",
    r = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 }),
    bits = [],
    me1 = { r, stream, left: MAXSAY },
    id = who;
  r.ondataavailable = (e) => e.data.size && bits.push(e.data);
  r.onstop = async () => {
    if (me1.drop || !bits.length || who !== id) return;
    const b = new Blob(bits, { type: r.mimeType });
    addItem({ sec, kind: "voice", type: b.type, data: await b.arrayBuffer() }, "Your voice is saved.");
  };
  r.start(1000);
  rec = me1;
  box.innerHTML = `<b class="recdot">Recording</b> <span id="recleft">${MAXSAY}</span> seconds left <button type="button" class="go" data-pfstop="1">Stop and save</button><button type="button" data-pfdrop="1">Don’t save</button>`;
  $("[data-pfstop]").focus();
  me1.tick = setInterval(() => {
    $("#recleft") && ($("#recleft").textContent = --me1.left);
    if (me1.left <= 0) stopRec(false);
  }, 1000);
}
/* pictures are made smaller before they are kept */
async function addPic(sec, file) {
  try {
    const b = await createImageBitmap(file),
      k = Math.min(1, 1400 / Math.max(b.width, b.height)),
      c1 = document.createElement("canvas");
    c1.width = Math.round(b.width * k);
    c1.height = Math.round(b.height * k);
    const x = c1.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c1.width, c1.height);
    x.drawImage(b, 0, 0, c1.width, c1.height);
    const j1 = await new Promise((ok) => c1.toBlob(ok, "image/jpeg", 0.82));
    await addItem(
      { sec, kind: "pic", type: "image/jpeg", data: await j1.arrayBuffer() },
      "Your picture is saved.",
    );
  } catch (e) {
    $("#now-" + sec).textContent = "That picture did not open. Try a JPG or PNG.";
  }
}

/* ---------- one file with everything in it, for the student or an assessor ---------- */
const dataUrl = (x) =>
  new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(new Blob([x.data], { type: x.type }));
  });
async function portfolioFile() {
  const p = person(who),
    items = await db.of(who),
    seen = seenBy(who),
    now = Date.now();
  const one1 = async (x) =>
    `<li><small>${longDay(x.at)}${x.by ? ". Added by " + E(x.by) : ""}</small>${
      x.kind === "note"
        ? `<p>${E(x.text)}</p>`
        : x.kind === "voice"
          ? `<p><audio controls src="${await dataUrl(x)}"></audio></p>`
          : x.kind === "pic"
            ? `<p><img alt="Picture" src="${await dataUrl(x)}"></p>`
            : `<h3>${E(x.title)}</h3><iframe title="${E(x.title)}" sandbox="allow-scripts allow-forms" srcdoc="${E(x.html)}"></iframe>${x.code ? `<details><summary>The code</summary><pre>${E(x.code)}</pre></details>` : ""}`
    }</li>`;
  let out = "";
  for (const [n, s] of PF.entries()) {
    const list = items.filter((x) => x.sec === s.id),
      k = seen[s.id];
    out += `<section><h2>${n + 1}. ${s.t}</h2><p>${s.q}</p>${list.length ? `<ol>${(await Promise.all(list.map(one1))).join("")}</ol>` : "<p><i>Nothing added yet.</i></p>"}${k ? `<p class="seen">Seen by ${E(k.by)}, ${longDay(k.at)}${k.note ? `<br>${E(k.note)}` : ""}</p>` : '<p class="seen no">Not yet seen by a teacher.</p>'}</section>`;
  }
  const lessons = Object.values(UNITS)
    .map((u) => {
      const d = workOf(who, u.id) || {},
        rows = u.L.map((l, i) =>
          d.done?.[i]
            ? `<tr><td>${i + 1}</td><td>${E(l.t)}</td><td>${E(l.goal)}</td><td>${d.when?.[i] ? longDay(d.when[i]) : ""}</td></tr>`
            : "",
        ).join("");
      return (
        rows &&
        `<h3>${E(u.title)}: ${doneOf(who, u.id)} of ${u.L.length} finished</h3><table><tr><th>Lesson</th><th>Name</th><th>Goal</th><th>Finished</th></tr>${rows}</table>`
      );
    })
    .join("");
  const html = `<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>Portfolio: ${E(nameOf(p))}</title><style>body{font:18px/1.6 Verdana,sans-serif;max-width:900px;margin:0 auto;padding:24px;color:#10241b}header{background:#125e43;color:#fff;padding:24px;border-bottom:8px solid #f4bd3a}h1{margin:0}section{border-top:3px solid #125e43;margin-top:36px}li{margin:0 0 24px}img{max-width:100%;border:1px solid #999}iframe{width:100%;height:620px;border:2px solid #125e43}pre{background:#f1f5f2;padding:14px;white-space:pre-wrap;font-size:15px}table{border-collapse:collapse;width:100%;font-size:16px}th,td{text-align:left;border-bottom:1px solid #bbb;padding:6px 10px 6px 0;vertical-align:top}.seen{background:#fdf0cd;padding:12px}.no{background:#eee}@media print{iframe{break-inside:avoid}}</style><header><h1>${E(nameOf(p))}</h1><p>Year ${p.y} coding portfolio. Oak Hill School.<br>Saved on ${longDay(now)}.</p></header>${out}<section><h2>Lessons finished</h2>${lessons || "<p>None yet.</p>"}</section></html>`;
  saveFile(`portfolio-${nameOf(p).replace(/[^\p{L}\p{N}]+/gu, "-") || who}.html`, html, "text/html");
}

/* ---------- the certificate ---------- */
const certUnits = (id) =>
  unitsOf(id).map((u) => ({ u, n: doneOf(id, u), of: UNITS[u].L.length }));
const certHtml = (c1) => {
  const all = c1.units.filter((x) => x.n >= x.of),
    some = c1.units.filter((x) => x.n && x.n < x.of);
  return `<div class="cert"><div class="certin"><img src="images/logo-green.png" alt="Oak Hill School"><p class="cschool">Oak Hill School</p><h1>Certificate of ${c1.all ? "Completion" : "Achievement"}</h1><p>awarded to</p><p class="cn">${E(c1.name)}</p><p>${c1.all ? "for completing" : "for work on"} the <b>Year ${c1.y} coding lessons</b></p><ul>${all.map((x) => `<li>${E(x.t)} (all ${x.of} lessons)</li>`).join("")}${some.map((x) => `<li>${E(x.t)} (${x.n} of ${x.of} lessons)</li>`).join("")}</ul><div class="csign"><div><span>${E(c1.by)}</span>Teacher</div><div><span></span>Signature</div><div><span>${longDay(c1.at)}</span>Date</div></div><p class="cs">Enjoy · Aspire · Achieve</p><p class="cf">This is an Oak Hill School award. It is not a regulated qualification.</p></div></div>`;
};
function certPage() {
  const id = who,
    p = person(id),
    c1 = ls("oakhill-cert-" + id),
    us = certUnits(id),
    ready = us.every((x) => x.n >= x.of),
    none = !us.some((x) => x.n);
  $("#certbody").innerHTML =
    (peeking()
      ? `<h1>${E(nameOf(p))}’s certificate</h1><p>${us.map((x) => `${E(UNITS[x.u].name)}: ${x.n} of ${x.of}`).join(". ")}. This counts lessons done on this computer.</p>${ready || none ? "" : '<p class="like">Not every lesson is finished. You can still give the certificate. It will say how many lessons were done in each unit.</p>'}${none && !c1 ? "<p><b>No lessons are finished on this computer yet, so there is nothing to put on a certificate.</b></p>" : `<form id="certform"><label for="certname">Name to print on the certificate</label><div class="row"><input id="certname" maxlength="50" required autocomplete="off" value="${E(c1?.name || (noName(p) ? "" : nameOf(p)))}"><button class="go">${c1 ? "Update the certificate" : "Give the certificate"}</button>${c1 ? '<button type="button" id="certoff">Take it back</button>' : ""}</div></form>`}`
      : `<h1>${c1 ? "Well done, " + E(nameOf(p)) + "!" : "My certificate"}</h1>${c1 ? "" : "<p>Finish your lessons. Then your teacher can give you a certificate.</p>"}`) +
    (c1
      ? `<div class="row" style="margin:20px 0"><button type="button" id="certprint" class="go">Print the certificate</button><a class="btn" href="#portfolio">Go to the portfolio</a></div>${certHtml(c1)}`
      : '<p id="certmsg" role="status"></p>');
}
function printBox(html) {
  $("#cards").innerHTML = html;
  $("#cards img")
    .decode()
    .catch(() => {})
    .then(() => print());
}

document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || !me) return;
  const d = b.dataset;
  if (d.pfsay) startRec(d.pfsay);
  if (d.pfstop) stopRec(false);
  if (d.pfdrop) {
    stopRec(true);
    b.closest(".pfnow").textContent = "";
  }
  if (d.pfpic) {
    stopRec(true);
    $("#pffile").dataset.sec = d.pfpic;
    $("#pffile").click();
  }
  if (d.pftype) {
    stopRec(true);
    $("#now-" + d.pftype).innerHTML =
      `<form data-pfnote="${d.pftype}"><label>Type here<br><textarea rows="4" maxlength="3000" spellcheck="true"></textarea></label><div class="row"><button class="go">Save</button></div></form>`;
    $(`[data-pfnote="${d.pftype}"] textarea`).focus();
  }
  if (d.pfwork) {
    const [u, i] = $("#pw-" + d.pfwork).value.split(":"),
      x = workOf(who, u).code["l" + i],
      un = UNITS[u];
    await addItem(
      {
        sec: d.pfwork,
        kind: "work",
        title: `${un.title}, lesson ${+i + 1}: ${un.L[i].t}`,
        html: using(u, () => page(x)),
        code: un.blocks ? "" : [x.h, x.c, x.j].filter(Boolean).join("\n\n"),
      },
      "Your work is saved in your portfolio.",
    );
  }
  if (d.pfopen) {
    const x = (await db.of(who)).find((y) => y.id === +d.pfopen),
      li = b.closest("li");
    if (!x || li.querySelector("iframe")) return;
    if (x.kind === "site") return siteViewer(b, x);
    b.insertAdjacentHTML("afterend", `<iframe title="${E(x.title)}" sandbox="allow-scripts allow-forms"></iframe>`);
    li.querySelector("iframe").srcdoc = x.html;
    b.remove();
  }
  if (d.pfdel && confirm("Take this out? This cannot be undone.")) {
    await db.del(+d.pfdel);
    if ($("#portfolio").hidden) awardRefresh("Taken out.");
    else portfolioPage("Taken out.");
  }
  if (b.id === "pfsave") {
    try {
      await portfolioFile();
      $("#pfmsg").textContent =
        "Saved in Downloads. Keep it private: it has a name, voice and pictures in it.";
    } catch (x) {
      $("#pfmsg").textContent = "The portfolio could not be saved. Try again.";
    }
  }
  if (b.id === "certprint") printBox(certHtml(ls("oakhill-cert-" + who)));
  if (!peeking()) return;
  if (d.pfunsee) {
    const k = seenBy(who);
    delete k[d.pfunsee];
    store("oakhill-pf-" + who, k);
    portfolioPage();
  }
  if (b.id === "certoff" && confirm("Take this certificate back?")) {
    localStorage.removeItem("oakhill-cert-" + who);
    certPage();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id !== "pffile" || !me) return;
  const f = e.target.files[0];
  e.target.value = "";
  if (f) addPic(e.target.dataset.sec, f);
});
document.addEventListener("submit", (e) => {
  const t1 = e.target;
  if (!me) return;
  if (t1.dataset.pfnote) {
    const v = t1.querySelector("textarea").value.trim();
    if (v) addItem({ sec: t1.dataset.pfnote, kind: "note", text: v }, "Your words are saved.");
  }
  if (!peeking()) return;
  if (t1.dataset.pfsign) {
    store("oakhill-pf-" + who, {
      ...seenBy(who),
      [t1.dataset.pfsign]: { by: me.name, at: Date.now(), note: t1.querySelector("input").value.trim() },
    });
    portfolioPage("Marked as seen.");
  }
  if (t1.id === "certform") {
    const name = $("#certname").value.trim();
    if (!name) return;
    store("oakhill-cert-" + who, {
      name,
      y: person(who).y,
      by: me.name,
      all: certUnits(who).every((x) => x.n >= x.of),
      at: ls("oakhill-cert-" + who)?.at || Date.now(),
      units: certUnits(who)
        .filter((x) => x.n)
        .map((x) => ({ t: UNITS[x.u].title, n: x.n, of: x.of })),
    });
    certPage();
  }
});
