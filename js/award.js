/* My award: planning sheets and evidence for each Gateway criterion, teacher marking, a second check, and files to keep.
   The app helps students and teachers to collect evidence. Only Gateway can give the award. */
const secOf = (lv, c) => `a${lv}-${c.replace(".", "-")}`;
const awKey = (id, lv) => `oakhill-award-${lv}-${id}`;
const awOf = (id, lv) => ({ f: {}, ready: {}, marks: {}, at: {}, typed: {}, ...(ls(awKey(id, lv)) || {}) });
let A = null, // the open award
  aid = "none", // whose it is
  alv = 1,
  ac = "", // the open criterion
  aitems = [],
  awTurn = 0,
  scribe = false, // a teacher is typing for the student
  wsel = -1, // the chosen box in a page drawing
  wnum = 0; // the open page drawing
const saveAw = () => {
  if (!store(awKey(aid, alv), A)) awSay("This computer is full, so this is not saving. Ask your teacher.");
};
/* remember when a criterion last changed, so a mark given before that can be looked at again */
function touch(c) {
  if (A && aid === who && alv === levelOf(who) && !$("#award").hidden) {
    A.at[c] = Date.now();
    return saveAw();
  }
  const lv = levelOf(who),
    x = awOf(who, lv);
  x.at[c] = Date.now();
  store(awKey(who, lv), x);
}
const critOf = (lv, c) => AWARDS[lv].c.find((x) => x.id === c);
const filled = (v) => typeof v === "string" && v.trim() !== "";
const rowUsed = (r) => Object.values(r).some(filled);
/* how much of a planning sheet is done */
function toolCount(id, f) {
  const t = TOOLS[id],
    d = f[id];
  if (!d) return 0;
  if (t.k === "table") return d.filter(rowUsed).length;
  if (t.k === "fields") return t.f.filter(([k]) => filled(d[k])).length;
  if (t.k === "map") return d.filter((x) => filled(x.t)).length;
  if (t.k === "mind") return d.length;
  if (t.k === "wire") return d.filter((x) => x.b.length).length;
  return (d.c || []).length + (filled(d.feel) ? 1 : 0);
}
const toolSum = (id, f) => {
  const n = toolCount(id, f),
    t = TOOLS[id];
  if (!n) return "Not started";
  if (t.k === "fields") return `${n} of ${t.f.length} done`;
  if (t.min) return `${n} done. Aim for ${t.min}`;
  return `${n} done`;
};
const STAT = { none: "Not started", some: "Started", ready: "Ready to mark", redo: "Have another go", old: "Changed after marking", met: "Met" };
function statOf(x, lv, c, items) {
  const m = x.marks[c];
  if (m && x.at[c] > m.at && !(x.ready[c]?.at > m.at)) return m.d === "met" ? "old" : "redo";
  if (m && x.ready[c]?.at > m.at) return "ready";
  if (m) return m.d === "met" ? "met" : "redo";
  if (x.ready[c]) return "ready";
  const k = critOf(lv, c);
  return k.tools.some((t) => toolCount(t, x.f)) || items.some((i) => i.sec === secOf(lv, c)) ? "some" : "none";
}
const pill = (s) => `<span class="pill p-${s}">${STAT[s]}</span>`;
const awSay = (t) => {
  const m = $("#awmsg");
  m.hidden = !t;
  m.textContent = t || "";
};
async function awardRefresh(msg = "") {
  touch(ac);
  await awardPage(location.hash.slice(1), msg, true);
}
async function awardPage(k, msg = "", stay = false) {
  stopRec(true);
  const id = who,
    turn = ++awTurn,
    [, c, tool] = k.split("-");
  if (!stay) scribe = false;
  try {
    aitems = await db.of(id);
  } catch (e) {
    aitems = [];
    msg = "This computer cannot keep recordings and pictures. Ask your teacher.";
  }
  if (turn !== awTurn || who !== id || $("#award").hidden) return;
  aid = id;
  alv = levelOf(id);
  A = awOf(id, alv);
  pfUrls.forEach((x) => URL.revokeObjectURL(x));
  pfUrls = [];
  awSay(msg);
  ac = critOf(alv, c) ? c : "";
  if (ac) critPage(tool, stay);
  else overview();
}
function overview() {
  const w = AWARDS[alv],
    st1 = w.c.map((c) => statOf(A, alv, c.id, aitems)),
    met = st1.filter((x) => x === "met").length;
  $("#awtop").innerHTML = `<h1>${peeking() ? E(nameOf(person(who))) + "’s award" : "My award"}</h1><p>Getting ready for the Gateway ${E(w.name)} (${w.no}).</p><div class="bar" role="img" aria-label="${met} of ${w.c.length} parts met"><i style="width:${(100 * met) / w.c.length}%"></i></div><p><b>${met} of ${w.c.length} parts met</b></p><div class="row"><a class="btn go" href="#site">${peeking() ? "Open the website" : "My website"}</a><button type="button" id="awfile">Save the evidence as a file</button><button type="button" id="awback">Save a backup</button><button type="button" id="awopen">Open a backup</button><input type="file" id="awbackf" accept=".json,application/json" hidden aria-label="Backup file"></div>`;
  let lo = "";
  $("#awbody").innerHTML = `${w.c
    .map((c, i) => {
      const n = c.id[0],
        hd = n === lo ? "" : `${lo ? "</ul>" : ""}<h2>${n}. ${E(w.lo[n])}</h2><ul class="awl">`;
      lo = n;
      return `${hd}<li><a href="#award-${c.id}"><b>${c.id}</b><span><b>${E(c.t)}</b><br>${E(c.need)}</span>${pill(st1[i])}</a></li>`;
    })
    .join("")}</ul><p class="small">Only Gateway can give this award. Your teachers mark your evidence, and Gateway checks it.</p>`;
}

