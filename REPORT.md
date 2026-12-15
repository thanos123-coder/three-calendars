# Three Calendars

Community operations · Product report · Version 0.2.0 · 15 December 2026

**Arrange parent conferences around families, teachers and a shared pool of interpreters while limiting gaps between siblings’ meetings.**

## Who would open it

As a school family liaison, use teacher schedules, family replies and interpreter availability to arrange one conference evening. Two siblings meeting different teachers can share one interpreter in consecutive slots, but cannot take the same slot.

## Find a workable calendar change

A family liaison sees that Pine, the teacher and a Greek interpreter have no remaining common opening. Three Calendars lists the free slots but leaves the liaison to work out whether to request additional language cover, call a family back or move an existing appointment.

Added independent follow-up requests that preserve every booked appointment.

Select `followUps` in **Results**. Use requestFrom and slot to ask for a single extra opening. A free interpreter is named only if already available, and idleChange shows the effect on the family’s waiting time.

**Worked example** — With Ivy already booked, Pine and Mar can meet at slot 1 if another Greek interpreter is available. Offering Ivy slot 3 and rerunning the evening clears the gap.

## Research and comparison

* [Albuquerque Public Schools · Tips for successful parent-teacher conferences](https://www.aps.edu/news/news-from-2025-2026/tips-for-successful-parent-teacher-conferences) — The district asks families to flag interpretation needs early to allow time for arrangements. Naming the specific language and viable times makes that follow-up concrete.

* [SchoolCloud · Automatic appointment scheduling](https://support.parentseveningsystem.co.uk/article/392-how-to-set-up-automatic-appointment-scheduling) — When automatic booking fails the documented workflow lets parents broaden the time window, change teachers or book manually. Broadening one calendar only helps when the other participants can attend.

SchoolCloud offers a retry with changed availability. Three Calendars already models the interpreter as a separate participant. Its final calendar can establish which single extra opening would actually make a particular request possible.

## Design and verification for version 0.2

List concrete options requiring one calendar change per unresolved request, including the slot, whose extra availability is needed, any interpreter already available, the required language and the effect on family waiting time. Flag cases requiring more than one change.

Keep all booked times blocked. Examine numbered periods already represented in the evening. Where the teacher and family are both free, allow a request for one additional matching interpreter. Where just one of those calendars lacks an offered time, check the other participant and any needed interpreter before proposing an extension. Rank independent alternatives by family idle time then slot. Never propose freeing a booked person.

**Check this case** — The sample should request additional Greek interpretation at slot 1 for Pine and Mar. Ivy is booked then, so cannot be named as free. At slot 2 Mar is already booked. After Ivy adds slot 3 and the schedule is rerun, no follow-up remains.

These alternatives hold existing appointments fixed and must be considered separately. A proposed extra slot is a request for availability, never a confirmed appointment.

**Implementation limits** — Only slots already offered somewhere in the evening are examined. Confirm one option and rerun before relying on another.

## Follow-up review

Added coordination warnings for follow-ups needing the same family, teacher or interpreter in one slot.

Read followUpConflicts before offering dates. A named person can attend only one request in the group. A language pool row counts simultaneous requests for extra interpreters.

**Regression case** — Two families with separate teachers both need Ivy at slots 1 and 2. Each slot shows a conflict pairing R1 with R3.

Only the named free interpreter is checked for clashes. Another qualified interpreter may allow simultaneous appointments.

## Alternate example · Ivy offers one more slot

Give Ivy a third available slot. All four meetings fit, with the three interpreted appointments occupying slots 1, 2 and 3.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `appointments` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Conflict rows show free slots after all bookings. An interpreted meeting still needs a matching interpreter in a slot shared by the family and teacher.

## Why build a separate tool

Reserve all required participants atomically per slot, group appointments by family, and give the blocking calendars for unresolved requests.

Try that task with [axyjo/ptscheduler](https://github.com/axyjo/ptscheduler) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`parent teacher scheduling stars:>=1000`](https://github.com/search?type=repositories&q=parent+teacher+scheduling+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`parent teacher scheduling in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=parent+teacher+scheduling+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`requests`** — Each request code identifies one meeting. Provide family and teacher aliases plus language, using a blank when no interpreter is needed.

* **`calendars`** — Use one row per unique person alias with role equal to family, teacher or interpreter. Set slots to available positive slot numbers separated by |. Set languages to a | list for interpreters and leave blank otherwise. Slots are equal consecutive periods.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

List compatible family, teacher, slot and interpreter combinations. Take the request with the fewest remaining combinations, breaking ties in row order. Choose the combination adding the fewest idle slots to that family’s span, then the earliest slot and first interpreter listed. Reserve every participant together. Record calendar exclusions for failures. Limit plans to 100 meetings and 50 slots.

## What to do with the result

Use appointments to check who meets when, familyGaps to spot long waits and conflicts to request extra openings. Try adding a single interpreter slot before sending invitations.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`requests`** — `request` (string), `family` (string), `teacher` (string), `language` (string)

* **`calendars`** — `person` (string), `role` (string), `slots` (string), `languages` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`appointments`** · 3 → 4 rows. `request`, `family`, `teacher`, `language`, `slot`, `interpreter`.

* **`familyGaps`** · 3 → 3 rows. `family`, `meetings`, `slots`, `idle`.

* **`conflicts`** · 1 → 0 rows. `request`, `family`, `teacher`, `language`, `familyFree`, `teacherFree`, `interpreters`, `reason`.

* **`followUps`** · 1 → 0 rows. `request`, `family`, `teacher`, `language`, `slot`, `requestFrom`, `person`, `freeInterpreter`, `familyIdleAfter`, `idleChange`, `status`.

* **`followUpConflicts`** · 0 → 0 rows. Empty in both examples.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

This greedy placement may miss a complete arrangement. Reserve movement time in the slot length. Confirm language and interpretation needs privately.

## Acceptance cases

Two meetings sharing one interpreter cannot both occupy slot 1. Adding slot 2 to every needed calendar schedules both with no family gap.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Siblings receive consecutive slots and no interpreter overlap
* A second eligible interpreter restores the third translated meeting
* Two requests sharing a single interpreter slot leave one unresolved
* Unknown teacher cannot silently reserve a calendar
* Replaying an exported workspace preserves the original rows and result
* Unfilled requests reflect the final family and teacher calendars
* Only a separate Greek interpreter at slot 1 rescues Pine with one change
* A family opening can use a free interpreter but cannot reuse a booking
* Two missing calendars have no one-change option, and a teacher opening alone does
* Different families can still compete for a single free interpreter

## Pilot before broader release

Compare a past evening’s manual plan with the proposed plan using unplaced meetings and total family idle slots.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
