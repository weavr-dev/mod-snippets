// Stands in for the app: gives the mod its `weavr` and `ui`, says what its panel shows as text, and
// keeps what it asked for. As in the app, copying needs a press, and a field keeps what stands in it
// for as long as its id is drawn.
const flat = (of) => of.flat(9);
const isLook = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && !("is" in value);
const group = (is) => (...of) => (isLook(of[0]) ? { ...of[0], is, of: flat(of.slice(1)) } : { is, of: flat(of) });
const ui = {
  column: group("column"), row: group("row"), scroll: group("scroll"),
  text: (text, how) => ({ ...how, is: "text", text }),
  button: (text, press, how) => ({ ...how, is: "button", text, press }),
  icon: (name, how) => ({ ...how, is: "icon", name }),
  field: (id, how) => ({ ...how, is: "field", id }),
  switch: (label, on, press) => ({ is: "switch", label, on, press }),
  sign: (state) => ({ is: "sign", state }),
  line: () => ({ is: "line" }),
};
const isDrawn = (part) => part !== null && part !== undefined && typeof part !== "boolean";
const all = (part) => (isDrawn(part) ? [part, ...(part.of ?? []).flatMap(all)] : []);
function words(part) {
  switch (part.is) {
    case "text": return part.text;
    case "button": return `[${part.text}]${part.off ? "-" : ""}`;
    case "icon": return part.press ? `[${part.label}]` : "";
    case "switch": return `[${part.on ? "x" : " "}] ${part.label}`;
    case "field": return `[${part.label}: ${part.now}]`;
    default: return (part.of ?? []).filter(isDrawn).map(words).filter(Boolean).join(part.is === "row" ? " " : "\n");
  }
}

export async function start({ language = "en", store = {}, terminals = [], isFull = false } = {}) {
  const app = { sent: [], copied: [], store: new Map(Object.entries(store)), isFull };
  let [draw, isPressed, typed] = [null, false, new Map()];
  globalThis.ui = ui;
  globalThis.weavr = {
    language,
    view: (how) => { draw = how; },
    terminals: () => structuredClone(terminals),
    store: {
      get: (key, otherwise = null) => structuredClone(app.store.get(key) ?? otherwise),
      set: async (key, value) => {
        if (app.isFull) throw new Error("full");
        app.store.set(key, structuredClone(value));
      },
    },
    send: async (terminal, line) => { app.sent.push([terminal.id, line]); },
    copy: async (text) => {
      if (!isPressed) throw new Error("copy without a press");
      app.copied.push(text);
    },
  };
  const view = () => {
    const parts = all(draw());
    typed = new Map(parts.filter((part) => part.is === "field").map((part) => [part.id, typed.get(part.id) ?? part.value ?? ""]));
    parts.forEach((part) => { if (part.is === "field") part.now = typed.get(part.id); });
    return parts;
  };
  const press = async (how, value) => {
    isPressed = true;
    try { how(value); } finally { isPressed = false; }
    await new Promise(setImmediate);
  };
  const find = (what, fits) => view().find(fits) ?? (() => { throw new Error(`no ${what} in\n${app.shows()}`); })();
  app.shows = () => words(view()[0]);
  app.press = (name) => {
    const part = find(name, (one) => one.press && !one.off && (one.label ?? one.text ?? words(one)) === name);
    return press(part.press, part.is === "switch" ? !part.on : null);
  };
  app.type = (label, text, how = "change") => {
    const part = find(label, (one) => one.is === "field" && one.label === label);
    typed.set(part.id, text);
    return press(part[how], text);
  };
  await import(`../main.js?${Math.random()}`);
  return app;
}
