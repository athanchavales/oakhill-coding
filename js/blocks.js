/* Year 9, Unit 1: the catch game. Drag-and-drop blocks, plus the little game engine that runs them. */
const CATCH = { blocks: true, L: [], T: [], JS: {} };
const HEROES = ["🧑‍🚀", "🦊", "🐸", "🤖", "🧙", "🐱", "⚽"],
  FOODS = ["🍎", "🍕", "🍩", "🍓", "⭐", "💎", "🏀"],
  BADDIES = ["🦇", "👻", "🐍", "👾", "🌵", "🦈"],
  SKY = [
    ["light blue", "#87f2ff"],
    ["dark blue", "#1d2a6b"],
    ["green", "#6fcf62"],
    ["purple", "#8e4ec6"],
    ["pink", "#ff93c4"],
    ["orange", "#ff9e3d"],
    ["black", "#111111"],
  ];
const opt = (a) => a.map((x) => [x, x]);
const HAT = 1;
/* name: [colour, words, what goes in the gaps, hat?] */
const BK = {
  start: ["#1f9d55", "on start", [], HAT],
  bg: ["#4b6584", "set background color to %1", [["C", SKY]]],
  hero: ["#d6304f", "set mySprite to sprite %1 of kind Player", [["C", opt(HEROES)]]],
  move: ["#d0401c", "move mySprite with buttons", []],
  stay: ["#3d6fe0", "set mySprite stay in screen %1", [["S", opt(["ON", "OFF"])]]],
  food: ["#d6304f", "set mySprite2 to sprite %1 of kind Food", [["C", opt(FOODS)]]],
  foodpos: [
    "#3d6fe0",
    "set mySprite2 position to x %1 y %2",
    [
      ["X", 120, 0, 160],
      ["Y", 60, 0, 120],
    ],
  ],
  onfood: ["#3d6fe0", "on Player overlaps Food", [], HAT],
  jump: ["#3d6fe0", "set otherSprite position to pick random", []],
  score: ["#b8486b", "change score by %1", [["N", 1, -100, 100]]],
  sound: ["#b8109a", "play sound %1", [["C", opt(["ba ding", "pew", "jump up", "power up"])]]],
  life: ["#b8486b", "set life to %1", [["N", 3, 1, 20]]],
  enemy: ["#d6304f", "set mySprite3 to sprite %1 of kind Enemy", [["C", opt(BADDIES)]]],
  vel: [
    "#3d6fe0",
    "set mySprite3 velocity to vx %1 vy %2",
    [
      ["X", 50, -200, 200],
      ["Y", 50, -200, 200],
    ],
  ],
  wall: ["#3d6fe0", "set mySprite3 bounce on wall %1", [["S", opt(["ON", "OFF"])]]],
  onenemy: ["#3d6fe0", "on Player overlaps Enemy", [], HAT],
  hurt: ["#b8486b", "change life by %1", [["N", -1, -20, 20]]],
  back: [
    "#3d6fe0",
    "set mySprite position to x %1 y %2",
    [
      ["X", 20, 0, 160],
      ["Y", 60, 0, 120],
    ],
  ],
  onscore: ["#b8486b", "on score %1", [["N", 10, 1, 1000]], HAT],
  over: ["#7a4bc9", "game over %1", [["W", opt(["WIN", "LOSE"])]]],
};
if (window.Blockly)
  for (const [k, [colour, text, args, hat]] of Object.entries(BK))
    Blockly.Blocks[k] = {
      init() {
        this.jsonInit({
          message0: text,
          args0: args.map(([name, a, min, max]) =>
            Array.isArray(a)
              ? { type: "field_dropdown", name, options: a }
              : { type: "field_number", name, value: a, min, max, precision: 1 },
          ),
          colour,
          ...(hat ? {} : { previousStatement: null }),
          nextStatement: null,
          tooltip: "",
        });
        if (hat) this.hat = "cap";
      },
    };

