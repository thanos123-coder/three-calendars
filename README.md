# Three Calendars

Arrange parent conferences around families, teachers and a shared pool of interpreters while limiting gaps between siblings’ meetings.

As a school family liaison, use teacher schedules, family replies and interpreter availability to arrange one conference evening. Two siblings meeting different teachers can share one interpreter in consecutive slots, but cannot take the same slot.

## Find a workable calendar change

Added independent follow-up requests that preserve every booked appointment. With Ivy already booked, Pine and Mar can meet at slot 1 if another Greek interpreter is available. Offering Ivy slot 3 and rerunning the evening clears the gap.

Added coordination warnings for follow-ups needing the same family, teacher or interpreter in one slot.

![Three Calendars offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `followUps` in Results. Use requestFrom and slot to ask for a single extra opening. A free interpreter is named only if already available, and idleChange shows the effect on the family’s waiting time.

Read followUpConflicts before offering dates. A named person can attend only one request in the group. A language pool row counts simultaneous requests for extra interpreters.

Only slots already offered somewhere in the evening are examined. Confirm one option and rerun before relying on another. Only the named free interpreter is checked for clashes. Another qualified interpreter may allow simultaneous appointments.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Ivy offers one more slot** — Give Ivy a third available slot. All four meetings fit, with the three interpreted appointments occupying slots 1, 2 and 3.

Choose **Compare examples** to load the second case and inspect `appointments`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Conflict rows show free slots after all bookings. An interpreted meeting still needs a matching interpreter in a slot shared by the family and teacher.

## Input reference

- **`requests`** · Each request code identifies one meeting. Provide family and teacher aliases plus language, using a blank when no interpreter is needed.
  
  Headers — `request`, `family`, `teacher`, `language`
- **`calendars`** · Use one row per unique person alias with role equal to family, teacher or interpreter. Set slots to available positive slot numbers separated by |. Set languages to a | list for interpreters and leave blank otherwise. Slots are equal consecutive periods.
  
  Headers — `person`, `role`, `slots`, `languages`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `appointments` · 3 sample rows
- `familyGaps` · 3 sample rows
- `conflicts` · 1 sample rows
- `followUps` · 1 sample rows
- `followUpConflicts` · 0 sample rows

First row of `followUps` from the included example

```json
{
  "request": "R3",
  "family": "Pine",
  "teacher": "Mar",
  "language": "Greek",
  "slot": 1,
  "requestFrom": "Interpreter pool",
  "person": "",
  "freeInterpreter": "",
  "familyIdleAfter": 0,
  "idleChange": 0,
  "status": "One change, unreserved"
}
```

Use appointments to check who meets when, familyGaps to spot long waits and conflicts to request extra openings. Try adding a single interpreter slot before sending invitations.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv followUps
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace requests=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `three-calendars --demo`. Remove it with `npm uninstall --global three-calendars`.

## Method and limits

List compatible family, teacher, slot and interpreter combinations. Take the request with the fewest remaining combinations, breaking ties in row order. Choose the combination adding the fewest idle slots to that family’s span, then the earliest slot and first interpreter listed. Reserve every participant together. Record calendar exclusions for failures. Limit plans to 100 meetings and 50 slots.

This greedy placement may miss a complete arrangement. Reserve movement time in the slot length. Confirm language and interpretation needs privately.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
