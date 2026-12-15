import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";

test("siblings receive consecutive slots and no interpreter overlap", () => {
  const r = analyze(example);
  assert.equal(r.familyGaps[0].slots, "1|2");
  assert.equal(r.familyGaps[0].idle, 0);
  assert.equal(r.conflicts[0].request, "R3");
  assert.equal(r.appointments.length, 3);
});
test("a second eligible interpreter restores the third translated meeting", () => {
  const x = structuredClone(example);
  x.calendars.push({ ...x.calendars.at(-1), person: "Leo" });
  const r = analyze(x);
  assert.equal(r.conflicts.length, 0);
  assert.equal(r.appointments.length, 4);
});
test("two requests sharing a single interpreter slot leave one unresolved", () => {
  const x = structuredClone(example);
  x.requests = x.requests.slice(0, 2);
  x.calendars.at(-1).slots = "1";
  assert.equal(analyze(x).conflicts.length, 1);
});
test("unknown teacher cannot silently reserve a calendar", () =>
  assert.throws(() => analyze({ ...example, calendars: [] }), /teacher/));

test("replaying an exported workspace preserves the original rows and result", () => {
  const copy = structuredClone(example);
  const first = analyze(copy);
  assert.deepEqual(copy, example);
  assert.deepEqual(analyze(JSON.parse(JSON.stringify(copy))), JSON.parse(JSON.stringify(first)));
});

test("Unfilled requests reflect the final family and teacher calendars", () => {
  const x = structuredClone(example);
  x.calendars.at(-1).slots = "";
  const r = analyze(x);
  const conflict = r.conflicts.find((v) => v.request === "R1");
  assert.equal(r.appointments[0].slot, 2);
  assert.equal(conflict.teacherFree, "1|3");
  assert.equal(conflict.reason, "Interpreter unavailable at 1|3");
  x.calendars[0].slots = "2";
  assert.equal(
    analyze(x).conflicts.find((v) => v.request === "R1").reason,
    "No shared family and teacher slot",
  );
});

test("Only a separate Greek interpreter at slot 1 rescues Pine with one change", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.followUps.map((f) => [f.request, f.slot, f.requestFrom, f.language, f.freeInterpreter]),
    [["R3", 1, "Interpreter pool", "Greek", ""]],
  );
  const x = structuredClone(example);
  x.calendars.at(-1).slots = "1|2|3";
  assert.deepEqual(analyze(x).followUps, []);
});
test("A family opening can use a free interpreter but cannot reuse a booking", () => {
  const x = structuredClone(example);
  x.requests = x.requests.slice(0, 1);
  x.calendars[0].slots = "";
  const r = analyze(x);
  assert.deepEqual(
    r.followUps.map((f) => [f.slot, f.person, f.freeInterpreter]),
    [
      [1, "Oak", "Ivy"],
      [2, "Oak", "Ivy"],
    ],
  );
  assert.equal(r.appointments.length, 0);
});
test("Two missing calendars have no one-change option, and a teacher opening alone does", () => {
  const x = structuredClone(example);
  x.requests = [x.requests[3]];
  x.calendars[2].slots = "";
  x.calendars[3].slots = "";
  assert.match(analyze(x).followUps[0].status, /No single/);
  x.calendars[2].slots = "3";
  assert.deepEqual(
    analyze(x).followUps.map((f) => [f.requestFrom, f.person, f.slot]),
    [["Teacher", "Tess", 3]],
  );
});

test("Different families can still compete for a single free interpreter", () => {
  const x = structuredClone(example);
  x.requests = [x.requests[0], x.requests[2]];
  x.calendars[0].slots = x.calendars[1].slots = "";
  const r = analyze(x);
  assert.deepEqual(
    r.followUpConflicts.map((t) => [t.slot, t.person, t.requests]),
    [
      [1, "Ivy", "R1|R3"],
      [2, "Ivy", "R1|R3"],
    ],
  );
  x.requests[1].teacher = "Tess";
  assert.equal(analyze(x).followUpConflicts.filter((t) => t.role === "Teacher").length, 2);
  x.calendars[0].slots = x.calendars[1].slots = "1";
  x.calendars.at(-1).slots = "";
  assert.deepEqual(
    analyze(x).followUpConflicts.map((t) => [t.role, t.person, t.language]),
    [
      ["Teacher", "Tess", ""],
      ["Interpreter pool", "", "Greek"],
    ],
  );
});
