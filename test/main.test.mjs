// The panel, as its person sees it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { asText } from "../share.js";
import { start } from "./stand-in.mjs";

const AGENT = { id: "t1", name: "refunds", workspace: "shop", agent: "Demo Agent", state: "done", current: true };
const MINE = ["Run all tests.", "Say what is open."];
const mine = (more) => start({ store: { sentences: MINE }, terminals: [AGENT], ...more });
const kept = (app) => app.store.get("sentences");

test("a sentence goes to the agent in front when it is pressed, and a new one is kept", async () => {
  const app = await mine();
  await app.press("Run all tests.");
  assert.deepEqual(app.sent, [["t1", "Run all tests."]]);
  await app.type("A new sentence", " Review it. ", "enter");
  assert.deepEqual(kept(app), [...MINE, "Review it."]);
});

test("Export shows all that goes out and copies what is ticked, and nothing else", async () => {
  const app = await mine();
  await app.press("Export");
  assert.match(app.shows(), /\[x\] Run all tests\.\n\[x\] Say what is open\./);
  await app.press("Run all tests.");
  await app.press("Copy");
  assert.deepEqual(app.copied, [asText(["Say what is open."])]);
  assert.match(app.shows(), /Copied/);
  // What was copied is not what is ticked now.
  await app.press("Run all tests.");
  assert.doesNotMatch(app.shows(), /Copied/);
  await app.press("Run all tests.");
  await app.press("Say what is open.");
  assert.match(app.shows(), /\[Copy\]-/);
  await app.press("Back");
  assert.match(app.shows(), /\[A new sentence: \]/);
  assert.deepEqual([app.sent, kept(app)], [[], MINE]);
});

test("a sentence that nobody could take in stays here, and the page says why", async () => {
  const app = await start({ store: { sentences: ["Run\u200b it.", "Run all tests."] } });
  await app.press("Export");
  assert.match(app.shows(), /Not exported: .*cannot be seen/);
  await app.press("Copy");
  assert.deepEqual(app.copied, [asText(["Run all tests."])]);
});

test("too much for one text cannot be copied until some are left out", async () => {
  const app = await start({ store: { sentences: Array.from({ length: 101 }, (_, i) => `Sentence ${i}`) } });
  await app.press("Export");
  assert.match(app.shows(), /more than 100[\s\S]*\[Copy\]-/);
  await app.press("Sentence 7");
  await app.press("Copy");
  assert.equal(app.copied.length, 1);
});

test("Import shows every sentence in full and keeps nothing before the button; then nothing is sent", async () => {
  const app = await mine();
  const long = `Look at ${"every file ".repeat(60)}and tell me.`;
  await app.press("Import");
  await app.type("Paste the text here", `from deniz: ${asText([long, "Run all tests.", "Review it."])}`);
  assert.ok(app.shows().includes(`[x] ${long}`));
  assert.match(app.shows(), /Somebody else wrote/);
  assert.match(app.shows(), /You have it already: Run all tests\./);
  assert.deepEqual(kept(app), MINE);
  await app.press("Review it.");
  await app.press("Import 1 sentence");
  assert.deepEqual([kept(app), app.sent], [[...MINE, long], []]);
  assert.match(app.shows(), /1 sentence was added\./);
});

test("going back from Import takes nothing, and the next time the field is empty", async () => {
  const app = await mine();
  await app.press("Import");
  await app.type("Paste the text here", asText(["Review it."]));
  await app.press("Back");
  await app.press("Import");
  assert.match(app.shows(), /\[Paste the text here: \]/);
  assert.doesNotMatch(app.shows(), /Review it/);
  assert.deepEqual(kept(app), MINE);
});

test("what stands half written in the field is still there after another page", async () => {
  const app = await mine();
  await app.press("Take it out to change it: Run all tests.");
  await app.type("A new sentence", "Run all tests twi");
  await app.press("Import");
  await app.press("Back");
  assert.match(app.shows(), /\[A new sentence: Run all tests twi\]/);
});

test("a text that is refused says why and at which sentence, and offers nothing", async () => {
  for (const [language, field, page, says, take] of [["en", "Paste the text here", "Import", /Sentence 2: .*cannot be seen/, /Import \d/], ["tr", "Metni buraya yapıştır", "İçe aktar", /2\. cümle: .*görünmeyen/, /\d cümleyi/]]) {
    const app = await mine({ language });
    await app.press(page);
    await app.type(field, asText(["Good.", "Bad\u202e."]));
    assert.match(app.shows(), says);
    assert.doesNotMatch(app.shows(), take);
    assert.doesNotMatch(app.shows(), /\] Good/);
  }
});

test("if Weavr cannot keep them, the page stays and says so", async () => {
  const app = await mine({ isFull: true });
  await app.press("Import");
  await app.type("Paste the text here", asText(["Review it."]));
  await app.press("Import 1 sentence");
  assert.match(app.shows(), /could not keep/);
  assert.match(app.shows(), /\[x\] Review it\./);
});

test("both languages have the same words", async () => {
  const { WORDS } = await import("../words.js");
  const names = (of) => Object.entries(of).flatMap(([name, value]) => (value.constructor === Object ? names(value).map((one) => `${name}.${one}`) : [`${name} ${typeof value}`]));
  assert.deepEqual(names(WORDS.tr), names(WORDS.en));
});
