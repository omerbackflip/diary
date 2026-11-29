# Lead preferred-flat backfill

The lead form and main leads screen use `mainFlatId` through the existing shared
Mongoose CRUD flow. The field means the current preferred flat, not every flat
ever viewed or offered. No automatic extraction runs during normal editing.

Run from the repository root with the existing `.env` configuration:

```powershell
node --test scripts/backfill-lead-main-flat.test.js
node scripts/backfill-lead-main-flat.js
node scripts/backfill-lead-main-flat.js --apply
```

The default command only previews. `--apply` fills empty `mainFlatId` fields
using a best-effort number from **1–63** anywhere in the description. Existing
selections are never overwritten. These are suggestions for later manual cleanup,
not verified current preferences.

The script ignores obvious dates, times, phone numbers, prices, room counts,
ages, floors, parking numbers and similar labeled values. Explicit negative wording
such as `לא מעוניין ב24` excludes that flat, including an older positive mention;
a later positive mention can renew it. Uncertainty, viewings and offers are eligible.
When multiple flats remain, stated interest ranks first, then explicit flat
references, viewings/offers, then bare numbers. The latest mention breaks ties.
The audit records the chosen number, context, other candidates and rejected IDs.
No price-list lookup is needed: the allowed range is 1–63 as requested.

Each run prints counts and the path of a JSON audit file in the OS temporary
directory. Optionally set `--out <new-file-path>` to retain it elsewhere; existing
files are never overwritten. This is a local script artifact, not a new app report.
The file includes descriptions and should be kept private. Applied entries have
`applied: true`. The previous field was missing or null; the script preserves
descriptions and timestamps and skips concurrent changes. Never undo an entry
without checking whether the user has subsequently changed its preference.

The screen's flat filter matches exactly and combines with the existing filters.
Both the lead form and the screen filter accept a typed flat number, without a
predefined list or price-list request. Clearing the form field saves null;
clearing the filter shows all loaded leads, respecting the existing viewer scope.
Excel export uses the currently filtered leads.
