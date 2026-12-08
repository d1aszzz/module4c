/* ============ Helpers ============ */
const sh = a => [...a].sort(() => Math.random() - .5);

const mk = (t, r, w, e, l) => {
  const o = sh([r, ...w]);
  return { t, b: [{ o, a: o.indexOf(r), l }], e };
};

const mk2 = (t, r, w, ty, e) => {
  const o = sh([r, ...w]);
  return {
    t,
    b: [
      { o, a: o.indexOf(r), l: "Correct form" },
      { o: ["Type 1", "Type 2", "Type 3"], a: ty - 1, l: "Which type of conditional?" }
    ],
    e
  };
};

const fx = (a, b) => ({ o: [a, b], a: 0 });

/* ============ Rules ============ */
const R = [
  {
    n: "Type 1", sub: "Real & possible future", ic: "🌱",
    f: ["if / when + present simple", "will / can + infinitive"],
    u: "We talk about a situation that is possible in the future.",
    ex: ["[If all the people work together], {life will improve}.", "[When the new factory opens], {there will be 500 new jobs}."],
    tip: "Never put will in the if-clause: ✗ If it will rain… ✓ If it rains…", m: 0
  },
  {
    n: "Type 2", sub: "Unreal present / future", ic: "💭",
    f: ["if + past simple", "would / could + infinitive"],
    u: "We talk about an unreal or unlikely situation now or in the future, and we give advice.",
    ex: ["[If he had time], {he would volunteer for a charity}.", "[If I were you], {I’d help them}."],
    tip: "After if we can use were with all persons: If I were you…", m: 1
  },
  {
    n: "Type 3", sub: "Unreal past", ic: "⏪",
    f: ["if + past perfect", "would have + past participle"],
    u: "We talk about an unreal situation in the past — a past we cannot change.",
    ex: ["[If I had won the competition], {I would have given the prize money to charity}.", "[If the event had been advertised on social media], {we would have raised more money}."],
    tip: "Type 3 = regret or imagining a different past.", m: 3
  },
  {
    n: "If or Unless?", sub: "Unless = if … not", ic: "🔀",
    f: ["unless + affirmative verb", "= if + negative verb"],
    u: "Unless means “if not”. The verb after unless is always affirmative.",
    ex: ["{The charity fun-run will go ahead} [unless it’s raining]. (= if it isn’t raining)", "[Unless all the people work together], {life won’t improve}."],
    tip: "✗ Unless we don’t help…  ✓ Unless we help…", m: 2
  },
  {
    n: "The comma", sub: "Punctuation rule", ic: "✏️",
    f: ["if-clause first → use a comma", "main clause first → no comma"],
    u: "This rule works for all types of conditionals.",
    ex: ["[If I were you], {I would help them}.", "{I would help them} [if I were you]."],
    tip: "Look at which clause comes first!", m: 1
  },
  {
    n: "Wishes", sub: "wish / if only", ic: "🌠",
    f: ["wish / if only + past simple → present wish", "wish / if only + past perfect → regret about the past"],
    u: "We express what we would like to be different now, or regret about the past.",
    ex: ["[I wish I had more time]. (but I don’t)", "[If only I had helped them]. (but I didn’t)"],
    tip: "For ability: I wish I could… / If only she could…", m: 4
  }
];

const fmt = s => s
  .replace(/\[(.+?)\]/g, '<span class="a">$1</span>')
  .replace(/\{(.+?)\}/g, '<span class="b">$1</span>');

const ruleHTML = i => {
  const r = R[i];
  return `<div class="tag">Rule ${i + 1} of ${R.length}</div>
  <h1 class="rh">${r.ic} ${r.n} ${sp(r.n + ". " + r.sub)}</h1>
  <div class="rs">${r.sub}</div>
  <div class="fm">${sp(fs(r))}<span class="a">${r.f[0]}</span><span>→</span><span class="b">${r.f[1]}</span></div>
  <div class="ru"><b>When?</b> ${r.u}</div>
  ${r.ex.map(e => `<div class="ex">${sp(ex2(e))}${fmt(e)}</div>`).join("")}
  <div class="tip">💡 ${r.tip}</div>`;
};

/* ============ Audio ============ */
let VO = [];
const loadV = () => { try { VO = speechSynthesis.getVoices() || []; } catch (e) {} };
try { loadV(); speechSynthesis.addEventListener("voiceschanged", loadV); } catch (e) {}

