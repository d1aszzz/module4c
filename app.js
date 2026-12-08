/* ============ Helpers ============ */
const sh = a => [...a].sort(() => Math.random() - .5);

const mk = (t, r, w, e, l) => {
  const o = sh([r, ...w]);
  return { t, b: [{ o, a: o.indexOf(r), l }], e };
};

/* two gaps: (r1,w1) and (r2,w2) */
const mk3 = (t, r1, w1, l1, r2, w2, l2, e) => {
  const o1 = sh([r1, ...w1]), o2 = sh([r2, ...w2]);
  return { t, b: [{ o: o1, a: o1.indexOf(r1), l: l1 }, { o: o2, a: o2.indexOf(r2), l: l2 }], e };
};

/* word formation: correct verb + how it is formed */
const HOW = ["prefix en- / em-", "suffix -en", "suffix -ise"];
const mkw = (t, r, w, how, e) => {
  const o = sh([r, ...w]);
  return { t, b: [{ o, a: o.indexOf(r), l: "Correct verb" }, { o: HOW, a: how, l: "How is the verb formed?" }], e };
};

/* listening: fixed order A–E */
const JOBS = ["A · construction worker", "B · sports camp supervisor", "C · English teacher", "D · wildlife conservationist", "E · medical volunteer"];
const mkl = (n, hear, a, e) => ({ t: `Speaker ${n}: which job? {0}`, hear, b: [{ o: JOBS, a }], e });

