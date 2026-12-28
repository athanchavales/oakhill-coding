/* Year 10, Unit 5: the student's own project. Steps are ticked by the student. */
const SPORTS = {
  h: '<h1>Sports Day</h1>\n<div id="scene">🏃</div>\n<p id="words">Who will win?</p>\n<ul>\n  <li>100m race</li>\n  <li>Long jump</li>\n  <li>Relay</li>\n</ul>\n<button id="cheer">📣</button>\n',
  c: "body {\n  background: #12593E;\n  color: white;\n  text-align: center;\n  font-family: Verdana;\n}\nh1 {\n  color: gold;\n  font-size: 50px;\n}\n#scene {\n  font-size: 120px;\n}\nul {\n  list-style: none;\n  font-size: 26px;\n}\nbutton {\n  background: gold;\n  font-size: 50px;\n  padding: 20px;\n  border-radius: 20px;\n}\n",
  j: 'const scene = document.querySelector("#scene");\nconst words = document.querySelector("#words");\nconst cheer = document.querySelector("#cheer");\n\nfunction say(text) {\n  words.textContent = text;\n  speechSynthesis.cancel();\n  speechSynthesis.speak(new SpeechSynthesisUtterance(text));\n}\n\nfunction shout() {\n  scene.textContent = "🏆";\n  say("Come on, you can do it!");\n}\ncheer.onclick = shout;\n',
};
const PROJ = {
  L: [
    {
      t: "Choose",
      goal: "Pick a project and plan it.",
      spark: "Try all three. Which one would you like to make your own?",
      quiz: [
        "What is a good first step?",
        ["Make a small plan", "Do it all at once"],
        0,
        "A small plan makes the big job easier.",
      ],
      w: [
        ["Plan", "Deciding what to do before you do it.", "1, 2, 3"],
        ["Project", "Something you make over a few lessons.", "My project"],
      ],
      watch: "Too many ideas can be hard. Offer two choices if three is too much.",
      s: [
        {
          tab: "h",
          pick: 1,
          q: "Choose what to make.",
          note: "Tap one. You can change it later, but your changes would be lost.",
        },
        {
          tab: "h",
          q: "Say who it is for.",
          note: "Tell someone. Is it for a friend, your class or your family?",
        },
        {
          tab: "h",
          q: "Think of three things to change.",
          note: "Use picture cards, or tell an adult. Take a photo of your plan.",
        },
      ],
      x: ["Plan one new part that is not in the example.", ""],
    },
    {
      t: "Build",
      goal: "Change what is on the page.",
      spark: "Look at your page. What does not belong to your idea yet?",
      quiz: [
        "Which code changes the words and pictures?",
        ["HTML", "CSS"],
        0,
        "HTML puts things on the page.",
      ],
      w: [["Edit", "Change something to make it better.", "🌙 to 🏰"]],
      watch: "If the page breaks, press Undo. Change one thing at a time.",
      s: [
        {
          tab: "h",
          q: "Change the pictures.",
          note: "Find an emoji in the HTML. Take it out and put in your own.",
        },
        { tab: "h", q: "Change the words.", note: "Only change the words between the tags." },
        { tab: "h", q: "Look at it with someone.", note: "Ask: can you tell what it is about?" },
      ],
      x: ["Add something new.", "<p>My own words</p>"],
    },
    {
      t: "Style",
      goal: "Make it look the way you want.",
      spark: "What feeling should your project have? Happy, spooky, exciting?",
      quiz: ["Which code changes the colours?", ["HTML", "CSS"], 1, "CSS makes it look good."],
      w: [["Style", "How something looks.", "color: gold;"]],
      watch: "Take a screenshot before they start, so they can see how far they have come.",
      s: [
        { tab: "c", q: "Change the background.", note: "Find background in the CSS. Type a new colour." },
        {
          tab: "c",
          q: "Change the colour of the words.",
          note: "Find color, or add it under the background line. Can you still read the words?",
        },
        { tab: "c", q: "Change one size.", note: "Find font-size. Try a bigger or smaller number." },
      ],
      x: ["Add a shadow to your button. Put this inside button.", "box-shadow: 0 8px 0 black;"],
    },
    {
      t: "Make it work",
      goal: "Change what happens.",
      spark: "Press every button. What would you like to happen instead?",
      quiz: [
        "Which code makes a button do something?",
        ["JavaScript", "CSS"],
        0,
        "JavaScript makes it work.",
      ],
      w: [["Interactive", "It does something when you use it.", "onclick"]],
      watch: "For the quiz, changing the rounds in the list is a big enough job for this lesson.",
      s: [
        {
          tab: "j",
          q: "Find the code for one button.",
          note: "Look for function. Read it out loud with someone.",
        },
        {
          tab: "j",
          q: "Change what it shows or says.",
          note: "Only change what is between the speech marks.",
        },
        { tab: "j", q: "Press it and check.", note: "If it stops working, press Undo and try again." },
      ],
      x: [
        "Make something change colour. Put this inside a function.",
        'document.body.style.background = "purple";',
      ],
    },
    {
      t: "Test and fix",
      goal: "Find one thing to make better, and fix it.",
      spark: "Every app has bugs. How do coders find them?",
      quiz: [
        "Someone finds a bug in your project. What does that mean?",
        ["It is a chance to make it better", "You did it all wrong"],
        0,
        "Every coder gets bugs. Fixing them is the job.",
      ],
      w: [
        ["Bug", "A mistake in the code.", "🐞"],
        ["Fix", "Make it work again.", "Undo"],
      ],
      watch: "Pair students with care. An adult can be the tester.",
      s: [
        { tab: "h", q: "Let someone else try it.", note: "Watch them. Try not to help." },
        { tab: "h", q: "Ask for one thing to change.", note: "Say: what is one thing I could make better?" },
        { tab: "h", q: "Fix or change one thing.", note: "Then try it again." },
      ],
      x: ["Test it another way. Make the window small. Does it still work?", ""],
    },
    {
      t: "Show",
      goal: "Share your project.",
      spark: "It is launch day! Who will see your project?",
      quiz: [
        "What are you proud of?",
        ["Something I made", "Something I fixed", "Something I tried"],
        -1,
        "That is something to be proud of.",
      ],
      w: [["Launch", "When something is ready for people to use.", "🚀"]],
      watch: "Students choose who sees it. Get permission before taking photos or filming.",
      s: [
        { tab: "h", q: "Check every button.", note: "Go to Check to see it on its own." },
        {
          tab: "h",
          q: "Save it as a file.",
          note: "Press My work, then Save my work. The file opens by itself.",
        },
        { tab: "h", q: "Show it to someone.", note: "Tell them one thing you made and one thing you fixed." },
      ],
      x: ["Think about what you would make next. Tell someone.", ""],
    },
  ].map((x) => ({ p: "Project", ...x, s: x.s.map((s) => ({ self: 1, ...s })) })),
  T: [
    [
      "Start small",
      "You have three finished projects to choose from.",
      "You will change one until it is **yours**.",
      "Pick something you care about. It makes the work easier.",
    ],
    [
      "One change at a time",
      "Change one thing. Look at the page.",
      "If it works, change the next thing.",
      "If it breaks, press **Undo**.",
    ],
    [
      "Style tells people how to feel",
      "Pick two or three colours that go together.",
      "Check that the words are easy to read.",
      "Big things get noticed first.",
    ],
    [
      "Change the code safely",
      "The words between the speech marks are safe to change.",
      "Keep every bracket and semicolon where it is.",
      "Test after each change.",
    ],
    [
      "Testing is part of making",
      "Someone new will see things that you miss.",
      "You only need to fix **one** thing.",
      "A bug is not a failure. It is a clue.",
    ],
    [
      "You made this",
      "You used **HTML**, **CSS** and **JavaScript**.",
      "Real apps and websites are made the same way.",
      "Be ready to tell someone how you did it.",
    ],
  ].map((a, i) => ({
    a,
    l: [
      "It is like choosing a bike frame, then painting it your way.",
      "It is like cooking. Add one thing, then taste it.",
      "It is like choosing what to wear to a party.",
      "It is like changing the words of a song but keeping the tune.",
      "It is like trying on shoes. You find out where they rub.",
      "It is like opening night at the theatre.",
    ][i],
    y: ["", "", ""],
    d: [],
  })),
  JS: {},
};
