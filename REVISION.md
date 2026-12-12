# Revision

## v1 — first write

`main.ts` written from scratch (not the kit starter): records the 4 quote/original
pairs, the play code `makefun-hockey-puppy-snowman` and the floor post; on run
it clears only entries inside `/output` (never `/output` itself, chmod writable
bottom-up first), writes `entry.json`, `POSTS.json` and `summary.txt`, and
prints the same summary to stdout. All paths are plain string literals (the
starter used `process.env` paths, which this entry must not do). Verified from
a different cwd: exit 0, correct summary.

## v2 — validation self-check (revision pass)

Added `validate()` and wired its verdict into both the printed summary and
`entry.json` (`validation_problems`). It checks, before anything is written:

- pair count is 1–4;
- every quote URL is `https://x.com/wangbigzai/status/<id>`;
- every original URL is `https://x.com/makefunai/status/<id>`;
- originals are distinct (no two quotes answering the same post);
- every original id (compared as BigInt) is at or after the floor post
  `2130517402744131860`;
- a quote never shares an id with its own original;
- the play code matches the `makefun-<word>-<word>-<word>` shape.

Why: the site's entry_link check refuses an entry whose posts tie to the wrong
account, repeat a post, or fall below the floor post — and a post cannot be
edited once it is up. Catching any of that here, before submission, is the
only cheap place to catch it. The run still exits 0 on validation problems
(the entry itself is what it is), but the verdict is printed plainly so a
problem cannot slip past unnoticed.

Verified after the edit: exit 0, summary ends with
`Validation: ok (4 distinct @makefunai originals, all at or after the floor post; quotes all from @wangbigzai; play code format ok)`.