/* ============ Rules ============ */
const R = [
  {
    n: "Reflexive pronouns", sub: "myself, himself, themselves…", ic: "🪞",
    f: ["subject = object (the same person)", "myself · yourself · himself · herself · itself · ourselves · yourselves · themselves"],
    u: "We use a reflexive pronoun when the person who does the action is also the person who receives it, or to say that someone did something alone, without help.",
    ex: ["[Clint Borgen set up the organisation] {himself}.", "[The people continue to help] {themselves}.", "[She taught] {herself} [to swim]."],
    tip: "One person → -self (himself). More than one → -selves (themselves, yourselves, ourselves).", m: 0
  },
  {
    n: "someone / something", sub: "who for people, which for things", ic: "👤",
    f: ["someone / somebody + who", "something + which / that"],
    u: "Use someone (somebody) for a person and something for a thing. After them, use who for people and which or that for things.",
    ex: ["[The Borgen Project was created by] {someone who} [got inspired by refugee camps].", "[A well is] {something that} [gives people clean water].", "[A charity is] {something which} [helps people in need]."],
    tip: "who = people · which = things · that = people or things.", m: 0
  },
  {
    n: "these / those", sub: "near and far", ic: "👉",
    f: ["these = plural, near / just mentioned", "those = plural, far / those people who…"],
    u: "These is the plural of this (things that are near). Those is the plural of that (things that are far). Before who, which or that we often use those.",
    ex: ["[Look at] {these} [photos of the refugee camp].", "[The project helps] {those people} [who have less than $1 a day]."],
    tip: "Pattern from the text: helps those people who… (not these people who).", m: 0
  },
  {
    n: "en- / em- prefix", sub: "noun → verb", ic: "🔧",
    f: ["en- / em- + noun", "= to give / to put into"],
    u: "We add en- before a noun to make a verb. Before the letters b, m and p we write em-.",
    ex: ["[courage] becomes {encourage}: he {encourages} his students.", "[power] becomes {empower}: em- before p.", "[throne] becomes {enthrone}."],
    tip: "Spelling: en + power = empower (n changes to m before p).", m: 1
  },
  {
    n: "-en suffix", sub: "adjective / noun → verb", ic: "📏",
    f: ["adjective / noun + -en", "= to make … / to become …"],
    u: "We add the suffix -en to some adjectives and nouns to make verbs. The meaning is “to make” or “to become”.",
    ex: ["[short] becomes {shorten}: the days {shorten} in winter.", "[strength] becomes {strengthen}: they {strengthen} ties between people.", "[length] becomes {lengthen}. [tight] becomes {tighten}."],
    tip: "Use -en with short, simple words: short, tight, length, strength.", m: 1
  },
  {
    n: "-ise suffix", sub: "adjective → verb", ic: "🎓",
    f: ["adjective + -ise", "= to make … / to do …"],
    u: "We add the suffix -ise to some adjectives to make verbs.",
    ex: ["[special] becomes {specialise}: he {specialises} in eco-homes.", "[legal] becomes {legalise}."],
    tip: "British English: -ise. American English often uses -ize (specialize).", m: 1
  },
  {
    n: "Listening tips", sub: "match speakers to jobs", ic: "🎧",
    f: ["read the options first", "listen for key words, not every word"],
    u: "Before you listen, read the jobs A–E. While you listen, catch the verbs and nouns that describe what each person does every day.",
    ex: ["[I count rhinos and plant trees] → {wildlife conservationist}.", "[I look after children and play football] → {sports camp supervisor}."],
    tip: "Listen twice: first for the general idea, then to check the details.", m: 2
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
    id: 5, ic: "🧩", name: "Pronoun Power", rule: 0,
    task: "Ex. 5 · Choose the correct item.",
    qs: [
      mk("The Borgen Project was created by {0} who got inspired by his experiences in refugee camps of Europe.", "someone", ["something"], "<b>someone</b> = a person. Clint Borgen is a person, so we use <i>someone who…</i>"),
      mk("Clint Borgen set up the organisation {0}.", "himself", ["herself", "itself"], "Clint is a man and he did the action alone: <b>himself</b>."),
      mk3("The Borgen Project helps {0} people {1} have less than $1 a day.", "those", ["these"], "these or those?", "who", ["which"], "who or which?", "<b>those people who…</b> — we use <i>who</i> for people."),
      mk("The Borgen Project also cares for people they have already helped to continue to help {0}.", "themselves", ["yourselves", "ourselves"], "The people help <i>themselves</i>: third person plural → <b>themselves</b>."),
      mk("Maria made the poster for the charity fun-run {0}.", "herself", ["himself", "themselves"], "Maria is a girl: <b>herself</b> (she made it without help)."),
      mk("Be careful with the fire, children! Don’t hurt {0}.", "yourselves", ["yourself", "themselves"], "We talk to several children: <b>yourselves</b> (plural of yourself).")
    ]
  },
  {
    id: 6, ic: "🏭", name: "Word Factory", rule: 3,
    task: "Ex. 6 · Complete the sentences with the correct verb derived from the word in brackets.",
    qs: [
      mkw("He {0} his students to do voluntary work. (courage)", "encourages", ["couragises", "enstrengthens"], 0, "courage → <b>en</b>courage. Both <i>encourages</i> and <i>encouraged</i> are possible."),
      mkw("When winter comes, the days {0}. (short)", "shorten", ["enshort", "shortise"], 1, "short → short<b>en</b> (adjective + -en)."),
      mkw("Mark’s dad {0} in building eco-homes for poor families in developing countries. (special)", "specialises", ["specialens", "enspecialises"], 2, "special → special<b>ise</b> (adjective + -ise)."),
      mkw("Humanitarian organisations try to {0} ties between people. (strength)", "strengthen", ["strengthise", "enstrength"], 1, "strength → strength<b>en</b> (noun + -en)."),
      mkw("Hope Africa is a charity whose objective is to {0} people and put an end to poverty. (power)", "empower", ["enpower", "powerise"], 0, "power → <b>em</b>power: en- becomes em- before the letter p."),
      mkw("The workers will {0} the screws on the new school desks. (tight)", "tighten", ["entight", "tightise"], 1, "tight → tight<b>en</b>."),
      mkw("The government wants to {0} the use of this medicine. (legal)", "legalise", ["enlegal", "legalen"], 2, "legal → legal<b>ise</b>."),
      mkw("They want to {0} the runway so that bigger planes can land. (length)", "lengthen", ["enlength", "lengthise"], 1, "length → length<b>en</b>.")
    ]
  },
  {
    id: 7, ic: "🎧", name: "Volunteer Voices", rule: 6, video: "FX6HNN96kgs",
    task: "Ex. 7 · Listen to five people talking about their volunteer jobs. Watch the 🎬 Video (or press 🔊 for our practice recordings) and match each speaker (1–5) to the jobs A–E.",
    qs: [
      mkl(1, "Hi, I’m Anna. Every Saturday I help refugee children in my town. We practise speaking, we read stories together and we learn new words. They are making great progress with their grammar.", 2, "Anna teaches language to children: <b>C · English teacher</b>. Key words: practise speaking, new words, grammar."),
      mkl(2, "I volunteered at a small clinic last summer. I checked patients’ temperatures, helped the nurses and gave vaccines to babies and children. It was hard work, but I learned a lot.", 4, "Clinic, patients, nurses, vaccines: <b>E · medical volunteer</b>."),
      mkl(3, "I work in a national park. Every morning we count the rhinos, we protect endangered animals and we plant trees, so that the animals have a safe home.", 3, "Rhinos, endangered animals, national park: <b>D · wildlife conservationist</b>."),
      mkl(4, "My friends and I are building a small school in a village. I carry bricks, mix cement and paint the walls. Soon the children will have a real classroom.", 0, "Building, bricks, cement, walls: <b>A · construction worker</b>."),
      mkl(5, "Every summer I look after about thirty children at a camp. We play football, we swim in the lake, and I make sure that everybody is safe and has fun.", 1, "Camp, children, football, swim, safe: <b>B · sports camp supervisor</b>.")
    ]
  }
];

