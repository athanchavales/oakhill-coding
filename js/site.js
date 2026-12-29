/* My website: each student's own real website, with pages, a style sheet, a script and media.
   Code is kept in localStorage. Pictures and media are kept in the browser's database, with the portfolio. */
const siteKey = () => "oakhill-site-" + levelOf(who) + "-" + who;
const HEADCODE = (t) =>
  `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width">\n  <title>${t}</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n\n\n</body>\n</html>\n`;
const newSite = () => ({
  files: [
    { n: "index.html", t: HEADCODE("My website") },
    { n: "style.css", t: "body {\n  font-family: Verdana;\n}\n" },
    { n: "script.js", t: "" },
  ],
});
let W = null, // the open website
  wf = "index.html", // the open file
  wmedia = [], // pictures and media, from the database
  wsize = "full",
  wundo = [],
  wtype = 0,
  wdeb = 0,
  wpage = "index.html"; // the page in the preview
const wfile = (n) => W.files.find((f) => f.n === n);
const isPage = (n) => n.endsWith(".html");
const siteStore = () => store(siteKey(), W);
const mediaSec = () => "file-" + levelOf(who);
const kb = (n) => (n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1e3)) + " KB");
const readUrl = (b) =>
  new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(b);
  });
async function loadMedia() {
  const all = (await db.of(who)).filter((x) => x.sec === mediaSec());
  for (const x of all) x.url = await readUrl(new Blob([x.data], { type: x.type }));
  return all;
}

/* ---------- turn the files into one page that can run in a preview ---------- */
const SITEGUARD =
  'addEventListener("click",(e)=>{const a=e.target.closest&&e.target.closest("a,area");if(!a||e.defaultPrevented)return;const h=a.getAttribute("href")||"";if(h.startsWith("#"))return;e.preventDefault();parent.postMessage({sitego:h},"*")});addEventListener("submit",(e)=>{if(e.defaultPrevented)return;e.preventDefault();parent.postMessage({sitego:"form:"},"*")});';
function buildPage(files, media, name) {
  const f = files.find((x) => x.n === name);
  if (!f) return "<p style='font:20px Verdana;padding:20px'>This page was not found.</p>";
  const get = (n) => files.find((x) => x.n === n)?.t,
    swap = (s) => {
      for (const m of media) s = s.replace(new RegExp(`(["'(]\\s*)(?:\\./)?${rx(m.name)}(\\s*["')])`, "g"), (x, a, b) => a + m.url + b);
      return s;
    };
  let t = f.t.replace(/<link\b[^>]*href=["']([^"']+)["'][^>]*>/gi, (x, n) => (/stylesheet/i.test(x) && get(n) != null ? `<style>${swap(get(n)).replace(/<\/style/gi, "")}</style>` : /^https?:/.test(n) ? "" : x));
  t = t.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (x, n) => (get(n) != null ? `${ST}${swap(get(n)).replace(/<\/script/gi, "<\\/script")}${EN}` : x));
  t = swap(t);
  const g = ST + SITEGUARD + EN;
  return /<head[^>]*>/i.test(t) ? t.replace(/<head[^>]*>/i, (x) => x + g) : g + t;
}