/* ---------- one criterion ---------- */
const canType = () => !peeking() || scribe;
function critPage(tool, stay) {
  const w = AWARDS[alv],
    c = critOf(alv, ac),
    s = statOf(A, alv, ac, aitems),
    sec = secOf(alv, ac),
    list = aitems.filter((x) => x.sec === sec),
    was = stay ? $$("#awbody details[open][data-tool]").map((d) => d.dataset.tool) : [],
    m = A.marks[ac],
    r = A.ready[ac],
    ix = w.c.indexOf(c);
  $("#awtop").innerHTML = `<p style="margin-bottom:8px"><a href="#award" class="crumb">${peeking() ? E(nameOf(person(who))) + "’s award" : "My award"}</a> / ${ac}</p><div class="top"><h1>${ac} ${E(c.t)}</h1>${pill(s)}</div>`;
  $("#awbody").innerHTML = `<div class="ask">${say(c.need + " Show: " + c.show.join(" "))}<div><h2>${E(c.need)}</h2><ul class="show">${c.show.map((x) => `<li>${E(x)}</li>`).join("")}</ul></div></div>
${m ? `<div class="like fbk">${say((m.d === "met" ? "Met. " : "Have another go. ") + (m.note || ""))}<p><b>${m.d === "met" ? "✓ Met" : "Have another go"}</b>, ${E(m.by)}, ${longDay(m.at)}${m.note ? `<br>“${E(m.note)}”` : ""}</p></div>` : ""}
${peeking() ? `<p class="small">${scribe ? "<b>You are typing for this student.</b> The evidence will say so." : 'You are looking at the student’s own work. <button type="button" id="scribe">Type for this student</button>'}</p>` : ""}
${c.site ? `<div class="wbox"><h2>${{ files: "My pictures and files", make: "My website", test: "My website, before and after", publish: "My website files" }[c.site]}</h2><p>${{ files: "Add your pictures in My website. The app shows how big they were, and how big they are now.", make: "Make your website, then press “Add my website to my evidence”.", test: "Add your website before you fix it, and again after.", publish: "Save your website as a zip file. Then send the files to a web server with your teacher." }[c.site]}</p>${c.site === "files" ? mediaLog() : ""}<a class="btn go" href="#site">Open ${peeking() ? "the" : "my"} website</a></div>` : ""}
${c.tools.map((t, i) => `<details class="tool" data-tool="${t}" ${was.includes(t) || (!stay && (tool ? t === tool : i === 0)) ? "open" : ""}><summary>${E(TOOLS[t].t)} <span class="small" data-sum="${t}">${toolSum(t, A.f)}</span></summary><div class="tb" id="tool-${t}">${canType() ? toolEdit(t) : toolView(t, A.f)}</div></details>`).join("")}
<section class="pfs" id="more"><div class="ask">${say("More evidence. Say it, add a picture, or type it.")}<div><h2>Say it, show it or type it</h2><p>You don’t have to write. You can record your voice, or add photos and screenshots.</p></div></div>
<ul class="pfl">${list.map(itemHtml).join("")}</ul><div class="row"><button type="button" data-pfsay="${sec}">🎤 Say it</button><button type="button" data-pfpic="${sec}">📷 Add a picture</button><button type="button" data-pftype="${sec}">✏️ Type it</button></div><div class="pfnow" id="now-${sec}" role="status"></div></section>
${peeking() ? markPanel(m, r) : readyPanel(r, m, s)}
<div class="end">${ix ? `<a class="btn" href="#award-${w.c[ix - 1].id}">Back: ${w.c[ix - 1].id}</a>` : '<a class="btn" href="#award">My award</a>'}${ix < w.c.length - 1 ? `<a class="btn go" href="#award-${w.c[ix + 1].id}">Next: ${w.c[ix + 1].id}</a>` : '<a class="btn go" href="#award">My award</a>'}</div>`;
  if (!stay && tool) $(`[data-tool="${tool}"]`)?.scrollIntoView({ block: "start" });
}
const mediaLog = () => {
  const x = aitems.filter((i) => i.sec === "file-" + alv);
  return x.length
    ? `<table class="vt"><tr><th>File</th><th>First size</th><th>Size now</th></tr>${x.map((i) => `<tr><td>${E(i.name)}</td><td>${kb(i.was)}</td><td>${kb(i.data.byteLength)}${i.w ? `, ${i.w} wide` : ""}</td></tr>`).join("")}</table>`
    : "<p><i>No pictures or media yet.</i></p>";
};
const readyPanel = (r, m, s) =>
  s === "ready" && r
    ? `<div class="wbox"><h2>Your teacher will look at this</h2><p>You said it was ready on ${longDay(r.at)}, and that it is your own work.</p><button type="button" id="unready">I want to change it</button></div>`
    : s === "met"
      ? ""
      : `<div class="wbox"><h2>Is it finished?</h2><form id="readyform"><label class="tickl"><input type="checkbox" required id="own"> This is my own work.</label><button class="go">I’m ready for my teacher to look</button></form></div>`;