/* ============ Vocabulary (Check these words + bold words, Skills 4c) ============ */
/* [word, transcription, Kazakh, Russian, example from the text, highlighted part] */
const W = [
  ["refugee camp", "/ˌrefjuˈdʒiː kæmp/", "босқындар лагері", "лагерь беженцев", "Clint Borgen was volunteering in the refugee camps of Europe.", "refugee camps"],
  ["draw sb’s attention to sth", "/drɔː ˈsʌmbədiz əˈtenʃn tə ˈsʌmθɪŋ/", "біреудің назарын аудару", "привлечь чьё-либо внимание к чему-либо", "He needed to draw the government’s attention to poverty in other countries.", "draw the government’s attention"],
  ["enterprising", "/ˈentəpraɪzɪŋ/", "іскер, бастамашыл", "предприимчивый", "He turned the problem over and over in his enterprising mind.", "enterprising"],
  ["wage", "/weɪdʒ/", "жалақы", "заработная плата", "With only a laptop and the monthly wages from his own job, Clint set up The Borgen Project.", "wages"],
  ["non-profit", "/ˌnɒn ˈprɒfɪt/", "коммерциялық емес", "некоммерческий", "The Borgen Project is a non-profit organisation that works to reduce extreme poverty.", "non-profit"],
  ["healthcare", "/ˈhelθkeə/", "денсаулық сақтау", "здравоохранение", "All they need is food, clean water, shelter, education and healthcare.", "healthcare"],
  ["well", "/wel/", "құдық", "колодец", "He supports projects such as digging wells, building medical centres and vaccinating babies and children.", "wells"],
  ["vaccinate", "/ˈvæksɪneɪt/", "екпе салу", "делать прививку", "He supports projects such as vaccinating babies and children.", "vaccinating"],
  ["campaign", "/kæmˈpeɪn/", "науқан жүргізу", "вести кампанию", "The Borgen Project also campaigns for sustainable development.", "campaigns"],
  ["sustainable development", "/səˌsteɪnəbl dɪˈveləpmənt/", "тұрақты даму", "устойчивое развитие", "The Borgen Project also campaigns for sustainable development.", "sustainable development"],
  ["aid", "/eɪd/", "көмек", "помощь", "Kazakhstan sends aid to nearby Ukraine and Tajikistan, to Bangladesh and even the Caribbean.", "aid"],
  ["stand for", "/ˈstænd fɔː/", "білдіру, мағынасын беру", "означать, символизировать", "This is what The Borgen Project stands for.", "stands for"],
  ["struggle", "/ˈstrʌɡl/", "қиындықпен күресу", "бороться, испытывать трудности", "Prosperous countries should help the ones that are struggling.", "struggling"],
  ["realise", "/ˈriːəlaɪz/", "түсіну, ұғыну", "осознавать", "That was when he realised he needed to draw the government’s attention to poverty.", "realised"],
  ["come up with", "/ˌkʌm ˈʌp wɪð/", "ойлап табу", "придумать", "He turned the problem over until he came up with an idea.", "came up with"],
  ["support", "/səˈpɔːt/", "қаржылай қолдау", "поддерживать (финансово)", "This is why he supports projects such as digging wells.", "supports"],
  ["shining", "/ˈʃaɪnɪŋ/", "үлгілі, жарқын", "блестящий (пример)", "It is a true success story, and a shining example of what The Borgen Project stands for.", "shining"],
  ["prosperous", "/ˈprɒspərəs/", "гүлденген, бай", "процветающий, богатый", "Prosperous countries should help the ones that are struggling.", "Prosperous"]
];
let wi = 0;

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
      <h1>Pronouns &amp; Word Formation 🧩</h1>
      <p>Learn the rules, then play 3 missions (Ex. 5, 6, 7). Instant feedback and a clear explanation after every answer!</p>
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
    <h2 class="sec">📚 Vocabulary</h2>
    <div class="grid">
      <button class="lvl" id="wd">
        <div class="ic">📚</div>
        <h3>New Words</h3>
        <p>18 words · audio · transcription · translation · examples</p>
        <div class="stars">🔊</div>
      </button>
    </div>
    <h2 class="sec">🎬 Video catalog</h2>
    <div class="grid">
      ${V.map((v, i) => `
        <button class="lvl" data-v="${i}">
          <div class="ic">${v.ic}</div>
          <h3>${v.n}</h3>
          <p>${v.sub}</p>
          <div class="stars">▶</div>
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
  $("#wd").onclick = () => { wi = 0; words(); };
  app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => video(+b.dataset.v));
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
        <div style="display:flex; gap:8px; flex-wrap:wrap">${e.video ? `<button class="ghost" id="vd">🎬 Video</button>` : ""}<button class="ghost" id="rl">📖 Open rule</button></div>
      </div>
      <div class="task">${e.task}</div>
      <div class="bar"><i style="width:${S.n / e.qs.length * 100}%"></i></div>
      <div class="q">${q.hear ? sp(q.hear) : sp(ask(q))}${t}</div>
      ${q.b.map((b, k) => `
        ${b.l || multi ? `<div class="lab">${b.l || "Gap " + (k + 1)}</div>` : ""}
        <div class="opts" id="o${k}">
          ${b.o.map((x, j) => `<button class="opt" data-k="${k}" data-j="${j}">${x}</button>`).join("")}
        </div>`).join("")}
      <div id="fb"></div>
    </div>`;

  $("#rl").onclick = () => popRule(e.rule);
  if (e.video) $("#vd").onclick = () => popVideo(e.video, e.name);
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
        <div style="margin-top:12px">${sp(q.hear || full(q))} ${q.hear ? "Listen again" : "Listen to the full sentence"}</div>
      </div>
      <button class="next" id="nx">${last ? "See results 🏆" : "Next →"}</button>`;
    if (!q.hear) say(full(q));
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
        ${st === 3 ? "Outstanding! Word wizard! 🏅" : st === 2 ? "Great job! Keep it up! 💪" : "Good try — read the rule and play again!"}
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

/* ============ Word cards ============ */
function words() {
  S = null;
  const w = W[wi];
  const re = new RegExp("(" + (w[5] || w[0]) + ")", "i");
  app.innerHTML = `
    <div class="card wd">
      <div class="tag">New Words · ${wi + 1} / ${W.length}</div>
      <h2 class="wd-w">${w[0]} ${sp(w[0])}</h2>
      <div class="wd-ipa">${w[1]}</div>
      <div class="wd-tr">
        <div><small>🇰🇿 Kazakh</small><b>${w[2]}</b></div>
        <div><small>🇷🇺 Russian</small><b>${w[3]}</b></div>
      </div>
      <div class="wd-ex">${sp(w[4])}<span>${w[4].replace(re, "<mark>$1</mark>")}</span></div>
      <div class="wd-nav">
        <button class="next alt" id="pv">← Back</button>
        <button class="next" id="nx">Next →</button>
      </div>
      <div class="wd-chips">${W.map((x, i) => `<button data-i="${i}" class="${i === wi ? "on" : ""}">${x[0]}</button>`).join("")}</div>
    </div>`;
  $("#pv").onclick = () => { wi = (wi + W.length - 1) % W.length; words(); };
  $("#nx").onclick = () => { wi = (wi + 1) % W.length; words(); };
  app.querySelectorAll(".wd-chips button").forEach(b => b.onclick = () => { wi = +b.dataset.i; words(); });
  say(w[0]);
}

/* ============ Video catalog ============ */
const V = [
  {
    ic: "📖", n: "The Borgen Project — read aloud", sub: "Skills 4c · the text on p. 46, spoken",
    id: "MmE8mDbCo4w",
    tip: "Follow the text in your Student’s Book while you listen. Find out: What is The Borgen Project? What is its mission? (Ex. 2)",
    go: ["📚 New Words", "words"]
  },
  {
    ic: "🎧", n: "Ex. 7 — Volunteer jobs", sub: "Listening · match speakers 1–5 to jobs A–E",
    id: "FX6HNN96kgs",
    tip: "Read the jobs A–E first. Then listen for key words (what each person does) and match the speakers. Check your answers in Mission 3.",
    go: ["🎮 Practise: Mission 3", "mission3"]
  }
];

const ytFrame = (id, title) => `
  <div class="vframe">
    <iframe src="https://www.youtube.com/embed/${id}?rel=0" title="${title}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </div>`;

function video(i) {
  S = null;
  stopAudio();
  const v = V[i];
  app.innerHTML = `
    <div class="card">
      <div class="tag">Video ${i + 1} of ${V.length}</div>
      <h1 class="rh">${v.ic} ${v.n}</h1>
      <div class="rs">${v.sub}</div>
      ${ytFrame(v.id, v.n)}
      <div class="tip">💡 ${v.tip}</div>
      <div class="vbtns">
        <button class="next alt" id="pv">← Back</button>
        <button class="next alt" id="nx">Next →</button>
        <button class="next" id="go">${v.go[0]}</button>
        <a class="next alt" href="https://youtu.be/${v.id}" target="_blank" rel="noopener">▶ Open on YouTube</a>
      </div>
    </div>`;
  $("#pv").onclick = () => video((i + V.length - 1) % V.length);
  $("#nx").onclick = () => video((i + 1) % V.length);
  $("#go").onclick = () => v.go[1] === "words" ? (wi = 0, words()) : start(2);
}

function popVideo(id, title) {
  stopAudio();
  const o = document.createElement("div");
  o.className = "ov";
  o.innerHTML = `<div class="card vwrap">${ytFrame(id, title)}<button class="next" id="cl">Close ✓</button></div>`;
  o.onclick = e => { if (e.target === o || e.target.id === "cl") o.remove(); };
  document.body.appendChild(o);
}

/* ============ Init ============ */
home();