const pickV = () =>
  VO.find(v => /^en[-_]GB/i.test(v.lang)) ||
  VO.find(v => /^en[-_]US/i.test(v.lang)) ||
  VO.find(v => /^en/i.test(v.lang)) || null;

const note = m => {
  let n = document.querySelector("#note");
  if (!n) {
    n = document.createElement("div");
    n.id = "note";
    n.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:12px 22px;border-radius:999px;font-weight:600;z-index:120;max-width:90vw;text-align:center;box-shadow:var(--shadow-lg);font-size:14px";
    document.body.appendChild(n);
  }
  n.textContent = m;
  n.style.display = "block";
  clearTimeout(n.t);
  n.t = setTimeout(() => n.style.display = "none", 4000);
};

const AU = new Audio();
AU.preload = "auto";
const stopAudio = () => {
  try { AU.pause(); AU.currentTime = 0; } catch (e) {}
  try { speechSynthesis.cancel(); } catch (e) {}
};

/* Fallback: the browser's own voice (called synchronously inside the click) */
const speakTTS = t => {
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    note("Audio is not supported here. Please use Chrome, Edge or Safari.");
    return;
  }
  try {
    const s = window.speechSynthesis;
    loadV();
    const u = new SpeechSynthesisUtterance(t), v = pickV();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
    u.rate = .85; u.pitch = 1; u.volume = 1;
    window.__u = u;
    u.onerror = e => {
      if (e.error && e.error !== "interrupted" && e.error !== "canceled")
        note("Audio is blocked. Check the volume and allow sound in your browser.");
    };
    s.speak(u);
    if (s.paused) s.resume();
  } catch (e) { note("Audio is unavailable on this device."); }
};

/* Main: pre-recorded MP3 (works everywhere), browser voice only if a clip is missing */
const say = t => {
  stopAudio();
  const f = window.AUDIO && window.AUDIO[t];
  if (f) {
    AU.src = f;
    const p = AU.play();
    if (p && p.catch) p.catch(() => speakTTS(t));
    return;
  }
  speakTTS(t);
};

const sp = t => `<button class="spk" data-s="${encodeURIComponent(t)}" aria-label="Listen">🔊</button>`;

document.addEventListener("click", e => {
  const b = e.target.closest("[data-s]");
  if (b) say(decodeURIComponent(b.dataset.s));
});

const plain = h => h
  .replace(/<br>/g, ". ")
  .replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ")
  .replace(/\s*\([^)]*\)/g, "")
  .replace(/\s+/g, " ")
  .trim();

const ask = q => plain(q.t.replace(/\{\d\}/g, " blank "));

const full = q => plain(q.t.replace(/\{(\d)\}/g, (m, k) => q.b[k].o[q.b[k].a]));

