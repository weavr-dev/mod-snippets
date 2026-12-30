// What goes out as a text, and what is taken from one that somebody else wrote.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LONGEST, MOST, MOST_SIGNS, asText, fromText, whyNotOut } from "../share.js";

const TWO = ["Run all tests.", "Read “docs/start.md” \\ then say {what} is open. 👩‍💻 ❤️"];
const text = (sentences, more = {}) => JSON.stringify({ "weavr-sentences": 1, sentences, ...more });

test("what went out comes in as the same sentences, on one line", () => {
  assert.deepEqual(fromText(asText(TWO)), { sentences: TWO });
  assert.equal(asText([" a\n  b "]), asText(["a b"]));
  assert.deepEqual(JSON.parse(asText(TWO)), { "weavr-sentences": 1, sentences: TWO });
});

test("a chat puts words around it or breaks its lines", () => {
  for (const around of [`Take these: \`\`\`\n${asText(TWO)}\n\`\`\` (from deniz)`, JSON.stringify(JSON.parse(asText(TWO)), null, 2)]) assert.deepEqual(fromText(around).sentences, TWO);
});

test("blanks and line breaks become one blank, and what is there twice comes once", () => {
  assert.deepEqual(fromText(text(["  Run\r\n\tall  tests. ", "Run all tests."])), { sentences: ["Run all tests."] });
});

test("one thing that is not known refuses all of it", () => {
  assert.deepEqual(fromText(text(TWO, { send: true })), { why: "field" });
  assert.deepEqual(fromText(text(TWO).replace('"sentences"', '"__proto__":{},"sentences"')), { why: "field" });
  for (const version of [2, 0, "1", null]) assert.deepEqual(fromText(text(TWO, { "weavr-sentences": version })), { why: "version" }, String(version));
  for (const all of ["x", null, { 0: "x" }]) assert.deepEqual(fromText(text(all)), { why: "value" });
  for (const one of [7, null, ["x"], { text: "x" }, "", " \n "]) assert.deepEqual(fromText(text(["x", one])), { why: "value", at: 2 }, JSON.stringify(one));
});

test("a sign that nobody sees is refused, and the sentence is named", () => {
  for (const sign of ["\u200b", "\u202e", "\u2066", "\ufeff", "\u2028", "\u2029", "\u00ad", "\u0007", "\u0000", "\u2800", "\u3164", "\u200d", "\ufe0f", "\ue000", "\ud800", "\u{e0041}"]) {
    for (const one of [`Run${sign} tests`, `${sign}Run`, `Run${sign}`]) assert.deepEqual(fromText(text(["x", one])), { why: "unseen", at: 2 }, sign.codePointAt(0).toString(16));
  }
});

test("there is an end to how long and how many", () => {
  const many = (n) => Array.from({ length: n }, (_, i) => `Sentence ${i}`);
  assert.equal(fromText(text(["x".repeat(LONGEST)])).sentences.length, 1);
  assert.deepEqual(fromText(text(["x".repeat(LONGEST + 1)])), { why: "longOne", at: 1 });
  assert.equal(fromText(text(many(MOST))).sentences.length, MOST);
  assert.deepEqual(fromText(text(many(MOST + 1))), { why: "many" });
  assert.deepEqual(fromText(" ".repeat(MOST_SIGNS) + text(TWO)), { why: "long" });
});

test("a text that is none says what is wrong with it", () => {
  for (const none of ["", "Run all tests.", '{"weavr-triggers":1,"rules":[]}', text([])]) assert.deepEqual(fromText(none), { why: "none" }, none);
  assert.deepEqual(fromText("{“weavr-sentences”:1,“sentences”:[“x”]}"), { why: "quotes" });
  assert.deepEqual(fromText(asText(TWO).slice(0, -5)), { why: "broken" });
});

test("what nobody could take in is known before it goes out", () => {
  assert.equal(whyNotOut(TWO), null);
  assert.equal(whyNotOut(["Run\u200b"]), "unseen");
  assert.equal(whyNotOut(["x".repeat(LONGEST + 1)]), "longOne");
  assert.equal(whyNotOut(Array.from({ length: 60 }, (_, i) => `${i}${"x".repeat(LONGEST - 5)}`)), "long");
});