const HOW = ["On their own", "With someone reading to them", "With someone typing for them", "With other help (say what)"];
const markPanel = (m, r) => `<section class="pfs"><h2>Teacher: mark this part</h2><p>${r ? `The student said this was ready on ${longDay(r.at)}, and that it is their own work.` : "The student has not said that this is ready yet."}${A.typed[ac] ? ` ${E(A.typed[ac].by)} typed for the student on ${longDay(A.typed[ac].at)}.` : ""}</p>
<form id="markform"><label>How did the student work?<br><select id="mhow">${HOW.map((x) => `<option ${m?.how === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>What did you see or hear? This can be your witness note.<br><textarea id="msaw" rows="3" maxlength="2000">${E(m?.saw || "")}</textarea></label><label>Message to the student<br><input id="mnote" maxlength="300" value="${E(m?.note || "")}"></label><div class="row"><button class="go" name="d" value="met">Met</button><button name="d" value="not">Not yet</button>${m ? '<button type="button" id="unmark">Take the mark away</button>' : ""}</div></form>
${m ? (m.by === me.name || m.who === me.id ? `<p class="small">${m.iqa ? iqaLine(m) : "A second teacher can sign in and check this mark."}</p>` : `<form id="iqaform"><h3>Second check (internal quality assurance)</h3>${m.iqa ? `<p>${iqaLine(m)}</p>` : ""}<label>Note<br><input id="inote" maxlength="300" value="${E(m.iqa?.note || "")}"></label><div class="row"><button class="go" name="d" value="yes">I agree</button><button name="d" value="no">I don’t agree</button></div></form>`) : ""}</section>`;
const iqaLine = (m) => `Second check: ${E(m.iqa.by)} ${m.iqa.ok ? "agrees" : "does not agree"}, ${longDay(m.iqa.at)}${m.iqa.note ? `. “${E(m.iqa.note)}”` : ""}`;

/* ---------- planning sheets: typing in them ---------- */
const fld = (path, label, v, hint, opts, nolabel) => {
  const id = "f" + path.replace(/\W/g, "_"),
    lab = nolabel ? "" : `<div class="flab"><label for="${id}">${E(label)}</label>${say(label)}</div>`;
  if (Array.isArray(opts)) return `<div class="fld">${lab}<select id="${id}" data-f="${path}"><option value="">Choose…</option>${opts.map((o) => `<option ${o === v ? "selected" : ""}>${E(o)}</option>`).join("")}</select></div>`;
  if (opts === "date") return `<div class="fld">${lab}<input type="date" id="${id}" data-f="${path}" value="${E(v || "")}"></div>`;
  return `<div class="fld">${lab}<textarea id="${id}" data-f="${path}" rows="2" maxlength="2000" spellcheck="true" placeholder="${E(hint || "")}">${E(v || "")}</textarea></div>`;
};
function toolEdit(id) {
  const t = TOOLS[id];
  let d = A.f[id];
  if (t.k === "fields") {
    d ||= {};
    const picks = t.pick === "ideas" ? IDEAS : t.pick === "briefs" ? BRIEFS : null;
    return `${picks ? `<p>Start with one of these. Then change the words to make them your own.</p><div class="row picks">${picks.map((x, i) => `<button type="button" data-start="${t.pick}:${i}:${id}"><span style="font-size:26px">${x[0]}</span>${E(x[1])}</button>`).join("")}</div>` : ""}<div class="fields">${t.f.map(([k, l, h]) => fld(`${id}|${k}`, l, d[k], h)).join("")}</div>`;
  }
  if (t.k === "table") {
    d ||= [{}];
    return `${d
      .map(
        (r, i) =>
          `<fieldset><legend>${i + 1}</legend><div class="fields three">${t.cols.map(([k, l, h, o]) => fld(`${id}|${i}|${k}`, l, r[k], typeof h === "string" ? h : "", Array.isArray(h) ? h : h === "date" ? "date" : o)).join("")}</div>${d.length > 1 ? `<button type="button" class="tiny" data-rowdel="${id}|${i}">Take out number ${i + 1}</button>` : ""}</fieldset>`,
      )
      .join("")}<div class="row"><button type="button" class="go" data-rowadd="${id}">${t.add}</button>${t.fill ? '<button type="button" data-tests="1">Add the basic tests</button>' : ""}</div>`;
  }
  if (t.k === "map") {
    d ||= [{ t: "Home", on: "" }];
    return `<div id="maptree">${mapTree(d)}</div>${d
      .map((x, i) => `<fieldset><legend>${i ? "Page " + (i + 1) : "Home page"}</legend><div class="fields three">${fld(`map|${i}|t`, "Name of the page", x.t)}${fld(`map|${i}|on`, "What is on it?", x.on)}${i ? fld(`map|${i}|up`, "Which page is it under?", x.up || d[0].t || "Home", "", d.filter((y, n) => n !== i && filled(y.t) && !(n && y.up === x.t)).map((y) => y.t)) : ""}</div>${i ? `<button type="button" class="tiny" data-rowdel="map|${i}">Take out this page</button>` : ""}</fieldset>`)
      .join("")}<div class="row"><button type="button" class="go" data-rowadd="map">Add a page</button></div>`;
  }
  if (t.k === "mind") {
    d ||= [];
    return `${mindView(d, true)}<form id="mindform" class="row"><label for="mindw">A word or idea</label><input id="mindw" maxlength="40" autocomplete="off"><button class="go">Add it</button></form>`;
  }
  if (t.k === "mood") {
    d ||= { c: [] };
    return `<h3>Colours</h3><div class="moodc">${[0, 1, 2, 3, 4].map((i) => `<div><label for="mc${i}">Colour ${i + 1}</label><input type="color" id="mc${i}" data-mood="${i}" value="${/^#[0-9a-f]{6}$/i.test(d.c?.[i]?.h) ? d.c[i].h : "#ffffff"}"><code>${E(d.c?.[i]?.h || "not chosen")}</code><select data-moodjob="${i}" aria-label="What is colour ${i + 1} for?">${["For…", "Header", "Background", "Words", "Buttons", "Links"].map((o) => `<option ${o === d.c?.[i]?.j ? "selected" : ""}>${o}</option>`).join("")}</select></div>`).join("")}</div><div class="fields three">${fld("mood|head", "Letters for headings", d.head, "", FONTS)}${fld("mood|body", "Letters for words", d.body, "", FONTS)}${fld("mood|feel", "What feeling do you want? Why?", d.feel, "I want it to feel… because…")}</div><div id="moods">${moodView(d)}</div><p>Add photos and pictures that feel right, lower down this page.</p>`;
  }
  return wireEdit(d || []);
}
const FONTS = ["Verdana", "Arial", "Georgia", "Tahoma", "Trebuchet MS", "Times New Roman", "Courier New"];
const fileOf = (t, i) => (i ? (cleanName(t || "") || "page") + ".html" : "index.html");
function mapTree(d) {
  const home = d[0]?.t || "Home",
    seen1 = new Set([0]),
    kids = (name, deep) => {
      const k = d.map((x, i) => i).filter((i) => i && !seen1.has(i) && filled(d[i].t) && (d[i].up || home) === name);
      k.forEach((i) => seen1.add(i));
      return k.length ? `<ul>${k.map((i) => `<li><span><b>${E(d[i].t)}</b><small>${E(fileOf(d[i].t, i))}</small></span>${deep < 4 ? kids(d[i].t, deep + 1) : ""}</li>`).join("")}</ul>` : "";
    };
  return `<ul class="tree"><li><span><b>${E(home)}</b><small>index.html</small></span>${kids(home, 0)}</li></ul>`;
}
const mindView = (d, edit) => `<div class="mind"><b class="mid">${E(A.f.idea?.name || A.f.proposal?.name || A.f.brief?.client || "My website")}</b>${d.map((x, i) => (edit ? `<button type="button" data-minddel="${i}" aria-label="Take out ${E(x)}">${E(x)} ✕</button>` : `<span>${E(x)}</span>`)).join("")}</div>`;
const moodView = (d) => {
  const by = (j) => d.c?.find((x) => x?.j === j)?.h,
    f = (x) => (FONTS.includes(x) ? x : "Verdana"),
    ok = (x, y) => (/^#[0-9a-f]{6}$/i.test(x) ? x : y);
  return `<div class="swrow">${(d.c || []).filter((x) => x?.h).map((x) => `<div><i style="background:${ok(x.h, "#fff")}"></i><code>${E(x.h)}</code>${x.j && x.j !== "For…" ? `<br>${E(x.j)}` : ""}</div>`).join("")}</div><div class="moodp" style="background:${ok(by("Background"), "#fff")};color:${ok(by("Words"), "#10271d")};font-family:${f(d.body)}"><div style="background:${ok(by("Header"), "#ddd")};padding:14px 18px;font:700 26px ${f(d.head)};color:${lum(ok(by("Header"), "#dddddd")) > 0.4 ? "#10271d" : "#fff"}">My heading</div><p style="padding:10px 18px;margin:0">My words will look like this.</p></div>`;
};
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/* ---------- page drawings: boxes to move about ---------- */
const BOXES = [["Header", 100, 14], ["Menu", 100, 9], ["Picture", 45, 34], ["Heading", 45, 9], ["Words", 45, 24], ["Button", 22, 9], ["Video", 45, 34], ["Form", 45, 34], ["Footer", 100, 10]];
const wireBox = (b, i, on) => `<div class="wb k${BOXES.findIndex((x) => x[0] === b.k)} ${on ? "on" : ""}" data-b="${i}" ${on === null ? "" : 'tabindex="0" role="button"'} aria-label="${E(b.t || b.k)}" style="left:${+b.x}%;top:${+b.y}%;width:${+b.w}%;height:${+b.h}%">${E(b.t || b.k)}${on === null ? "" : "<i></i>"}</div>`;
const wireDraw = (x, edit) => `<div class="wirep ${x.dev === "Phone" ? "phone" : ""}">${x.b.map((b, i) => wireBox(b, i, edit ? i === wsel : null)).join("")}</div>`;
function wireEdit(d) {
  if (!d.length) return `<p>Make one drawing for each page.</p><button type="button" class="go" data-wireadd="1">Start a drawing</button>`;
  if (wnum >= d.length) wnum = 0;
  const x = d[wnum],
    b = x.b[wsel];
  return `<div class="row">${d.map((y, i) => `<button type="button" data-wireopen="${i}" class="${i === wnum ? "go" : ""}">${E(y.p || "Drawing " + (i + 1))}${y.dev === "Phone" ? " 📱" : ""}</button>`).join("")}<button type="button" data-wireadd="1">New drawing</button></div>
<div class="fields three" style="margin-top:14px">${fld(`wire|${wnum}|p`, "Which page is this?", x.p)}${fld(`wire|${wnum}|dev`, "Which screen?", x.dev || "Computer", "", ["Computer", "Phone"])}</div>
<p><b>Press a part to add it. Then drag it. Pull the corner to change its size.</b></p><div class="row">${BOXES.map(([k], i) => `<button type="button" class="tiny" data-boxadd="${i}">${k}</button>`).join("")}</div>
<div id="wire">${wireDraw(x, true)}</div>
<div class="row" id="wiresel">${b ? wireSel(b) : "<span>Press a box to change it. You can also use the arrow keys.</span>"}</div>
${fld(`wire|${wnum}|note`, "Why is this good for your visitors?", x.note, "The picture is big because…")}${d.length > 1 ? `<button type="button" class="tiny" data-rowdel="wire|${wnum}">Delete this drawing</button>` : ""}`;
}
const wireSel = (b) => `<label for="boxt">Name of this box</label><input id="boxt" maxlength="60" value="${E(b.t || b.k)}"><button type="button" data-boxdel="1">Delete the box</button>`;
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
function moveBox(b, dx, dy, big) {
  if (big) {
    b.w = Math.round(lim(b.w + dx, 6, 100 - b.x));
    b.h = Math.round(lim(b.h + dy, 5, 100 - b.y));
  } else {
    b.x = Math.round(lim(b.x + dx, 0, 100 - b.w));
    b.y = Math.round(lim(b.y + dy, 0, 100 - b.h));
  }
}
const wireNow = () => A?.f.wire?.[wnum];
const styleBox = (el, b) => Object.assign(el.style, { left: b.x + "%", top: b.y + "%", width: b.w + "%", height: b.h + "%" });
function pickBox(i) {
  wsel = i;
  $$("#wire .wb").forEach((x, n) => x.classList.toggle("on", n === i));
  const b = wireNow().b[i];
  $("#wiresel").innerHTML = b ? wireSel(b) : "";
}
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest?.("#wire .wb");
  if (!el || !A) return;
  e.preventDefault();
  el.focus();
  const i = +el.dataset.b,
    b = wireNow().b[i],
    r = el.parentElement.getBoundingClientRect(),
    big = e.target.localName === "i",
    from = { ...b },
    mv = (q) => {
      Object.assign(b, from);
      moveBox(b, ((q.clientX - e.clientX) / r.width) * 100, ((q.clientY - e.clientY) / r.height) * 100, big);
      styleBox(el, b);
    },
    end = () => {
      removeEventListener("pointermove", mv);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      sheetSaved("wire");
    };
  pickBox(i);
  addEventListener("pointermove", mv);
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
});
document.addEventListener("keydown", (e) => {
  const el = e.target.closest?.("#wire .wb"),
    d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
  if (!el) return;
  const i = +el.dataset.b,
    b = wireNow().b[i];
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    pickBox(i);
  }
  if (e.key === "Delete") {
    wireNow().b.splice(i, 1);
    wsel = -1;
    sheetSaved("wire");
    redraw("wire");
  }
  if (!d) return;
  e.preventDefault();
  moveBox(b, d[0], d[1], e.shiftKey);
  styleBox(el, b);
  if (wsel !== i) pickBox(i);
  sheetSaved("wire");
});

