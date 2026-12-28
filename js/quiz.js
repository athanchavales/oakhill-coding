/* Year 10, Unit 4: the odd one out quiz. */
const QUIZ = { L: [], T: [], JS: {} };
{
  const IF = /if\s*\(this\.textContent\s*==\s*answer\)\s*\{/;
  const ROW = '\\[\\s*"[^"]+",\\s*"[^"]+",\\s*"[^"]+",\\s*"[^"]+"\\s*\\],?';
  const one = "const rounds = \\[\\s*\\[one[^\\]]*\\],";
  const btn = (id, xs, at) =>
    h({
      q: {
        one: "Add the first picture button.",
        two: "Add the odd one out.",
        three: "Add the last picture button.",
      }[id],
      where: { one: "Under the heading.", two: "Under button one.", three: "Under button two." }[id],
      o: xs.map((x) => [x, `<button id="${id}">${x}</button>`]),
      re: new RegExp(`<button id="${id}">[^<]+</button>`),
      at,
    });
  QUIZ.L = [
    {
      p: "Quiz",
      t: "Build the stage",
      goal: "Make a question with three picture answers.",
      spark: "Look at the pictures. Which is the odd one out? How do you know?",
      quiz: [
        "Which is the odd one out?",
        ["🍎", "🚗", "🍌"],
        1,
        "You can eat an apple and a banana. You can’t eat a car!",
      ],
      w: [
        ["Odd one out", "The one that does not match.", "🍎 🚗 🍌"],
        ["id", "A name tag for part of the page.", 'id="one"'],
      ],
      watch:
        "Each button needs a different id. The middle button is always the odd one out in this first round.",
      pre: {
        h: (s) =>
          s.includes('id="question"')
            ? s
            : '<h1 id="question">🔍</h1>\n<p id="result"></p>\n<p id="score"></p>\n<p id="clock"></p>\n' + s,
        c: (s) =>
          s.includes("text-align")
            ? s
            : "body {\n  text-align: center;\n  font-size: 40px;\n}\nbutton {\n  font-size: 80px;\n  padding: 20px;\n  border-radius: 20px;\n}\n" +
              s,
      },
      s: [
        btn("one", ["🍎", "🐶", "⚽"], /<h1[^>]*>[^<]*<\/h1>/),
        btn("two", ["🚗", "🌵", "🍕"], /<button id="one">[^<]*<\/button>/),
        btn("three", ["🍌", "🐱", "🏀"], /<button id="two">[^<]*<\/button>/),
      ],
      x: ["Give your quiz a name. Put it above the heading.", "<h2>Odd One Out</h2>"],
    },
    {
      p: "Quiz",
      t: "Right or wrong?",
      goal: "Make the computer decide.",
      spark: "Press each picture. How does the page tell you if you are right?",
      quiz: [
        "If it rains, take a coat. Else, wear sunglasses. It is sunny. What do you do?",
        ["Take a coat", "Wear sunglasses"],
        1,
        "It is not raining, so you do the else part.",
      ],
      w: [
        ["If", "Do this only when something is true.", "if (this.textContent == answer)"],
        ["Else", "If not, do this instead.", "else { }"],
        ["==", "Is the same as.", "this.textContent == answer"],
      ],
      watch: "Two equals signs, not one. The else goes straight after the } that ends the if.",
      pre: {
        j: (s) =>
          s.includes("const result")
            ? s
            : "// Ready made: these lines find things on your page\n" +
              ["question", "one", "two", "three", "result", "score", "clock"]
                .map((n) => `const ${n} = document.querySelector("#${n}");`)
                .join("\n") +
              "\nlet answer = two.textContent; // the middle picture is right\none.onclick = check;\ntwo.onclick = check;\nthree.onclick = check;\n\nfunction check() {\n}\n" +
              s,
      },
      s: [
        j({
          q: "Is it the right answer?",
          where: "Inside check, between the { and the }",
          o: [["if", "if (this.textContent == answer) {\n  }"]],
          re: IF,
          f: (s) => s.split("\n")[0],
          at: /function check\(\)\s*\{/,
          sep: "\n  ",
        }),
        j({
          q: "What shows when it is right?",
          where: "Inside the if.",
          o: ["✅", "🎉", "👍"].map((x) => [x, `result.textContent = "${x}";`]),
          re: /(if\s*\([^)]*\)\s*\{[^}]*?)result\.textContent\s*=\s*"[^"]+";?/,
          at: IF,
          sep: "\n    ",
        }),
        j({
          q: "What shows when it is wrong? Then press your button!",
          where: "After the } that ends the if.",
          o: ["❌", "🙈", "🤔"].map((x) => [x, `else {\n    result.textContent = "${x}";\n  }`]),
          re: /else\s*\{\s*result\.textContent\s*=\s*"[^"]+";?[^}]*\}/,
          at: /if\s*\([^)]*\)\s*\{[^}]*\}/,
          sep: " ",
        }),
      ],
      x: [
        "Make a right answer turn the page green. Put this inside the if.",
        'document.body.style.background = "lightgreen";',
      ],
    },
    {
      p: "Quiz",
      t: "Keep the score",
      goal: "Count the right answers.",
      spark: "Press the right answer a few times. What is the computer counting?",
      quiz: [
        "You have 2 stars. You get one more right. How many now?",
        ["2", "3", "21"],
        1,
        "2 add 1 makes 3.",
      ],
      w: [
        ["Variable", "A box that remembers something.", "let points = 0;"],
        ["Score", "How many points you have.", '"⭐ " + points'],
      ],
      watch: "let points must sit outside check, or the score goes back to 0 on every press.",
      s: [
        j({
          q: "Make a box to remember the points.",
          where: "Under the let answer line.",
          o: [["Start", "let points = 0;"]],
          re: /let points\s*=\s*\d+;?/,
          at: /let answer[^\n]*/,
        }),
        j({
          q: "Add a point for a right answer.",
          where: "Inside the if, under the result line.",
          o: [1, 5, 10].map((x) => ["Add " + x, `points = points + ${x};`]),
          re: /(if\s*\([^)]*\)\s*\{[^}]*?)points\s*=\s*points\s*\+\s*\d+;?/,
          at: /if\s*\([^)]*\)\s*\{(?:\s*result[^;]*;)?/,
          sep: "\n    ",
        }),
        j({
          q: "Show the score. Then press your button!",
          where: "Inside the if, under the points line.",
          o: ["⭐", "🏅", "💎"].map((x) => [x, `score.textContent = "${x} " + points;`]),
          re: /score\.textContent\s*=\s*"[^"]*"\s*\+\s*points;?/,
          at: /points\s*=\s*points\s*\+\s*\d+;?/,
          sep: "\n    ",
        }),
      ],
      x: ["Take a point away for a wrong answer. Put this inside the else.", "points = points - 1;"],
    },
    {
      p: "Quiz",
      t: "More rounds",
      goal: "Add your own questions to a list.",
      spark: "Play all three rounds. What happens at the end?",
      quiz: [
        "Each round has four pictures. What is the last one for?",
        ["It is the right answer", "It is spare"],
        0,
        "The last picture tells the computer which one is right.",
      ],
      w: [
        ["List", "Lots of things kept in order.", '["🐶", "🐱", "🌵"]'],
        ["Round", "One question in the quiz.", "turn = turn + 1;"],
      ],
      watch: "The fourth picture must match one of the first three exactly. Each round ends with a comma.",
      pre: {
        j: (s) =>
          s.includes("const rounds")
            ? s
            : s.replace(
                /let answer[^\n]*/,
                (m) =>
                  m +
                  "\n// Ready made: the list of rounds. Three pictures, then the answer\nlet turn = 0;\nconst rounds = [\n  [one.textContent, two.textContent, three.textContent, answer],\n];",
              ) +
              '\n// Ready made: show the next round, or finish\nfunction showRound() {\n  if (turn == rounds.length) {\n    finish();\n  } else {\n    one.textContent = rounds[turn][0];\n    two.textContent = rounds[turn][1];\n    three.textContent = rounds[turn][2];\n    answer = rounds[turn][3];\n  }\n}\nfunction finish() {\n  question.textContent = "🏆";\n  one.disabled = two.disabled = three.disabled = true;\n}\n',
      },
      s: [
        j({
          q: "Add round two.",
          where: "In the list called rounds, under the first round.",
          o: [["r2", '["🐶", "🐱", "🌵", "🌵"],']],
          re: new RegExp(`(${one}\\s*)${ROW}`),
          at: new RegExp(one),
          sep: "\n  ",
        }),
        j({
          q: "Add round three.",
          where: "In the list, under round two.",
          o: [["r3", '["⚽", "🍕", "🏀", "🍕"],']],
          re: new RegExp(`(${one}\\s*${ROW}\\s*)${ROW}`),
          at: new RegExp(`${one}\\s*${ROW}`),
          sep: "\n  ",
        }),
        j({
          q: "Go to the next round after each answer. Then press your button!",
          where: "Inside check, after the } that ends the else.",
          o: [["next", "turn = turn + 1;\n  showRound();"]],
          re: /turn\s*=\s*turn\s*\+\s*1;?\s*showRound\(\);?/,
          at: /else\s*\{\s*result[^}]*\}/,
          sep: "\n  ",
        }),
      ],
      x: ["Add as many rounds as you like. Try one about music or sport.", '["🎸", "🥁", "🐟", "🐟"],'],
    },
    {
      p: "Quiz",
      t: "Beat the clock",
      goal: "Add a timer.",
      spark: "Watch the clock. Does it make the quiz more fun or more stressful?",
      quiz: [
        "The clock says 10. One second goes by. What does it say now?",
        ["11", "9"],
        1,
        "We take away one each second.",
      ],
      w: [
        ["Timer", "Counts the time for you.", "setInterval(tick, 1000)"],
        ["Second", "1000 milliseconds.", "1000"],
      ],
      watch:
        "This is the longest lesson. Pairs can share the typing, or it can take two lessons. If timers upset a student, unlock Lesson 6 and leave this one out.",
      pre: {
        j: (s) =>
          s.includes("let timer")
            ? s
            : s
                .replace(/let answer[^\n]*/, (m) => m + "\nlet time = 30; // how many seconds\nlet timer;")
                .replace(/function finish\(\)\s*\{/, (m) => m + "\n  clearInterval(timer);"),
      },
      s: [
        j({
          q: "Take one away, then show the time.",
          o: [["tick", 'function tick() {\n  time = time - 1;\n  clock.textContent = "⏰ " + time;\n}']],
          re: /function tick\(\)\s*\{\s*time\s*=\s*time\s*-\s*1;?\s*clock\.textContent\s*=\s*"[^"]*"\s*\+\s*time;?/,
        }),
        j({
          q: "Stop the quiz at zero.",
          where: "Inside tick, under the clock line.",
          o: [["zero", "if (time == 0) {\n    finish();\n  }"]],
          re: /if\s*\(time\s*==\s*0\)\s*\{\s*finish\(\);?\s*\}/,
          at: /clock\.textContent\s*=\s*[^;]*;/,
          sep: "\n  ",
        }),
        j({
          q: "Start the clock.",
          where: "At the bottom.",
          o: [["start", "timer = setInterval(tick, 1000);"]],
          re: /timer\s*=\s*setInterval\(tick,\s*1000\);?/,
        }),
      ],
      x: ["Give players more time. Change the number in this line near the top.", "let time = 60;"],
    },
    {
      p: "Quiz",
      t: "Show time",
      goal: "Finish your quiz and be the host.",
      spark: "You are on TV! What does a good quiz host say?",
      quiz: [
        "Someone gets it wrong. What does a kind host say?",
        ["Good try!", "Ha ha!"],
        0,
        "A kind host makes people want to play again.",
      ],
      w: [
        ["Host", "The person who runs the show.", 'say("Correct!");'],
        ["Audience", "The people who watch.", "Clap, clap!"],
      ],
      watch: "Hosting is a choice. Other jobs are player, sound and camera.",
      pre: {
        j: (s) =>
          s.includes("function say(")
            ? s
            : s.replace(
                /const clock[^\n]*/,
                (m) =>
                  m +
                  "\n// Ready made: this reads words out loud\nfunction say(text) {\n  speechSynthesis.cancel();\n  speechSynthesis.speak(new SpeechSynthesisUtterance(text));\n}",
              ),
      },
      s: [
        j({
          q: "What does the host say for a right answer?",
          where: "Inside the first if, under the score line.",
          o: ["Correct!", "Brilliant!", "Yes!"].map((x) => [x, `say("${x}");`]),
          re: /(if\s*\(this[^)]*\)\s*\{[^}]*?)say\("[^"]+"\);?/,
          at: /score\.textContent\s*=\s*"[^"]*"\s*\+\s*points;?/,
          sep: "\n    ",
        }),
        j({
          q: "What does the host say at the end?",
          where: "Inside finish, at the top.",
          o: ["Well done!", "Thank you for playing!", "What a show!"].map((x) => [x, `say("${x}");`]),
          re: inFn("finish", 'say\\("[^"]+"\\);?'),
          at: /function finish\(\)\s*\{/,
          sep: "\n  ",
        }),
        c("Colour your stage.", "body", "background", ["gold", "hotpink", "skyblue", "lightgreen"]),
      ],
      x: [
        "Say something different for a high score. Put this inside finish.",
        'if (points == 3) {\n    question.textContent = "👑";\n  }',
      ],
    },
  ];
  QUIZ.T = [
    {
      a: [
        "Three buttons make one question",
        "Each picture is a **button**, so people can press it.",
        "Each button has its own **id**: one, two or three.",
        "The code will use these names later.",
      ],
      l: "It is like three doors on a game show. Each door has a number.",
      p: [
        ["<button", "Make a button."],
        [' id="one"', "Its name tag is one."],
        [">", "End of the opening tag."],
        ["🍎", "The picture on the button."],
        ["</button>", "Stop the button."],
      ],
      y: [
        "This is the first answer.",
        "The middle one is the **odd one out**. Pick something that does not match.",
        "This one goes with the first picture.",
      ],
      d: [
        "The heading and the empty lines were made for you. They will show the result, score and time.",
        "A quiz with no words can be played in any language.",
        "Good wrong answers are close to right. That makes people think.",
      ],
    },
    {
      a: [
        "Computers can make choices",
        "**if** asks a question. The answer is yes or no.",
        "Yes: do the jobs in the first { }.",
        "No: do the jobs in the **else** { }.",
      ],
      l: "If the light is green, go. Else, stop.",
      p: [
        ["if", "Ask a question."],
        [" (this.textContent", "The picture you pressed."],
        [" ==", "Is it the same as..."],
        [" answer)", "...the right answer?"],
        [" {", "If yes, do this."],
        ["\n  }", "Stop."],
      ],
      y: [
        "**this** means the button you pressed.",
        "This only happens for the right picture.",
        "**else** catches every other answer.",
      ],
      d: [
        "One = puts something in a box. Two == asks if two things are the same.",
        "Yes and no are called **true** and **false** in code.",
        "This idea was named after George Boole. We say **Boolean**.",
      ],
    },
    {
      a: [
        "A variable remembers",
        "A **variable** is a box with a name.",
        "**let points = 0** makes the box and puts 0 in it.",
        "**points = points + 1** adds one more.",
      ],
      l: "It is like counters in a cup. You add one each time.",
      p: [
        ["points", "Change the box called points."],
        [" =", "Put this in it:"],
        [" points", "what is in there now..."],
        [" + 1", "...add one more."],
        [";", "End of the line."],
      ],
      y: [
        "The score starts at 0.",
        "This is inside the **if**, so only a right answer adds a point.",
        "The **+** joins the star and the number.",
      ],
      d: [
        "Can you cheat? You can press the right answer again and again. The next lesson fixes that.",
        "Finding a problem like this is called **testing**.",
        "Joining words together is called **concatenation**.",
      ],
    },
    {
      a: [
        "A list keeps things in order",
        "A **list** goes inside square brackets [ ].",
        "Each round has three pictures, then the answer.",
        "The computer starts counting at 0, not 1.",
      ],
      l: "It is like a team sheet, or the songs on a playlist.",
      p: [
        ['["🐶",', "First picture."],
        [' "🐱",', "Second picture."],
        [' "🌵",', "Third picture."],
        [' "🌵"', "The answer. It matches one of the three."],
        ["],", "End of the round. The comma means more can come."],
      ],
      y: [
        "Now there are two rounds.",
        "You can add as many as you like.",
        "**turn** counts the rounds. **showRound** puts the next pictures on the buttons.",
      ],
      d: [
        "Coders call a list an **array**.",
        "A list inside a list is called **two-dimensional**.",
        "After the last round, the ready-made code shows a trophy.",
      ],
    },
    {
      a: [
        "A timer does a job again and again",
        "**setInterval** means: keep doing this.",
        "**1000** means every 1000 milliseconds. That is one second.",
        "Each time, we take one away.",
      ],
      l: "It is like a clock. It ticks once a second.",
      p: [
        ["timer =", "Remember this clock."],
        [" setInterval(", "Keep doing..."],
        ["tick,", "...the jobs called tick..."],
        [" 1000", "...every second."],
        [");", "End of the line."],
      ],
      y: [
        "Each tick makes the number smaller.",
        "At 0, the ready-made finish function ends the quiz.",
        "Nothing ticks until you start the clock.",
      ],
      d: [
        "You are in charge. If you don’t like the timer, you can take this line out.",
        "Rocket launches count down too.",
        "**clearInterval** stops a clock. It is already in finish.",
      ],
    },
    {
      a: [
        "The host makes the show",
        "**say** reads your words out loud.",
        "It can go anywhere you want a voice.",
        "Colour gives your show its own style.",
      ],
      l: "Think of a TV host. The voice, colours and lights all fit together.",
      p: [
        ["say", "Use the function called say."],
        ["(", "Open the bracket."],
        ['"Correct!"', "The words to speak."],
        [")", "Close the bracket."],
        [";", "End of the line."],
      ],
      y: [
        "It is inside the **if**, so it only speaks for a right answer.",
        "This speaks when the trophy appears.",
        "**background** changes the whole page.",
      ],
      d: [
        "Watch someone play without helping. You will see what to make better.",
        "Real shows have a rehearsal first.",
        "You have used if, else, variables, lists and timers. Those are in nearly every app.",
      ],
    },
  ];
  const q = (b, r = "", s = "", t = "🔍", k = "") =>
      `<h1>${t}</h1>${b.map((x) => `<button>${x}</button> `).join("")}<p>${r}</p><p>${s}</p><p>${k}</p>`,
    look =
      ".b{text-align:center}h1{font-size:36px;margin:4px}p{margin:4px;font-size:26px}button{font-size:36px;padding:8px;border-radius:12px}",
    A = ["🍎", "🚗", "🍌"];
  QUIZ.JS = {
    0: {
      en: [
        "Make a button named one. Put an apple on it.",
        "Make a button named two. Put a car on it.",
        "Make a button named three. Put a banana on it.",
      ],
      act: "Put three real things on a table, such as a pen, a pencil and an orange. Students take away the odd one out and say why.",
      t: "h",
      code: [
        '<h1 id="question">🔍</h1>',
        '<button id="one">🍎</button>',
        '<button id="two">🚗</button>',
        '<button id="three">🍌</button>',
      ],
      run: [
        [0, "The heading was made for you.", { h: q([]), c: look }],
        [1, "Button one is an apple.", { h: q(A.slice(0, 1)) }],
        [2, "Button two is a car.", { h: q(A.slice(0, 2)) }],
        [3, "Button three is a banana. Which is the odd one out?", { h: q(A) }],
      ],
    },
    1: {
      en: ["If the picture you pressed is the answer...", "...show a tick.", "If not, show a cross."],
      act: "Say: if you are wearing black, stand up. Else, wave. Try three more. Let a student make one up.",
      t: "j",
      code: [
        "function check() {",
        "  if (this.textContent == answer) {",
        '    result.textContent = "✅";',
        "  } else {",
        '    result.textContent = "❌";',
        "  }",
        "}",
      ],
      run: [
        [0, "The player presses the apple.", { h: q(A), c: look }, 1],
        [1, "Is an apple the same as the answer, a car? No.", {}],
        [3, "Skip to else.", {}],
        [4, "Show a cross.", { h: q(A, "❌") }],
        [0, "Now the player presses the car.", {}, 1],
        [1, "Is a car the same as the answer? Yes!", {}],
        [2, "Show a tick. Skip the else.", { h: q(A, "✅") }],
      ],
    },
    2: {
      en: [
        "Make a box called points. Put 0 in it.",
        "Points is now points add 1.",
        "Show a star and the points.",
      ],
      act: "Drop a counter in a cup each time someone answers right. Ask: how many now? The cup is the variable.",
      t: "j",
      code: [
        "let points = 0;",
        "",
        'result.textContent = "✅";',
        "points = points + 1;",
        'score.textContent = "⭐ " + points;',
      ],
      run: [
        [0, "Make a box called points. Put 0 in it.", { h: q(A), c: look, box: 0 }],
        [2, "A right answer! Show a tick.", { h: q(A, "✅") }],
        [3, "0 add 1 makes 1. Put it in the box.", { box: 1 }],
        [4, "Show a star and the number.", { h: q(A, "✅", "⭐ 1") }],
        [3, "Another right answer. 1 add 1 makes 2.", { box: 2 }],
        [4, "Show the new score.", { h: q(A, "✅", "⭐ 2") }],
      ],
    },
    3: {
      en: [
        "Round two: dog, cat, cactus. The answer is cactus.",
        "Round three: football, pizza, basketball. The answer is pizza.",
        "Add 1 to turn. Show the next round.",
      ],
      act: "Write three rounds on cards and put them in a pile. Turn over the top card after each answer. When the pile is empty, cheer.",
      t: "j",
      code: [
        "const rounds = [",
        '  ["🍎", "🚗", "🍌", "🚗"],',
        '  ["🐶", "🐱", "🌵", "🌵"],',
        '  ["⚽", "🍕", "🏀", "🍕"],',
        "];",
        "turn = turn + 1;",
        "showRound();",
      ],
      run: [
        [1, "The first round is on the page.", { h: q(A), c: look }],
        [5, "The player answers. Turn goes up by one.", { h: q(A, "✅") }],
        [2, "Show the next round.", { h: q(["🐶", "🐱", "🌵"], "✅") }],
        [5, "Another answer. Turn goes up again."],
        [3, "Show the last round.", { h: q(["⚽", "🍕", "🏀"], "✅") }],
        [4, "No more rounds. Show the trophy!", { h: q(["⚽", "🍕", "🏀"], "✅", "", "🏆") }],
      ],
    },
    4: {
      en: [
        "Make a list called tick. Take 1 from time. Show the time.",
        "If time is 0, finish.",
        "Do tick every second.",
      ],
      act: "Everyone shuts their eyes and stands up when they think 10 seconds have gone. Then try it with someone counting out loud.",
      t: "j",
      code: [
        "function tick() {",
        "  time = time - 1;",
        '  clock.textContent = "⏰ " + time;',
        "  if (time == 0) {",
        "    finish();",
        "  }",
        "}",
      ],
      run: [
        [0, "One second goes by. Time to tick.", { h: q(A, "", "", "🔍", "⏰ 2"), c: look }],
        [1, "2 take away 1 is 1."],
        [2, "Show the time.", { h: q(A, "", "", "🔍", "⏰ 1") }],
        [3, "Is it 0? No. Carry on."],
        [1, "Another second. 1 take away 1 is 0."],
        [2, "Show the time.", { h: q(A, "", "", "🔍", "⏰ 0") }],
        [3, "Is it 0? Yes!"],
        [4, "Finish. Show the trophy.", { h: q(A, "", "", "🏆", "⏰ 0") }],
      ],
    },
    5: {
      en: ["Say: Correct!", "Say: Well done!", "On the whole page, make the background gold."],
      act: "Hold a pen like a microphone. Take turns to say: and the winner is... Try it slowly, then fast.",
      t: "j",
      code: [
        'result.textContent = "✅";',
        'say("Correct!");',
        "function finish() {",
        '  say("Well done!");',
        "}",
      ],
      run: [
        [0, "A right answer! Show a tick.", { h: q(A, "✅"), c: look }],
        [1, "The host says: Correct!"],
        [2, "The last round is over.", { h: q(A, "✅", "⭐ 3", "🏆") }],
        [3, "The host says: Well done!"],
      ],
    },
  };
}