/* ---------- the page ---------- */
const ADD = [
  ["Header", "<header>\n  <h1>Name of my website</h1>\n</header>"],
  ["Main part", "<main>\n</main>"],
  ["Footer", "<footer>\n  <p>Made by me.</p>\n</footer>"],
  ["Menu", () => `<nav>\n${W.files.filter((f) => isPage(f.n)).map((f) => `  <a href="${f.n}">${f.n === "index.html" ? "Home" : titleOf(f.n)}</a>`).join("\n")}\n</nav>`],
  ["Heading", "<h2>My heading</h2>"],
  ["Paragraph", "<p>My words.</p>"],
  ["Bold words", "<strong>important</strong>"],
  ["List", "<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>"],
  ["Link", '<a href="index.html">Home</a>'],
  ["Email link", '<a href="mailto:name@example.com">Email us</a>'],
  ["Back to top", '<a href="#top">Back to top</a>', 'Give the header a name tag too: <header id="top">'],
  ["Breadcrumbs", '<p><a href="index.html">Home</a> / This page</p>'],
  ["Button", "<button>Press me</button>"],
  ["Rollover", '<img src="images/one.jpg" alt="" onmouseover="this.src=\'images/two.jpg\'" onmouseout="this.src=\'images/one.jpg\'">', "Change one.jpg and two.jpg to your own pictures."],
  ["Hotspot", '<img src="images/map.jpg" alt="" usemap="#spots">\n<map name="spots">\n  <area shape="circle" coords="100,100,50" href="index.html" alt="Home">\n</map>', "The numbers are: across, down and how big."],
  ["Form", '<form>\n  <label for="name">Name</label>\n  <input id="name" required>\n  <label for="message">Message</label>\n  <textarea id="message"></textarea>\n  <button>Send</button>\n</form>'],
  ["Video", '<video src="media/film.mp4" controls></video>', "Change film.mp4 to your own film."],
  ["Sound", '<audio src="media/sound.mp3" controls></audio>', "Change sound.mp3 to your own sound."],
];
const ADD2 = [
  ["Join the script", '<script src="script.js"></' + "script>", "Put it just before </body>, on every page that needs it."],
  ["Section", "<section>\n  <h2>My heading</h2>\n</section>"],
  ["For search engines", '<meta name="description" content="What this page is about">', "Put it inside head."],
];
const ADDC = [
  ["Words and letters", "body {\n  font-family: Verdana;\n  line-height: 1.6;\n}"],
  ["Header colours", "header {\n  background: darkgreen;\n  color: white;\n  padding: 20px;\n}"],
  ["Menu in a line", "nav {\n  display: flex;\n  gap: 20px;\n}\nnav a {\n  color: white;\n}"],
  ["Pictures fit", "img {\n  max-width: 100%;\n}"],
  ["Rollover", "img:hover {\n  scale: 1.1;\n}"],
  ["Two columns", "main {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 24px;\n}"],
  ["Fit a phone", "@media (max-width: 600px) {\n  main {\n    grid-template-columns: 1fr;\n  }\n}"],
];
const ADDJ = [
  ["Find something", 'const thanks = document.querySelector("#thanks");'],
  ["Answer a form", 'const form = document.querySelector("form");\n\nfunction sayThanks(event) {\n  event.preventDefault();\n  thanks.textContent = "Thank you!";\n}\nform.onsubmit = sayThanks;'],
  ["When it is pressed", 'const button = document.querySelector("button");\n\nfunction pressed() {\n  document.body.style.background = "gold";\n}\nbutton.onclick = pressed;'],
];
const titleOf = (n) => {
  const s = n.replace(".html", "").replace(/-/g, " ");
  return s[0].toUpperCase() + s.slice(1);
};
const addList = () => (isPage(wf) ? [...ADD, ...(levelOf(who) === 2 ? ADD2 : [])] : wf.endsWith(".css") ? ADDC : ADDJ);
async function sitePage() {
  const id = who,
    lv = levelOf(who);
  W = ls(siteKey());
  if (!W?.files?.length) W = newSite();
  wf = wpage = "index.html";
  wundo = [];
  $("#sitebody").innerHTML = "<p>Opening your website…</p>";
  try {
    wmedia = await loadMedia();
  } catch (e) {
    wmedia = [];
  }
  if (who !== id || $("#site").hidden) return;
  $("#sitetop").innerHTML = `<div class="top"><h1>${peeking() ? E(nameOf(person(who))) + "’s website" : "My website"}</h1><a class="btn" href="#award">My award</a></div>`;
  $("#sitebody").innerHTML = `<div class="sitebar row"><button type="button" class="go" data-ws="check">Check my website</button><button type="button" data-ws="keep">Add my website to my evidence</button><button type="button" data-ws="zip">Save my website as a zip file</button>${lv === 2 ? '<button type="button" data-ws="practise">Practise uploading</button>' : ""}</div>
<p id="wmsg" class="like" role="status" hidden></p><div id="wpanel"></div>
<div class="siteg"><div class="sitef"><h2>Pages and files</h2><div id="wfiles"></div></div>
<div class="sitee"><h2 id="wname"></h2><div id="wnote"></div><div class="ed"><pre id="wpaint" aria-hidden="true"></pre><textarea id="wsrc" aria-label="Your code" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off"></textarea></div><div class="keys" aria-label="Code keys">${["<", ">", "/", '"', "=", "{", "}", "(", ")", ";", "#"].map((k) => `<button type="button" data-wkey="${E(k)}">${E(k)}</button>`).join("")}</div><div class="row tools"><button type="button" data-ws="undo">Undo</button><button type="button" data-ws="spell">Read my words aloud</button></div><details class="wadd" open><summary>${lv === 1 ? "Add to my page" : "Show me the code"}</summary><div id="wadd"></div><div id="wcode"></div></details></div>
<div class="sitev"><h2>What it looks like</h2><div class="row wsizes" role="group" aria-label="Screen size">${[["full", "Computer"], ["768", "Tablet"], ["375", "Phone"]].map(([k, n]) => `<button type="button" data-wsize="${k}">${n}</button>`).join("")}</div><p id="wwhere"></p><div class="wframe"><iframe id="wview" title="Your website" sandbox="allow-scripts allow-forms"></iframe></div></div></div>`;
  drawFiles();
  openFile("index.html");
}
function tellSite(t) {
  const m = $("#wmsg");
  if (!m) return;
  m.hidden = !t;
  m.textContent = t || "";
}
function drawFiles() {
  $("#wfiles").innerHTML = `<ul class="wl">${W.files.map((f) => `<li><button type="button" data-wopen="${E(f.n)}" class="${f.n === wf ? "go" : ""}" ${f.n === wf ? 'aria-current="true"' : ""}>${isPage(f.n) ? "📄" : f.n.endsWith(".css") ? "🎨" : "⚙️"} ${E(f.n)}</button></li>`).join("")}</ul>
<div class="row"><button type="button" data-ws="new">New page</button>${isPage(wf) && wf !== "index.html" ? '<button type="button" data-ws="rename">Change name</button><button type="button" data-ws="del">Delete page</button>' : ""}</div><div id="wform"></div>
<h3 style="margin-top:28px">Pictures and media</h3><ul class="wm">${wmedia.map((m) => `<li>${m.type.startsWith("image/") ? `<img src="${m.url}" alt="">` : `<span class="big">${m.type.startsWith("audio/") ? "🔊" : "🎬"}</span>`}<div><b>${E(m.name)}</b><br><small>${m.was && m.was !== m.data.byteLength ? `${kb(m.was)}, now ${kb(m.data.byteLength)}` : kb(m.data.byteLength)}${m.w ? `, ${m.w} wide` : ""}</small><div class="row">${isPage(wf) ? `<button type="button" data-wput="${m.id}">${levelOf(who) === 1 ? "Put it in" : "Show the code"}</button>` : ""}${m.type.startsWith("image/") ? `<button type="button" data-wcrop="${m.id}">Change size</button>` : ""}<button type="button" data-wdrop="${m.id}">Delete</button></div></div></li>`).join("")}</ul><button type="button" data-ws="media">Add pictures or media</button><p class="small">Only add things that you made, or that you may use.</p>`;
}
function openFile(n) {
  wf = n;
  wundo = [];
  wtype = 0;
  if (isPage(n)) wpage = n;
  drawFiles();
  $("#wname").textContent = n;
  $("#wnote").innerHTML = "";
  $("#wsrc").value = wfile(n).t;
  delete $("#wsrc").dataset.used;
  $("#wcode").innerHTML = "";
  $("#wadd").innerHTML = `<div class="row">${addList().map((x, i) => `<button type="button" data-wadd="${i}">${E(x[0])}</button>`).join("")}</div>`;
  paintSite();
  runSite();
}
function paintSite() {
  $("#wpaint").innerHTML = paint(wfile(wf).t, isPage(wf) ? "h" : wf.endsWith(".css") ? "c" : "j");
}
function runSite() {
  const v = $("#wview");
  if (!v) return;
  if (!wfile(wpage)) wpage = "index.html";
  v.srcdoc = buildPage(W.files, wmedia, wpage);
  $("#wwhere").innerHTML = `You are looking at <b>${E(wpage)}</b>`;
  $$("[data-wsize]").forEach((b) => {
    b.classList.toggle("go", b.dataset.wsize === wsize);
    b.setAttribute("aria-pressed", b.dataset.wsize === wsize);
  });
  v.style.width = wsize === "full" ? "100%" : wsize + "px";
  // the computer view is drawn wide, then made smaller to fit
  const box = v.parentElement.clientWidth || 600,
    w = wsize === "full" ? 1100 : +wsize,
    z = Math.min(1, box / w);
  v.style.width = w + "px";
  v.style.height = 640 / z + "px";
  v.style.transform = `scale(${z})`;
}
const setSite = (t) => {
  wfile(wf).t = t;
  W.at = Date.now();
  if (!siteStore()) tellSite("This computer is full, so your website is not saving. Ask your teacher.");
};
function typedSite() {
  const s = $("#wsrc"),
    a = s.selectionStart,
    v = s.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  if (v !== s.value) {
    s.value = v;
    s.setSelectionRange(a, a);
  }
  if (!wtype) keepUndo();
  clearTimeout(wtype);
  wtype = setTimeout(() => (wtype = 0), 1500);
  setSite(v);
  paintSite();
  clearTimeout(wdeb);
  wdeb = setTimeout(runSite, 500);
}
function keepUndo() {
  wundo.push(wfile(wf).t);
  if (wundo.length > 60) wundo.shift();
}
/* put code where the cursor is, lined up with the line it is on */
function putIn(code) {
  const s = $("#wsrc");
  keepUndo();
  let p = s.selectionStart;
  // before the student has clicked in the code, use the empty space in body
  if (isPage(wf) && (!s.dataset.used || p < s.value.search(/<body/i))) {
    const end = (tag) => s.value.lastIndexOf("</" + tag + ">"),
      into = /^<(header|main|footer)/.test(code) ? "body" : /^<nav/.test(code) && end("header") > 0 ? "header" : end("main") > 0 ? "main" : "body",
      at = end(into);
    p = at < 0 ? s.value.length : into === "body" ? Math.max(0, at - 1) : s.value.lastIndexOf("\n", at);
    if (p < 0) p = at;
    // put it on its own line, one step further in than the part it goes inside
    if (into !== "body" && at >= 0) {
      const sp = s.value.slice(p + 1, at),
        text = "\n" + (sp + "  " + code.replace(/\n/g, "\n" + sp + "  "));
      s.value = s.value.slice(0, p) + text + s.value.slice(p);
      setSite(s.value);
      paintSite();
      runSite();
      s.focus();
      s.setSelectionRange(p + text.length, p + text.length);
      return;
    }
  }
  if (!isPage(wf) && !s.dataset.used) p = s.value.length;
  const pre = s.value.slice(0, p).split("\n").pop(),
    pad = pre.match(/^\s*/)[0];
  const text = (pre.trim() ? "\n" + pad : "") + code.replace(/\n/g, "\n" + pad) + (s.value[p] === "\n" ? "" : "\n");
  s.value = s.value.slice(0, p) + text + s.value.slice(p);
  setSite(s.value);
  paintSite();
  runSite();
  s.focus();
  s.setSelectionRange(p + text.length, p + text.length);
}
function showCode(code, tip = "") {
  if (levelOf(who) === 1) {
    putIn(code);
    tellSite(tip ? "Added. " + tip : "");
    return;
  }
  $("#wcode").innerHTML = `<p>Type this yourself${tip ? ". " + E(tip) : ":"}</p><pre class="eg">${paint(code, isPage(wf) ? "h" : wf.endsWith(".css") ? "c" : "j").trimEnd()}</pre>`;
}
const cleanName = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);

