/* Year 9, Unit 2: the catch game from Unit 1, typed in HTML, CSS and JavaScript. */

/* ---------- the catch kit: ready-made helpers, added to the student's page before their own code ---------- */
const KIT = String.raw`
/* Ready-made helpers for the catch game */
const kit = { jobs: [], keys: {}, start: new Map(), over: false, last: 0 };
function ready(x) {
  if (!x) throw new Error("Something is missing from the HTML");
  if (!kit.start.has(x)) {
    x.parentElement.style.position = "relative";
    x.left = x.offsetLeft;
    x.top = x.offsetTop;
    x.style.position = "absolute";
    kit.start.set(x, [x.left, x.top]);
  }
  return x;
}
function goTo(x, left, top) {
  ready(x);
  x.left = left;
  x.top = top;
  x.style.left = left + "px";
  x.style.top = top + "px";
}
function moveWithKeys(x) {
  ready(x);
  const pad = document.createElement("div");
  pad.style.cssText = "display:flex;justify-content:center;gap:8px;margin:10px 0";
  for (const [key, sign, name] of [["ArrowLeft", "◀", "Left"], ["ArrowUp", "▲", "Up"], ["ArrowDown", "▼", "Down"], ["ArrowRight", "▶", "Right"]]) {
    const b = document.createElement("button");
    b.textContent = sign;
    b.setAttribute("aria-label", name);
    b.style.touchAction = "none";
    b.onpointerdown = (e) => { kit.keys[key] = 1; b.setPointerCapture(e.pointerId); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { kit.keys[key] = 0; };
    pad.append(b);
  }
  x.parentElement.after(pad);
  addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow")) { kit.keys[e.key] = 1; e.preventDefault(); } });
  addEventListener("keyup", (e) => { kit.keys[e.key] = 0; });
  addEventListener("blur", () => { kit.keys = {}; });
  kit.jobs.push((t) => {
    const k = kit.keys, far = 240 * t;
    goTo(x, x.left + ((k.ArrowRight || 0) - (k.ArrowLeft || 0)) * far, x.top + ((k.ArrowDown || 0) - (k.ArrowUp || 0)) * far);
  });
}
const edge = (x) => [x.parentElement.clientWidth - x.offsetWidth, x.parentElement.clientHeight - x.offsetHeight];
function stayInScreen(x) {
  ready(x);
  kit.jobs.push(() => {
    const [w, h] = edge(x);
    goTo(x, Math.max(0, Math.min(w, x.left)), Math.max(0, Math.min(h, x.top)));
  });
}
function bounce(x, speed = 150) {
  ready(x);
  let across = speed, down = speed;
  kit.jobs.push((t) => {
    const [w, h] = edge(x);
    let left = x.left + across * t, top = x.top + down * t;
    if (left < 0) { left = 0; across = Math.abs(across); }
    if (left > w) { left = w; across = -Math.abs(across); }
    if (top < 0) { top = 0; down = Math.abs(down); }
    if (top > h) { top = h; down = -Math.abs(down); }
    goTo(x, left, top);
  });
}
const gapOf = (a, b) => Math.hypot(a.left + a.offsetWidth / 2 - b.left - b.offsetWidth / 2, a.top + a.offsetHeight / 2 - b.top - b.offsetHeight / 2);
function whenTouching(a, b, job) {
  ready(a);
  ready(b);
  let was = false;
  kit.jobs.push(() => {
    const now = gapOf(a, b) < 38;
    if (now && !was) job();
    was = now && gapOf(a, b) < 38;
  });
}
function jump(x) {
  ready(x);
  const [w, h] = edge(x), all = [...kit.start.keys()];
  for (let i = 0; i < 40; i++) {
    goTo(x, Math.random() * w, Math.random() * h);
    if (all.every((o) => o === x || gapOf(o, x) > 80)) break;
  }
}
function playSound(name) {
  try {
    kit.sound = kit.sound || new AudioContext();
    const tunes = { "ba ding": [988, 1319], pew: [900, 400], "power up": [440, 554, 659, 880] };
    (tunes[name] || [600]).forEach((f, i) => {
      const o = kit.sound.createOscillator(), g = kit.sound.createGain(), t = kit.sound.currentTime + i * 0.09;
      o.type = "square";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(kit.sound.destination);
      o.start(t);
      o.stop(t + 0.17);
    });
  } catch (e) {}
}
const put = (id, text) => { const x = document.querySelector(id); if (x) x.textContent = text; };
function endGame(text) {
  kit.over = true;
  put("#message", text);
}
function playAgain() {
  try { points = 0; put("#score", points); } catch (e) {}
  try { hearts = 3; put("#lives", hearts); } catch (e) {}
  put("#message", "Go!");
  kit.start.forEach((p, x) => goTo(x, ...p));
  kit.over = false;
}
requestAnimationFrame(function frame(now) {
  const t = Math.min(0.05, (now - kit.last) / 1000);
  kit.last = now;
  for (const job of kit.jobs) if (!kit.over) job(t);
  requestAnimationFrame(frame);
});
`;