const fs = r => r.f
  .map(x => x.replace(/\+/g, " plus ").replace(/\//g, " or ").replace(/→/g, ", ").replace(/=/g, " equals ").replace(/…/g, " "))
  .join(", then ");

const ex2 = e => e.replace(/[\[\]{}]/g, "").replace(/\s*\([^)]*\)/g, "");

/* ============ Exercises ============ */
const EX = [
  {
    id: 2, ic: "💬", name: "Ask & Answer", rule: 0,
    task: "Ex. 2 · What will happen if…? Choose the correct answer.",
    qs: [
      mk("A: What will happen if people drop litter on the beach?<br>B: {0}",
        "If people drop litter on the beach, they will pollute the oceans.",
        ["If people will drop litter on the beach, they pollute the oceans.",
         "If people dropped litter on the beach, they will pollute the oceans."],
        "Type 1: <b>if + present simple → will + infinitive</b>."),
      mk("A: What will happen if the factory closes down?<br>B: {0}",
        "If the factory closes down, 300 people will lose their jobs.",
        ["If the factory will close down, 300 people lose their jobs.",
         "If the factory closed down, 300 people will lose their jobs."],
        "Type 1: present simple in the if-clause, <b>will</b> in the main clause."),
      mk("A: What will happen if we vaccinate all the children?<br>B: {0}",
        "If we vaccinate all the children, they won’t get sick.",
        ["If we will vaccinate all the children, they won’t get sick.",
         "If we vaccinated all the children, they won’t get sick."],
        "No <i>will</i> after <i>if</i>: <b>If we vaccinate…, they won’t…</b>"),
      mk("A: What will happen if someone gives her a job?<br>B: {0}",
        "If someone gives her a job, she won’t be homeless.",
        ["If someone will give her a job, she won’t be homeless.",
         "If someone gave her a job, she won’t be homeless."],
        "Type 1 with <b>gives</b> (present simple, 3rd person) and <b>won’t be</b>.")
    ]
  },
  {
    id: 3, ic: "🧪", name: "Verb Lab", rule: 1,
    task: "Ex. 3 · Put the verb in the correct tense, then identify the type.",
    qs: [
      mk2("When everyone in the village {0} (have) clean drinking water we will start thinking about building a new school.",
        "has", ["will have", "had"], 1,
        "Type 1 (<i>when</i> + present simple). Comma after “water” because the if/when-clause comes first."),
      mk2("If we {0} (not/find) a way to protect endangered species they will disappear.",
        "don’t find", ["won’t find", "didn’t find"], 1,
        "Type 1. Comma after “species”."),
      mk2("If I were you I {0} (volunteer) for a charity this summer.",
        "would volunteer", ["will volunteer", "would have volunteered"], 2,
        "Type 2 (<i>were</i> → <i>would</i> + infinitive). Comma after “you”."),
      mk2("She {0} (not/realise) poverty was a serious problem in the city if she hadn’t visited the slums.",
        "wouldn’t have realised", ["wouldn’t realise", "won’t realise"], 3,
        "Type 3 (<i>hadn’t visited</i> → <i>would have</i> + participle). No comma: the main clause comes first."),
      mk2("If the event had been advertised on social media we {0} (raise) a lot more money.",
        "would have raised", ["will raise", "would raise"], 3,
        "Type 3. Comma after “media”."),
      mk2("There {0} (be) fewer homeless people on the streets if we build more shelters.",
        "will be", ["would be", "would have been"], 1,
        "Type 1 (<i>build</i>). No comma: the main clause is first."),
      mk2("The children {0} (not/learn) to read and write if they don’t go to school.",
        "won’t learn", ["wouldn’t learn", "don’t learn"], 1,
        "Type 1. No comma."),
      mk2("Unless we protect black rhinos they {0} (become) extinct.",
        "will become", ["would become", "became"], 1,
        "Type 1 with <i>unless</i>. Comma after “rhinos”.")
    ]
  },
  {
    id: 4, ic: "🔀", name: "If or Unless?", rule: 3,
    task: "Ex. 4 · Fill in unless or if.",
    qs: [
      ["The charity fun-run will go ahead {0} it’s raining.", "unless",
        "It will go ahead if it isn’t raining: <b>unless = if … not</b>."],
      ["A new shelter will be built {0} they raise over £10,000.", "if",
        "The shelter will be built on condition that they raise the money: <b>if</b>."],
      ["{0} we work together, we won’t succeed.", "Unless",
        "We won’t succeed if we don’t work together = <b>Unless</b> we work…"],
      ["{0} they build a road through the forest, they will destroy the homes of hundreds of animals and birds.", "If",
        "A real condition with a result: <b>If</b> + present simple."],
      ["I’ll do a skydive for charity {0} this helps children in need.", "if",
        "I’ll do it on condition that it helps children: <b>if</b>."]
    ].map(q => {
      const o = q[1][0] === q[1][0].toUpperCase() ? ["If", "Unless"] : ["if", "unless"];
      return {
        t: q[0],
        b: [{ o, a: o.findIndex(x => x.toLowerCase() === q[1].toLowerCase()) }],
        e: q[2]
      };
    })
  },
  {
    id: 5, ic: "✍️", name: "Write It Right", rule: 2,
    task: "Ex. 5 · Choose the correct conditional to finish each sentence.",
    qs: [
      mk("You didn’t turn off the cooker. A fire started in the kitchen.<br>If you {0}.",
        "had turned off the cooker, a fire wouldn’t have started in the kitchen",
        ["turned off the cooker, a fire wouldn’t start in the kitchen",
         "had turned off the cooker, a fire won’t have started in the kitchen"],
        "Type 3 (past situation): <b>had + participle → wouldn’t have + participle</b>."),
      mk("War broke out. Lots of lives were lost.<br>If war {0}.",
        "hadn’t broken out, lots of lives wouldn’t have been lost",
        ["didn’t break out, lots of lives wouldn’t be lost",
         "hadn’t broken out, lots of lives won’t have been lost"],
        "Type 3: unreal past."),
      mk("We can’t solve the problem of illiteracy. There aren’t enough schools.<br>If there {0}.",
        "were enough schools, we could solve the problem of illiteracy",
        ["had been enough schools, we could solve the problem of illiteracy",
         "are enough schools, we could solve the problem of illiteracy"],
        "Type 2: unreal present → <b>were + could</b>."),
      mk("They are opening a new factory. There are 500 new jobs.<br>When the new factory {0}.",
        "opens, there will be 500 new jobs",
        ["opened, there would be 500 new jobs",
         "will open, there will be 500 new jobs"],
        "Type 1: <i>when</i> + present simple, then <i>will</i>."),
      mk("We didn’t act quickly. The fire spread.<br>If we {0}.",
        "had acted quickly, the fire wouldn’t have spread",
        ["acted quickly, the fire wouldn’t spread",
         "would act quickly, the fire wouldn’t have spread"],
        "Type 3: past, so <b>had acted → wouldn’t have spread</b>."),
      mk("We can’t clean the park. We don’t have enough volunteers.<br>If we {0}.",
        "had enough volunteers, we would be able to clean the park",
        ["had had enough volunteers, we would be able to clean the park",
         "have enough volunteers, we would be able to clean the park"],
        "Type 2: unreal present → <b>had … would be able to</b>.")
    ]
  },
  {
    id: 6, ic: "🌠", name: "Wish Studio", rule: 5,
    task: "Ex. 6 · Read the table, then say what each person could wish for.",
    qs: [
      mk("Which tense do we use to express a <b>wish for the present</b>?<br>{0}",
        "Past simple", ["Past perfect", "Present simple"],
        "<i>I wish I had more time</i> (but I don’t) — <b>past simple</b>."),
      mk("Which tense do we use to express a <b>regret for the past</b>?<br>{0}",
        "Past perfect", ["Past simple", "Present perfect"],
        "<i>If only I had helped them</i> (but I didn’t) — <b>past perfect</b>."),
      mk("He doesn’t know how to read. If only {0}.",
        "he knew how to read",
        ["he knows how to read", "he had known how to read"],
        "Present wish → <b>past simple</b>."),
      mk("She wants them to be more generous. If only {0}.",
        "they were more generous",
        ["they are more generous", "they had been more generous"],
        "Present wish → <b>past simple (were)</b>."),
      mk("Helen didn’t volunteer last summer, but she wanted to. If only {0}.",
        "she had volunteered last summer",
        ["she volunteered last summer", "she would volunteer last summer"],
        "Regret about the past → <b>past perfect</b>."),
      mk("He ignored the homeless man who asked him for help. If only {0}.",
        "he hadn’t ignored the homeless man who had asked him for help",
        ["he didn’t ignore the homeless man", "he wouldn’t ignore the homeless man"],
        "Regret about the past → <b>hadn’t ignored</b>."),
      mk("The shelter couldn’t provide food for all the homeless people. If only {0}.",
        "the shelter could provide food for all the homeless people",
        ["the shelter had provided food for all the homeless people",
         "the shelter can provide food for all the homeless people"],
        "Present wish with ability → <b>could</b>.")
    ]
  },
  {
    id: 7, ic: "🔮", name: "Wish Verbs", rule: 5,
    task: "Ex. 7 · Put the verbs in brackets into the correct tense.",
    qs: [
      mk("I wish I {0} (raise) more money for the charity, but I only collected £20.",
        "had raised", ["raised", "would raise"],
        "Regret about the past → <b>had raised</b>."),
      mk("If only there {0} (be) more food available. Then, the famine wouldn’t be so serious.",
        "were", ["had been", "will be"],
        "Present wish → <b>were</b>."),
      mk("Mike wishes he {0} (can) start his own charity to help the homeless.",
        "could", ["can", "had been able to"],
        "Present wish with ability → <b>could</b>."),
      mk("If only Lucy {0} (tell) us about her problem! We could have helped her.",
        "had told", ["told", "would tell"],
        "Regret about the past → <b>had told</b>."),
      mk("If only we {0} (know) somebody who could help these people, but we don’t.",
        "knew", ["had known", "know"],
        "Present wish → <b>knew</b>."),
      mk("The mayor wishes she {0} (have) a better plan to reduce poverty in the city.",
        "had", ["has", "had had"],
        "Present wish → <b>past simple: had</b>."),
      mk("They wish they {0} (raise) more money for the animal shelter, but at least they managed to raise £1000.",
        "had raised", ["raised", "would raise"],
        "Regret about the past → <b>had raised</b>."),
      mk("I wish I {0} (not/forget) about the clean-up day. I would have participated.",
        "hadn’t forgotten", ["didn’t forget", "wouldn’t forget"],
        "Regret about the past → <b>hadn’t forgotten</b>.")
    ]
  }
];

/* ============ App State ============ */
const $ = s => document.querySelector(s);
const app = $("#app");

let score = 0;
let streak = 0;
let best = {};
let S = null;

const save = () => {
  $("#sc").textContent = "⭐ " + score;
  $("#st").textContent = "🔥 " + streak;
};

/* ============ Home ============ */
function home() {
  S = null;
  save();
  app.innerHTML = `
    <div class="hero">
      <h1>Conditionals &amp; Wishes 🎯</h1>
      <p>Learn the rules, then play 6 missions. Instant feedback and a clear explanation after every answer!</p>
    </div>
    <h2 class="sec">📖 Rules catalog</h2>
    <div class="grid">
      ${R.map((r, i) => `
        <button class="lvl" data-r="${i}">
          <div class="ic">${r.ic}</div>
          <h3>${r.n}</h3>
          <p>${r.sub}</p>
        </button>`).join("")}
    </div>
    <h2 class="sec">🎮 Missions</h2>
    <div class="grid">
      ${EX.map((e, i) => `
        <button class="lvl" data-i="${i}">
          <div class="ic">${e.ic}</div>
          <h3>Mission ${i + 1}: ${e.name}</h3>
          <p>Exercise ${e.id} · ${e.qs.length} questions</p>
          <div class="stars">${"★".repeat(best[i] || 0)}${"☆".repeat(3 - (best[i] || 0))}</div>
        </button>`).join("")}
    </div>`;
  app.querySelectorAll("[data-r]").forEach(b => b.onclick = () => rule(+b.dataset.r));
  app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => start(+b.dataset.i));
}