/* ---------- pictures and media ---------- */
async function shrink(blob, max) {
  const b = await createImageBitmap(blob),
    k = Math.min(1, max / Math.max(b.width, b.height)),
    c1 = document.createElement("canvas");
  c1.width = Math.round(b.width * k);
  c1.height = Math.round(b.height * k);
  const x = c1.getContext("2d"),
    png = blob.type === "image/png" || blob.type === "image/webp" || blob.type === "image/svg+xml";
  if (!png) {
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c1.width, c1.height);
  }
  x.drawImage(b, 0, 0, c1.width, c1.height);
  let out = await new Promise((ok) => c1.toBlob(ok, png ? "image/png" : "image/jpeg", 0.84));
  return { out, w: c1.width, h: c1.height };
}
async function addMedia(list) {
  const note1 = [],
    id = who;
  for (const f of list) {
    const isPic = f.type.startsWith("image/"),
      av = /^(audio|video)\//.test(f.type);
    if (!isPic && !av) {
      note1.push(`${f.name} is not a picture, sound or video.`);
      continue;
    }
    if (av && f.size > 25e6) {
      note1.push(`${f.name} is too big. Make it shorter first. It must be less than 25 MB.`);
      continue;
    }
    try {
      let out = f,
        w = 0,
        h = 0,
        ext = f.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "");
      if (isPic && f.type !== "image/gif") {
        ({ out, w, h } = await shrink(f, 1400));
        ext = out.type === "image/png" ? "png" : "jpg";
      }
      const base = (isPic ? "images/" : "media/") + (cleanName(f.name.replace(/\.[^.]+$/, "")) || "file");
      let name = `${base}.${ext}`;
      for (let i = 2; wmedia.some((m) => m.name === name); i++) name = `${base}-${i}.${ext}`;
      const x = { who: id, sec: mediaSec(), kind: "file", at: Date.now(), name, type: out.type || f.type, data: await out.arrayBuffer(), w, h, was: f.size };
      x.id = await db.add(x);
      x.url = await readUrl(new Blob([x.data], { type: x.type }));
      wmedia.push(x);
      note1.push(isPic && f.size > x.data.byteLength * 1.1 ? `${name}: made smaller, from ${kb(f.size)} to ${kb(x.data.byteLength)}.` : `${name} is ready.`);
    } catch (e) {
      note1.push(`${f.name} did not open. Try a JPG or PNG picture.`);
    }
  }
  drawFiles();
  runSite();
  tellSite(note1.join(" "));
}
function cropBox(m) {
  $("#wpanel").innerHTML = `<div class="wbox"><div class="ask"><h2>Change ${E(m.name)}</h2></div><div class="cropw"><canvas id="cropc" aria-label="The picture, with a box to keep"></canvas></div><p>Move the sliders to cut off the edges.</p><div class="crops">${[["l", "Left"], ["r", "Right"], ["t", "Top"], ["b", "Bottom"]].map(([k, n]) => `<label>${n}<input type="range" min="0" max="45" value="0" data-crop="${k}"></label>`).join("")}<label>How wide?<select id="cropw">${[1200, 800, 400, 200].filter((x) => x <= m.w || x === 200).map((x) => `<option value="${x}">${x}</option>`).join("")}<option value="${m.w}" selected>${m.w} (no change)</option></select></label></div><div class="row"><button type="button" class="go" data-cropgo="${m.id}">Save the new picture</button><button type="button" data-ws="shut">Close</button></div></div>`;
  drawCrop(m);
}
async function drawCrop(m) {
  const c1 = $("#cropc");
  if (!c1) return;
  const img = await createImageBitmap(new Blob([m.data], { type: m.type })),
    k = Math.min(1, 560 / img.width);
  c1.width = img.width * k;
  c1.height = img.height * k;
  const g = (n) => +$(`[data-crop="${n}"]`).value / 100,
    x = c1.getContext("2d");
  x.drawImage(img, 0, 0, c1.width, c1.height);
  x.fillStyle = "#04140dbb";
  const L1 = g("l") * c1.width,
    R1 = g("r") * c1.width,
    T1 = g("t") * c1.height,
    B1 = g("b") * c1.height;
  x.fillRect(0, 0, L1, c1.height);
  x.fillRect(c1.width - R1, 0, R1, c1.height);
  x.fillRect(L1, 0, c1.width - L1 - R1, T1);
  x.fillRect(L1, c1.height - B1, c1.width - L1 - R1, B1);
}
async function saveCrop(m) {
  const img = await createImageBitmap(new Blob([m.data], { type: m.type })),
    g = (n) => +$(`[data-crop="${n}"]`).value / 100,
    sx = g("l") * img.width,
    sy = g("t") * img.height,
    sw = img.width * (1 - g("l") - g("r")),
    sh = img.height * (1 - g("t") - g("b")),
    w = Math.max(1, Math.round(Math.min(+$("#cropw").value, sw))),
    c1 = document.createElement("canvas");
  c1.width = w;
  c1.height = Math.max(1, Math.round((sh / sw) * w));
  c1.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c1.width, c1.height);
  const type = m.type === "image/jpeg" ? "image/jpeg" : "image/png",
    b = await new Promise((ok) => c1.toBlob(ok, type, 0.84)),
    { url, ...keep } = m,
    x = { ...keep, type, data: await b.arrayBuffer(), w: c1.width, h: c1.height };
  await db.run("readwrite", (s) => s.put(x));
  x.url = await readUrl(new Blob([x.data], { type }));
  wmedia = wmedia.map((y) => (y.id === m.id ? x : y));
  $("#wpanel").innerHTML = "";
  drawFiles();
  runSite();
  tellSite(`${m.name} is saved. It is now ${kb(x.data.byteLength)}.`);
}