/* saved blocks <-> simple lists: [[type, {gaps}], ...] */
const parseWs = (j) => {
  try {
    return JSON.parse(j || "{}").blocks?.blocks || [];
  } catch (e) {
    return [];
  }
};
const chain = (b) => {
  const o = [];
  for (; b; b = b.next?.block) o.push([b.type, b.fields || {}]);
  return o;
};
/* every hat, with the blocks joined under it */
const hats = (j) =>
  parseWs(j)
    .map(chain)
    .filter((s) => BK[s[0][0]]?.[3] === HAT);
const toWs = (stacks) => {
  let y = 20;
  return JSON.stringify({
    blocks: {
      languageVersion: 0,
      blocks: stacks.map((s) => {
        const top = s.reduceRight(
          (n, [type, fields]) => ({ type, fields, ...(n ? { next: { block: n } } : {}) }),
          null,
        );
        const at = { ...top, x: 20, y, ...(top.type === "start" ? { deletable: false } : {}) };
        y += 60 + s.length * 50;
        return at;
      }),
    },
  });
};
/* is this block joined under that hat? */
const under = (hat, type) => (j) => hats(j).some((s) => s[0][0] === hat && s.some((b) => b[0] === type));
const both =
  (...f) =>
  (j) =>
    f.every((g) => g(j));