const inFn = (f, x) => new RegExp("(function " + f + "\\(\\)\\s*\\{[^}]*?)" + x);
const CODE = { L: [], T: [], JS: {} };
{
  const div = (id, xs, q, where, at, same) =>
    h({
      q,
      where,
      o: xs.map((x) => [x, `<div id="${id}">${x}</div>`]),
      re: new RegExp(`<div id="${id}">[^<]+</div>`),
      at,
      sep: "\n  ",
      same,
    });
  const LI = "<li>[^<]+</li>";
  const item = (n, q, xs, where) =>
    h({
      q,
      where,
      o: xs.map((x) => [x, `<li>${x}</li>`]),
      re: new RegExp(`(<ul>\\s*(?:${LI}\\s*){${n}})${LI}`),
      at: new RegExp(`<ul>\\s*(?:${LI}\\s*){${n - 1}}${LI}`),
      sep: "\n  ",
    });
  const IDS = ["hero", "food", "baddie", "score", "lives", "message", "again"];
  CODE.L = [
    {
      p: "HTML",
      t: "Name your game",
      goal: "Start your catch game page with tags.",
      spark: "You made a catch game with blocks. Now you will type it. What does the page tell the player?",
      quiz: [
        "Which one is a heading?",
        ['<b style="font-size:32px">Catch Game</b>', '<span style="font-size:15px">Catch the food.</span>'],
        0,
        "A heading is big. It tells you the name of the game.",
      ],
      w: [
        ["Tag", "A label that tells the computer what something is.", "<h1>"],
        ["Heading", "The big title on a page.", "<h1>Catch Game</h1>"],
        ["Paragraph", "Some words on a page.", "<p>Hello</p>"],
      ],
      watch: "A missing slash in the closing tag. Without it, everything after becomes a heading too.",
      s: [
        h({
          q: "Give your game a name.",
          o: ["Catch Game", "Snack Attack", "Space Snacks"].map((x) => [x, `<h1>${x}</h1>`]),
          re: /<h1>[^<]+<\/h1>/,
        }),
        h({
          q: "Tell the player what to do.",
          where: "Under the heading.",
          o: ["Catch the food. Dodge the baddie!", "Catch 10 to win!", "Be quick!"].map((x) => [
            x,
            `<p>${x}</p>`,
          ]),
          re: /<p>[^<]+<\/p>/,
          at: /<h1>[^<]*<\/h1>/,
        }),
        h({
          q: "Say who made it.",
          where: "At the bottom.",
          o: ["me", "a coder", "Oak Hill"].map((x) => [x, `<p>Made by <i>${x}</i></p>`]),
          re: /<p>[^<]+<i>[^<]+<\/i>[^<]*<\/p>/,
        }),
      ],
      x: ["Add a smaller heading under the big one.", "<h2>Level 1</h2>"],
    },
    {
      p: "HTML",
      t: "Hero and food",
      goal: "Make the game screen. Put the hero and the food in it.",
      spark: "Find the hero and the food. In Unit 1 you used a block for each one.",
      quiz: [
        "What is an id?",
        ["A name tag", "A colour"],
        0,
        "The id is a name tag, so your code can find it later.",
      ],
      w: [
        ["div", "A box to put things in.", '<div id="game">'],
        ["id", "A name tag for part of the page.", 'id="hero"'],
      ],
      watch:
        "The hero and food go inside the game box, before its last </div>. Use the same hero as in Unit 1 if the student likes.",
      s: [
        h({
          q: "Make a box for the game screen.",
          where: "Under the words that tell the player what to do.",
          o: [["game", '<div id="game">\n</div>']],
          re: /<div id="game">/,
          f: (s) => s.split("\n")[0],
          at: /<p>[^<]+<\/p>/,
        }),
        div(
          "hero",
          HEROES,
          "Put your hero in the box.",
          "Inside the game box, under its first line.",
          /<div id="game">/,
          [["hero", { C: "🧑‍🚀" }]],
        ),
        div(
          "food",
          FOODS,
          "Add some food to catch.",
          "Inside the game box, under the hero.",
          /<div id="hero">[^<]*<\/div>/,
          [["food", { C: "🍎" }]],
        ),
      ],
      x: ["Add a tree to your game. It goes inside the game box.", '<div id="tree">🌳</div>'],
    },
    {
      p: "HTML",
      t: "Baddie, score and lives",
      goal: "Add everything the player needs to see.",
      spark: "What is new on this page? Which number should go up? Which should go down?",
      quiz: [
        "What does the player start with?",
        ["0 points and 3 lives", "10 points and 0 lives"],
        0,
        "You start with no points and three lives.",
      ],
      w: [
        ["Bold", "Thick, dark letters.", "<b>3</b>"],
        ["Score", "How many points you have.", 'id="score"'],
      ],
      watch: "The baddie goes inside the game box. The score and lives go under it, after </div>.",
      s: [
        div(
          "baddie",
          BADDIES,
          "Add a baddie to dodge.",
          "Inside the game box, under the food.",
          /<div id="food">[^<]*<\/div>/,
          [["enemy", { C: "🦇" }]],
        ),
        h({
          q: "Show the score.",
          where: "Under the game box, after its last </div>.",
          o: [["0", '<p>Score: <b id="score">0</b></p>']],
          re: /<p>[^<]*<b id="score">\d+<\/b><\/p>/,
          at: /<div id="baddie">[^<]*<\/div>\s*<\/div>/,
        }),
        h({
          q: "Show the lives.",
          where: "Under the score.",
          o: [["3", '<p>Lives: <b id="lives">3</b></p>']],
          re: /<p>[^<]*<b id="lives">\d+<\/b><\/p>/,
          at: /<b id="score">\d+<\/b><\/p>/,
          same: [["life", { N: 3 }]],
        }),
      ],
      x: ["Put a heart in front of the word Lives.", '<p>❤️ Lives: <b id="lives">3</b></p>'],
    },
    {
      p: "HTML",
      t: "How to play",
      goal: "Make a list of rules.",
      spark: "What would someone need to know if they had never played your game?",
      quiz: [
        "Which one is a list?",
        ["• Move<br>• Catch<br>• Win", "Move and catch and win"],
        0,
        "A list puts each thing on its own line.",
      ],
      w: [
        ["List", "Things written one under another.", "<ul>"],
        ["List item", "One thing in the list.", "<li>Move</li>"],
      ],
      watch: "All the li tags sit between <ul> and </ul>.",
      s: [
        h({
          q: "Start your list with one rule.",
          o: ["Press the arrow keys to move", "Move with the arrows"].map((x) => [
            x,
            `<ul>\n  <li>${x}</li>\n</ul>`,
          ]),
          re: /<ul>\s*<li>[^<]+<\/li>/,
          f: (s) => s.replace("\n</ul>", ""),
        }),
        item(
          1,
          "Add the second rule.",
          ["Catch the food for a point", "Food gives you points"],
          "Inside the list, under the first li.",
        ),
        item(
          2,
          "Add the third rule.",
          ["Get 10 points to win", "Dodge the baddie"],
          "Inside the list, under the second li.",
        ),
      ],
      x: ["Add one more rule of your own.", "<li>Have fun</li>"],
    },
    {
      p: "HTML",
      t: "A message and a button",
      goal: "Finish the HTML for your game.",
      spark: "Press the button. What happens? What do you think it will do later?",
      quiz: [
        "The button does nothing yet. Why?",
        ["It has no JavaScript", "It is broken"],
        0,
        "HTML puts the button there. JavaScript will make it work.",
      ],
      w: [
        ["Button", "Something you can press.", "<button>"],
        ["Line", "A line across the page. It has no closing tag.", "<hr>"],
      ],
      watch: "Check spelling in the ids: message and again. The JavaScript lessons need them.",
      s: [
        h({
          q: "Make a place for messages.",
          where: "Under the lives.",
          o: ["Ready?", "Here we go!", "Good luck!"].map((x) => [x, `<p id="message">${x}</p>`]),
          re: /<p id="message">[^<]+<\/p>/,
          at: /<b id="lives">\d+<\/b><\/p>/,
        }),
        h({
          q: "Add a button to play again.",
          where: "Under the message.",
          o: ["Play again", "Start again", "One more go"].map((x) => [x, `<button id="again">${x}</button>`]),
          re: /<button id="again">[^<]+<\/button>/,
          at: /<p id="message">[^<]*<\/p>/,
        }),
        h({
          q: "Draw a line under the game.",
          where: "Under the button.",
          o: [["line", "<hr>"]],
          re: /<hr\s*\/?>/,
          at: /<button id="again">[^<]*<\/button>/,
        }),
      ],
      x: ["Give the list a small heading. Put it above the list.", "<h2>How to play</h2>"],
    },
    {
      p: "CSS",
      t: "Colour the screen",
      goal: "Choose the colours for your game.",
      spark: "Same game, new colours. What feeling do they give you?",
      quiz: [
        "Which words are easier to read?",
        [
          '<span style="background:darkgreen;color:white;padding:8px 18px">Catch</span>',
          '<span style="background:darkgreen;color:green;padding:8px 18px">Catch</span>',
        ],
        0,
        "White on dark green is easy to see.",
      ],
      w: [
        ["CSS", "The code that makes a page look good.", "background: skyblue;"],
        ["Background", "The colour behind everything.", "background"],
      ],
      watch: "In code it is color, with no u. Each line ends with a semicolon.",
      s: [
        c(
          "Colour the game screen.",
          "#game",
          "background",
          ["skyblue", "lightgreen", "pink", "orange"],
          [["bg", { C: "#87f2ff" }]],
        ),
        c("Colour the page around it.", "body", "background", ["darkgreen", "midnightblue", "purple"]),
        c("Choose a colour for the words.", "body", "color", ["white", "gold", "pink"]),
      ],
      x: ["Make the name of your game a different colour.", "h1 {\n  color: gold;\n}"],
    },
    {
      p: "CSS",
      t: "Build the screen",
      goal: "Give your game screen a size and an edge.",
      spark: "Which one looks like a game screen? What makes it look that way?",
      quiz: ["Which is wider?", ["480px", "100px"], 0, "A bigger number of pixels is wider."],
      w: [
        ["Pixel", "One tiny dot on the screen. We write px.", "480px"],
        ["Border", "A line around the edge.", "border: 6px solid gold;"],
      ],
      watch: "No space between the number and px. Keep the size at 480 by 360, so everyone fits.",
      s: [
        c("How wide is the screen?", "#game", "width", ["480px"]),
        c("How tall is the screen?", "#game", "height", ["360px"]),
        c("Draw an edge around it.", "#game", "border", [
          "6px solid gold",
          "6px solid black",
          "10px solid white",
        ]),
      ],
      x: ["Make the corners round. Put this inside #game.", "border-radius: 20px;"],
    },
    {
      p: "CSS",
      t: "Put everyone in place",
      goal: "Choose where each one starts.",
      spark: "Oh no! They are all on top of each other. How did you move them with blocks?",
      quiz: [
        "left: 100px. What does it mean?",
        ["100 pixels from the left side", "100 pixels tall"],
        0,
        "It tells the computer how far across to go.",
      ],
      w: [
        ["Left", "How far from the left side.", "left: 100px;"],
        ["Top", "How far down from the top.", "top: 20px;"],
      ],
      watch: "The ready-made CSS lets things sit anywhere on the screen. In blocks this was x and y.",
      pre: {
        c: (s) =>
          s.includes("position: absolute")
            ? s
            : "/* Ready made: things can go anywhere on the game screen */\n#hero, #food, #baddie {\n  position: absolute;\n  left: 340px;\n  top: 160px;\n  font-size: 40px;\n}\n" +
              (blk("#game").test(s)
                ? s.replace(blk("#game"), (m, g, b) => g + b.trimEnd() + "\n  position: relative;\n}")
                : s + "#game {\n  position: relative;\n}\n"),
      },
      s: [
        c("Move the hero across.", "#hero", "left", ["100px", "40px", "160px"], [["back", { X: 33, Y: 60 }]]),
        c(
          "Move the food across.",
          "#food",
          "left",
          ["240px", "280px", "220px"],
          [["foodpos", { X: 80, Y: 60 }]],
        ),
        c("Move the baddie up.", "#baddie", "top", ["20px", "300px", "0px"]),
      ],
      x: ["Make the baddie bigger. Put this inside #baddie.", "font-size: 60px;"],
    },
    {
      p: "CSS",
      t: "Make it look good",
      goal: "Finish the style of your game.",
      spark: "What is tidier in the second one?",
      quiz: [
        "Where do most games put the screen?",
        ["In the middle", "In a corner"],
        0,
        "The middle is the first place people look.",
      ],
      w: [
        ["Centre", "In the middle.", "text-align: center;"],
        ["Margin", "The space around something. Auto shares it out.", "margin: auto;"],
      ],
      watch: "In code it is center, the American way.",
      pre: {
        c: (s) =>
          s.includes("list-style")
            ? s
            : "/* Ready made: big buttons, and a list with no dots */\nbutton {\n  font-size: 24px;\n  padding: 12px;\n  border-radius: 12px;\n}\nul {\n  list-style: none;\n  padding: 0;\n}\n" +
              s,
      },
      s: [
        c("Put the words in the middle.", "body", "text-align", ["center"]),
        c("Put the game in the middle.", "#game", "margin", ["auto"]),
        c("Colour the button.", "button", "background", ["gold", "hotpink", "white"]),
      ],
      x: ["Make the score big.", "#score {\n  font-size: 40px;\n}"],
    },
    {
      p: "JavaScript",
      t: "Make it move",
      goal: "Control your hero with the arrow keys.",
      spark: "Press each game, then use the arrow keys. What is different?",
      quiz: ["What makes the hero move?", ["JavaScript", "CSS"], 0, "JavaScript makes things happen."],
      w: [
        ["JavaScript", "The code that makes a page work.", "moveWithKeys(hero);"],
        ["Helper", "A ready-made function that does a job for you.", "stayInScreen(hero);"],
      ],
      watch:
        "Capital letters matter: moveWithKeys has a big W and a big K. Press the game once before using the keys.",
      pre: {
        j: (s) =>
          s.includes("const hero")
            ? s
            : "// Ready made: these lines find things on your page\n" +
              IDS.map((n) => `const ${n} = document.querySelector("#${n}");`).join("\n") +
              "\n\n" +
              s,
      },
      s: [
        j({
          q: "Let the player move the hero.",
          o: [["move", "moveWithKeys(hero);"]],
          re: /moveWithKeys\(hero\);?/,
          same: [["move", {}]],
        }),
        j({
          q: "Keep your hero on the screen.",
          where: "Under the last line.",
          o: [["stay", "stayInScreen(hero);"]],
          re: /stayInScreen\(hero\);?/,
          at: /moveWithKeys\(hero\);?/,
          same: [["stay", { S: "ON" }]],
        }),
        j({
          q: "Change the message when the game starts.",
          where: "Under the last line.",
          o: ["Go!", "Run!", "Play!"].map((x) => [x, `message.textContent = "${x}";`]),
          re: /message\.textContent\s*=\s*"[^"]+";?/,
          at: /stayInScreen\(hero\);?/,
        }),
      ],
      x: ["Change your hero with code.", 'hero.textContent = "🦊";'],
    },
    {
      p: "JavaScript",
      t: "Catch the food",
      goal: "Make something happen when two things touch.",
      spark: "Catch the food in both games. What does it do now?",
      quiz: [
        "What is a function?",
        ["A list of jobs with a name", "A kind of food"],
        0,
        "You say the name, and the computer does the jobs.",
      ],
      w: [
        ["Function", "A list of jobs with a name.", "function catchFood()"],
        ["Event", "When this happens, do that.", "whenTouching"],
      ],
      watch: "jump(food) goes between the { and the }. whenTouching goes outside, at the bottom.",
      s: [
        j({
          q: "Make a list of jobs called catchFood.",
          o: [["catch", "function catchFood() {\n}"]],
          re: /function catchFood\(\)\s*\{/,
          f: (s) => s.split("\n")[0],
        }),
        j({
          q: "Make the food jump somewhere new.",
          where: "Between the { and the }",
          o: [["jump", "jump(food);"]],
          re: inFn("catchFood", "jump\\(food\\);?"),
          at: /function catchFood\(\)\s*\{/,
          sep: "\n  ",
          same: [["jump", {}]],
        }),
        j({
          q: "When the hero touches the food, do catchFood.",
          where: "At the bottom.",
          o: [["when", "whenTouching(hero, food, catchFood);"]],
          re: /whenTouching\(hero,\s*food,\s*catchFood\);?/,
          same: [["onfood", {}]],
        }),
      ],
      x: ["Show a message for each catch. Put this inside catchFood.", 'message.textContent = "Yum!";'],
    },
    {
      p: "JavaScript",
      t: "Count the score",
      goal: "Make the computer remember the points.",
      spark: "Catch five in each game. Which one is counting?",
      quiz: ["You have 4 points and catch one more. How many?", ["4", "5", "41"], 1, "4 add 1 makes 5."],
      w: [
        ["Variable", "A box with a name. It remembers something.", "let points = 0;"],
        ["Add", "Put one more in the box.", "points = points + 1;"],
      ],
      watch: "let points must be outside catchFood. If it is inside, the score goes back to 0 each time.",
      s: [
        j({
          q: "Make a box to remember the points.",
          where: "Under the line that starts const again.",
          o: [["points", "let points = 0;"]],
          re: /let points\s*=\s*\d+;?/,
          at: /const again[^\n]*/,
        }),
        j({
          q: "Add a point for each catch.",
          where: "Inside catchFood, under the jump line.",
          o: [1, 5, 10].map((x) => ["Add " + x, `points = points + ${x};`]),
          re: inFn("catchFood", "points\\s*=\\s*points\\s*\\+\\s*\\d+;?"),
          at: /function catchFood\(\)\s*\{(?:\s*jump[^;]*;)?/,
          sep: "\n  ",
          same: [["score", { N: 1 }]],
        }),
        j({
          q: "Show the points on the page.",
          where: "Inside catchFood, under the points line.",
          o: [["show", "score.textContent = points;"]],
          re: /score\.textContent\s*=\s*points;?/,
          at: /points\s*=\s*points\s*\+\s*\d+;?/,
          sep: "\n  ",
        }),
      ],
      x: ["Play a sound for each catch. Put this inside catchFood.", 'playSound("ba ding");'],
    },
    {
      p: "JavaScript",
      t: "Watch out!",
      goal: "Make the baddie move and take a life.",
      spark: "Touch the baddie in each game. What happens to your lives?",
      quiz: ["You have 3 lives and lose one. How many are left?", ["2", "4"], 0, "3 take away 1 is 2."],
      w: [
        ["Bounce", "Hit the edge and come back.", "bounce(baddie);"],
        ["Take away", "Make the number smaller.", "hearts = hearts - 1;"],
      ],
      watch:
        "Step 2 is the longest typing so far. Pairs can share it, one line each. If losing upsets a student, change hearts to 20.",
      pre: {
        j: (s) =>
          s.includes("let hearts")
            ? s
            : s.replace(
                /let points[^\n]*|const again[^\n]*(?![\s\S]*let points)/,
                (m) => m + "\nlet hearts = 3; // ready made: a box for the lives",
              ),
      },
      s: [
        j({
          q: "Make the baddie move and bounce.",
          o: [["bounce", "bounce(baddie);"]],
          re: /bounce\(baddie(?:,\s*\d+)?\);?/,
          same: [
            ["vel", { X: 50, Y: 50 }],
            ["wall", { S: "ON" }],
          ],
        }),
        j({
          q: "Write what happens when it gets you.",
          o: [
            [
              "ouch",
              "function ouch() {\n  hearts = hearts - 1;\n  lives.textContent = hearts;\n  goTo(hero, 20, 160);\n}",
            ],
          ],
          re: /function ouch\(\)\s*\{\s*hearts\s*=\s*hearts\s*-\s*1;?\s*lives\.textContent\s*=\s*hearts;?\s*goTo\(hero,\s*\d+,\s*\d+\);?[^}]*\}/,
          same: [
            ["hurt", { N: -1 }],
            ["back", { X: 20, Y: 60 }],
          ],
        }),
        j({
          q: "When the hero touches the baddie, do ouch.",
          where: "At the bottom.",
          o: [["when", "whenTouching(hero, baddie, ouch);"]],
          re: /whenTouching\(hero,\s*baddie,\s*ouch\);?/,
          same: [["onenemy", {}]],
        }),
      ],
      x: ["Change the speed. Add a number to your bounce line. 150 is normal.", "bounce(baddie, 250);"],
    },
    {
      p: "JavaScript",
      t: "Win the game",
      goal: "Finish your game and share it.",
      spark: "Can you get to 10? This is the same game you made with blocks. Now it is all code!",
      quiz: [
        "If you have 10 points, you win. You have 9. Do you win?",
        ["Yes", "Not yet"],
        1,
        "The computer checks: is 9 the same as 10? No.",
      ],
      w: [
        ["If", "Do this only when something is true.", "if (points == 10)"],
        ["==", "Is the same as.", "points == 10"],
      ],
      watch:
        "Two equals signs in an if. If points go up by 5, 10 still works. If they go up by 3, use >= instead of ==.",
      s: [
        j({
          q: "Win at 10 points.",
          where: "Inside catchFood, under the score line.",
          o: [["win", 'if (points == 10) {\n    endGame("You win!");\n  }']],
          re: /if\s*\(points\s*(?:==|>=)\s*\d+\)\s*\{\s*endGame\("[^"]+"\);?\s*\}/,
          at: /score\.textContent\s*=\s*points;?/,
          sep: "\n  ",
          same: [
            ["onscore", { N: 10 }],
            ["over", { W: "WIN" }],
          ],
        }),
        j({
          q: "End the game when there are no lives left.",
          where: "Inside ouch, under the goTo line.",
          o: [["lose", 'if (hearts == 0) {\n    endGame("Good try!");\n  }']],
          re: /if\s*\(hearts\s*(?:==|<=)\s*0\)\s*\{\s*endGame\("[^"]+"\);?\s*\}/,
          at: /goTo\(hero,[^;]*;/,
          sep: "\n  ",
        }),
        j({
          q: "Make the button start a new game.",
          where: "At the bottom.",
          o: [["again", "again.onclick = playAgain;"]],
          re: /again\.onclick\s*=\s*playAgain;?/,
        }),
      ],
      x: [
        "Cheer the player on. Put this inside catchFood.",
        'if (points == 5) {\n    message.textContent = "Half way!";\n  }',
      ],
    },
  ];

  const t = (a, l, p, y, d) => ({ a, l, p, y, d });
  CODE.T = [
    t(
      [
        "A web page is made from tags",
        "**HTML** is a set of labels called **tags**.",
        "A tag tells the computer what something is.",
        "Most tags come in pairs. One **opens** and one **closes**. Your words go in the middle.",
      ],
      "A tag is like the label on a box. The label tells you what is inside.",
      [
        ["<h1>", "Opening tag. The heading starts here."],
        ["Catch Game", "Your words. This is what people see."],
        ["</h1>", "Closing tag. The slash means stop."],
      ],
      [
        "**h1** is the biggest heading.",
        "**p** is a paragraph. It holds normal words.",
        "**i** makes a word slant. It closes before the p does.",
      ],
      [
        "HTML stands for **HyperText Markup Language**.",
        "A **browser**, such as Edge or Chrome, reads your HTML from top to bottom.",
        "Blocks and code are the same idea. Code is just typed.",
      ],
    ),
    t(
      [
        "Boxes inside boxes",
        "A **div** is a box. It can hold other boxes.",
        "The **game** box is the screen. The hero and food go inside.",
        "The **id** is a name tag. In blocks, the name was mySprite.",
      ],
      "It is like a toy box. The big box holds the smaller things.",
      [
        ["<div", "Make a box."],
        [' id="hero"', "Its name tag is hero."],
        [">", "End of the opening tag."],
        ["🧑‍🚀", "Your hero. Use the picture keys to add it."],
        ["</div>", "Close the box."],
      ],
      [
        "This box is empty, so you can’t see it yet.",
        "This does the same job as the set mySprite block.",
        "This is like mySprite2. We call it food.",
      ],
      [
        "Things inside other things are called **nested**.",
        "We leave two spaces at the start to show what is inside the box.",
        "Each id can only be used once on a page.",
      ],
    ),
    t(
      [
        "Show the numbers",
        "The **score** starts at 0 and **lives** start at 3.",
        "The number has its own **id**, so your code can change it.",
        "The word Score stays the same.",
      ],
      "It is like a scoreboard. The word is painted on. Only the number changes.",
      [
        ["<p>Score: ", "The words on the scoreboard."],
        ['<b id="score">', "Start bold. Its name tag is score."],
        ["0", "The number to begin with."],
        ["</b>", "Stop bold."],
        ["</p>", "End of the paragraph."],
      ],
      [
        "This is like mySprite3. We call it baddie.",
        "With blocks, the score showed by itself. Now you make it.",
        "Three lives, just like the set life block.",
      ],
      [
        "Close the inside tag first. **b** closes before **p**.",
        "The numbers don’t change yet. That is a job for JavaScript.",
        "Game makers call the score and lives the **HUD**.",
      ],
    ),
    t(
      [
        "Lists make things clear",
        "**ul** makes a list.",
        "Each **li** is one thing in the list.",
        "Every li goes between <ul> and </ul>.",
      ],
      "It is like a shopping list. One thing on each line.",
      [
        ["<ul>", "Start the list."],
        ["<li>", "Start one thing."],
        ["Get 10 points to win", "Your rule."],
        ["</li>", "End of that thing."],
        ["</ul>", "End of the list."],
      ],
      [
        "You need both ul tags, with the li inside.",
        "The new li goes under the first one.",
        "Now anyone can learn how to play.",
      ],
      [
        "**ul** stands for unordered list. That means the order doesn’t matter.",
        "**ol** makes a list with numbers.",
        "Short rules are easier to remember.",
      ],
    ),
    t(
      [
        "Get ready for JavaScript",
        "The **message** will say Go! and You win!",
        "The **button** will start a new game.",
        "They need an **id**, so JavaScript can find them.",
      ],
      "It is like building a light switch before you join the wires.",
      [
        ["<button", "Make a button."],
        [' id="again"', "Its name tag is again."],
        [">", "End of the opening tag."],
        ["Play again", "The words on the button."],
        ["</button>", "Stop the button."],
      ],
      [
        "The words here will change during the game.",
        "The button is there, but it does nothing yet.",
        "**hr** draws a line. It has no closing tag.",
      ],
      [
        "All the HTML for your game is finished. Well done!",
        "Tags with no closing tag are called **void** tags.",
        "Next you will make it look good with CSS.",
      ],
    ),
    t(
      [
        "CSS makes it look good",
        "**CSS** changes how the page looks.",
        "First say what to change. Then open a {",
        "**#game** means: find the thing with the name tag game.",
      ],
      "HTML is like building a room. CSS is like painting it.",
      [
        ["#game", "Find the thing named game."],
        [" {", "Start the rule."],
        ["\n  background", "What to change."],
        [": skyblue;", "The new colour."],
        ["\n}", "Stop the rule."],
      ],
      [
        "This is the same as the set background color block.",
        "**body** is the whole page.",
        "Light words are easy to read on a dark page.",
      ],
      [
        "There are more than 140 colour names in CSS.",
        "The **#** is called a hash. It means id.",
        "Strong **contrast** helps everyone to read.",
      ],
    ),
    t(
      [
        "Every screen has a size",
        "**Width** is how wide. **Height** is how tall.",
        "We count in **pixels**. They are tiny dots of light.",
        "A **border** is a line around the edge.",
      ],
      "It is like marking out a pitch before the match.",
      [
        ["width", "How wide"],
        [":", "will it be?"],
        [" 480", "480"],
        ["px", "pixels."],
        [";", "End of the line."],
      ],
      [
        "In blocks the screen was 160 wide. This one is 3 times bigger.",
        "In blocks it was 120 tall. 3 times 120 is 360.",
        "6 pixels thick, one solid line, in gold.",
      ],
      [
        "A phone screen has millions of pixels.",
        "Width and height go in the same { } as the background.",
        "Most game screens are wider than they are tall.",
      ],
    ),
    t(
      [
        "Left and top say where",
        "In blocks you used **x** and **y**.",
        "In CSS we say **left** and **top**.",
        "Left is how far across. Top is how far down.",
      ],
      "It is like treasure map steps. Ten steps across, five steps down.",
      [
        ["#hero {", "Find the hero."],
        ["\n  left", "How far from the left side?"],
        [": 100px;", "100 pixels."],
        ["\n}", "Stop the rule."],
      ],
      [
        "A bigger number moves the hero to the right.",
        "Leave a gap, so the player has to move.",
        "A smaller **top** is higher up the screen.",
      ],
      [
        "**position: absolute** lets something sit anywhere. That part was made for you.",
        "top: 0 is the very top edge.",
        "Films call this **blocking**. It means deciding where everyone stands.",
      ],
    ),
    t(
      [
        "Small changes look smart",
        "**text-align** moves the words.",
        "**margin: auto** shares the space on both sides.",
        "That puts the game in the middle.",
      ],
      "It is like hanging a picture. You leave the same gap on each side.",
      [
        ["#game {", "Find the game screen."],
        ["\n  margin", "The space around it"],
        [": auto;", "is shared out evenly."],
        ["\n}", "Stop the rule."],
      ],
      [
        "Everything in the page lines up in the middle.",
        "The left and right gaps are now the same.",
        "A bright button is easy to find.",
      ],
      [
        "You write **center**, the American way.",
        "All the CSS for your game is finished.",
        "Next comes JavaScript, to make it work.",
      ],
    ),
    t(
      [
        "JavaScript makes it work",
        "In blocks you said: move mySprite with buttons.",
        "In code you type: **moveWithKeys(hero);**",
        "The name in the brackets says who to move.",
      ],
      "It is like telling a dog: sit, Max! First the job, then the name.",
      [
        ["moveWithKeys", "The job: move with the arrow keys."],
        ["(", "Open the bracket."],
        ["hero", "Who? The hero."],
        [")", "Close the bracket."],
        [";", "End of the line."],
      ],
      [
        "Now the arrow keys work, just like in your block game.",
        "Same job as the stay in screen ON block.",
        "**textContent** means the words inside something.",
      ],
      [
        "The lines that start with **const** were made for you. They find things on your page.",
        "**moveWithKeys** is a helper. Someone wrote it so you don’t have to. Real coders use helpers too.",
        "Big letters in the middle of a name are called **camel case**.",
      ],
    ),
    t(
      [
        "When this happens, do that",
        "In blocks you used: on Player overlaps Food.",
        "In code you make a **function**. It is a list of jobs with a name.",
        "**whenTouching** tells the computer when to do it.",
      ],
      "It is like a doorbell. When someone presses it, you open the door.",
      [
        ["whenTouching", "When these touch:"],
        ["(hero,", "the hero"],
        [" food,", "and the food,"],
        [" catchFood", "do the jobs in catchFood."],
        [");", "End of the line."],
      ],
      [
        "The list is empty. The jobs go inside it.",
        "Same job as the pick random block.",
        "Nothing happens until this line joins them up.",
      ],
      [
        "The blocks that joined under on Player overlaps Food are now inside { }.",
        "There are no () after catchFood here. We are only saying its name.",
        "Something the computer waits for is called an **event**.",
      ],
    ),
    t(
      [
        "The computer can remember",
        "A **variable** is a box with a name.",
        "**let points = 0** makes the box and puts 0 in it.",
        "**points = points + 1** adds one more.",
      ],
      "It is like putting a counter in a cup each time you catch.",
      [
        ["points", "Change the box called points."],
        [" =", "Put this in it:"],
        [" points", "what is in there now..."],
        [" + 1", "...add one more."],
        [";", "End of the line."],
      ],
      [
        "The score starts at 0.",
        "Same job as the change score by 1 block.",
        "The box is hidden. This line shows the number on the page.",
      ],
      [
        "Blocks made the box for you. In code, you make it.",
        "You only write **let** once, when you make the box.",
        "Taking away works too: points - 1.",
      ],
    ),
    t(
      [
        "A challenge makes it fun",
        "**bounce** makes the baddie move and turn at the edges.",
        "**ouch** takes one life away.",
        "**goTo** puts the hero back at the side.",
      ],
      "It is like a game of tag. If you are caught, you go back to the start.",
      [
        ["hearts = hearts - 1;", "Take one life away."],
        ["\nlives.textContent = hearts;", "Show how many are left."],
        ["\ngoTo(hero, 20, 160);", "Put the hero back: 20 across, 160 down."],
      ],
      [
        "One line does the job of two blocks.",
        "The jobs happen from top to bottom.",
        "Same job as on Player overlaps Enemy.",
      ],
      [
        "The number box is called hearts, because lives is the name of the words on the page.",
        "Three jobs in one function is easy to reuse.",
        "Making a game not too hard and not too easy is called **balancing**.",
      ],
    ),
    t(
      [
        "The computer can check",
        "**if** asks a question. The answer is yes or no.",
        "**==** means: is the same as.",
        "If the answer is yes, it does the jobs in the { }.",
      ],
      "If the light is green, go.",
      [
        ["if", "Ask a question:"],
        [" (points", "is points"],
        [" ==", "the same as"],
        [" 10)", "10?"],
        [' { endGame("You win!"); }', "If yes, end the game."],
      ],
      [
        "Same job as on score 10, game over WIN.",
        "At 0 lives, the game stops.",
        "**playAgain** puts everything back to the start.",
      ],
      [
        "One = puts something in a box. Two == asks a question.",
        "You made the same game twice: once with blocks, once with code.",
        "MakeCode and Scratch turn blocks into code like this for you.",
      ],
    ),
  ];

  /* ---------- Watch it run ---------- */
  const at = (e, x, y) =>
    e
      ? `<span style="position:absolute;left:${x}px;top:${y}px;font-size:28px;line-height:1">${e}</span>`
      : "";
  const scr = (o = {}) =>
    `<div style="position:relative;width:240px;height:150px;margin:auto;background:skyblue;border:4px solid gold;overflow:hidden">${at("🧑‍🚀", ...(o.h || [40, 60]))}${at("🍎", ...(o.f || [140, 60]))}${at("🦇", ...(o.b || [180, 8]))}</div><p>Score: <b>${o.s ?? 0}</b> &nbsp; Lives: <b>${o.l ?? 3}</b></p><p>${o.m || "Go!"}</p>`;
  const look = ".b{text-align:center;background:darkgreen;color:white}p{margin:6px}";
  const g = (o) => ({ h: scr(o) });
  const H = "<h1>Catch Game</h1>",
    P = "<p>Catch the food. Dodge the baddie!</p>";
  const pl = (css) => `.b{background:darkgreen;color:white}#game{${css}}`,
    three = '<div id="game"><div id="hero">🧑‍🚀</div><div id="food">🍎</div><div id="baddie">🦇</div></div>',
    abs = "background:skyblue;width:240px;height:150px;position:relative;border:4px solid gold",
    pos = "#hero,#food,#baddie{position:absolute;left:180px;top:60px;font-size:28px;line-height:1}";
  CODE.JS = {
    0: {
      en: [
        "Make a big heading that says Catch Game.",
        "Make some words that tell the player what to do.",
        "Make some words. Slant the last one.",
      ],
      act: "Write h1 on one sticky note and /h1 on another. Put a word card between them. Take the /h1 note away and ask what goes wrong.",
      t: "h",
      code: [H, P, "<p>Made by <i>me</i></p>"],
      run: [
        [[0, "<h1>"], "Start a big heading.", { h: "" }],
        [[0, "Catch Game"], "These are the words people see.", { h: H }],
        [[0, "</h1>"], "Stop the heading."],
        [1, "Add some normal words.", { h: H + P }],
        [2, "Add who made it. The name slants.", { h: H + P + "<p>Made by <i>me</i></p>" }],
      ],
    },
    1: {
      en: [
        "Make a box named game.",
        "Make a box named hero. Put an astronaut in it.",
        "Make a box named food. Put an apple in it.",
      ],
      act: "Put a big box on the table and label it game. Put two small things inside, labelled hero and food. Ask: which box is the hero in?",
      t: "h",
      code: ['<div id="game">', '  <div id="hero">🧑‍🚀</div>', '  <div id="food">🍎</div>', "</div>"],
      run: [
        [0, "Open the game box. It is empty.", { h: H + P }],
        [1, "Put the hero inside.", { h: H + P + "<div>🧑‍🚀</div>" }],
        [2, "Put the food inside.", { h: H + P + "<div>🧑‍🚀</div><div>🍎</div>" }],
        [3, "Close the game box."],
      ],
    },
    2: {
      en: [
        "Make a box named baddie. Put a bat in it.",
        "Write Score. Then a bold 0 named score.",
        "Write Lives. Then a bold 3 named lives.",
      ],
      act: "Write Score on the board and put a number card next to it. Swap the card for a new number. The word never changes.",
      t: "h",
      code: [
        '  <div id="baddie">🦇</div>',
        "</div>",
        '<p>Score: <b id="score">0</b></p>',
        '<p>Lives: <b id="lives">3</b></p>',
      ],
      run: [
        [0, "Add the baddie to the game box.", { h: "<div>🧑‍🚀</div><div>🍎</div><div>🦇</div>" }],
        [1, "The game box ends here."],
        [
          2,
          "Show the score under it.",
          { h: "<div>🧑‍🚀</div><div>🍎</div><div>🦇</div><p>Score: <b>0</b></p>" },
        ],
        [
          3,
          "Show the lives.",
          { h: "<div>🧑‍🚀</div><div>🍎</div><div>🦇</div><p>Score: <b>0</b></p><p>Lives: <b>3</b></p>" },
        ],
      ],
    },
    3: {
      en: ["Start a list. Add one rule. Stop the list.", "Add another rule.", "Add one more rule."],
      act: "Each student says one rule for a game they know. Write them one under another. You have made a list.",
      t: "h",
      code: [
        "<ul>",
        "  <li>Press the arrow keys to move</li>",
        "  <li>Catch the food for a point</li>",
        "  <li>Get 10 points to win</li>",
        "</ul>",
      ],
      run: [
        [0, "Start a list.", { h: "" }],
        [1, "Rule one.", { h: "<ul><li>Press the arrow keys to move</li></ul>" }],
        [
          2,
          "Rule two.",
          { h: "<ul><li>Press the arrow keys to move</li><li>Catch the food for a point</li></ul>" },
        ],
        [
          3,
          "Rule three.",
          {
            h: "<ul><li>Press the arrow keys to move</li><li>Catch the food for a point</li><li>Get 10 points to win</li></ul>",
          },
        ],
        [4, "The list is finished."],
      ],
    },
    4: {
      en: ["Make some words named message.", "Make a button named again.", "Draw a line."],
      act: "Press a light switch that is not joined to anything, or a pretend one on card. Nothing happens. Ask: what is missing?",
      t: "h",
      code: ['<p id="message">Ready?</p>', '<button id="again">Play again</button>', "<hr>"],
      run: [
        [0, "Add a message. We can change it later.", { h: "<p>Ready?</p>" }],
        [1, "Add a button. It does nothing yet.", { h: "<p>Ready?</p><button>Play again</button>" }],
        [2, "Draw a line across the page.", { h: "<p>Ready?</p><button>Play again</button><hr>" }],
      ],
    },
    5: {
      en: [
        "On the game box, make the background sky blue.",
        "On the whole page, make the background dark green.",
        "On the whole page, make the words white.",
      ],
      act: "Hold white paper, then yellow paper, over some dark card. Ask: which words would be easiest to see from the back of the room?",
      t: "c",
      code: [
        "#game {",
        "  background: skyblue;",
        "}",
        "body {",
        "  background: darkgreen;",
        "  color: white;",
        "}",
      ],
      run: [
        [0, "Find the game box.", { h: "<h2>Catch Game</h2>" + three, c: "" }],
        [1, "Paint it sky blue.", { c: "#game{background:skyblue}" }],
        [3, "Find the whole page."],
        [
          4,
          "Paint it dark green. The words are hard to see.",
          { c: ".b{background:darkgreen}#game{background:skyblue}" },
        ],
        [
          5,
          "Make the words white. Much better.",
          { c: ".b{background:darkgreen;color:white}#game{background:skyblue}" },
        ],
      ],
    },
    6: {
      en: [
        "Make the game 480 pixels wide.",
        "Make the game 360 pixels tall.",
        "Draw a gold line around it, 6 pixels thick.",
      ],
      act: "Mark out a rectangle on the floor with tape. First the width, then the height. Then stand inside: this is the game screen.",
      t: "c",
      code: [
        "#game {",
        "  background: skyblue;",
        "  width: 480px;",
        "  height: 360px;",
        "  border: 6px solid gold;",
        "}",
      ],
      run: [
        [0, "Find the game box.", { h: three, c: pl("background:skyblue") }],
        [2, "Make it 480 wide. (This picture is half size.)", { c: pl("background:skyblue;width:240px") }],
        [3, "Make it 360 tall.", { c: pl("background:skyblue;width:240px;height:150px") }],
        [
          4,
          "Draw a gold edge.",
          { c: pl("background:skyblue;width:240px;height:150px;border:4px solid gold") },
        ],
      ],
    },
    7: {
      en: [
        "Put the hero 100 from the left.",
        "Put the food 240 from the left.",
        "Put the baddie 20 from the top.",
      ],
      act: "Use your taped rectangle. Call out: three steps across, two steps down. A student finds the place.",
      t: "c",
      code: [
        "#hero {",
        "  left: 100px;",
        "}",
        "#food {",
        "  left: 240px;",
        "}",
        "#baddie {",
        "  top: 20px;",
        "}",
      ],
      run: [
        [0, "Everyone is in the same place. Find the hero.", { h: three, c: pl(abs) + pos }],
        [1, "Move the hero left.", { c: pl(abs) + pos + "#hero{left:50px}" }],
        [4, "Move the food.", { c: pl(abs) + pos + "#hero{left:50px}#food{left:120px}" }],
        [
          7,
          "Move the baddie up.",
          { c: pl(abs) + pos + "#hero{left:50px}#food{left:120px}#baddie{top:10px}" },
        ],
      ],
    },
    8: {
      en: [
        "Put all the words in the middle.",
        "Share the space on both sides of the game.",
        "Make the button gold.",
      ],
      act: "Slide a book along a desk until the gaps on both sides match. That is margin: auto.",
      t: "c",
      code: [
        "body {",
        "  text-align: center;",
        "}",
        "#game {",
        "  margin: auto;",
        "}",
        "button {",
        "  background: gold;",
        "}",
      ],
      run: [
        [
          0,
          "Find the whole page.",
          {
            h: "<h2>Catch Game</h2>" + three + "<p><button>Play again</button></p>",
            c: pl(abs) + pos + "#hero{left:50px}#food{left:120px}#baddie{top:10px}",
          },
        ],
        [
          1,
          "Words go to the middle.",
          {
            c: ".b{text-align:center}" + pl(abs) + pos + "#hero{left:50px}#food{left:120px}#baddie{top:10px}",
          },
        ],
        [
          4,
          "The game goes to the middle.",
          {
            c:
              ".b{text-align:center}" +
              pl(abs + ";margin:auto") +
              pos +
              "#hero{left:50px}#food{left:120px}#baddie{top:10px}",
          },
        ],
        [
          7,
          "The button turns gold.",
          {
            c:
              ".b{text-align:center}" +
              pl(abs + ";margin:auto") +
              pos +
              "#hero{left:50px}#food{left:120px}#baddie{top:10px}button{background:gold}",
          },
        ],
      ],
    },
    9: {
      en: ["Hero, move with the arrow keys.", "Hero, stay on the screen.", "Change the message to Go!"],
      act: "One student is the hero. Give orders with a job and a name: walk, Sam. Stop, Sam. That is the job, then the brackets.",
      t: "j",
      code: ["moveWithKeys(hero);", "stayInScreen(hero);", 'message.textContent = "Go!";'],
      run: [
        [0, "Join the arrow keys to the hero.", { h: scr({ m: "Ready?" }), c: look }],
        [1, "Tell the hero not to leave the screen."],
        [2, "Change the message.", g({})],
        [-1, "The player presses the right arrow.", {}, 1],
        [0, "The hero moves!", g({ h: [90, 60] })],
      ],
    },
    10: {
      en: [
        "Make a list of jobs called catchFood.",
        "Food, jump somewhere new.",
        "When the hero touches the food, do catchFood.",
      ],
      act: "Give one student the name catchFood and one job: put the apple somewhere new. When you tap the apple, they do their job.",
      t: "j",
      code: ["whenTouching(hero, food, catchFood);", "function catchFood() {", "  jump(food);", "}"],
      run: [
        [0, "The computer watches the hero and the food.", { ...g({}), c: look }],
        [-1, "The player moves the hero to the food.", g({ h: [90, 60] }), 1],
        [0, "They touch! Do catchFood.", g({ h: [125, 60] })],
        [2, "The food jumps somewhere new.", g({ h: [125, 60], f: [30, 105] })],
        [0, "Keep watching for the next one."],
      ],
    },
    11: {
      en: [
        "Make a box called points. Put 0 in it.",
        "Points is now points add 1.",
        "Show points on the page.",
      ],
      act: "Drop a counter into a cup each time someone says catch. Ask: how many now? The cup is the variable.",
      t: "j",
      code: [
        "let points = 0;",
        "function catchFood() {",
        "  jump(food);",
        "  points = points + 1;",
        "  score.textContent = points;",
        "}",
      ],
      run: [
        [0, "Make a box called points. Put 0 in it.", { ...g({}), c: look, box: 0 }],
        [1, "The hero touches the food!", g({ h: [125, 60] })],
        [2, "The food jumps.", g({ h: [125, 60], f: [30, 105] })],
        [3, "0 add 1 makes 1. Put it in the box.", { box: 1 }],
        [4, "Show it on the page.", g({ h: [125, 60], f: [30, 105], s: 1 })],
        [1, "Another catch!", g({ h: [35, 95], f: [30, 105], s: 1 })],
        [2, "The food jumps again.", g({ h: [35, 95], f: [150, 100], s: 1 })],
        [3, "1 add 1 makes 2.", { box: 2 }],
        [4, "Show the new score.", g({ h: [35, 95], f: [150, 100], s: 2 })],
      ],
    },
    12: {
      en: [
        "Baddie, move and bounce.",
        "Take away a life. Show the lives. Put the hero back.",
        "When the hero touches the baddie, do ouch.",
      ],
      act: "Three students each hold one job card: take one away, show the number, go back. Say ouch, and they do their jobs in order.",
      t: "j",
      box: "hearts",
      code: [
        "function ouch() {",
        "  hearts = hearts - 1;",
        "  lives.textContent = hearts;",
        "  goTo(hero, 20, 160);",
        "}",
      ],
      run: [
        [
          0,
          "The baddie touches the hero. Do ouch.",
          { ...g({ h: [120, 50], b: [135, 45] }), c: look, box: 3 },
        ],
        [1, "3 take away 1 is 2.", { box: 2 }],
        [2, "Show 2 on the page.", g({ h: [120, 50], b: [135, 45], l: 2 })],
        [3, "Put the hero back at the side.", g({ h: [10, 60], b: [150, 60], l: 2 })],
        [4, "The jobs are done. Carry on playing."],
      ],
    },
    13: {
      en: [
        "If points is the same as 10, end the game. Say: You win!",
        "If hearts is the same as 0, end the game. Say: Good try!",
        "When the button is pressed, play again.",
      ],
      act: "Hold up number cards from 7 to 10. After each one, everyone asks: is it 10? Shout no, no, no, yes! Then cheer.",
      t: "j",
      code: [
        "points = points + 1;",
        "score.textContent = points;",
        "if (points == 10) {",
        '  endGame("You win!");',
        "}",
      ],
      run: [
        [0, "A catch! 8 add 1 makes 9.", { ...g({ s: 8 }), c: look, box: 9 }],
        [1, "Show 9.", g({ s: 9 })],
        [2, "Is 9 the same as 10? No. Skip the jobs inside."],
        [0, "Another catch! 9 add 1 makes 10.", { box: 10 }],
        [1, "Show 10.", g({ s: 10 })],
        [2, "Is 10 the same as 10? Yes!"],
        [3, "End the game. You win!", g({ s: 10, m: "🏆 You win!" })],
      ],
    },
  };
}
