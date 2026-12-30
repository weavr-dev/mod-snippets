// Sentences as a text that one person gives another. What comes in was written by somebody else and
// an agent may get it, so only what is known here is taken, and one thing that is not refuses all of
// it. No calls to Weavr here.
const MARK = "weavr-sentences";
const VERSION = 1;
export const MOST = 100;
export const LONGEST = 4000;
export const MOST_SIGNS = 200000;

const flat = (text) => text.replace(/\s+/g, " ").trim();

/** One line, for a field of the app takes one. */
export const asText = (sentences) => JSON.stringify({ [MARK]: VERSION, sentences: sentences.map(flat) });

/** A sign that nobody sees, or that turns the order of the others: the agent would read it and the
 * person would not. What joins two pictures to one is none. */
function isUnseen(text) {
  const without = text.replace(/(?<=[\p{Extended_Pictographic}\p{Emoji_Modifier}\ufe0f])\u200d(?=\p{Extended_Pictographic})/gu, "").replace(/(?<=\p{Emoji})\ufe0f/gu, "");
  return /[\p{C}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800]/u.test(without);
}

function whyNot(sentence) {
  if (typeof sentence !== "string" || !flat(sentence)) return "value";
  // Before the blanks are put together: some signs that nobody sees count as blanks.
  if (isUnseen(sentence.replace(/[\t\n\r]/g, " "))) return "unseen";
  return flat(sentence).length > LONGEST ? "longOne" : null;
}

/** The `sentences` in a text, or `why` not, and `at` which of them, from 1. There may be words around
 * it, as in a chat. */
export function fromText(text) {
  if (text.length > MOST_SIGNS) return { why: "long" };
  const from = text.search(/\{\s*"weavr-sentences"/);
  if (from < 0) return { why: /[\u201c\u201d\u201e\u00ab\u00bb]\s*weavr-sentences/.test(text) ? "quotes" : "none" };
  let all = null;
  try { all = JSON.parse(text.slice(from, text.lastIndexOf("}") + 1)); } catch { return { why: "broken" }; }
  if (all[MARK] !== VERSION) return { why: "version" };
  if (Object.keys(all).some((name) => name !== MARK && name !== "sentences")) return { why: "field" };
  if (!Array.isArray(all.sentences)) return { why: "value" };
  if (!all.sentences.length) return { why: "none" };
  if (all.sentences.length > MOST) return { why: "many" };
  const at = all.sentences.findIndex(whyNot);
  return at < 0 ? { sentences: [...new Set(all.sentences.map(flat))] } : { why: whyNot(all.sentences[at]), at: at + 1 };
}

/** Why nobody could take these from a text, as `fromText` says it; `null` if they can. */
export const whyNotOut = (sentences) => fromText(asText(sentences)).why ?? null;