/* ---------- the engine: turns the blocks into a page that plays ---------- */
const ENGINE = String.raw`
const cv=document.querySelector("canvas"),x=cv.getContext("2d"),K={},P={},say=document.querySelector("#say");
let bg="#cfd8d3",hero=null,food=null,bad=null,move=false,stay=false,score=null,life=null,over="",ac=null,hit={},t0=0;
const spr=(e,a,b)=>({e,x:a,y:b,vx:0,vy:0,wall:false});
function snd(n){try{ac=ac||new AudioContext();const S={"ba ding":[[988,0],[1319,.09]],"pew":[[900,0],[500,.05],[250,.1]],"jump up":[[300,0],[450,.06],[650,.12]],"power up":[[440,0],[554,.08],[659,.16],[880,.24]]}[n]||[[600,0]];
S.forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17)})}catch(e){}}
const DO={
bg:f=>{bg=f.C},hero:f=>{hero=spr(f.C,80,60)},move:()=>{move=true},stay:f=>{stay=f.S!=="OFF"},
food:f=>{food=spr(f.C,80,60)},foodpos:f=>{if(food){food.x=+f.X;food.y=+f.Y}},
jump:()=>{const o=now==="onenemy"?bad:food;if(o){let n=0;do{o.x=12+Math.random()*136;o.y=24+Math.random()*84}while(hero&&Math.hypot(o.x-hero.x,o.y-hero.y)<34&&++n<30)}},
score:f=>{score=(score||0)+ +f.N},sound:f=>snd(f.C),life:f=>{life=+f.N},enemy:f=>{bad=spr(f.C,120,20)},
vel:f=>{if(bad){bad.vx=+f.X;bad.vy=+f.Y}},wall:f=>{if(bad)bad.wall=f.S!=="OFF"},hurt:f=>{life=(life==null?3:life)+ +f.N},
back:f=>{if(hero){hero.x=+f.X;hero.y=+f.Y}},over:f=>{over=f.W}};
let now="",won={};
function run(h,test){for(const s of CODE)if(s[0][0]===h&&(!test||test(s[0][1])))for(const b of s.slice(1)){now=h;(DO[b[0]]||(()=>{}))(b[1])}}
function begin(){hero=food=bad=null;move=stay=false;score=life=null;over="";won={};hit={};bg="#cfd8d3";run("start");document.querySelector("#again").hidden=true;say.textContent=""}
const near=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.y-b.y)<14;
function check(){const s=score||0;for(const c of CODE)if(c[0][0]==="onscore"&&s>=+c[0][1].N&&!won[c[0][1].N]){won[c[0][1].N]=1;run("onscore",f=>f.N===c[0][1].N)}
if(!over&&life!=null&&life<=0)over="LOSE"}
function step(dt){if(over)return;
if(hero&&move){const v=80*dt;hero.x+=((K.ArrowRight||P.r?1:0)-(K.ArrowLeft||P.l?1:0))*v;hero.y+=((K.ArrowDown||P.d?1:0)-(K.ArrowUp||P.u?1:0))*v}
if(hero&&stay){hero.x=Math.max(8,Math.min(152,hero.x));hero.y=Math.max(8,Math.min(112,hero.y))}
if(bad){bad.x+=bad.vx*dt;bad.y+=bad.vy*dt;if(bad.wall){if(bad.x<8){bad.x=8;bad.vx=Math.abs(bad.vx)}if(bad.x>152){bad.x=152;bad.vx=-Math.abs(bad.vx)}if(bad.y<8){bad.y=8;bad.vy=Math.abs(bad.vy)}if(bad.y>112){bad.y=112;bad.vy=-Math.abs(bad.vy)}}}
for(const[h,o]of[["onfood",food],["onenemy",bad]]){const n=near(hero,o);if(n&&!hit[h]){run(h);check()}hit[h]=n&&near(hero,o)}
if(over){snd(over==="WIN"?"power up":"pew");document.querySelector("#again").hidden=false;say.textContent=over==="WIN"?"You win!":"Game over. Good try!"}}
function draw(){const s=cv.width/160;x.setTransform(s,0,0,s,0,0);x.fillStyle=bg;x.fillRect(0,0,160,120);x.textAlign="center";x.textBaseline="middle";x.fillStyle="#000";
x.font="15px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";for(const o of[food,bad,hero])if(o)x.fillText(o.e,o.x,o.y+1);
x.font="8px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";x.textAlign="left";if(life!=null)x.fillText(life>5?"❤️ x "+life:"❤️".repeat(Math.max(0,life)),3,8);
if(score!=null){x.font="bold 9px Verdana";x.textAlign="right";const w=x.measureText(score).width;x.fillStyle="#fff";x.fillRect(153-w,2,w+5,12);x.fillStyle="#000";x.fillText(score,156,8.500)}
if(over){x.fillStyle="rgba(0,0,0,.72)";x.fillRect(0,38,160,44);x.fillStyle=over==="WIN"?"#f4bd3a":"#fff";x.textAlign="center";x.font="bold 15px Verdana";x.fillText(over==="WIN"?"YOU WIN!":"GAME OVER",80,60)}}
function loop(t){step(Math.min(.05,(t-t0)/1000||0));t0=t;draw();requestAnimationFrame(loop)}
addEventListener("keydown",e=>{if(/^Arrow/.test(e.key)){K[e.key]=1;e.preventDefault()}});addEventListener("keyup",e=>{K[e.key]=0});addEventListener("blur",()=>{for(const k in K)K[k]=0});
document.querySelectorAll("[data-p]").forEach(b=>{const k=b.dataset.p;b.onpointerdown=e=>{P[k]=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{P[k]=0};b.oncontextmenu=e=>e.preventDefault()});
document.querySelector("#again").onclick=begin;begin();check();requestAnimationFrame(loop);`;
const gamePage = (j) => ({
  c: "body{margin:0;padding:10px;background:#12593E;color:#fff;font:18px Verdana,sans-serif;text-align:center}canvas{display:block;width:100%;max-width:560px;margin:auto;border:6px solid #0a2219;border-radius:14px;box-sizing:border-box;image-rendering:auto}.pad{display:flex;justify-content:center;gap:8px;margin-top:10px}button{font:bold 24px Verdana,sans-serif;min-width:58px;height:54px;border:0;border-radius:12px;background:#f4bd3a;color:#1d1600;cursor:pointer;touch-action:none;user-select:none}#again{padding:0 20px;font-size:18px}#say{min-height:1.300em;margin:6px 0 0}",
  h: '<canvas width="960" height="720" role="img" aria-label="Your catch game"></canvas><div class="pad"><button data-p="l" aria-label="Left">◀</button><button data-p="u" aria-label="Up">▲</button><button data-p="d" aria-label="Down">▼</button><button data-p="r" aria-label="Right">▶</button><button id="again" hidden>Play again</button></div><p id="say" role="status"></p>',
  j: "const CODE=" + JSON.stringify(hats(j)).replace(/</g, "\\u003c") + ";" + ENGINE,
});

