import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  MessagesSquare,
  LayoutGrid,
  Gamepad2,
  Users,
  ChartNoAxesColumn,
  Settings,
  Mic,
  Paperclip,
  ArrowRight,
  ShoppingBag,
  Briefcase,
  GraduationCap,
  House,
  Calendar,
  Boxes,
  CheckCheck,
  Sparkles,
  AudioLines,
  Clipboard,
  Download,
  Volume2,
  Languages,
  ChevronRight,
  Sun,
  Moon,
  FileText,
  Info,
  ShieldCheck,
  Shuffle,
  CheckCircle2,
  RotateCcw,
  X,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  YAxis,
} from "recharts";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import { Bot } from "./robot";
import { games, solve, match, testSets, calendar } from "./logic";
const icons = [
  ShoppingBag,
  Briefcase,
  GraduationCap,
  House,
  Calendar,
  Boxes,
  CheckCheck,
];
const languages = {
  "en-IN": "English",
  "te-IN": "తెలుగు",
  "hi-IN": "हिन्दी",
  "ta-IN": "Tamil",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "mr-IN": "Marathi",
  "bn-IN": "Bengali",
  "gu-IN": "Gujarati",
  "pa-IN": "Punjabi",
  "od-IN": "Odia",
};
const words = {
  "en-IN": [
    "Your message",
    "Compare interpretations",
    "What did you mean?",
    "Clarify message",
    "Action card",
    "Try again",
  ],
  "te-IN": [
    "మీ సందేశం",
    "రెండు అర్థాలను పోల్చండి",
    "మీ ఉద్దేశం ఏమిటి?",
    "సందేశాన్ని స్పష్టం చేయండి",
    "చర్యల జాబితా",
    "మళ్లీ ప్రయత్నించండి",
  ],
  "hi-IN": [
    "आपका संदेश",
    "दोनों अर्थ देखें",
    "आपका मतलब क्या था?",
    "संदेश स्पष्ट करें",
    "कार्य सूची",
    "फिर कोशिश करें",
  ],
};
const pages = [
  ["Simulator", LayoutGrid],
  ["Practice", Gamepad2],
  ["Pass & play", Users],
  ["Progress", ChartNoAxesColumn],
  ["Settings", Settings],
];
const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(
    new Date(),
  );
