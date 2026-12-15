function ok(test, message) {
  if (!test) throw new Error(message);
}
function label(value, field) {
  ok(
    typeof value === "string" &&
      value.trim() === value &&
      value.length > 0 &&
      value.length <= 120 &&
      !/[|\u0000-\u001f]/.test(value),
    field + " must be a nonblank label of at most 120 characters, without edge spaces or pipes",
  );
}
function whole(value, field, min = 0, max = 1000000) {
  ok(
    Number.isSafeInteger(value) && value >= min && value <= max,
    field + " must be a whole number between " + min + " and " + max,
  );
}
function rows(data, table, fields, max, min = 0) {
  ok(
    Array.isArray(data) && data.length >= min && data.length <= max,
    table + " requires " + min + " to " + max + " rows",
  );
  let seen = new Set();
  for (const line of data) {
    for (const name of fields) label(line[name], table + "." + name);
    const id = fields.map((f) => line[f]).join("|");
    ok(!seen.has(id), "Duplicate " + table + " key " + id);
    seen.add(id);
  }
}
function list(text, field, optional = false, max = 100) {
  if (optional && text === "") return [];
  ok(typeof text === "string" && text.length <= max * 124, field + " list is too long");
  const tokens = text.split("|").map((x) => x.trim());
  ok(tokens.length <= max, field + " allows " + max + " entries");
  for (const token of tokens) label(token, field);
  ok(new Set(tokens).size === tokens.length, "Duplicate entry in " + field);
  return tokens;
}