/* ---------- the six lessons ---------- */
{
  const B = (q, show, ok, note, hint) => ({ tab: "j", bk: 1, q, show, ok, note, hint });
  const st = [
      ["bg", { C: "#87f2ff" }],
      ["hero", { C: "🧑‍🚀" }],
    ],
    mv = [
      ["move", {}],
      ["stay", { S: "ON" }],
    ],
    fd = [
      ["food", { C: "🍎" }],
      ["foodpos", { X: 120, Y: 60 }],
    ],
    en = [
      ["life", { N: 3 }],
      ["enemy", { C: "🦇" }],
      ["vel", { X: 50, Y: 50 }],
      ["wall", { S: "ON" }],
    ],
    S = ["start", {}],
    pts = [
      ["score", { N: 1 }],
      ["sound", { C: "ba ding" }],
    ],
    onf = [
      ["onfood", {}],
      ["jump", {}],
    ],
    one = [
      ["onenemy", {}],
      ["hurt", { N: -1 }],
      ["back", { X: 20, Y: 60 }],
    ],
    win = [
      ["onscore", { N: 10 }],
      ["over", { W: "WIN" }],
    ];
  CATCH.states = [
    [[S]],
    [[S, ...st]],
    [[S, ...st, ...mv]],
    [[S, ...st, ...mv, ...fd], onf],
    [
      [S, ...st, ...mv, ...fd],
      [...onf, ...pts],
    ],
    [[S, ...st, ...mv, ...fd, ...en], [...onf, ...pts], one],
    [[S, ...st, ...mv, ...fd, ...en], [...onf, ...pts], one, win],
  ];
  const join = "Drag it so it snaps on under the block above. You will see it join up.";
  CATCH.L = [
    {
      t: "Meet your hero",
      goal: "Put your own character on the screen.",
      spark: "Look at both games. What is missing from the first one?",
      quiz: ["Which one is the hero?", ["🧑‍🚀", "🍎", "🦇"], 0, "The hero is the one you control."],
      w: [
        ["Sprite", "A character or thing in a game.", "set mySprite to sprite 🧑‍🚀"],
        ["On start", "What happens when the game begins.", "on start"],
      ],
      watch: "Blocks left floating do nothing. They must join under on start.",
      s: [
        B(
          "Colour the background.",
          [S, ["bg", { C: "#87f2ff" }]],
          under("start", "bg"),
          "Drag set background color under on start. Press the colour to change it.",
          join,
        ),
        B(
          "Add your hero.",
          [["hero", { C: "🧑‍🚀" }]],
          under("start", "hero"),
          "Drag it under the background block.",
          join,
        ),
        B(
          "Choose who your hero is.",
          [["hero", { C: "🦊" }]],
          (j) => under("start", "hero")(j),
          "Press the little picture in the block and pick one you like.",
          "Press the picture inside the red block. A list opens.",
        ),
      ],
      x: ["Try three different colours. Which one makes your hero easy to see?", ""],
    },
    {
      t: "Make it move",
      goal: "Control your hero.",
      spark: "Try to move the hero in both games. What is different?",
      quiz: [
        "What makes the hero move?",
        ["The code tells it to", "Magic"],
        0,
        "The computer only does what the code says.",
      ],
      w: [
        ["Code", "Instructions the computer follows.", "move mySprite with buttons"],
        ["Control", "Make something do what you want.", "▲ ▼ ◀ ▶"],
      ],
      watch:
        "The move block must come after the hero block. Press the game once before using the arrow keys.",
      s: [
        B(
          "Let the player move the hero.",
          [["move", {}]],
          under("start", "move"),
          "Drag it under your hero block.",
          join,
        ),
        B(
          "Play it! Press the game, then use the arrow keys.",
          [["move", {}]],
          under("start", "move"),
          "You can also hold the gold arrow buttons under the game. Can you make the hero leave the screen?",
          join,
        ),
        B(
          "Keep your hero on the screen.",
          [["stay", { S: "ON" }]],
          (j) => hats(j).some((s) => s.some(([t, f]) => t === "stay" && f.S !== "OFF")),
          "Drag it under the move block. Check that it says ON.",
          "Check that the block is joined and says ON.",
        ),
      ],
      x: ["Turn stay in screen OFF. What happens? Then turn it back ON.", ""],
    },
    {
      t: "Something to catch",
      goal: "Make something happen when two things touch.",
      spark: "Move the hero to the food. What happens when they touch?",
      quiz: [
        "You touch the food. What should happen?",
        ["It jumps somewhere new", "Nothing"],
        0,
        "That makes a game. You chase it again and again.",
      ],
      w: [
        ["Event", "When this happens, do that.", "on Player overlaps Food"],
        ["Overlap", "When two things touch.", "🧑‍🚀🍎"],
        ["Random", "The computer picks. You can’t guess it.", "pick random"],
      ],
      watch: "The overlap block has a rounded top. It sits on its own and does not join under on start.",
      s: [
        B(
          "Add some food. Put it in its place.",
          [
            ["food", { C: "🍎" }],
            ["foodpos", { X: 120, Y: 60 }],
          ],
          both(under("start", "food"), under("start", "foodpos")),
          "Drag both blocks under on start. Press the picture to choose a food.",
          "You need two blocks here: the food, and its position.",
        ),
        B(
          "Listen for a touch.",
          [["onfood", {}]],
          (j) => hats(j).some((s) => s[0][0] === "onfood"),
          "Drag this one to an empty space. It starts its own stack.",
          "It has a rounded top. Leave it on its own, away from the other blocks.",
        ),
        B(
          "Make the food jump.",
          [
            ["onfood", {}],
            ["jump", {}],
          ],
          under("onfood", "jump"),
          "Join it under on Player overlaps Food. Then play!",
          "It goes under on Player overlaps Food, not under on start.",
        ),
      ],
      x: [
        "Change x and y to start the food in a corner. x goes across, up to 160. y goes down, up to 120.",
        "",
      ],
    },
    {
      t: "Score and sound",
      goal: "Keep the score.",
      spark: "Catch five in the second game. What is the computer counting?",
      quiz: [
        "When should the score go up?",
        ["When you catch the food", "All the time"],
        0,
        "The score block goes in the catching stack.",
      ],
      w: [
        ["Score", "How many points you have.", "change score by 1"],
        ["Variable", "A box that remembers a number.", "score"],
      ],
      watch: "If score is under on start, it goes up just once. It must join under on Player overlaps Food.",
      s: [
        B(
          "Add a point for each catch.",
          [
            ["onfood", {}],
            ["jump", {}],
            ["score", { N: 1 }],
          ],
          under("onfood", "score"),
          "Join it under the jump block.",
          "It goes in the stack that starts with on Player overlaps Food.",
        ),
        B(
          "Play a sound for each catch.",
          [
            ["score", { N: 1 }],
            ["sound", { C: "ba ding" }],
          ],
          under("onfood", "sound"),
          "Join it under the score block. Turn the volume up a little.",
          "It goes under the score block.",
        ),
        B(
          "Choose your favourite sound.",
          [["sound", { C: "power up" }]],
          under("onfood", "sound"),
          "Press the name of the sound to change it. Catch some food to hear it.",
          "It goes under the score block.",
        ),
      ],
      x: ["Make each catch worth 5 points. Press the number to change it.", ""],
    },
    {
      t: "Watch out!",
      goal: "Add a challenge.",
      spark: "Which game is more fun? Why?",
      quiz: [
        "What makes a good game?",
        ["Not too easy, not too hard", "Impossible to win"],
        0,
        "A little challenge makes winning feel good.",
      ],
      w: [
        ["Lives", "How many tries you have.", "set life to 3"],
        ["Velocity", "How fast, and which way.", "vx 50 vy 50"],
        ["Bounce", "Hit the wall and come back.", "bounce on wall ON"],
      ],
      watch:
        "If losing upsets a student, set life to 20, or stop after step 2. To move on without step 3, unlock the next lesson in the Teacher guide.",
      s: [
        B(
          "Give the player 3 lives and add a baddie.",
          [
            ["life", { N: 3 }],
            ["enemy", { C: "🦇" }],
          ],
          both(under("start", "life"), under("start", "enemy")),
          "Drag both blocks under on start.",
          "You need two blocks here: life and the baddie. Both go under on start.",
        ),
        B(
          "Make the baddie move and bounce.",
          [
            ["vel", { X: 50, Y: 50 }],
            ["wall", { S: "ON" }],
          ],
          both(under("start", "vel"), under("start", "wall")),
          "Join both under the baddie block.",
          "You need two blocks here: velocity and bounce. Both go under the baddie block.",
        ),
        B(
          "Lose a life when you touch it.",
          one,
          both(under("onenemy", "hurt"), under("onenemy", "back")),
          "Start a new stack with on Player overlaps Enemy. The other two join under it.",
          "The first block starts its own stack. The other two join under it.",
        ),
      ],
      x: ["Find the best speed. Try 20, then 100. Which is just right?", ""],
    },
    {
      t: "Win and share",
      goal: "Finish your game and let others play it.",
      spark: "Get to 10 points. How do you know you have won?",
      quiz: [
        "How do you find out if your game is fun?",
        ["Let someone play it", "Hide it"],
        0,
        "Watching someone play shows you what works.",
      ],
      w: [
        ["Test", "Try it to see if it works.", "Play it!"],
        ["Win", "Reach the goal.", "game over WIN"],
      ],
      watch:
        "Set the room up like an arcade, with one game on each screen. Let students choose whether to share.",
      s: [
        B(
          "Choose the winning score.",
          [["onscore", { N: 10 }]],
          (j) => hats(j).some((s) => s[0][0] === "onscore"),
          "Drag it to an empty space. Press 10 to change it.",
          "It has a rounded top. Leave it on its own.",
        ),
        B(
          "Say well done!",
          win,
          (j) =>
            hats(j).some((s) => s[0][0] === "onscore" && s.some(([t, f]) => t === "over" && f.W !== "LOSE")),
          "Join it under on score. Check that it says WIN.",
          "It joins under on score, and must say WIN.",
        ),
        B(
          "Swap seats and play each other’s games.",
          win,
          (j) => under("onscore", "over")(j),
          "Tell the maker one thing you liked.",
          "Finish step 2 first.",
        ),
      ],
      x: ["Remix it. Change the hero, food, baddie, colour and speed to make a brand new game.", ""],
    },
  ].map((l) => ({ p: "Catch game", ...l }));
  CATCH.T = [
    {
      a: [
        "Games are made of instructions",
        "The computer does what your blocks say, from top to bottom.",
        "The blocks under **on start** happen once, when the game begins.",
        "A **sprite** is a character or thing in a game.",
      ],
      l: "It is like getting ready for school. You do one thing, then the next.",
      y: [
        "The colour fills the whole screen.",
        "**mySprite** is the name of your hero. **Player** is its job.",
        "This is your game. Pick someone you like.",
      ],
      d: [
        "Computers do exactly what you say. They can’t guess what you mean.",
        "The order matters. The computer starts at the top.",
        "Real games use sprites too, from old arcade games to phone games.",
      ],
      act: "Robot teacher. Students give you one instruction at a time to cross the room. Do exactly what they say, even if it goes wrong.",
    },
    {
      a: [
        "Buttons send messages",
        "When you press an arrow, the computer moves your hero a tiny bit.",
        "It does this many times a second, so it looks smooth.",
        "**Stay in screen** stops the hero at the edge.",
      ],
      l: "It is like a remote control car. You press, and it goes.",
      y: [
        "This joins the arrow keys to your hero.",
        "Always play your game after each change. That is called testing.",
        "Without this, your hero can get lost.",
      ],
      d: [
        "A screen shows about 60 pictures every second.",
        "A game controller works in the same way as your arrow keys.",
        "Some old games let you leave one side and come back on the other.",
      ],
      act: "One student is the hero. Another holds up arrow cards. The hero takes one step for each card.",
    },
    {
      a: [
        "Games wait for things to happen",
        "An **event** means: when this happens, do that.",
        "The computer keeps checking if the hero and the food touch.",
        "**Random** means the computer picks the place.",
      ],
      l: "It is like a doorbell. Nothing happens until someone presses it.",
      y: [
        "**x** is how far across. **y** is how far down.",
        "This stack waits. It only runs when they touch.",
        "Every catch puts the food somewhere new.",
      ],
      d: [
        "A block with a rounded top starts a new stack.",
        "The screen is 160 across and 120 down.",
        "Dice are random too. You never know what comes next.",
      ],
      act: "Red card, clap. When you hold up red, everyone claps. When you hold up blue, they stop. The red card is the event.",
    },
    {
      a: [
        "The computer can remember",
        "The **score** is a number that the computer remembers.",
        "**Change score by 1** adds one more.",
        "It goes in the catching stack, so it only counts when you catch.",
      ],
      l: "It is like putting a counter in a cup each time you score.",
      y: [
        "One touch, one point.",
        "Sound tells the player they did it.",
        "The right sound makes a game feel good.",
      ],
      d: [
        "A number the computer remembers is called a **variable**.",
        "Game makers call sounds and flashes **feedback**.",
        "You could take points away by typing a minus number, like -1.",
      ],
      act: "Drop a counter into a cup each time someone says catch. Ask: how many now? The cup is the score.",
    },
    {
      a: [
        "A challenge makes it fun",
        "A baddie gives the player something to dodge.",
        "**Velocity** is how fast it goes, and which way.",
        "**Lives** let you make a mistake and try again.",
      ],
      l: "It is like a game of tag. It is only fun if someone is chasing.",
      y: [
        "The hearts show how many lives you have.",
        "**vx** is speed across. **vy** is speed down.",
        "The hero goes back to the side, so the player gets a moment to breathe.",
      ],
      d: [
        "If the speed is 0, the baddie does not move.",
        "A minus number makes it go the other way.",
        "Making a game not too hard and not too easy is called **balancing**.",
      ],
      act: "Play one round of tag at walking speed, then a slower one. Ask: which was more fun? Speed changes the game.",
    },
    {
      a: [
        "Every game needs a goal",
        "**On score 10** waits until you have 10 points.",
        "Then **game over WIN** ends the game with a cheer.",
        "Now other people can play it.",
      ],
      l: "It is like the finish line in a race.",
      y: [
        "Lower is quicker to win. Higher is harder.",
        "The player knows they have done it.",
        "Watch them play. You may spot something to change.",
      ],
      d: [
        "You can add another on score, with a different number.",
        "People who play games to find problems are called **testers**. It is a real job.",
        "In Unit 2 you will make this same game again, by typing the code.",
      ],
      act: "Set the room up as an arcade. Each student stands by their game for two minutes, then moves along one.",
    },
  ];
}
/* which blocks are in the box on the left: new ones first, then the ones you know */
const BY = [
  ["bg", "hero"],
  ["move", "stay"],
  ["food", "foodpos", "onfood", "jump"],
  ["score", "sound"],
  ["life", "enemy", "vel", "wall", "onenemy", "hurt", "back"],
  ["onscore", "over"],
];
const boxFor = (n) => ({
  kind: "flyoutToolbox",
  contents: [
    { kind: "label", text: "New blocks" },
    ...BY[n].map((type) => ({ kind: "block", type })),
    ...(n ? [{ kind: "label", text: "Blocks you know" }] : []),
    ...BY.slice(0, n)
      .flat()
      .map((type) => ({ kind: "block", type })),
  ],
});