/* ============ Rule ============ */
function rule(i) {
  S = null;
  const r = R[i];
  app.innerHTML = `
    <div class="card">
      ${ruleHTML(i)}
      <div style="margin-top:18px; display:flex; gap:8px; flex-wrap:wrap">
        <button class="next alt" id="pv">← Back</button>
        <button class="next alt" id="nx">Next →</button>
        <button class="next" id="pl">🎮 Practise: Mission ${r.m + 1}</button>
      </div>
    </div>`;
  $("#pv").onclick = () => rule((i + R.length - 1) % R.length);
  $("#nx").onclick = () => rule((i + 1) % R.length);
  $("#pl").onclick = () => start(r.m);
}

function popRule(i) {
  const o = document.createElement("div");
  o.className = "ov";
  o.innerHTML = `<div class="card">${ruleHTML(i)}<button class="next" id="cl">Got it ✓</button></div>`;
  o.onclick = e => { if (e.target === o || e.target.id === "cl") o.remove(); };
  document.body.appendChild(o);
}

/* ============ Start ============ */
function start(i) {
  S = { i, n: 0, right: 0, total: 0, sc: 0 };
  show();
}

function show() {
  const e = EX[S.i];
  const q = e.qs[S.n];
  const multi = q.b.length > 1;
  S.done = 0;
  S.ok = true;

  const t = q.t.replace(/\{(\d)\}/g, (m, k) => `<span class="blank" id="bl${k}">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`);

  app.innerHTML = `
    <div class="card">
      <div class="top">
        <div class="tag">Mission ${S.i + 1} · ${e.name}</div>
        <button class="ghost" id="rl">📖 Open rule</button>
      </div>
      <div class="task">${e.task}</div>
      <div class="bar"><i style="width:${S.n / e.qs.length * 100}%"></i></div>
      <div class="q">${sp(ask(q))}${t}</div>
      ${q.b.map((b, k) => `
        ${b.l || multi ? `<div class="lab">${b.l || "Gap " + (k + 1)}</div>` : ""}
        <div class="opts" id="o${k}">
          ${b.o.map((x, j) => `<button class="opt" data-k="${k}" data-j="${j}">${x}</button>`).join("")}
        </div>`).join("")}
      <div id="fb"></div>
    </div>`;

  $("#rl").onclick = () => popRule(e.rule);
  app.querySelectorAll(".opt").forEach(b => b.onclick = () => pick(b));
}