export const example = {
  requests: [
    { request: "R1", family: "Oak", teacher: "Tess", language: "Greek" },
    { request: "R2", family: "Oak", teacher: "Mar", language: "Greek" },
    { request: "R3", family: "Pine", teacher: "Mar", language: "Greek" },
    { request: "R4", family: "Bay", teacher: "Tess", language: "" },
  ],
  calendars: [
    { person: "Oak", role: "family", slots: "1|2|3", languages: "" },
    { person: "Pine", role: "family", slots: "1|2", languages: "" },
    { person: "Bay", role: "family", slots: "2|3", languages: "" },
    { person: "Tess", role: "teacher", slots: "1|2|3", languages: "" },
    { person: "Mar", role: "teacher", slots: "1|2|3", languages: "" },
    { person: "Ivy", role: "interpreter", slots: "1|2", languages: "Greek" },
  ],
};
export function analyze({ requests, calendars }) {
  rows(requests, "requests", ["request"], 100, 1);
  rows(calendars, "calendars", ["person"], 250);
  const people = new Map(),
    appointments = [],
    familyGaps = [],
    conflicts = [];
  for (const p of calendars) {
    ok(["family", "teacher", "interpreter"].includes(p.role), "Invalid calendar role for " + p.person);
    const times = list(p.slots, "slots", true, 50).map((s) => {
      ok(/^[1-9]\d?$/.test(s), "Use positive integer slots");
      whole(+s, "slot", 1, 50);
      return +s;
    });
    const langs = list(p.languages, "languages", p.role !== "interpreter");
    ok(p.role === "interpreter" || !langs.length, "Only interpreters list languages");
    people.set(p.person, { ...p, free: new Set(times), langs, used: [] });
  }
  function idle(used) {
    return used.length ? Math.max(...used) - Math.min(...used) + 1 - used.length : 0;
  }
  let combinations = 0;
  const pending = requests.map((r) => {
    const f = people.get(r.family),
      t = people.get(r.teacher);
    ok(f?.role === "family" && t?.role === "teacher", "Unknown family or teacher for " + r.request);
    if (r.language) label(r.language, "language");
    const interpreters = r.language
      ? [...people.values()].filter((p) => p.langs.includes(r.language))
      : [null];
    const candidates = [];
    for (let slot = 1; slot <= 50; slot++)
      if (f.free.has(slot) && t.free.has(slot))
        for (const i of interpreters) if (!i || i.free.has(slot)) candidates.push({ slot, i });
    combinations += candidates.length;
    ok(combinations <= 150000, "Too many interpreter combinations. Split the evening.");
    return { r, f, t, interpreters, candidates };
  });
  const unresolved = [];
  while (pending.length) {
    for (const task of pending)
      task.candidates = task.candidates.filter(
        ({ slot, i }) => task.f.free.has(slot) && task.t.free.has(slot) && (!i || i.free.has(slot)),
      );
    let index = 0;
    for (let j = 1; j < pending.length; j++)
      if (pending[j].candidates.length < pending[index].candidates.length) index = j;
    const { r, f, t, interpreters, candidates } = pending.splice(index, 1)[0];
    if (!candidates.length) {
      unresolved.push({ r, f, t, interpreters });
      continue;
    }
    let best = Infinity,
      choice;
    for (const c of candidates) {
      const gaps = idle([...f.used, c.slot]);
      if (gaps < best) {
        best = gaps;
        choice = c;
      }
    }
    for (const p of [f, t, choice.i].filter(Boolean)) {
      p.free.delete(choice.slot);
      p.used.push(choice.slot);
    }
    appointments.push({ ...r, slot: choice.slot, interpreter: choice.i?.person || "" });
  }
  // Use final availability so a suggested time never conflicts with a later booking.
  for (const { r, f, t, interpreters } of unresolved) {
    const common = [...f.free].filter((slot) => t.free.has(slot));
    conflicts.push({
      ...r,
      familyFree: [...f.free].join("|"),
      teacherFree: [...t.free].join("|"),
      interpreters: interpreters
        .filter(Boolean)
        .map((x) => x.person)
        .join("|"),
      reason: !common.length
        ? "No shared family and teacher slot"
        : !interpreters.length
          ? "No matching language"
          : "Interpreter unavailable at " + common.join("|"),
    });
  }
  for (const p of people.values())
    if (p.role === "family")
      familyGaps.push({
        family: p.person,
        meetings: p.used.length,
        slots: p.used.sort((a, b) => a - b).join("|"),
        idle: idle(p.used),
      });
  // A calendar extension is an independent request, never a new reservation.
  const offered = new Set();
  for (const p of people.values()) {
    for (const slot of p.free) offered.add(slot);
    for (const slot of p.used) offered.add(slot);
  }
  const followUps = [];
  for (const { r, f, t, interpreters } of unresolved) {
    const choices = [];
    for (const slot of offered) {
      if (f.used.includes(slot) || t.used.includes(slot)) continue;
      const family = f.free.has(slot),
        teacher = t.free.has(slot);
      const interpreter = interpreters.find((i) => i?.free.has(slot));
      const needsInterpreter = !!r.language && !interpreter;
      if (Number(!family) + Number(!teacher) + Number(needsInterpreter) !== 1) continue;
      const idleAfter = idle([...f.used, slot]);
      choices.push({
        ...r,
        slot,
        requestFrom: !family ? "Family" : !teacher ? "Teacher" : "Interpreter pool",
        person: !family ? f.person : !teacher ? t.person : "",
        freeInterpreter: interpreter?.person ?? "",
        familyIdleAfter: idleAfter,
        idleChange: idleAfter - idle(f.used),
        status: "One change, unreserved",
      });
    }
    choices.sort((a, b) => a.familyIdleAfter - b.familyIdleAfter || a.slot - b.slot);
    if (choices.length) followUps.push(...choices);
    else
      followUps.push({
        ...r,
        slot: "",
        requestFrom: "",
        person: "",
        freeInterpreter: "",
        familyIdleAfter: "",
        idleChange: "",
        status: "No single change at an offered slot",
      });
  }
  // Group requests by the resource they would consume. A language pool
  // represents unmet demand, distinct from a double booking of one person.
  const uses = new Map();
  for (const row of followUps) {
    if (!row.slot) continue;
    const record = (role, person, language = "") => {
      const key = JSON.stringify([row.slot, role, person, language]);
      if (!uses.has(key)) uses.set(key, { slot: row.slot, role, person, language, requests: [] });
      uses.get(key).requests.push(row.request);
    };
    record("Family", row.family);
    record("Teacher", row.teacher);
    if (row.freeInterpreter) record("Interpreter", row.freeInterpreter);
    else if (row.language) record("Interpreter pool", "", row.language);
  }
  const followUpConflicts = [...uses.values()]
    .filter((g) => g.requests.length > 1)
    .map((g) => ({
      ...g,
      requests: g.requests.join("|"),
      requestCount: g.requests.length,
      action: g.person
        ? "Choose one or change the slot or person"
        : "Arrange separate interpreters for simultaneous meetings",
    }));
  return { appointments, familyGaps, conflicts, followUps, followUpConflicts };
}