/* ---------- check my website ---------- */
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
function tagBugs(t) {
  const out = [],
    open = [],
    s = t.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  for (const m of s.matchAll(/<(\/?)([a-z][a-z0-9]*)\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const n = m[2].toLowerCase();
    if (VOID.test(n)) continue;
    if (!m[1]) open.push(n);
    else if (open.at(-1) === n) open.pop();
    else if (open.includes(n)) {
      while (open.at(-1) !== n) out.push(`<${open.pop()}> is not closed.`);
      open.pop();
    } else out.push(`</${n}> has no opening tag.`);
  }
  open.forEach((n) => out.push(`<${n}> is not closed.`));
  return out;
}
function checkSite() {
  const bugs = [],
    good = [],
    lv = levelOf(who),
    pages = W.files.filter((f) => isPage(f.n)),
    names = [...W.files.map((f) => f.n), ...wmedia.map((m) => m.name)],
    css = W.files.find((f) => f.n === "style.css").t,
    js = W.files.find((f) => f.n === "script.js").t,
    all = pages.map((f) => f.t).join("\n");
  if (lv === 1 ? pages.length < 4 || pages.length > 5 : pages.length < 2)
    bugs.push(["Pages", lv === 1 ? `You have ${pages.length} page${pages.length > 1 ? "s" : ""}. The award asks for 4 or 5.` : "You only have one page. Make the pages in your site map."]);
  else good.push(`You have ${pages.length} pages.`);
  const missing = new Set();
  for (const f of pages) {
    const d = new DOMParser().parseFromString(f.t, "text/html"),
      b = (x) => bugs.push([f.n, x]);
    if (!/^\s*<!doctype html>/i.test(f.t)) b("The first line should be <!DOCTYPE html>.");
    if (!d.documentElement.getAttribute("lang")) b('The html tag needs lang="en".');
    if (!d.title.trim()) b("The page needs a title in the head.");
    else if (d.title === "My website" && pages.length > 1 && f.n !== "index.html") b("Give this page its own title.");
    tagBugs(f.t).forEach(b);
    const h1 = d.querySelectorAll("h1").length;
    if (h1 !== 1) b(h1 ? "There should be only one h1." : "There is no main heading (h1).");
    for (const p of ["header", "main", "footer"]) if (!d.querySelector(p)) b(`There is no ${p}.`);
    if (pages.length > 1 && !d.querySelector("nav a")) b("There is no menu (nav) with links.");
    if (!d.querySelector('link[href="style.css"]')) b("It is not joined to style.css.");
    d.querySelectorAll("img, area").forEach((x) => {
      if (/^say what is in the picture$/i.test(x.getAttribute("alt")?.trim())) return b("Change the alt words, so they say what is in the picture.");
      if (!x.getAttribute("alt")?.trim()) b(`${x.localName === "img" ? "A picture" : "A hotspot"} has no alt words: ${x.getAttribute("src") || x.getAttribute("href") || ""}`);
    });
    d.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]), textarea, select").forEach((x) => {
      if (!x.closest("label") && !(x.id && d.querySelector(`label[for="${CSS.escape(x.id)}"]`)) && !x.getAttribute("aria-label")) b("A box in the form has no label.");
    });
    if (/Name of my website|My heading|My words\.|Press me/.test(d.body.textContent)) b("Change the ready-made words to your own.");
    const ids = [...d.querySelectorAll("[id]")].map((x) => x.id);
    new Set(ids.filter((x, i) => ids.indexOf(x) !== i)).forEach((x) => b(`Two things have the same id: ${x}`));
    d.querySelectorAll("[href], [src]").forEach((x) => {
      const u = (x.getAttribute("href") ?? x.getAttribute("src")).trim().replace(/^\.\//, "");
      if (!u) return b("There is a link with nothing in it.");
      if (/^(https?:|mailto:|tel:|data:)/i.test(u)) return;
      const [file, tag] = u.split("#");
      if (file && !names.includes(file)) {
        const near = names.find((n) => n.toLowerCase() === file.toLowerCase());
        missing.add(file);
        return b(near ? `“${file}” should be “${near}”. Capital letters matter.` : `“${file}” is not in your files.`);
      }
      const to = file && isPage(file) ? new DOMParser().parseFromString(wfile(file)?.t || "", "text/html") : file ? null : d;
      if (tag && to && !to.getElementById(tag)) b(`#${tag} does not match any id.`);
    });
  }
  const o = (css.match(/{/g) || []).length,
    c1 = (css.match(/}/g) || []).length;
  if (o !== c1) bugs.push(["style.css", `Count the brackets. There are ${o} { and ${c1} }.`]);
  if (js.trim()) {
    try {
      new Function(js);
    } catch (e) {
      bugs.push(["script.js", "Something needs fixing. Check your brackets, speech marks and spelling."]);
    }
    if (!/src=["']script\.js/.test(all)) bugs.push(["script.js", "No page is joined to script.js yet."]);
  }
  wmedia.filter((m) => m.data.byteLength > 1e6).forEach((m) => bugs.push([m.name, `This is a big file (${kb(m.data.byteLength)}). It may be slow to open.`]));
  if (!missing.size) good.push("No missing files.");
  const want = lv === 1 ? [[/href=["']#/, "a back to top link"], [/<(button|area)\b|onmouseover/i, "a button, hotspot or rollover", css.includes(":hover")], [/href=["']mailto:/, "an email link"]] : [[/<form\b/i, "a form"], [/<(video|audio)\b/i, "a film, sound or animation", css.includes("@keyframes")], [/onmouseover/, "a rollover", css.includes(":hover")], [/$^/, "a layout for phones (@media)", css.includes("@media")], [/$^/, "some JavaScript", !!js.trim()]];
  const more = want.filter(([r, , y]) => !r.test(all) && !y).map((x) => x[1]);
  if (!bugs.length) good.push("No mistakes found in the code.");
  return { bugs, good, more };
}
function checkPanel() {
  const r = checkSite();
  $("#wpanel").innerHTML = `<div class="wbox" id="wcheck" tabindex="-1"><h2>${r.bugs.length ? `${r.bugs.length} thing${r.bugs.length > 1 ? "s" : ""} to fix` : "It looks good!"}</h2>${r.bugs.length ? `<ul>${r.bugs.map(([f, t]) => `<li><b>${E(f)}:</b> ${E(t)}</li>`).join("")}</ul>` : ""}${r.good.map((x) => `<p>✓ ${E(x)}</p>`).join("")}${r.more.length ? `<p><b>Ideas for what to add:</b> ${E(r.more.join(", "))}.</p>` : ""}<p class="small">This finds common mistakes. It can’t tell you if the website is easy to use, so ask a person too.</p><div class="row"><button type="button" data-ws="checkkeep">Add this check to my evidence</button><button type="button" data-ws="shut">Close</button></div></div>`;
  $("#wcheck").focus();
}
const checkText = () => {
  const r = checkSite();
  return `Website check. ${r.bugs.length} to fix.\n${r.bugs.map(([f, t]) => `${f}: ${t}`).join("\n")}${r.good.length ? "\n" + r.good.join("\n") : ""}`;
};

/* ---------- keep a copy as evidence ---------- */
const siteCopy = () => ({ kind: "site", files: W.files.map((f) => ({ ...f })), media: wmedia.map(({ name, type, data }) => ({ name, type, data })) });
async function keepPanel() {
  const lv = levelOf(who),
    opts = AWARDS[lv].c.filter((c) => c.site && c.site !== "files" && c.site !== "publish");
  $("#wpanel").innerHTML = `<div class="wbox"><h2>Add my website to my evidence</h2><p>This keeps a copy of your website as it is now. You can carry on changing it after.</p><form id="keepsite"><label>Where?<br><select id="keepc">${opts.map((c) => `<option value="${c.id}">${c.id} ${E(c.t)}</option>`).join("")}</select></label><label>What is it?<br><select id="keept"><option>My website so far</option><option>Before I tested it</option><option>After I fixed it</option><option>My finished website</option></select></label><div class="row"><button class="go">Add it</button><button type="button" data-ws="shut">Close</button></div></form></div>`;
}
async function siteViewer(b, x) {
  const box = document.createElement("div");
  b.replaceWith(box);
  const media = [];
  for (const m of x.media) media.push({ name: m.name, url: await readUrl(new Blob([m.data], { type: m.type })) });
  const pages = x.files.filter((f) => isPage(f.n));
  box.innerHTML = `<div class="row">${pages.map((f, i) => `<button type="button" data-n="${E(f.n)}" class="${i ? "" : "go"}">${E(f.n)}</button>`).join("")}</div><iframe title="${E(x.title)}" sandbox="allow-scripts allow-forms"></iframe><details><summary>The code</summary>${x.files.filter((f) => f.t.trim()).map((f) => `<h3>${E(f.n)}</h3><pre class="eg">${E(f.t)}</pre>`).join("")}</details>`;
  const fr = box.querySelector("iframe"),
    go = (n) => {
      if (!pages.some((f) => f.n === n)) return;
      fr.srcdoc = buildPage(x.files, media, n);
      box.querySelectorAll("[data-n]").forEach((y) => y.classList.toggle("go", y.dataset.n === n));
    };
  box.onclick = (e) => e.target.dataset.n && go(e.target.dataset.n);
  fr.goPage = go;
  go("index.html");
}
addEventListener("message", (e) => {
  const h = e.data?.sitego;
  if (typeof h !== "string") return;
  const f = $$("iframe").find((q) => q.contentWindow === e.source);
  if (!f) return;
  const n = h.replace(/^\.\//, "").split("#")[0];
  if (f.goPage) return f.goPage(n);
  if (f.id !== "wview") return;
  if (wfile(n) && isPage(n)) {
    wpage = n;
    runSite();
    return;
  }
  tellSite(h === "form:" ? "The form would be sent now. On a real website, a server keeps the answers." : /^(https?:|mailto:|tel:)/.test(h) ? `This link goes to ${h}. It will work when your website is published.` : `The page “${h}” is not in your files. Check the link.`);
});

/* ---------- a zip file, written by hand so that it works with no internet ---------- */
const crcT = Array.from({ length: 256 }, (x, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc = (b) => {
  let c1 = ~0;
  for (const x of b) c1 = crcT[(c1 ^ x) & 255] ^ (c1 >>> 8);
  return ~c1 >>> 0;
};
function zipOf(list) {
  const en = new TextEncoder(),
    parts = [],
    dir = [],
    now = new Date(),
    time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
    date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  let at = 0;
  for (const [name, data] of list) {
    const n = en.encode(name),
      b = typeof data === "string" ? en.encode(data) : new Uint8Array(data),
      mk = (central) => {
        const v = new DataView(new ArrayBuffer(central ? 46 : 30));
        let i = 0;
        const w2 = (x) => (v.setUint16(i, x, true), (i += 2)),
          w4 = (x) => (v.setUint32(i, x, true), (i += 4));
        w4(central ? 0x02014b50 : 0x04034b50);
        if (central) w2(20);
        w2(20);
        w2(0x800);
        w2(0);
        w2(time);
        w2(date);
        w4(crc(b));
        w4(b.length);
        w4(b.length);
        w2(n.length);
        w2(0);
        if (central) {
          w2(0);
          w2(0);
          w2(0);
          w4(0);
          w4(at);
        }
        return new Uint8Array(v.buffer);
      };
    dir.push(mk(true), n);
    const h1 = mk(false);
    parts.push(h1, n, b);
    at += h1.length + n.length + b.length;
  }
  const size1 = dir.reduce((a, x) => a + x.length, 0),
    v = new DataView(new ArrayBuffer(22));
  v.setUint32(0, 0x06054b50, true);
  v.setUint16(8, list.length, true);
  v.setUint16(10, list.length, true);
  v.setUint32(12, size1, true);
  v.setUint32(16, at, true);
  return new Blob([...parts, ...dir, v], { type: "application/zip" });
}

/* ---------- practise uploading: a pretend web server ---------- */
let up = null;
function practise(msg = "") {
  const mineF = [...W.files.filter((f) => f.t.trim()).map((f) => f.n), ...wmedia.map((m) => m.name)];
  up ??= new Set();
  const left = mineF.filter((n) => !up.has(n));
  $("#wpanel").innerHTML = `<div class="wbox"><div class="ask">${say("Practise uploading. Press a file to send it to the web server. Then open the address.")}<h2>Practise uploading</h2></div><p>This is a pretend server, for practice. It is not evidence, and nothing goes online.</p><div class="ftp"><div><h3>💻 This computer</h3>${left.map((n) => `<button type="button" data-up="${E(n)}">${E(n)} ➡️</button>`).join("") || "<p>All sent.</p>"}</div><div><h3>🗄️ Web server</h3>${[...up].map((n) => `<p>✓ ${E(n)}</p>`).join("") || "<p>Nothing here yet.</p>"}</div></div><div class="row"><button type="button" class="go" data-ws="visit">Open the address</button><button type="button" data-ws="shut">Close</button></div><p id="upmsg" role="status">${E(msg)}</p><iframe id="upview" title="The pretend website" sandbox="allow-scripts allow-forms" hidden></iframe></div>`;
}
function visit() {
  const v = $("#upview"),
    f = W.files.filter((x) => up.has(x.n)),
    m = wmedia.filter((x) => up.has(x.name));
  if (!up.has("index.html")) return practise("Page not found. The server looks for index.html first. Send that file.");
  v.hidden = false;
  v.srcdoc = buildPage(f, m, "index.html");
  v.goPage = (n) => (v.srcdoc = buildPage(f, m, n));
  const n = W.files.filter((x) => x.t.trim()).length + wmedia.length - up.size;
  $("#upmsg").textContent = n ? `The website opens, but ${n} file${n > 1 ? "s are" : " is"} missing. What looks wrong?` : "Every file is there. Now press every link.";
}

/* ---------- events ---------- */
const askName = (title, now, how) =>
  ($("#wform").innerHTML = `<form id="pagename" data-how="${how}"><label>${title}<br><input id="pnew" value="${E(now)}" maxlength="30" autocomplete="off" spellcheck="false"></label>${how === "new" ? `<label>Start with<br><select id="pfrom"><option value="">An empty page</option>${W.files.filter((f) => isPage(f.n)).map((f) => `<option value="${E(f.n)}">A copy of ${E(f.n)}</option>`).join("")}</select></label>` : ""}<div class="row"><button class="go">Save</button></div><p id="pmsg" role="status"></p></form>`);
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || !me || $("#site").hidden) return;
  const d = b.dataset;
  if (d.wopen) openFile(d.wopen);
  if (d.wsize) {
    wsize = d.wsize;
    runSite();
  }
  if (d.wkey) {
    const s = $("#wsrc");
    s.focus();
    s.dataset.used = 1;
    s.setRangeText(d.wkey, s.selectionStart, s.selectionEnd, "end");
    typedSite();
  }
  if (d.wadd) {
    const [, code, tip] = addList()[+d.wadd];
    showCode(typeof code === "function" ? code() : code, tip);
  }
  const med = (id) => wmedia.find((m) => m.id === +id);
  if (d.wput) {
    const m = med(d.wput),
      k = m.type.split("/")[0];
    showCode(k === "image" ? `<img src="${m.name}" alt="Say what is in the picture">` : `<${k} src="${m.name}" controls></${k}>`, k === "image" ? "Change the alt words so they say what is in the picture." : "");
  }
  if (d.wcrop) cropBox(med(d.wcrop));
  if (d.cropgo) saveCrop(med(d.cropgo));
  if (d.wdrop && confirm(`Delete ${med(d.wdrop).name}? This cannot be undone.`)) {
    await db.del(+d.wdrop);
    wmedia = wmedia.filter((m) => m.id !== +d.wdrop);
    drawFiles();
    runSite();
  }
  if (d.up) {
    up.add(d.up);
    practise();
  }
  const a = d.ws;
  if (!a) return;
  if (a === "shut") $("#wpanel").innerHTML = "";
  if (a === "undo" && wundo.length) {
    setSite(wundo.pop());
    wtype = 0;
    $("#wsrc").value = wfile(wf).t;
    paintSite();
    runSite();
  }
  if (a === "spell" && canSpeak) {
    const t = new DOMParser().parseFromString(wfile(wpage).t, "text/html").body.innerText.replace(/\s+/g, " ").trim();
    speak(t || "There are no words on this page yet.");
  }
  if (a === "new") askName("Name of the page", "", "new");
  if (a === "rename") askName("New name", wf.replace(".html", ""), "rename");
  if (a === "del" && confirm(`Delete ${wf}? This cannot be undone.`)) {
    W.files = W.files.filter((f) => f.n !== wf);
    siteStore();
    openFile("index.html");
  }
  if (a === "media") $("#sitefile").click();
  if (a === "check") checkPanel();
  if (a === "keep") keepPanel();
  if (a === "checkkeep") {
    await db.add({ who, sec: secOf(levelOf(who), levelOf(who) === 1 ? "4.1" : "5.1"), kind: "note", at: Date.now(), by: peeking() ? me.name : "", text: checkText() });
    touch(levelOf(who) === 1 ? "4.1" : "5.1");
    tellSite("The check is in your evidence.");
  }
  if (a === "practise") {
    up = null;
    practise();
  }
  if (a === "visit") visit();
  if (a === "zip") {
    const z = zipOf([...W.files.filter((f) => f.t.trim() || f.n === "index.html").map((f) => [f.n, f.t]), ...wmedia.map((m) => [m.name, m.data])]);
    saveFile("my-website.zip", z, "application/zip");
    tellSite("Saved in Downloads as my-website.zip. Unzip it, then open index.html.");
  }
});
document.addEventListener("submit", async (e) => {
  if (!me || $("#site").hidden) return;
  if (e.target.id === "pagename") {
    const how = e.target.dataset.how,
      base = cleanName($("#pnew").value.replace(/\.html?$/i, "")),
      n = base + ".html";
    if (!base) return ($("#pmsg").textContent = "Type a name first.");
    if (wfile(n) && n !== wf) return ($("#pmsg").textContent = "You already have a page with that name.");
    if (how === "new") {
      const from = $("#pfrom").value;
      if (W.files.filter((f) => isPage(f.n)).length >= 15) return ($("#pmsg").textContent = "15 pages is the most you can have.");
      const t = from ? wfile(from).t.replace(/<title>[^<]*<\/title>/i, `<title>${titleOf(n)}</title>`) : HEADCODE(titleOf(n));
      if (wfile(n)) return ($("#pmsg").textContent = "You already have a page with that name.");
      W.files.splice(W.files.findLastIndex((f) => isPage(f.n)) + 1, 0, { n, t });
      W.at = Date.now();
      siteStore();
      openFile(n);
      tellSite(`${n} is ready. Add it to the menu on every page.`);
    } else if (n !== wf) {
      const old = wf,
        q = new RegExp(`(href=["'](?:\\./)?)${rx(old)}(?=["'#])`, "g");
      wfile(old).n = n;
      W.files.forEach((f) => isPage(f.n) && (f.t = f.t.replace(q, "$1" + n)));
      siteStore();
      openFile(n);
      tellSite(`Done. The links to ${old} now go to ${n}.`);
    }
  }
  if (e.target.id === "keepsite") {
    const c1 = $("#keepc").value,
      title = $("#keept").value;
    try {
      await db.add({ who, sec: secOf(levelOf(who), c1), at: Date.now(), by: peeking() ? me.name : "", title, ...siteCopy() });
      touch(c1);
      $("#wpanel").innerHTML = "";
      tellSite(`Your website is in your evidence, in ${c1}.`);
    } catch (x) {
      tellSite("That could not be saved. This computer may be full. Ask your teacher.");
    }
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "wsrc" && !e.isComposing) {
    e.target.dataset.used = 1;
    typedSite();
  }
  if (e.target.dataset.crop) drawCrop(wmedia.find((m) => m.id === +$("[data-cropgo]").dataset.cropgo));
});
document.addEventListener("pointerup", (e) => e.target.id === "wsrc" && (e.target.dataset.used = 1));
document.addEventListener("change", (e) => {
  if (e.target.id !== "sitefile" || !me) return;
  const f = [...e.target.files];
  e.target.value = "";
  if (f.length) {
    tellSite("Getting your files ready…");
    addMedia(f);
  }
});