/* ============ Pick ============ */
function pick(b) {
  const q = EX[S.i].qs[S.n];
  const k = +b.dataset.k;
  const j = +b.dataset.j;
  const bl = q.b[k];
  const ok = j === bl.a;

  $("#o" + k).querySelectorAll(".opt").forEach((x, m) => {
    x.disabled = true;
    if (m === bl.a) x.classList.add("ok");
  });

  if (!ok) { b.classList.add("bad", "shake"); S.ok = false; }

  const spEl = $("#bl" + k);
  if (spEl) {
    spEl.textContent = bl.o[bl.a];
    spEl.className = "blank " + (ok ? "ok" : "bad");
  }

  S.total++;
  if (ok) {
    S.right++;
    streak++;
    const p = 100 + Math.min(streak, 5) * 10;
    score += p;
    S.sc += p;
    boom();
  } else streak = 0;

  save();

  if (++S.done === q.b.length) {
    const last = S.n + 1 >= EX[S.i].qs.length;
    $("#fb").innerHTML = `
      <div class="fb ${S.ok ? "ok" : "bad"}">
        <b>${S.ok ? "🎉 Correct!" : "💡 Not quite — the correct answer is in green."}</b>
        ${q.e}
        <div style="margin-top:12px">${sp(full(q))} Listen to the full sentence</div>
      </div>
      <button class="next" id="nx">${last ? "See results 🏆" : "Next →"}</button>`;
    say(full(q));
    $("#nx").onclick = () => {
      stopAudio();
      S.n++;
      last ? finish() : show();
    };
  }
}