/* ---------- planning sheets: only looking ---------- */
function toolView(id, f) {
  const t = TOOLS[id],
    d = f[id];
  if (!toolCount(id, f)) return "<p><i>Nothing here yet.</i></p>";
  const nl = (s) => E(s || "").replace(/&#10;|\n/g, "<br>");
  if (t.k === "fields") return `<table class="vt">${t.f.filter(([k]) => filled(d[k])).map(([k, l]) => `<tr><th>${E(l)}</th><td>${nl(d[k])}</td></tr>`).join("")}</table>`;
  if (t.k === "table") return `<div class="vs"><table class="vt"><tr>${t.cols.map((c) => `<th>${E(c[1])}</th>`).join("")}</tr>${d.filter(rowUsed).map((r) => `<tr>${t.cols.map(([k, , h]) => `<td>${h === "date" && r[k] ? longDay(r[k]) : nl(r[k])}</td>`).join("")}</tr>`).join("")}</table></div>`;
  if (t.k === "map") return mapTree(d) + `<table class="vt"><tr><th>Page</th><th>What is on it?</th></tr>${d.filter((x) => filled(x.t)).map((x) => `<tr><td>${E(x.t)}</td><td>${nl(x.on)}</td></tr>`).join("")}</table>`;
  if (t.k === "mind") return mindView(d);
  if (t.k === "mood") return moodView(d) + `<p>Headings: ${E(d.head || "not chosen")}. Words: ${E(d.body || "not chosen")}.</p>${filled(d.feel) ? `<p>${nl(d.feel)}</p>` : ""}`;
  return d.filter((x) => x.b.length).map((x) => `<div class="wireone"><h3>${E(x.p || "Page")} (${E(x.dev || "Computer")})</h3>${wireDraw(x)}<p><b>Notes:</b> ${nl(x.note) || "none"}</p></div>`).join("");
}
const redraw = (id) => ($("#tool-" + id).innerHTML = toolEdit(id));
function sheetSaved(id) {
  A.at[ac] = Date.now();
  if (peeking()) A.typed[ac] = { by: me.name, at: Date.now() };
  saveAw();
  const s = $(`[data-sum="${id}"]`);
  if (s) s.textContent = toolSum(id, A.f);
  const p = $("#awtop .pill");
  if (p) p.outerHTML = pill(statOf(A, alv, ac, aitems));
}
const blankOf = (id) => ({ fields: () => ({}), table: () => [{}], map: () => [{ t: "Home", on: "" }], mind: () => [], mood: () => ({ c: [] }), wire: () => [] })[TOOLS[id].k]();
const sheet = (id) => (A.f[id] ||= blankOf(id));

/* ---------- files to keep ---------- */
const VIEWCSS =
  "body{font:18px/1.6 Verdana,sans-serif;max-width:1000px;margin:0 auto;padding:24px;color:#10241b}header{background:#125e43;color:#fff;padding:24px;border-bottom:8px solid #f4bd3a}h1{margin:0}section{border-top:4px solid #125e43;margin-top:44px}img{max-width:100%}iframe{width:100%;height:620px;border:2px solid #125e43;background:#fff}pre{background:#f1f5f2;padding:14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px}table{border-collapse:collapse;width:100%;font-size:16px;margin:10px 0 20px}th,td{text-align:left;border:1px solid #9db8aa;padding:8px;vertical-align:top;overflow-wrap:anywhere}th{background:#e6f0ea}.mark{background:#fdf0cd;padding:12px}.no{background:#eee}button{font:inherit;padding:8px 14px;margin:0 6px 6px 0}.tree,.tree ul{list-style:none;padding-left:26px}.tree span{display:inline-block;border:2px solid #125e43;border-radius:8px;padding:6px 12px;margin:4px 0}.tree small{display:block}.mind>*{display:inline-block;border:2px solid #125e43;border-radius:20px;padding:6px 14px;margin:4px}.mind .mid{background:#125e43;color:#fff}.swrow{display:flex;gap:16px;flex-wrap:wrap}.swrow i{display:block;width:90px;height:50px;border:1px solid #555}.moodp{border:1px solid #555;margin:14px 0}.wirep{position:relative;width:560px;max-width:100%;aspect-ratio:4/3;border:3px solid #10271d;background:#fff}.wirep.phone{width:270px;aspect-ratio:9/16}.wb{position:absolute;box-sizing:border-box;border:2px solid #10271d;background:#eef4f0;padding:4px;font-size:14px;overflow:hidden}.wb i{display:none}@media print{section{break-before:page}}";
async function evidenceFile() {
  const w = AWARDS[alv],
    p = person(who),
    sites = [];
  let out = "";
  for (const c of w.c) {
    const m = A.marks[c.id],
      r = A.ready[c.id],
      items = aitems.filter((x) => x.sec === secOf(alv, c.id));
    let li = "";
    for (const x of items) {
      li += `<li><small>${longDay(x.at)}${x.by ? ". Added by " + E(x.by) : ""}</small>`;
      if (x.kind === "note") li += `<p style="white-space:pre-wrap">${E(x.text)}</p>`;
      if (x.kind === "voice") li += `<p><audio controls src="${await dataUrl(x)}"></audio></p>`;
      if (x.kind === "pic") li += `<p><img alt="Picture" src="${await dataUrl(x)}"></p>`;
      if (x.kind === "site") {
        const media = [];
        for (const y of x.media) media.push({ name: y.name, url: await readUrl(new Blob([y.data], { type: y.type })) });
        const pages = x.files.filter((f) => isPage(f.n)).map((f) => [f.n, buildPage(x.files, media, f.n)]);
        const n = sites.push(pages) - 1;
        li += `<h3>${E(x.title)}</h3><div>${pages.map(([y]) => `<button data-s="${n}" data-n="${E(y)}">${E(y)}</button>`).join("")}</div><iframe id="s${n}" title="${E(x.title)}" sandbox="allow-scripts allow-forms"></iframe><details><summary>The code</summary>${x.files.filter((f) => f.t.trim()).map((f) => `<h4>${E(f.n)}</h4><pre>${E(f.t)}</pre>`).join("")}</details>`;
      }
      li += "</li>";
    }
    out += `<section><h2>${c.id} ${E(c.t)}</h2><p>${E(c.need)}</p>${c.tools.map((t) => (toolCount(t, A.f) ? `<h3>${E(TOOLS[t].t)}</h3>${toolView(t, A.f)}` : "")).join("")}${c.site === "files" ? `<h3>Files</h3>${mediaLog()}` : ""}${li ? `<h3>Evidence</h3><ol>${li}</ol>` : ""}<p>${r ? `The student said on ${longDay(r.at)} that this is their own work.` : "The student has not said that this is finished."}${A.typed[c.id] ? ` ${E(A.typed[c.id].by)} typed for the student on ${longDay(A.typed[c.id].at)}.` : ""}</p>${m ? `<div class="mark"><b>${m.d === "met" ? "Met" : "Not yet met"}</b>. ${E(m.by)}, ${longDay(m.at)}.<br>How the student worked: ${E(m.how)}.${m.saw ? `<br>What the teacher saw or heard: ${E(m.saw)}` : ""}${m.note ? `<br>Message to the student: ${E(m.note)}` : ""}${A.at[c.id] > m.at ? "<br><b>The evidence changed after this was marked.</b>" : ""}<br>${m.iqa ? iqaLine(m) : "No second check yet."}</div>` : '<div class="mark no">Not marked yet.</div>'}</section>`;
  }
  const grid = `<table><tr><th>Part</th><th>Result</th><th>Marked by</th><th>Second check</th></tr>${w.c.map((c) => { const m = A.marks[c.id]; return `<tr><td>${c.id} ${E(c.t)}</td><td>${STAT[statOf(A, alv, c.id, aitems)]}</td><td>${m ? `${E(m.by)}, ${longDay(m.at)}` : ""}</td><td>${m?.iqa ? `${E(m.iqa.by)}, ${longDay(m.iqa.at)}: ${m.iqa.ok ? "agrees" : "does not agree"}` : ""}</td></tr>`; }).join("")}</table>`;
  const data = JSON.stringify(sites).replace(/</g, "\\u003c");
  const run = `const S=${data};const go=(s,n)=>{const p=S[s].find(x=>x[0]===n);if(p)document.getElementById("s"+s).srcdoc=p[1]};document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>go(b.dataset.s,b.dataset.n));S.forEach((x,i)=>go(i,"index.html"));addEventListener("message",e=>{const h=e.data&&e.data.sitego;if(typeof h!=="string")return;S.forEach((x,i)=>{if(document.getElementById("s"+i).contentWindow===e.source)go(i,h.replace(/^\\.\\//,"").split("#")[0])})});`;
  const html = `<!doctype html><html lang="en-GB"><meta charset="utf-8"><title>Evidence: ${E(nameOf(p))}</title><style>${VIEWCSS}</style><header><h1>${E(nameOf(p))}</h1><p>Evidence for the Gateway ${E(w.name)}<br>Qualification ${w.no}, unit ${w.code}. Year ${p.y || ""}, Oak Hill School. Saved on ${longDay(Date.now())}.</p></header><p>This file was made with the Oak Hill Coding app. Gateway has not approved the app or this layout.</p><h2>Summary</h2>${grid}${out}${ST}${run}${EN}</html>`;
  saveFile(`evidence-level-${alv}-${nameOf(p).replace(/[^\p{L}\p{N}]+/gu, "-") || who}.html`, html, "text/html");
}
const b64 = async (d, type) => (await readUrl(new Blob([d], { type }))).split(",")[1] || "";
const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
const inLevel = (x) => x.sec === "file-" + alv || x.sec.startsWith(`a${alv}-`);
async function saveBackup() {
  const items = [];
  for (const x of aitems.filter(inLevel)) {
    const { id, who: w1, url, data, media, ...rest } = x;
    if (data) rest.data64 = await b64(data, x.type);
    if (media) rest.media = await Promise.all(media.map(async (m) => ({ name: m.name, type: m.type, data64: await b64(m.data, m.type) })));
    items.push(rest);
  }
  saveFile(`backup-level-${alv}-${nameOf(person(who)).replace(/[^\p{L}\p{N}]+/gu, "-") || who}.json`, JSON.stringify({ kind: "oakhill-award-backup", lv: alv, name: nameOf(person(who)), at: Date.now(), award: A, site: ls("oakhill-site-" + alv + "-" + who), items }), "application/json");
  awSay("Saved in Downloads. Keep it private: it has a name, voice and pictures in it.");
}
/* read a backup, keeping only what the app expects */
function readBackup(text) {
  try {
    const b = JSON.parse(text),
      s = (x, n = 5000) => (typeof x === "string" ? x.slice(0, n) : ""),
      num = (x) => (Number.isFinite(+x) ? +x : 0),
      type = (x) => (/^(image\/(png|jpeg|gif|webp)|(audio|video)\/[\w.+-]+(;\s*codecs=[\w.,"-]+)?)$/.test(x) ? x : "application/octet-stream"),
      name = (x) => (/^(images|media)\/[a-z0-9-]+\.[a-z0-9]{1,5}$/.test(x) ? x : null),
      file = (f) => ({ n: s(f.n, 60), t: s(f.t, 300000) }),
      okf = (f) => /^([a-z0-9-]+\.html|style\.css|script\.js)$/.test(f.n);
    if (b.kind !== "oakhill-award-backup" || ![1, 2].includes(b.lv)) return null;
    const lv = b.lv,
      f = {},
      src = b.award?.f || {};
    for (const id in TOOLS) {
      const t = TOOLS[id],
        d = src[id];
      if (!d) continue;
      if (t.k === "fields") f[id] = Object.fromEntries(t.f.map(([k]) => [k, s(d[k])]));
      if (t.k === "table" && Array.isArray(d)) f[id] = d.slice(0, 80).map((r) => Object.fromEntries(t.cols.map(([k]) => [k, s(r?.[k])])));
      if (t.k === "map" && Array.isArray(d)) f[id] = d.slice(0, 20).map((x) => ({ t: s(x.t, 200), on: s(x.on), up: s(x.up, 200) }));
      if (t.k === "mind" && Array.isArray(d)) f[id] = d.slice(0, 80).map((x) => s(x, 40));
      if (t.k === "mood") f[id] = { c: Array.from({ length: 5 }, (x, i) => (/^#[0-9a-f]{6}$/i.test(d.c?.[i]?.h) ? { h: d.c[i].h, j: s(d.c[i].j, 20) } : null)), head: s(d.head, 40), body: s(d.body, 40), feel: s(d.feel) };
      if (t.k === "wire" && Array.isArray(d)) f[id] = d.slice(0, 20).map((x) => ({ p: s(x.p, 200), dev: x.dev === "Phone" ? "Phone" : "Computer", note: s(x.note), b: (x.b || []).slice(0, 60).map((y) => ({ k: s(y.k, 20), t: s(y.t, 60), x: num(y.x), y: num(y.y), w: num(y.w), h: num(y.h) })) }));
    }
    const aw = { f, ready: {}, marks: {}, at: {}, typed: {} };
    for (const { id: c } of AWARDS[lv].c) {
      const m = b.award?.marks?.[c],
        ty1 = b.award?.typed?.[c];
      if (b.award?.ready?.[c]?.at) aw.ready[c] = { at: num(b.award.ready[c].at) };
      if (b.award?.at?.[c]) aw.at[c] = num(b.award.at[c]);
      if (ty1) aw.typed[c] = { by: s(ty1.by, 40), at: num(ty1.at) };
      if (m && ["met", "not"].includes(m.d)) aw.marks[c] = { d: m.d, by: s(m.by, 40), who: s(m.who, 10), at: num(m.at), how: s(m.how, 60), saw: s(m.saw), note: s(m.note, 300), ...(m.iqa ? { iqa: { by: s(m.iqa.by, 40), ok: !!m.iqa.ok, at: num(m.iqa.at), note: s(m.iqa.note, 300) } } : {}) };
    }
    const items = [];
    for (const x of b.items || []) {
      if (!(x.sec === "file-" + lv || AWARDS[lv].c.some((c) => secOf(lv, c.id) === x.sec))) continue;
      const o = { sec: x.sec, at: num(x.at), by: s(x.by, 40), kind: x.kind };
      if (x.kind === "note") o.text = s(x.text);
      else if (x.kind === "voice" || x.kind === "pic") Object.assign(o, { type: type(x.type), data: un64(x.data64) });
      else if (x.kind === "file" && name(x.name)) Object.assign(o, { name: x.name, type: type(x.type), data: un64(x.data64), w: num(x.w), h: num(x.h), was: num(x.was) });
      else if (x.kind === "site") Object.assign(o, { title: s(x.title, 100), files: (x.files || []).map(file).filter(okf), media: (x.media || []).filter((m) => name(m.name)).map((m) => ({ name: m.name, type: type(m.type), data: un64(m.data64) })) });
      else continue;
      items.push(o);
    }
    const files = (b.site?.files || []).map(file).filter(okf);
    return { lv, name: s(b.name, 40), at: num(b.at), aw, items, site: files.some((x) => x.n === "index.html") && files.some((x) => x.n === "style.css") && files.some((x) => x.n === "script.js") ? { files } : null };
  } catch (e) {
    return null;
  }
}
async function openBackup(file) {
  const b = readBackup(await file.text());
  if (!b) return awSay("That is not a backup from My award. Look for a file that starts with “backup-level”.");
  if (b.lv !== alv) return awSay(`That backup is for Level ${b.lv}. This student is working on Level ${alv}.`);
  if (!confirm(`This backup is from ${b.name || "a student"}, saved on ${longDay(b.at)}. It will replace the award evidence and website here, for ${nameOf(person(who))}. Open it?`)) return;
  const old = awOf(who, alv);
  // only a teacher can bring marks in from a file
  if (!teacherIn()) b.aw.marks = old.marks;
  const gone = aitems.filter(inLevel).map((x) => x.id);
  try {
    for (const x of b.items) await db.add({ ...x, who });
    for (const i of gone) await db.del(i);
  } catch (e) {
    return awSay("The backup could not be opened. This computer may be full.");
  }
  store(awKey(who, alv), b.aw);
  if (b.site) store("oakhill-site-" + alv + "-" + who, b.site);
  await awardPage("award", "The backup is open.");
}

/* ---------- My class: progress, levels and topics ---------- */
const READY = [
  ["centre", "Gateway has recognised the school as a centre."],
  ["appr", "Gateway has approved the school for each award."],
  ["ages", "Every student is 14 or over before you register them, and Gateway has agreed your age group."],
  ["staff", "The people who mark, and the person who does the second check, have the right qualifications and experience."],
  ["evid", "Gateway accepts voice recordings and teacher notes as evidence."],
  ["help", "Access arrangements are recorded for students who need them."],
  ["dates", "You have the price, and the last dates to register and to claim certificates."],
  ["web", "The school has agreed where websites will be published, and who can see them."],
  ["perm", "You have permission for photos, recordings and films of students."],
];
async function awardClass() {
  const list = ACC.people.filter((p) => p.role === "s"),
    ok = ls("oakhill-gateway") || {},
    all = {};
  $("#cbody").innerHTML = "<p>Opening…</p>";
  for (const p of list) {
    try {
      all[p.id] = await db.of(p.id);
    } catch (e) {
      all[p.id] = [];
    }
  }
  if (ctab !== "aw" || !teacherIn() || $("#class").hidden) return;
  const tab1 = (lv) => {
    const ps = list.filter((p) => levelOf(p.id) === lv),
      w = AWARDS[lv];
    return `<h2 style="margin-top:36px">Level ${lv}: ${E(w.name.replace(/^Level \d /, ""))}</h2><p>${w.no}. Press a box to open the evidence.</p>${ps.length ? `<div class="ctable aw"><table><thead><tr><th>Student</th><th>Working towards</th>${w.c.map((c) => `<th title="${E(c.t)}">${c.id}</th>`).join("")}</tr></thead><tbody>${ps
      .map((p) => {
        const x = awOf(p.id, lv);
        return `<tr><td>${p.pic} ${E(nameOf(p))}<br><small>Year ${p.y}</small></td><td><select data-level="${p.id}" aria-label="Level for ${E(nameOf(p))}"><option value="1" ${lv === 1 ? "selected" : ""}>Level 1</option><option value="2" ${lv === 2 ? "selected" : ""}>Level 2</option></select></td>${w.c.map((c) => { const s = statOf(x, lv, c.id, all[p.id]); return `<td><button type="button" class="st p-${s}" data-openaw="${p.id}" data-c="${c.id}" aria-label="${E(nameOf(p))}, ${c.id}, ${STAT[s]}">${{ none: "–", some: "Started", ready: "Mark", redo: "Redo", old: "Check", met: "✓ Met" }[s]}</button></td>`; }).join("")}</tr>`;
      })
      .join("")}</tbody></table></div>` : "<p><i>No students are working towards this level.</i></p>"}`;
  };
  const topics = (lv) =>
    `<details><summary>Level ${lv}: every topic, and the lessons that teach it</summary>${AWARDS[lv].c.map((c) => `<h3>${c.id} ${E(c.t)}</h3><table class="vt"><tr><th>Topic in the specification</th><th>Lessons</th></tr>${c.cov.map(([t, n]) => `<tr><td>${E(t)}</td><td>${n.map((i) => `${i}. ${E(UNITS[AWARDS[lv].unit].L[i - 1].t)}`).join("<br>")}</td></tr>`).join("")}</table>`).join("")}</details>`;
  $("#cbody").innerHTML = `<p>This shows evidence on <b>this computer</b>. To mark work from another computer, save a backup there and open it here, or sign in there.</p>${tab1(1)}${tab1(2)}<p class="small">“Mark” means the student says it is ready. “Check” means the evidence changed after you marked it.</p>
<h2 style="margin-top:36px">Before you register students</h2><p>The app can’t check these. Ask Gateway, and tick them off here.</p>${READY.map(([k, t]) => `<label class="tickl"><input type="checkbox" data-gw="${k}" ${ok[k] ? "checked" : ""}> ${E(t)}</label>`).join("")}
<h2 style="margin-top:36px">What the lessons cover</h2><p>This comes from Gateway’s specification, version 1.1 (February 2023). Check that it is still the newest one.</p>${topics(1)}${topics(2)}`;
}

/* ---------- events ---------- */
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || !me || $("#award").hidden || !A) return;
  const d = b.dataset;
  if (b.id === "awfile") {
    awSay("Making the file…");
    try {
      await evidenceFile();
      awSay("Saved in Downloads. Keep it private: it has a name, voice and pictures in it.");
    } catch (x) {
      awSay("The file could not be saved. Try again.");
    }
  }
  if (b.id === "awback") saveBackup().catch(() => awSay("The backup could not be saved. Try again."));
  if (b.id === "awopen") $("#awbackf").click();
  if (b.id === "scribe") {
    scribe = true;
    critPage("", true);
  }
  if (b.id === "unready") {
    delete A.ready[ac];
    saveAw();
    critPage("", true);
  }
  if (b.id === "unmark" && peeking() && confirm("Take this mark away?")) {
    delete A.marks[ac];
    saveAw();
    critPage("", true);
  }
  if (!canType()) return;
  if (d.start) {
    const [k, i, id] = d.start.split(":"),
      now = sheet(id);
    if (Object.values(now).some(filled) && !confirm("This will change the words that are here now. Carry on?")) return;
    A.f[id] = { ...now, ...(k === "ideas" ? IDEAS : BRIEFS)[+i][2] };
    sheetSaved(id);
    redraw(id);
  }
  if (d.rowadd) {
    sheet(d.rowadd).push(d.rowadd === "map" ? { t: "", on: "" } : {});
    sheetSaved(d.rowadd);
    redraw(d.rowadd);
    $$(`#tool-${d.rowadd} fieldset`).at(-1).querySelector("textarea, select").focus();
  }
  if (d.rowdel) {
    const [id, i] = d.rowdel.split("|");
    if (rowUsed(sheet(id)[+i]) && !confirm("Take this out? This cannot be undone.")) return;
    sheet(id).splice(+i, 1);
    wsel = -1;
    sheetSaved(id);
    redraw(id);
  }
  if (d.tests) {
    const t = (A.f.tests = sheet("tests").filter(rowUsed));
    for (const [what, should] of [...STARTTESTS, ...(alv === 2 ? STARTTESTS2 : [])]) if (!t.some((x) => x.what === what)) t.push({ what, should, ok: "Not tested yet" });
    sheetSaved("tests");
    redraw("tests");
  }
  if (d.minddel) {
    sheet("mind").splice(+d.minddel, 1);
    sheetSaved("mind");
    redraw("mind");
  }
  if (d.wireadd) {
    const w = sheet("wire"),
      next = (A.f.map || []).map((x) => x.t).find((t) => filled(t) && !w.some((x) => x.p === t));
    w.push({ p: next || (w.length ? "" : "Home"), dev: "Computer", note: "", b: [] });
    wnum = w.length - 1;
    wsel = -1;
    sheetSaved("wire");
    redraw("wire");
  }
  if (d.wireopen) {
    wnum = +d.wireopen;
    wsel = -1;
    redraw("wire");
  }
  if (d.boxadd) {
    const [k, w, h] = BOXES[+d.boxadd],
      list = wireNow().b,
      y = Math.min(100 - h, k === "Footer" ? 100 - h : list.filter((x) => x.k !== "Footer").reduce((a, x) => Math.max(a, x.y + x.h), 0));
    list.push({ k, t: k, x: 0, y, w, h });
    wsel = list.length - 1;
    sheetSaved("wire");
    redraw("wire");
  }
  if (d.boxdel && wsel >= 0) {
    wireNow().b.splice(wsel, 1);
    wsel = -1;
    sheetSaved("wire");
    redraw("wire");
  }
});
function sheetInput(e) {
  const d = e.target.dataset;
  if (!me || $("#award").hidden || !A || !canType()) return;
  if (d.f) {
    const p = d.f.split("|"),
      x = sheet(p[0]);
    if (p.length === 2) x[p[1]] = e.target.value;
    else {
      const old = x[+p[1]].t;
      x[+p[1]][p[2]] = e.target.value;
      // pages under a page keep their place when its name changes
      if (p[0] === "map" && p[2] === "t") x.forEach((y) => filled(old) && y.up === old && (y.up = e.target.value));
    }
    sheetSaved(p[0]);
    if (p[0] === "map") $("#maptree").innerHTML = mapTree(x);
    if (p[0] === "mood") $("#moods").innerHTML = moodView(x);
    if (e.type === "change" && p[0] === "wire" && p[2] === "dev") redraw("wire");
  }
  if (d.mood) {
    const m = sheet("mood"),
      i = +d.mood;
    m.c ||= [];
    m.c[i] = { j: "For…", ...m.c[i], h: e.target.value };
    e.target.parentElement.querySelector("code").textContent = e.target.value;
    sheetSaved("mood");
    $("#moods").innerHTML = moodView(m);
  }
  if (d.moodjob) {
    const m = sheet("mood"),
      i = +d.moodjob;
    m.c ||= [];
    m.c[i] = { h: "#ffffff", ...m.c[i], j: e.target.value };
    e.target.parentElement.querySelector("code").textContent = m.c[i].h;
    sheetSaved("mood");
    $("#moods").innerHTML = moodView(m);
  }
  if (e.target.id === "boxt" && wsel >= 0) {
    const b = wireNow().b[wsel],
      el = $(`#wire [data-b="${wsel}"]`);
    b.t = e.target.value;
    el.firstChild.nodeType === 3 ? (el.firstChild.data = b.t || b.k) : el.prepend(b.t || b.k);
    sheetSaved("wire");
  }
}
document.addEventListener("input", sheetInput);
document.addEventListener("change", (e) => {
  if (!me) return;
  if (e.target.id === "awbackf") {
    const f = e.target.files[0];
    e.target.value = "";
    if (f) openBackup(f);
    return;
  }
  if (teacherIn() && e.target.dataset.level) {
    store("oakhill-level-" + e.target.dataset.level, +e.target.value);
    awardClass();
    return;
  }
  if (teacherIn() && e.target.dataset.gw) {
    const ok = ls("oakhill-gateway") || {};
    ok[e.target.dataset.gw] = e.target.checked;
    store("oakhill-gateway", ok);
    return;
  }
  if (e.target.localName === "select") sheetInput(e);
});
document.addEventListener("submit", (e) => {
  if (!me || $("#award").hidden || !A) return;
  const t = e.target,
    val = e.submitter?.value;
  if (t.id === "mindform" && canType()) {
    const v = $("#mindw").value.trim();
    if (!v) return;
    sheet("mind").push(v);
    sheetSaved("mind");
    redraw("mind");
    $("#mindw").focus();
  }
  if (t.id === "readyform" && !peeking()) {
    if (statOf(A, alv, ac, aitems) === "none") return awSay("Add some evidence first.");
    A.ready[ac] = { at: Date.now() };
    saveAw();
    critPage("", true);
    awSay("Well done! Your teacher will look at it.");
    scrollTo(0, 0);
  }
  if (!peeking()) return;
  if (t.id === "markform" && ["met", "not"].includes(val)) {
    A.marks[ac] = { d: val, how: $("#mhow").value, saw: $("#msaw").value.trim(), note: $("#mnote").value.trim(), by: me.name, who: me.id, at: Date.now() };
    saveAw();
    critPage("", true);
    awSay(val === "met" ? "Marked as met." : "Marked as not yet. The student will see your message.");
    scrollTo(0, 0);
  }
  if (t.id === "iqaform" && A.marks[ac] && A.marks[ac].who !== me.id) {
    A.marks[ac].iqa = { ok: val === "yes", by: me.name, note: $("#inote").value.trim(), at: Date.now() };
    saveAw();
    critPage("", true);
    awSay("Your check is saved.");
  }
});
