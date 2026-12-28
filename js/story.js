/* Year 10, Unit 3: the interactive story. Same shape as lessons.js and theory.js. */
const STORY = { L: [], T: [], JS: {} };
{
  const find = (n) => `const ${n} = document.querySelector("#${n}");`;
  const addConst = (n) => (s) =>
    s.includes("const " + n + " ") ? s : s.replace(/const words[^\n]*/, (m) => m + "\n" + find(n));
  const one = (id, say, act) => ({ say, act });
  STORY.L = [
    {
      p: "Story",
      t: "Set the scene",
      goal: "Put a picture, words and a button on a page.",
      spark: "Play the finished story. Do you choose the door or the torch?",
      quiz: [
        "What is a story page made with?",
        ["HTML tags", "Paint"],
        0,
        "HTML tags put things on the page.",
      ],
      w: [
        ["HTML", "The code that puts things on the page.", '<div id="scene">🌙</div>'],
        ["id", "A name tag, so your code can find something.", 'id="door"'],
      ],
      watch: "Missing speech marks around the id. Emoji can be added from the picture keys under the editor.",
      s: [
        h({
          q: "Put a picture on the page.",
          o: ["🌙", "⛈️", "🏚️", "🌲"].map((x) => [x, `<div id="scene">${x}</div>`]),
          re: /<div id="scene">[^<]+<\/div>/,
        }),
        h({
          q: "Start your story with some words.",
          where: "Under the scene.",
          o: ["A noise in the dark...", "Who is there?", "It was a cold night."].map((x) => [
            x,
            `<p id="words">${x}</p>`,
          ]),
          re: /<p id="words">[^<]+<\/p>/,
        }),
        h({
          q: "Add a door to press.",
          where: "Under the words.",
          o: ["🚪", "🗝️", "📦"].map((x) => [x, `<button id="door">${x}</button>`]),
          re: /<button id="door">[^<]+<\/button>/,
        }),
      ],
      x: ["Add a title at the top of your story.", "<h1>The Dark House</h1>"],
    },
    {
      p: "Story",
      t: "Make it look like a film",
      goal: "Use colour and size to make a mood.",
      spark: "Look at the two pages. Which one feels spooky? Why?",
      quiz: [
        "Which colour feels like night?",
        [
          '<span style="background:midnightblue;color:#fff;padding:8px 18px">Dark blue</span>',
          '<span style="background:yellow;color:#000;padding:8px 18px">Yellow</span>',
        ],
        0,
        "Dark colours feel like night. Film makers use colour in the same way.",
      ],
      w: [
        ["CSS", "The code that makes the page look good.", "background: black;"],
        ["Mood", "The feeling you get from a picture.", "spooky, happy, sad"],
      ],
      watch: "Ready-made CSS makes the buttons big and gold. Remind students that color has no u in code.",
      pre: {
        c: (s) =>
          s.includes("text-align")
            ? s
            : "body {\n  text-align: center;\n  font-family: Arial;\n}\nbutton {\n  background: gold;\n  font-size: 50px;\n  padding: 20px;\n  border-radius: 20px;\n}\n" +
              s,
      },
      s: [
        c("Colour the whole page.", "body", "background", ["midnightblue", "black", "darkred", "darkgreen"]),
        c("Choose a colour for the words.", "body", "color", ["white", "gold", "pink"]),
        c("Make the picture big.", "#scene", "font-size", ["140px", "100px", "200px"]),
      ],
      x: ["Make the words slant, like a film subtitle.", "#words {\n  font-style: italic;\n}"],
    },
    {
      p: "Story",
      t: "Open the door",
      goal: "Make a button do something.",
      spark: "Press the door on both pages. What is different?",
      quiz: [
        "What is a function?",
        ["A list of jobs with a name", "A kind of picture"],
        0,
        "You say the name, and the computer does the jobs.",
      ],
      w: [
        ["Function", "A list of jobs with a name.", "function openDoor()"],
        ["onclick", "When this is pressed.", "door.onclick"],
      ],
      watch: "A missing } at the end of the function. Count them: every { needs a }.",
      pre: {
        j: (s) =>
          s.includes("const scene")
            ? s
            : `// Ready made: these lines find things on your page\n${find("scene")}\n${find("words")}\n${find("door")}\n` +
              s,
      },
      s: [
        j({
          q: "Make a list of jobs called openDoor.",
          o: [["Make openDoor", "function openDoor() {\n}"]],
          re: /function openDoor\(\)\s*\{/,
          f: (s) => s.split("\n")[0],
        }),
        j({
          q: "What is behind the door?",
          where: "Between the { and the }",
          o: ["👻", "🐉", "🎁", "🤖"].map((x) => [x, `scene.textContent = "${x}";`]),
          re: inFn("openDoor", 'scene\\.textContent\\s*=\\s*"[^"]+";?'),
          at: /function openDoor\(\)\s*\{/,
          sep: "\n  ",
        }),
        j({
          q: "Join the door to openDoor. Then press your button!",
          where: "At the bottom.",
          o: [["Join", "door.onclick = openDoor;"]],
          re: /door\.onclick\s*=\s*openDoor;?/,
        }),
      ],
      x: ["Change the words too. Put this inside openDoor.", 'words.textContent = "Boo!";'],
    },
    {
      p: "Story",
      t: "Two paths",
      goal: "Give the player a choice.",
      spark: "Try both buttons. Which path do you like best?",
      quiz: [
        "Why add a second button?",
        ["So the player can choose", "To fill the space"],
        0,
        "A choice makes the player part of the story.",
      ],
      w: [
        ["Choice", "Picking one thing or another.", "door or torch?"],
        ["Path", "What happens after a choice.", "function useTorch()"],
      ],
      watch: "The torch does nothing until all three steps are typed. That is normal.",
      pre: { j: addConst("torch") },
      s: [
        h({
          q: "Add a torch button.",
          where: "Under the door button.",
          o: ["🔦", "🕯️", "📱"].map((x) => [x, `<button id="torch">${x}</button>`]),
          re: /<button id="torch">[^<]+<\/button>/,
          at: /<button id="door">[^<]*<\/button>/,
        }),
        j({
          q: "Write what the torch does.",
          o: [
            [
              "torch",
              'function useTorch() {\n  scene.textContent = "🐈";\n  document.body.style.background = "orange";\n}',
            ],
          ],
          re: /function useTorch\(\)\s*\{\s*scene\.textContent\s*=\s*"[^"]+";?\s*document\.body\.style\.background\s*=\s*"[^"]+";?[^}]*\}/,
        }),
        j({
          q: "Join the torch to useTorch. Then press your button!",
          where: "At the bottom.",
          o: [["Join", "torch.onclick = useTorch;"]],
          re: /torch\.onclick\s*=\s*useTorch;?/,
        }),
      ],
      x: [
        "Make the light brighter. Change orange to another colour inside useTorch.",
        'document.body.style.background = "yellow";',
      ],
    },
    {
      p: "Story",
      t: "Give it a voice",
      goal: "Make your story speak.",
      spark: "Turn the sound on. Press each button. How does the voice change the story?",
      quiz: [
        "Who does a voice help?",
        ["People who find reading hard", "Nobody"],
        0,
        "A voice helps lots of people enjoy your story.",
      ],
      w: [
        ["Text to speech", "The computer reads words out loud.", 'say("Boo!");'],
        ["Accessible", "Made so everyone can use it.", "words and voice"],
      ],
      watch:
        "The voice comes from the computer, so it sounds different on each one. Check the volume and headphones first.",
      pre: {
        j: (s) =>
          s.includes("function say(")
            ? s
            : s.replace(
                /const words[^\n]*/,
                (m) =>
                  m +
                  "\n// Ready made: this shows your words and reads them out\nfunction say(text) {\n  words.textContent = text;\n  speechSynthesis.cancel();\n  speechSynthesis.speak(new SpeechSynthesisUtterance(text));\n}",
              ),
      },
      s: [
        j({
          q: "What do we hear at the door?",
          where: "Inside openDoor, under the scene line.",
          o: ["Boo!", "Go away!", "Welcome!"].map((x) => [x, `say("${x}");`]),
          re: inFn("openDoor", 'say\\("[^"]+"\\);?'),
          at: /function openDoor\(\)\s*\{(?:\s*scene[^;]*;)?/,
          sep: "\n  ",
        }),
        j({
          q: "What do we hear with the torch?",
          where: "Inside useTorch, under the background line.",
          o: ["It was only a cat!", "Phew!", "Hello, little cat."].map((x) => [x, `say("${x}");`]),
          re: inFn("useTorch", 'say\\("[^"]+"\\);?'),
          at: /function useTorch\(\)\s*\{(?:\s*scene[^;]*;)?(?:\s*document[^;]*;)?/,
          sep: "\n  ",
        }),
        c("Make the words big and easy to read.", "#words", "font-size", ["40px", "50px", "30px"]),
      ],
      x: [
        "Write a longer line. Commas and full stops make the voice pause.",
        'say("Wait. What was that? Run!");',
      ],
    },
    {
      p: "Story",
      t: "Premiere",
      goal: "Finish your story and show it.",
      spark: "It is cinema time. How can the next person start the story again?",
      quiz: [
        "What is a premiere?",
        ["The first time a film is shown", "The end of a film"],
        0,
        "Today is the first showing of your story.",
      ],
      w: [
        ["Premiere", "The first time something is shown.", "Lights, camera..."],
        ["Reset", "Go back to the start.", "function startAgain()"],
      ],
      watch: "Showing work is a choice. A student can show one person, the group, or just you.",
      pre: { j: addConst("again") },
      s: [
        h({
          q: "Add a start again button.",
          where: "Under the torch button.",
          o: ["🔁", "🎬", "⏪"].map((x) => [x, `<button id="again">${x}</button>`]),
          re: /<button id="again">[^<]+<\/button>/,
          at: /<button id="torch">[^<]*<\/button>/,
        }),
        j({
          q: "Write how to go back to the start.",
          o: [
            [
              "again",
              'function startAgain() {\n  scene.textContent = "🌙";\n  document.body.style.background = "";\n  say("A noise in the dark...");\n}',
            ],
          ],
          re: /function startAgain\(\)\s*\{\s*scene\.textContent\s*=\s*"[^"]+";?\s*document\.body\.style\.background\s*=\s*"[^"]*";?\s*say\("[^"]+"\);?[^}]*\}/,
        }),
        j({
          q: "Join the button to startAgain. Then press your button!",
          where: "At the bottom.",
          o: [["Join", "again.onclick = startAgain;"]],
          re: /again\.onclick\s*=\s*startAgain;?/,
        }),
      ],
      x: ["Add credits at the end of your page.", "<p>Made by a film maker</p>"],
    },
  ];
  STORY.T = [
    {
      a: [
        "Every page starts with HTML",
        "**HTML** puts things on the page.",
        "A **div** is a box. We put the picture in it.",
        "An **id** is a name tag. Your code will use it later.",
      ],
      l: "A film set needs a place, some words and a door. So does your page.",
      p: [
        ["<div", "Make a box."],
        [' id="scene"', "Its name tag is scene."],
        [">", "End of the opening tag."],
        ["🌙", "The picture. An emoji is typed like a letter."],
        ["</div>", "Close the box."],
      ],
      y: [
        "The emoji shows on the page. The name **scene** is hidden.",
        "**p** is a paragraph. These words start your story.",
        "The button does nothing yet. You will fix that soon.",
      ],
      d: [
        "Emoji are letters to a computer. Each one has its own secret number.",
        "A **div** has no look of its own. It is just a box to put things in.",
        "Small letters and capital letters are different in an id.",
      ],
    },
    {
      a: [
        "Colour tells the story too",
        "**CSS** changes how the page looks.",
        "The word before the { says what to change.",
        "The **#** means: find the thing with this name tag.",
      ],
      l: "Think of a film. Blue light feels cold. Red light feels like danger.",
      p: [
        ["#scene", "Find the thing named scene."],
        [" {", "Start the rule."],
        ["\n  font-size", "What to change: the size."],
        [": 140px;", "How big: 140 pixels."],
        ["\n}", "Stop the rule."],
      ],
      y: [
        "**body** is the whole page.",
        "Light words show up well on a dark page.",
        "An emoji is like a letter, so **font-size** makes it bigger.",
      ],
      d: [
        "Strong **contrast** helps everyone read your words.",
        "Designers call a set of colours a **palette**.",
        "You can use more than 140 colour names in CSS.",
      ],
    },
    {
      a: [
        "JavaScript makes things happen",
        "A **function** is a list of jobs with a name.",
        "**onclick** means: when this is pressed.",
        "The jobs go between the { and the }.",
      ],
      l: "A function is like a recipe. It does nothing until someone says its name.",
      p: [
        ["function", "Here is a list of jobs."],
        [" openDoor()", "Its name is openDoor."],
        [" {", "Start the list."],
        ['\n  scene.textContent = "👻";', "Change the picture to a ghost."],
        ["\n}", "Stop the list."],
      ],
      y: [
        "This makes an empty list. The jobs go inside it.",
        "**textContent** means the words inside something.",
        "Now a press runs openDoor. There are no () here.",
      ],
      d: [
        "The lines that start with **const** were made for you. They find things on your page.",
        "Lines that start with // are notes for people. The computer skips them.",
        "openDoor has a capital D in the middle. Coders call this **camel case**.",
      ],
    },
    {
      a: [
        "Choices make a story interactive",
        "Each button has its own **function**.",
        "One press can do two jobs, one after the other.",
        "The computer does the jobs from top to bottom.",
      ],
      l: "It is like two roads. You can only walk down one at a time.",
      p: [
        ["function useTorch() {", "A list of jobs called useTorch."],
        ['\n  scene.textContent = "🐈";', "Show a cat."],
        ['\n  document.body.style.background = "orange";', "Turn the page orange."],
        ["\n}", "Stop the list."],
      ],
      y: [
        "The name tag **torch** lets your code find this button.",
        "First the picture changes. Then the page changes colour.",
        "Now both buttons work. Your player can choose.",
      ],
      d: [
        "Stories like this are called **branching** stories.",
        "Games use the same idea to give different endings.",
        "**document.body** is the whole page, just like body in CSS.",
      ],
    },
    {
      a: [
        "The computer can read out loud",
        "**say** is a function made for you.",
        "You put the words between the speech marks.",
        "The page shows the words and speaks them.",
      ],
      l: "say is like handing a script to an actor. You write the line and they speak it.",
      p: [
        ["say", "Use the function called say."],
        ["(", "Open the bracket."],
        ['"Boo!"', "The words to speak."],
        [")", "Close the bracket."],
        [";", "End of the line."],
      ],
      y: [
        "The ghost appears, then speaks.",
        "Each path can say something different.",
        "Big words help everyone. Your player can read along.",
      ],
      d: [
        "Voices that read a screen are called **screen readers**.",
        "Making things that everyone can use is called **accessibility**.",
        "Words you put in the brackets are called an **argument**.",
      ],
    },
    {
      a: [
        "Good stories can start again",
        "The again button puts everything back.",
        "**Resetting** means going back to the start.",
        "Then the next person can play.",
      ],
      l: "It is like putting a film back to the first scene.",
      p: [
        ["function startAgain() {", "A list of jobs called startAgain."],
        ['\n  scene.textContent = "🌙";', "Bring back the moon."],
        ['\n  document.body.style.background = "";', "Go back to your own colour."],
        ['\n  say("A noise in the dark...");', "Say the first line again."],
        ["\n}", "Stop the list."],
      ],
      y: [
        "The third button goes next to the other two.",
        "Two speech marks with nothing inside mean: use the colour from the CSS.",
        "Your story is finished. Well done!",
      ],
      d: [
        "Testing means trying every button in every order.",
        "A real premiere has a red carpet and an audience.",
        "You have now used HTML, CSS and JavaScript together.",
      ],
    },
  ];
  const sc = (e, w, b) =>
      `<div style="font-size:70px;line-height:1.2">${e}</div><p>${w}</p>${b.map((x) => `<button>${x}</button> `).join("")}`,
    look =
      ".b{text-align:center;background:midnightblue;color:white}button{background:gold;font-size:30px;padding:10px;border-radius:12px}";
  const W = "A noise in the dark...";
  STORY.JS = {
    0: {
      en: [
        "Make a box named scene. Put a moon in it.",
        "Write the first words of the story.",
        "Make a button with a door on it.",
      ],
      act: "Use an empty cardboard box. Stick a note on it that says scene. Drop in a picture. Then change the picture. The box and its name stay the same.",
      t: "h",
      code: ['<div id="scene">🌙</div>', `<p id="words">${W}</p>`, '<button id="door">🚪</button>'],
      run: [
        [[0, 'id="scene"'], "Make a box. Its name tag is scene.", { h: "" }],
        [[0, "🌙"], "Put a moon in the box.", { h: "<div>🌙</div>" }],
        [1, "Add the first words.", { h: `<div>🌙</div><p>${W}</p>` }],
        [2, "Add a door button. It does nothing yet.", { h: `<div>🌙</div><p>${W}</p><button>🚪</button>` }],
      ],
    },
    1: {
      en: [
        "On the whole page, make the background midnight blue.",
        "On the whole page, make the words white.",
        "Make the scene size 140.",
      ],
      act: "Shine a phone torch through coloured sweet wrappers onto the wall. Ask: which colour feels scary? Which feels safe?",
      t: "c",
      code: [
        "body {",
        "  background: midnightblue;",
        "  color: white;",
        "}",
        "#scene {",
        "  font-size: 140px;",
        "}",
      ],
      run: [
        [
          0,
          "Find the whole page.",
          {
            h: `<div id="scene">🌙</div><p>${W}</p><button>🚪</button>`,
            c: ".b{text-align:center}button{background:gold;font-size:30px;padding:10px;border-radius:12px}",
          },
        ],
        [1, "Make it dark blue. The words are hard to see!", { c: look.replace("color:white", "") }],
        [2, "Make the words white. That is better.", { c: look }],
        [4, "Now find the thing named scene."],
        [5, "Make it very big.", { c: look + "#scene{font-size:100px}" }],
      ],
    },
    2: {
      en: [
        "Make a list of jobs called openDoor.",
        "Change the scene to a ghost.",
        "When the door is pressed, do openDoor.",
      ],
      act: "Write three silly jobs on a card, such as clap, spin and sit. Give the list a name. Nothing happens until someone says the name.",
      t: "j",
      code: ["door.onclick = openDoor;", "function openDoor() {", '  scene.textContent = "👻";', "}"],
      run: [
        [0, "Remember: when the door is pressed, do openDoor.", { h: sc("🌙", W, ["🚪"]), c: look }],
        [1, "Here is the list of jobs. Wait until someone presses.", {}, 1],
        [2, "The door was pressed. Show a ghost!", { h: sc("👻", W, ["🚪"]) }],
        [3, "The list is finished."],
      ],
    },
    3: {
      en: [
        "Make a button with a torch on it.",
        "Make a list called useTorch. Show a cat, then turn the page orange.",
        "When the torch is pressed, do useTorch.",
      ],
      act: "Put two signs on the wall, door and torch. Students walk to the one they choose. Read out what happens at each sign.",
      t: "j",
      code: [
        "torch.onclick = useTorch;",
        "function useTorch() {",
        '  scene.textContent = "🐈";',
        '  document.body.style.background = "orange";',
        "}",
      ],
      run: [
        [0, "Remember: when the torch is pressed, do useTorch.", { h: sc("🌙", W, ["🚪", "🔦"]), c: look }],
        [1, "Wait until someone presses the torch.", {}, 1],
        [2, "Job one: show a cat.", { h: sc("🐈", W, ["🚪", "🔦"]) }],
        [
          3,
          "Job two: turn the page orange.",
          { c: look.replace("midnightblue", "orange").replace("color:white", "color:black") },
        ],
        [4, "Both jobs are finished."],
      ],
    },
    4: {
      en: ["Say: Boo!", "Say: It was only a cat!", "Make the words size 40."],
      act: "Give a student a line to read in three ways: scared, bored and excited. Ask: which one fits the story?",
      t: "j",
      code: ["function openDoor() {", '  scene.textContent = "👻";', '  say("Boo!");', "}"],
      run: [
        [0, "The player presses the door.", { h: sc("🌙", W, ["🚪", "🔦"]), c: look }, 1],
        [1, "Show the ghost.", { h: sc("👻", W, ["🚪", "🔦"]) }],
        [2, "Change the words to Boo! and speak them.", { h: sc("👻", "Boo!", ["🚪", "🔦"]) }],
        [3, "The list is finished."],
      ],
    },
    5: {
      en: [
        "Make a start again button.",
        "Make a list called startAgain. Bring back the moon, the colour and the first words.",
        "When the button is pressed, do startAgain.",
      ],
      act: "Move three things in the room. Ask a student to put everything back exactly as it was. That is a reset.",
      t: "j",
      code: [
        "function startAgain() {",
        '  scene.textContent = "🌙";',
        '  document.body.style.background = "";',
        `  say("${W}");`,
        "}",
      ],
      run: [
        [
          0,
          "The story is over. Someone presses start again.",
          {
            h: sc("🐈", "It was only a cat!", ["🚪", "🔦", "🔁"]),
            c: look.replace("midnightblue", "orange").replace("color:white", "color:black"),
          },
          1,
        ],
        [1, "Bring back the moon.", { h: sc("🌙", "It was only a cat!", ["🚪", "🔦", "🔁"]) }],
        [2, "Bring back the dark blue.", { c: look }],
        [3, "Say the first line again.", { h: sc("🌙", W, ["🚪", "🔦", "🔁"]) }],
        [4, "Ready for the next player!"],
      ],
    },
  };
}