const cache = new Map();
async function api(path, data) {
  const file = data instanceof FormData;
  const key = data && !file ? JSON.stringify([path, data]) : null;
  if (key && cache.has(key)) return cache.get(key);
  const r = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: {
            "X-Twins": "1",
            ...(!file && { "Content-Type": "application/json" }),
          },
          body: file ? data : JSON.stringify(data),
        }
      : {},
  );
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => ({}))).detail ||
        "Service unavailable. Try local practice.",
    );
  const result = path.startsWith("speak")
    ? URL.createObjectURL(await r.blob())
    : await r.json();
  if (key) {
    if (cache.size >= 50) cache.delete(cache.keys().next().value);
    cache.set(key, result);
  }
  return result;
}
function save(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function Tiles({ arr, other = [] }) {
  return (
    <div className="row tiles">
      {arr.map((x, i) => (
        <b key={i} className={other.length && other[i] !== x ? "diff" : ""}>
          {x}
        </b>
      ))}
    </div>
  );
}
function App() {
  const [page, setPage] = state(0),
    [dark, setDark] = state(false),
    [cap, setCap] = state({ cases: [] }),
    [error, err] = state(""),
    [busy, setBusy] = state(false),
    [lang, L] = state("en-IN"),
    [live, Live] = state(false),
    [logs, log] = state(() => JSON.parse(localStorage.ltlog || "[]"));
  function go(i) {
    setPage(i);
    window.scrollTo(0, 0);
  }
  const refresh = () =>
    api("capabilities")
      .then(setCap)
      .catch(() => err("Start the FastAPI server and refresh."));
  useEffect(() => {
    refresh();
  }, []);
  async function run(fn) {
    if (busy) return;
    err("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      err(e.message);
    } finally {
      setBusy(false);
      refresh();
    }
  }
  function record(item) {
    let rows = [{ ...item, date: today(), lang }, ...logs].slice(0, 150);
    log(rows);
    localStorage.ltlog = JSON.stringify(rows);
  }
  const ctx = {
    cap,
    lang,
    live,
    run,
    record,
    logs,
    busy,
    go,
    t: words[lang] || words["en-IN"],
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className={dark ? "app dark" : "app"}>
        <header>
          <div className="bar row">
            <button className="brand" onClick={() => go(0)}>
              <i>
                <MessagesSquare />
              </i>
              LogicTwins<span>AI</span>
            </button>
            <nav className="row">
              {pages.map(([name, I], i) => (
                <button
                  key={i}
                  onClick={() => {
                    err("");
                    go(i);
                  }}
                  className={page === i ? "on" : ""}
                >
                  <I />
                  {name}
                </button>
              ))}
            </nav>
            <div className="row tools">
              <Languages />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => L(e.target.value)}
              >
                {Object.keys(words).map((k) => (
                  <option key={k} value={k}>
                    {languages[k]}
                  </option>
                ))}
              </select>
              <button
                aria-label="Toggle dark mode"
                onClick={() => setDark(!dark)}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
            </div>
          </div>
        </header>
        <main>
          {error && (
            <div className="notice row" role="alert">
              {error}
              <button onClick={() => err("")}>
                <X />
              </button>
            </div>
          )}
          {busy && (
            <div role="status" className="notice">
              Working on your request…
            </div>
          )}
          <div inert={busy} hidden={page !== 0}>
            <Simulator key={String(live) + lang} {...ctx} Live={Live} />
          </div>
          {page === 1 && <Arena {...ctx} />}
          {page === 2 && (
            <Pass
              record={record}
              logsAwarded={() =>
                logs.some((x) => x.name === "Pass & play" && x.date === today())
              }
            />
          )}
          {page === 3 && (
            <Stats
              {...ctx}
              clear={() => {
                log([]);
                localStorage.removeItem("ltlog");
                cache.clear();
                location.reload();
              }}
            />
          )}
          {page === 4 && (
            <section className="panel">
              <h2>Settings & about</h2>
              <h3>Analysis mode</h3>
              <button
                className="primary"
                disabled={!cap.live}
                onClick={() => Live(!live)}
              >
                {live
                  ? "Switch to practice"
                  : cap.live
                    ? "Enable Sarvam"
                    : "Live AI disabled on server"}
              </button>
              <p>
                Practice uses seven fixed English messages. Live mode sends
                submitted content to Sarvam. Use fictional details and review
                all interpretations before sharing. Changing mode or language
                resets the simulator.
              </p>
              <p>
                Today’s live operations · {cap.usage?.[1].join(" / ")} in this
                session · {cap.usage?.[0].join(" / ")} server-wide. Resets at
                midnight IST. Check Indus for actual credits.
              </p>
              <h3>About LogicTwins</h3>
              <p>
                Compare possible readings, ask a real person, then improve your
                instructions. An educational project by Samatham Sai Deepthi for
                Learn a New Skill. The clarity score measures identified fields,
                not guaranteed understanding.
              </p>
              <p>
                Only numerical progress, scenario category, learning tags and
                dates are saved in this browser. Use Progress to delete them.
                Server quota counters are separate. Refresh to discard session
                content.
              </p>
            </section>
          )}
          <footer>
            LogicTwins AI &nbsp; / &nbsp; Learn a New Skill{" "}
            <button onClick={() => go(4)}>
              About & privacy <Info />
            </button>
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
function Simulator({ cap, lang, live, Live, record, run, t, busy, go, logs }) {
  const [verify, V] = state(null);
  const [idx, I] = state(0),
    [text, T] = state(
      cap.local?.[lang] || "Buy two notebooks for Ravi and Priya.",
    ),
    [price, P] = state("60"),
    [budget, B] = state(""),
    [res, R] = state(null),
    [answers, A] = state([]),
    [card, C] = state(null),
    [tab, Tab] = state("Simple"),
    [panel, S] = state(""),
    [prism, Q] = state(null),
    [target, U] = state("te-IN"),
    [translated, Z] = state(""),
    [saved, D] = state(false);
  const m = { text, live, price: price || null, budget: budget || null, lang };
  function reset() {
    V(null);
    R(null);
    A([]);
    C(null);
    Q(null);
    Z("");
    D(false);
    Tab("Simple");
  }
  function pick(i) {
    reset();
    I(i);
    T((i === 0 && cap.local?.[lang]) || cap.cases[i][1]);
    P([0, 6].includes(i) ? "60" : "");
    B("");
    S("");
  }
  const show = () =>
    setTimeout(
      () =>
        document
          .getElementById("result")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      100,
    );
  const analyze = () =>
    run(async () => {
      let d = await api("analyze", m);
      reset();
      R(d);
      A(d.gaps.map(() => ""));
      S("");
      show();
    });
  function confirm() {
    run(async () => {
      const d = await api("clarify", { original: m, analysis: res, answers });
      V(null);
      C(d);
      Z("");
      Tab("Simple");
      Q(null);
      if (!saved) {
        record({
          name: live ? "Live message" : res.category,
          score: res.score,
          after: 100,
          gaps: res.gaps.map((x) => (live ? "Live clarification" : x.field)),
          points: logs.some(
            (x) =>
              x.date === today() &&
              x.name === (live ? "Live message" : res.category),
          )
            ? 0
            : 10,
        });
        D(true);
      }
      setTimeout(
        () =>
          document
            .getElementById("card")
            ?.scrollIntoView({ behavior: "smooth" }),
        100,
      );
    });
  }
  const speak = (txt, v = "a") =>
    run(async () => {
      let url = await api("speak?voice=" + v, { text: txt, lang });
      await new Audio(url).play();
    });
  return (
    <>
      <div className="hero">
        <div>
          <small className="eyebrow">
            <Sparkles /> COMMUNICATION LAB
          </small>
          <h1>
            Think before <br />
            you <em>send.</em>
          </h1>
          <p>
            One message, two ways to read it. Spot the gap with Byte and Pixel
            before you hit send.
          </p>
        </div>
        <div className="pair">
          {["Byte", "Pixel"].map((x, i) => (
            <motion.div
              className={"floating tone" + i}
              key={i}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3 + i, repeat: Infinity }}
            >
              <strong>
                {idx === 0 && !live
                  ? i
                    ? "Four notebooks?"
                    : "Two notebooks?"
                  : i
                    ? "What if…?"
                    : "Let’s check!"}
              </strong>
              <Bot violet={!!i} />
              <b>{x}</b>
            </motion.div>
          ))}
        </div>
      </div>
      <section className="panel composer">
        <div className="spread">
          <h2>{t[0]}</h2>
          <button
            className="badge"
            onClick={() => (cap.live ? Live(!live) : go(4))}
          >
            <i />
            {live ? "Live · Sarvam" : "Local practice"} <ChevronRight />
          </button>
        </div>
        <div className="row choices">
          {cap.cases.map(([name], i) => {
            let Icon = icons[i];
            return (
              <button
                key={i}
                className={i === idx ? "on" : ""}
                onClick={() => pick(i)}
              >
                <Icon />
                {name}
              </button>
            );
          })}
          {cap.live && (
            <button
              onClick={() => {
                if (!live) Live(true);
                else {
                  pick(0);
                  T("");
                  P("");
                  I(-1);
                }
              }}
            >
              {live ? "Custom" : "Enable live AI"}
            </button>
          )}
        </div>
        <div className="compose">
          <textarea
            aria-label="Message"
            readOnly={!live}
            maxLength={4200}
            placeholder="Type an instruction in your own words…"
            value={text}
            onChange={(e) => {
              T(e.target.value);
              if (idx !== -1) {
                I(-1);
                P("");
                B("");
              }
              reset();
            }}
          />
          <div className="spread">
            <div className="row">
              <button onClick={() => S(panel === "voice" ? "" : "voice")}>
                <Mic />
                Voice
              </button>
              <button onClick={() => S(panel === "doc" ? "" : "doc")}>
                <Paperclip />
                Document
              </button>
            </div>
            <small>
              {live ? text.length + " / 4200" : "Choose a sample above"}
            </small>
          </div>
        </div>
        {panel && (
          <Upload
            key={panel}
            {...{ panel, live, run, lang }}
            done={(s) => {
              reset();
              I(-1);
              P("");
              B("");
              T(s);
            }}
          />
        )}
        <div className="spread bottom">
          <div className="row">
            {[0, 5, 6, -1].includes(idx) || live ? (
              <>
                <label>
                  Unit price (₹)
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    value={price}
                    placeholder="Optional"
                    onChange={(e) => {
                      P(e.target.value);
                      reset();
                    }}
                  />
                </label>
                <label>
                  Budget (₹)
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    value={budget}
                    placeholder="Optional"
                    onChange={(e) => {
                      B(e.target.value);
                      reset();
                    }}
                  />
                </label>
              </>
            ) : (
              <small>Compare the assumptions behind each plan.</small>
            )}
          </div>
          <button
            className="primary"
            disabled={busy || !text.trim()}
            onClick={analyze}
          >
            {t[1]} <ArrowRight />
          </button>
        </div>
        <small className="privacy">
          <ShieldCheck />
          {live
            ? "Submitting sends content to Sarvam. Leave out sensitive details."
            : "Preset messages work without credits. Enable Sarvam for your own text, voice and files."}
        </small>
      </section>
      {res && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          id="result"
        >
          <div className="spread">
            <h2>Two perspectives</h2>
            <b>{res.source}</b>
          </div>
          <div className="grid2">
            {[res.a, res.b].map((r, i) => (
              <section className={"panel reading tone" + i} key={i}>
                <div className="row">
                  <div className="mini">
                    <Bot violet={!!i} />
                  </div>
                  <h3>{i ? "PIXEL" : "BYTE"}</h3>
                  {live && (
                    <button onClick={() => speak(r.action, i ? "b" : "a")}>
                      <Volume2 />
                    </button>
                  )}
                </div>
                <h2>{r.action}</h2>
                <p>{r.assumption}</p>
                {res.timeline && <b>{res.timeline[i]} IST</b>}
                {res.impact && (
                  <>
                    <h3>₹{res.impact.totals[i]}</h3>
                    <progress
                      value={+res.impact.totals[i]}
                      max={Math.max(1, ...res.impact.totals.map(Number))}
                    />
                    {res.impact.over[i] != null && (
                      <p>₹{res.impact.over[i]} over budget</p>
                    )}
                  </>
                )}
              </section>
            ))}
          </div>
          {res.impact && (
            <div className="impact">
              Potential difference <b>₹{res.impact.difference}</b> at ₹{price}{" "}
              per item
            </div>
          )}
          <section className="panel">
            <div className="spread">
              <h2>{res.gaps.length ? t[2] : "Both robots agree"}</h2>
              <b className="badge">{res.score}/100 clarity</b>
            </div>
            {res.timeline && (
              <p>
                Illustrative times · {res.timeline[2]}. Confirm the exact time
                below.
              </p>
            )}
            <p>{res.lesson}</p>
            <details>
              <summary>Why this score?</summary>
              <p>
                {res.facts.length} clear facts ÷{" "}
                {res.facts.length + res.gaps.length} relevant fields, rounded.
                Educational estimate only.
              </p>
              {res.facts.map((x, i) => (
                <p key={i}>✓ {x}</p>
              ))}
            </details>
            {res.evidence.map((e, i) => (
              <blockquote key={i}>{e}</blockquote>
            ))}
            {res.checklist.map((x, i) => (
              <label key={i}>
                <input type="checkbox" /> {x}
              </label>
            ))}
            {res.gaps.map((g, i) => (
              <div className="gap" key={i}>
                <label>
                  {g.question}
                  <input
                    aria-label={g.field}
                    type={
                      ["Deadline", "When"].includes(g.field) && !live
                        ? "datetime-local"
                        : "text"
                    }
                    value={answers[i]}
                    maxLength={300}
                    onChange={(e) => {
                      A(answers.map((x, j) => (i === j ? e.target.value : x)));
                      C(null);
                    }}
                  />
                </label>
                <div className="row choices">
                  {g.options.map((o) => (
                    <button
                      key={o}
                      className={answers[i] === o ? "on" : ""}
                      onClick={() => {
                        A(answers.map((x, j) => (i === j ? o : x)));
                        C(null);
                      }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button
              className="primary"
              disabled={busy || answers.some((x) => !x.trim())}
              onClick={confirm}
            >
              {t[3]} <ArrowRight />
            </button>
          </section>
          {card && (
            <section className="panel" id="card">
              <h2>{t[4]}</h2>
              <p>Original · {text}</p>
              <p>
                Field coverage {res.score}% → 100% answered. Check that the
                wording matches your intent.
              </p>
              {answers.map((x, i) => (
                <b key={i} className="badge">
                  {res.gaps[i].field} · {x}
                </b>
              ))}
              <div className="row choices">
                {Object.keys(card)
                  .filter((k) => typeof card[k] === "string")
                  .map((k) => (
                    <button
                      className={tab === k ? "on" : ""}
                      key={k}
                      onClick={() => {
                        V(null);
                        Tab(k);
                        Z("");
                        Q(null);
                      }}
                    >
                      {k}
                    </button>
                  ))}
              </div>
              <article>{card[tab]}</article>
              {!live &&
                res.category === "Shopping" &&
                res.gaps[0].options.includes(answers[0]) && (
                  <p>
                    Confirmed allocation · Byte and Pixel both use{" "}
                    {answers[0] === res.gaps[0].options[0] ? 2 : 4} notebooks
                    {res.impact &&
                      " · ₹" +
                        res.impact.totals[
                          res.gaps[0].options.indexOf(answers[0])
                        ]}
                  </p>
                )}
              {verify && (
                <>
                  <h3>
                    Recheck · {res.score}% → {verify.score}%
                  </h3>
                  <p>Byte · {verify.a.action}</p>
                  <p>Pixel · {verify.b.action}</p>
                  <p>{verify.lesson}</p>
                </>
              )}
              <div className="row choices">
                <button
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(card[tab]);
                      alert("Copied");
                    })
                  }
                >
                  <Clipboard />
                  Copy
                </button>
                <button onClick={() => save("Plan.txt", card[tab])}>
                  <Download />
                  Text
                </button>
                <button onClick={() => window.print()}>
                  <FileText />
                  Print / PDF
                </button>
                {answers.map(
                  (x, i) =>
                    !live &&
                    ["When", "Deadline"].includes(res.gaps[i].field) && (
                      <button
                        key={i}
                        onClick={() => save("Reminder.ics", calendar(x))}
                      >
                        Calendar reminder
                      </button>
                    ),
                )}
                {live && (
                  <>
                    <button onClick={() => speak(card[tab])}>
                      <Volume2 />
                      Hear
                    </button>
                    <button
                      onClick={() =>
                        run(async () =>
                          Q(await api("prism", { text: card[tab] })),
                        )
                      }
                    >
                      Check with Prism
                    </button>
                    <button
                      onClick={() =>
                        run(async () =>
                          V(await api("analyze", { ...m, text: card[tab] })),
                        )
                      }
                    >
                      Retest both robots
                    </button>
                  </>
                )}
              </div>
              {live && (
                <>
                  <div className="row">
                    <select
                      aria-label="Translate to"
                      value={target}
                      onChange={(e) => {
                        U(e.target.value);
                        Z("");
                      }}
                    >
                      {Object.entries(languages).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        run(async () =>
                          Z(
                            (
                              await api("translate", {
                                text: card[tab],
                                lang: target,
                              })
                            ).text,
                          ),
                        )
                      }
                    >
                      Translate
                    </button>
                  </div>
                  {translated && <article>{translated}</article>}
                  {prism && (
                    <p>
                      Prism estimates · Actionable {prism.clear}% · Conflict{" "}
                      {prism.conflict}%
                    </p>
                  )}
                </>
              )}
            </section>
          )}
        </motion.div>
      )}
      <div className="grid2">
        {[
          [Gamepad2, "Practice your logic", "Try five coding puzzles", 1],
          [Users, "Pass & play", "Compare with a friend", 2],
        ].map(([Icon, title, s, n]) => (
          <button className="promo" key={title} onClick={() => go(n)}>
            <Icon />
            <span>
              {title}
              <small>{s}</small>
            </span>
            <ChevronRight />
          </button>
        ))}
      </div>
    </>
  );
}
function Upload({ panel, live, lang, run, done }) {
  const voice = panel === "voice",
    [file, F] = state(null),
    [rec, R] = state(false),
    [consent, K] = state(false),
    [warn, W] = state(""),
    ref = useRef(null);
  useEffect(
    () => () => {
      if (ref.current) {
        ref.current.onstop = null;
        ref.current.stream.getTracks().forEach((x) => x.stop());
      }
    },
    [],
  );
  async function record() {
    let stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    let media = new MediaRecorder(stream),
      chunks = [];
    ref.current = media;
    media.ondataavailable = (e) => chunks.push(e.data);
    media.onstop = () => {
      stream.getTracks().forEach((x) => x.stop());
      R(false);
      run(async () => {
        const ctx = new OfflineAudioContext(1, 320000, 16000);
        const buf = await ctx.decodeAudioData(
          await new Blob(chunks).arrayBuffer(),
        );
        const x = buf.getChannelData(0).slice(0, 320000),
          w = new ArrayBuffer(44 + x.length * 2),
          v = new DataView(w);
        function str(j, s) {
          [...s].forEach((c, i) => v.setUint8(j + i, c.charCodeAt(0)));
        }
        str(0, "RIFF");
        v.setUint32(4, 36 + 2 * x.length, true);
        str(8, "WAVEfmt ");
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, 16000, true);
        v.setUint32(28, 32000, true);
        v.setUint16(32, 2, true);
        v.setUint16(34, 16, true);
        str(36, "data");
        v.setUint32(40, x.length * 2, true);
        x.forEach((s, i) =>
          v.setInt16(44 + i * 2, 32767 * Math.max(-1, Math.min(1, s)), true),
        );
        F(new File([w], "speech.wav", { type: "audio/wav" }));
      });
    };
    media.start();
    R(true);
    setTimeout(() => {
      if (media.state === "recording") media.stop();
    }, 20000);
  }
  const [preview, previewSet] = state("");
  useEffect(() => {
    if (file && voice) {
      let url = URL.createObjectURL(file);
      previewSet(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);
  if (!live)
    return (
      <p>
        Switch to live Sarvam mode to process{" "}
        {voice ? "voice notes with Saaras" : "PDFs and images with Document AI"}
        . The server needs a key and ENABLE_LIVE_AI=true.
      </p>
    );
  return (
    <div className="gap">
      {voice && (
        <button
          className="on"
          onClick={() => (rec ? ref.current.stop() : run(record))}
        >
          {rec ? "Stop recording" : "Record up to 20 seconds"}
        </button>
      )}
      <p>
        {voice
          ? "Or upload a 16 kHz mono 16-bit WAV, max 20s"
          : "PDF (up to four pages), JPG or PNG"}{" "}
        · 4 MB maximum
      </p>
      <input
        type="file"
        accept={voice ? ".wav" : ".pdf,.jpg,.png,.jpeg"}
        onChange={(e) => F(e.target.files[0])}
      />
      {voice && file && <audio controls src={preview} />}
      <label>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => K(e.target.checked)}
        />{" "}
        Send this {voice ? "audio" : "document"} to Sarvam for processing
      </label>
      <button
        className="on"
        disabled={!consent || !file || rec}
        onClick={() =>
          run(async () => {
            if (file.size > 4000000) throw Error("Maximum 4 MB");
            const f = new FormData();
            f.append("file", file);
            let d = await api(
              (voice ? "transcribe" : "documents/analyze") +
                "?consent=true&lang=" +
                lang,
              f,
            );
            done(d.text);
            W(
              d.partial
                ? "Partial text. Verify against the source before using."
                : "Check the extracted text above, then compare.",
            );
          })
        }
      >
        {voice ? "Transcribe" : "Extract text"}
      </button>
      {warn}
    </div>
  );
}
function Arena({ record, logs, live, run }) {
  const daily = Math.floor(Date.parse(today()) / 86400000) % 5;
  const [i, I] = state(daily),
    [choice, C] = state(""),
    [step, S] = state(-1);
  let [name, a, base, good, alt, hidden] = games[i],
    ok = choice === good;
  const [custom, setCustom] = state(""),
    [checks, Results] = state([]);
  const sets = [a, hidden, ...testSets],
    left = solve(i, a, choice === alt),
    right = solve(i, a, !ok);
  function execute() {
    run(async () => {
      const r = await api("challenges/validate", {
        index: i,
        choice: ok ? "precise" : choice ? "alternative" : "basic",
        instruction: custom,
      });
      C(r.choice === "precise" ? good : r.choice === "alternative" ? alt : "");
      Results(r.cases);
      S(0);
      record({
        name,
        score: r.passed ? 100 : 50,
        points:
          r.passed && !logs.some((x) => x.name === name && x.score === 100)
            ? 100
            : 0,
        gaps: r.passed ? [] : [name],
        game: true,
      });
    });
  }
  return (
    <section className="panel">
      <small className="eyebrow">CODING ARENA · DAILY PUZZLE</small>
      <h2>{name}</h2>
      <div className="row choices">
        {games.map(([n], j) => (
          <button
            key={j}
            className={i === j ? "on" : ""}
            onClick={() => {
              I(j);
              S(-1);
              C("");
              setCustom("");
            }}
          >
            {j === daily ? "★ " : ""}
            {n}
          </button>
        ))}
      </div>
      <p>
        Build a precise rule using the sentence choices. Try the basic
        instruction first.
      </p>
      <h3>Input</h3>
      <Tiles arr={a} />
      <h3>Target</h3>
      <Tiles arr={solve(i, a)} />
      <p>{base}.</p>
      <div className="row choices">
        {["", alt, good].sort().map((v) => (
          <button
            key={v}
            className={v === choice ? "on" : ""}
            onClick={() => {
              C(v);
              setCustom("");
              S(-1);
            }}
          >
            {v || "No extra rule"}
          </button>
        ))}
      </div>
      {live && (
        <label>
          Or describe the whole algorithm to Sarvam
          <input
            value={custom}
            maxLength={320}
            onChange={(e) => {
              setCustom(e.target.value);
              S(-1);
            }}
            placeholder="English, Telugu or Hindi"
          />
        </label>
      )}
      <button className="primary" onClick={execute}>
        Run both robots <ArrowRight />
      </button>
      {step >= 0 && (
        <>
          <div className="grid2">
            {[left, right].map((v, j) => (
              <div className={"panel reading tone" + j} key={j}>
                <div className="mini">
                  <Bot violet={!!j} />
                </div>
                <b>{j ? "PIXEL" : "BYTE"}</b>
                <Tiles arr={v} other={j ? left : right} />
                <p>{choice || (j ? alt : good)}</p>
              </div>
            ))}
          </div>
          <p>
            {ok
              ? "Rule confirmed. All four additional examples match."
              : choice
                ? "The robots agree, but the result fails the target."
                : "What rule explains the highlighted difference?"}
          </p>
          <details>
            <summary>Hint</summary>
            {good}
          </details>
          <details>
            <summary>
              Python checks · {checks.filter((v) => v.passed).length} /{" "}
              {checks.length}
            </summary>
            {checks.map((v, j) => (
              <p key={j}>
                {JSON.stringify(v.input)} → expected{" "}
                {JSON.stringify(v.expected)} · Byte {JSON.stringify(v.a)} ·
                Pixel {JSON.stringify(v.b)} {v.passed ? "✓" : "✗"}
              </p>
            ))}
          </details>
          <h3>
            Test replay · {step + 1} of {sets.length}
          </h3>
          <Tiles arr={sets[step]} />
          <p>
            Byte → {JSON.stringify(solve(i, sets[step], choice === alt))} ·
            Pixel → {JSON.stringify(solve(i, sets[step], !ok))}
          </p>
          <button className="on" onClick={() => S((step + 1) % sets.length)}>
            Next example
          </button>
        </>
      )}
    </section>
  );
}
function Pass({ record, logsAwarded }) {
  const [msg, M] = state("Buy two notebooks for Ravi and Priya."),
    [phase, P] = state(0),
    [first, F] = state([]),
    [vals, V] = state(["", "", ""]);
  const labels = ["Total notebooks", "Who collects them?", "When?"],
    opts = [
      ["2", "4", "Unspecified"],
      ["Ravi", "Priya", "Unspecified"],
      ["Today", "Tomorrow", "Unspecified"],
    ];
  return (
    <section className="panel">
      <small className="eyebrow">PASS & PLAY · TWO PEOPLE, ONE DEVICE</small>
      <h2>
        {
          [
            "Sender · set your intent",
            "Receiver · how did you read it?",
            "Compare your answers",
          ][phase]
        }
      </h2>
      {phase === 0 ? (
        <label>
          Write a notebook request for Ravi and Priya
          <input
            value={msg}
            maxLength={200}
            onChange={(e) => M(e.target.value)}
          />
        </label>
      ) : (
        <article>{msg}</article>
      )}
      {phase < 2 ? (
        <>
          {labels.map((x, i) => (
            <label key={i}>
              {x}
              <select
                value={vals[i]}
                onChange={(e) =>
                  V(vals.map((v, j) => (i === j ? e.target.value : v)))
                }
              >
                <option value="">Choose…</option>
                {opts[i].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          ))}
          <button
            className="primary"
            disabled={!msg.trim() || vals.includes("")}
            onClick={() => {
              if (!phase) {
                F(vals);
                V(["", "", ""]);
              } else
                record({
                  name: "Pass & play",
                  score: match(first, vals),
                  gaps: labels.filter((_, i) => first[i] !== vals[i]),
                  points: logsAwarded() ? 0 : 10,
                });
              P(phase + 1);
            }}
          >
            {phase ? "Reveal answers" : "Hide answers & pass the device"}
          </button>
        </>
      ) : (
        <>
          <h2>{match(first, vals)}% match</h2>
          <p>Sender → receiver</p>
          {labels.map((x, i) => (
            <p key={i}>
              {x} · {first[i]} → {vals[i]}{" "}
              {first[i] === vals[i] ? "✓" : "— clarify this"}
            </p>
          ))}
          <p>
            “Two notebooks for Ravi and Priya” can mean two total or two each.
            Include allocation, owner and date.
          </p>
          <button
            className="primary"
            onClick={() => {
              P(0);
              V(["", "", ""]);
              F([]);
            }}
          >
            Play again
          </button>
        </>
      )}
    </section>
  );
}
function Stats({ logs, clear, go }) {
  const mean = (arr) =>
    arr.length
      ? Math.round(arr.reduce((s, x) => s + x.score, 0) / arr.length)
      : 0;
  const solved = new Set(
    logs.filter((x) => x.game && x.score === 100).map((x) => x.name),
  );
  const msgs = logs.filter((x) => x.after);
  const gaps = logs.flatMap((x) => x.gaps),
    common = [...new Set(gaps)].sort(
      (a, b) =>
        gaps.filter((x) => x === b).length - gaps.filter((x) => x === a).length,
    )[0];
  const dates = new Set(logs.map((x) => x.date));
  let streak = 0;
  while (
    dates.has(
      new Date(Date.parse(today()) - streak * 86400000)
        .toISOString()
        .slice(0, 10),
    )
  )
    streak++;
  return (
    <section className="panel">
      <h2>Your progress</h2>
      <p>
        Last 150 activities on this browser · {streak} day streak ·{" "}
        {logs.reduce((s, x) => s + x.points, 0)} practice XP
      </p>
      <h3>
        {solved.size} / 5 puzzles solved · {msgs.length} plans confirmed
      </h3>
      {!logs.length ? (
        <button className="primary" onClick={() => go(0)}>
          Start a simulation
        </button>
      ) : (
        <>
          <p>
            {msgs.length
              ? "Average initial coverage " +
                mean(msgs) +
                "% → 100% fields answered. "
              : ""}
            Languages selected ·{" "}
            {[...new Set(logs.map((x) => languages[x.lang]))].join(", ")}
          </p>
          <div className="row">
            {[
              ...solved,
              msgs.length && "Clear communicator",
              msgs.some((x) => x.name === "Shopping") && "Budget detective",
              solved.size === 5 && "Logic master",
            ]
              .filter(Boolean)
              .map((x) => (
                <b className="badge" key={x}>
                  {x}
                </b>
              ))}
          </div>
          <p>
            {common
              ? "Practice next · " +
                common +
                ". Check this detail before sending."
              : "No gaps recorded yet."}
          </p>
          <h3>Recent scores · %</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={logs.slice(0, 7).reverse()}>
              <XAxis dataKey="name" fontSize={10} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="#3266ed" radius={6} />
            </BarChart>
          </ResponsiveContainer>
          <h3>History</h3>
          {logs.map((x, i) => (
            <p className="spread" key={i}>
              {x.date} · {x.name}
              <b>
                {x.score}% · +{x.points} XP
              </b>
            </p>
          ))}
          <button
            onClick={() =>
              confirm("Delete progress on this device?") && clear()
            }
          >
            Clear history
          </button>
        </>
      )}
    </section>
  );
}
createRoot(document.getElementById("root")).render(<App />);
