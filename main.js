// Sentences that agents are given again and again. Whoever keeps them sees each one again before
// it goes.
import { asText, fromText, whyNotOut } from "./share.js";
import { WORDS } from "./words.js";

const words = () => WORDS[weavr.language] ?? WORDS.en;

const list = () => weavr.store.get("sentences") ?? words().first;
const keep = (sentences) => weavr.store.set("sentences", sentences);
// A field gets a new content by getting another name.
let field = 0;
let begun = "";
/** The id of the chosen terminal; `null`: whoever is in front. */
let chosen = null;
let choosing = false;
let outcome = null;
/** The page over the list: `{is: "out" | "in", off, …}`; `off` are the sentences that are left out. */
let page = null;

const agents = () => weavr.terminals().filter((t) => t.agent);
// Nobody else gets what was meant for a chosen one that is gone.
const target = (all) => all.find((t) => (chosen ? t.id === chosen : t.current));

function write(text, rest = list()) {
  field += 1;
  begun = text;
  return keep(rest);
}

function add(text) {
  const sentence = text.trim();
  if (sentence) write("", [...list().filter((one) => one !== sentence), sentence]);
}

async function give(sentence, terminal) {
  outcome = null;
  try {
    await weavr.send(terminal, sentence);
    outcome = `${words().sent} ${terminal.name}`;
  } catch {
    outcome = `${words().notSent} ${terminal.name}`;
  }
}

function choice(all) {
  const one = (id, name, about, state) =>
    ui.row(
      { gap: 7, pad: 5, radius: 4, back: id === chosen ? "select" : "base", press: () => { chosen = id; choosing = false; } },
      state && ui.sign(state),
      ui.column({ grow: true }, ui.text(name, { size: 12, cut: true }), about && ui.text(about, { size: 11, colour: "muted", cut: true })),
    );
  const about = (t) => [t.agent, t.workspace].filter(Boolean).join(" · ");
  return ui.column({ gap: 2 }, one(null, words().front), all.map((t) => one(t.id, t.name, about(t), t.state)));
}

const small = (text, colour = "muted") => ui.text(text, { size: 11, colour });
const isOff = (sentence) => page.off.includes(sentence);
const onOrOff = (sentence) =>
  ui.switch(sentence, !isOff(sentence), () => {
    page = { ...page, note: null, off: isOff(sentence) ? page.off.filter((one) => one !== sentence) : [...page.off, sentence] };
  });

function out(say) {
  const all = list().map((sentence) => ({ sentence, not: whyNotOut([sentence]) }));
  const can = all.filter(({ not }) => !not).map(({ sentence }) => sentence);
  const chosen = can.filter((sentence) => !isOff(sentence));
  const not = chosen.length ? whyNotOut(chosen) : null;
  const copy = () => {
    const of = page;
    weavr.copy(asText(chosen)).then(() => { if (page === of) page = { ...page, note: say.copied }; }, (error) => console.log(error.message));
  };
  return [
    small(say.exportAbout),
    ui.scroll({ gap: 8 }, can.map(onOrOff), all.filter((one) => one.not).map((one) => small(`${say.cannot} ${one.sentence} · ${say.why[one.not]}`, "warning"))),
    small(say.seen),
    not && small(say.why[not], "warning"),
    page.note && small(page.note),
    ui.button(say.copy, copy, { main: true, off: !chosen.length || Boolean(not) }),
  ];
}

function incoming(say) {
  const { got } = page;
  const have = list();
  const fresh = got?.sentences?.filter((sentence) => !have.includes(sentence)) ?? [];
  const wanted = fresh.filter((sentence) => !isOff(sentence));
  const take = () => {
    keep([...have, ...wanted]).then(() => { [page, outcome] = [null, say.taken(wanted.length)]; }, () => { if (page) page = { ...page, note: say.notKept }; });
  };
  return [
    small(say.importAbout),
    ui.field(`in ${page.n}`, { label: say.paste, hint: say.paste, wrap: true, change: (text) => { page = { ...page, note: null, off: [], got: text.trim() ? fromText(text) : null }; } }),
    got?.why && small([got.at && say.at(got.at), say.why[got.why], say.nothing].filter(Boolean).join(" "), "warning"),
    fresh.length > 0 && small(say.careful, "warning"),
    ui.scroll({ gap: 8 }, fresh.map(onOrOff), got?.sentences?.filter((sentence) => have.includes(sentence)).map((sentence) => small(`${say.have} ${sentence}`))),
    fresh.length > 0 && small(say.later),
    page.note && small(page.note, "warning"),
    fresh.length > 0 && ui.button(say.take(wanted.length), take, { main: true, off: !wanted.length }),
  ];
}

function over(is) {
  field += 1;
  [page, outcome] = [{ is, off: [], got: null, note: null, n: field }, null];
}

function drawPage() {
  const say = words().share;
  const isOut = page.is === "out";
  return ui.column(
    { grow: true, pad: 10, gap: 8 },
    ui.row({ gap: 6 }, ui.icon("back", { label: say.back, press: () => { page = null; } }), ui.text(isOut ? say.export : say.import, { weight: "bold", grow: true })),
    isOut ? out(say) : incoming(say),
  );
}

weavr.view(() => {
  if (page) return drawPage();
  const all = agents();
  const to = target(all);
  const name = to ? `${words().to} ${to.name}` : all.length ? words().change : words().nobody;
  const sentences = list();
  return ui.column(
    { grow: true, pad: 10, gap: 8 },
    ui.row(
      { gap: 6, pad: 6, back: "raised", border: "line", radius: 6, tip: words().change, press: () => { choosing = !choosing; } },
      ui.text(name, { size: 12, cut: true, grow: true, colour: to ? "text" : "warning" }),
      ui.icon(choosing ? "up" : "down"),
    ),
    ui.scroll(
      { gap: 6 },
      choosing && choice(all),
      !sentences.length && ui.text(words().none, { colour: "muted" }),
      sentences.map((sentence) =>
        ui.row(
          { gap: 4 },
          ui.column(
            { grow: true, pad: 8, back: "raised", border: "line", radius: 6, press: () => { to ? give(sentence, to) : (choosing = true); } },
            ui.text(sentence, { size: 12 }),
          ),
          ui.icon("close", { label: `${words().away}: ${sentence}`, press: () => write(sentence, list().filter((one) => one !== sentence)) }),
        ),
      ),
    ),
    outcome && ui.text(outcome, { size: 11, colour: "muted", cut: true }),
    ui.field(`new ${field}`, { label: words().add, hint: words().hint, value: begun, change: (text) => { begun = text; }, enter: add }),
    ui.row({ gap: 6 }, ui.button(words().share.export, () => over("out"), { off: !sentences.length }), ui.button(words().share.import, () => over("in"))),
  );
});