/* ============ Finish ============ */
function finish() {
  const pc = S.right / S.total;
  const st = pc >= .9 ? 3 : pc >= .7 ? 2 : pc >= .4 ? 1 : 0;
  best[S.i] = Math.max(best[S.i] || 0, st);

  if (st > 1) for (let i = 0; i < 20; i++) boom();

  app.innerHTML = `
    <div class="card res">
      <div class="tag">Mission ${S.i + 1} complete</div>
      <div class="big">${S.right}/${S.total}</div>
      <div class="stars" style="font-size:clamp(36px,7vw,52px)">${"★".repeat(st)}${"☆".repeat(3 - st)}</div>
      <p style="font-size:clamp(16px,2.2vw,22px); margin:10px 0">
        ${st === 3 ? "Outstanding! Conditionals master! 🏅" : st === 2 ? "Great job! Keep it up! 💪" : "Good try — read the rule and play again!"}
      </p>
      <div class="rows">
        <div><span>Points this mission</span><b>${S.sc}</b></div>
        <div><span>Total score</span><b>${score}</b></div>
        <div><span>Accuracy</span><b>${Math.round(pc * 100)}%</b></div>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center">
        <button class="next" id="again">↻ Play again</button>
        <button class="next alt" id="rl">📖 Read the rule</button>
        <button class="next alt" id="hm">🏠 All missions</button>
      </div>
    </div>`;

  $("#again").onclick = () => start(S.i);
  $("#rl").onclick = () => rule(R.findIndex(r => r.m === S.i) >= 0 ? R.findIndex(r => r.m === S.i) : 0);
  $("#hm").onclick = home;
}

/* ============ Confetti ============ */
function boom() {
  const c = document.createElement("div");
  c.className = "confetti";
  c.textContent = ["🎉", "⭐", "✨", "🌟"][Math.random() * 4 | 0];
  c.style.left = Math.random() * 100 + "vw";
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 1900);
}

/* ============ Header ============ */
$("#hb").onclick = () => { stopAudio(); home(); };

$("#fs").onclick = () => {
  try {
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  } catch (e) {}
};

$("#th").onclick = () => {
  const r = document.documentElement;
  const d = r.dataset.theme === "dark" || (!r.dataset.theme && matchMedia("(prefers-color-scheme:dark)").matches);
  r.dataset.theme = d ? "light" : "dark";
};

/* ============ Init ============ */
home();
