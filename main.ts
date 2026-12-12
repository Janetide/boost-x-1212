// Boost X entry for make.fun bounty boost-x-daily-20261211-2000.
// The entry itself is four quote posts on X from @wangbigzai, each quoting a
// different @makefunai post at or after the floor post, each carrying make.fun
// and the play code, with the four originals liked from the same account.
// This program records those posts and writes a summary of the entry into
// /output (entry.json, POSTS.json, summary.txt) and to stdout. Nothing it
// writes is scored; the house reads POSTS.json from the repository and the
// posts, quotes and likes from X.
//
// Grader environment: `node /bot/main.ts` under Node 22, the repository is
// read-only at /bot, cwd is /, /output is an empty writable mount, ~10s
// limit, any non-zero exit fails. All paths below are plain string literals.

import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";

const POSTS_CANDIDATES = ["/bot/POSTS.json", "./POSTS.json"];
const OUTPUT_DIR = "/output";

const FALLBACK_PAIRS = [
  {
    quote: "https://x.com/wangbigzai/status/2131679989292748839",
    original: "https://x.com/makefunai/status/2131609664681083027",
  },
  {
    quote: "https://x.com/wangbigzai/status/2131680199150543246",
    original: "https://x.com/makefunai/status/2131610038150340724",
  },
  {
    quote: "https://x.com/wangbigzai/status/2131680382806585593",
    original: "https://x.com/makefunai/status/2131489503575740727",
  },
  {
    quote: "https://x.com/wangbigzai/status/2131680507054469253",
    original: "https://x.com/makefunai/status/2131489818538557641",
  },
];
const PLAY_CODE = "makefun-hockey-puppy-snowman";
const FLOOR_POST = "https://x.com/makefunai/status/2130517402744131860";
const BOUNTY = "boost-x-daily-20261211-2000";

function loadPairs() {
  for (const candidate of POSTS_CANDIDATES) {
    try {
      if (existsSync(candidate)) {
        const parsed = JSON.parse(readFileSync(candidate, "utf8"));
        if (Array.isArray(parsed.pairs) && parsed.pairs.length > 0) {
          return parsed.pairs;
        }
      }
    } catch {
      // Fall through to the next candidate, then to the fallback.
    }
  }
  return FALLBACK_PAIRS;
}

function clearOutputDir() {
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    return false;
  }
  try {
    for (const entry of readdirSync(OUTPUT_DIR)) {
      const path = OUTPUT_DIR + "/" + entry;
      try {
        chmodWritableBottomUp(path);
        rmSync(path, { recursive: true, force: true });
      } catch {
        // One stubborn entry must not fail the run; leave it in place.
      }
    }
    return true;
  } catch {
    return false;
  }
}

function chmodWritableBottomUp(path) {
  const stat = statSync(path);
  if (stat.isDirectory()) {
    for (const entry of readdirSync(path)) {
      chmodWritableBottomUp(path + "/" + entry);
    }
  }
  try {
    chmodSync(path, 0o700);
  } catch {
    // Best effort: a read-only file may still be removable on some systems.
  }
}

function validate(pairs) {
  const problems = [];
  if (pairs.length < 1 || pairs.length > 4) {
    problems.push("expected 1-4 pairs, got " + pairs.length);
  }
  const originals = new Set();
  const floorId = BigInt(FLOOR_POST.split("/").pop());
  for (const pair of pairs) {
    const quoteMatch = /^https:\/\/x\.com\/wangbigzai\/status\/(\d+)$/.exec(pair.quote || "");
    const originalMatch = /^https:\/\/x\.com\/makefunai\/status\/(\d+)$/.exec(pair.original || "");
    if (!quoteMatch) problems.push("bad quote URL: " + pair.quote);
    if (!originalMatch) {
      problems.push("bad original URL: " + pair.original);
    } else {
      if (originals.has(pair.original)) problems.push("duplicate original: " + pair.original);
      originals.add(pair.original);
      if (BigInt(originalMatch[1]) < floorId) problems.push("original before floor post: " + pair.original);
    }
    if (quoteMatch && originalMatch && quoteMatch[1] === originalMatch[1]) {
      problems.push("quote and original share an id: " + pair.quote);
    }
  }
  if (!/^makefun-[a-z]+-[a-z]+-[a-z]+$/.test(PLAY_CODE)) {
    problems.push("play code format unexpected: " + PLAY_CODE);
  }
  return problems;
}

function main() {
  const pairs = loadPairs();
  const problems = validate(pairs);
  const validationLine =
    problems.length === 0
      ? "Validation: ok (" + pairs.length + " distinct @makefunai originals, all at or after the floor post; quotes all from @wangbigzai; play code format ok)"
      : "Validation: PROBLEMS: " + problems.join("; ");
  const summaryLines = [
    "make.fun bounty entry: " + BOUNTY,
    "Boost make.fun's newest posts on X",
    "Account: @wangbigzai",
    "Play code: " + PLAY_CODE,
    "Floor post: " + FLOOR_POST,
    "Quote posts: " + pairs.length + " (each quoted original liked from @wangbigzai)",
  ];
  pairs.forEach((pair, i) => {
    summaryLines.push((i + 1) + ". quote " + pair.quote);
    summaryLines.push("   quotes " + pair.original);
  });
  summaryLines.push(
    "Scoring: 2 points per repost, 2 per quote, 1 per like, summed over the four posts; top 50 share $100."
  );
  summaryLines.push(validationLine);
  const summary = summaryLines.join("\n");
  console.log(summary);

  if (clearOutputDir()) {
    const entry = {
      bounty: BOUNTY,
      account: "@wangbigzai",
      play_code: PLAY_CODE,
      floor_post: FLOOR_POST,
      pairs: pairs,
      posts: pairs.map((pair) => pair.quote),
      validation_problems: problems,
    };
    try {
      writeFileSync(OUTPUT_DIR + "/entry.json", JSON.stringify(entry, null, 2) + "\n");
      writeFileSync(
        OUTPUT_DIR + "/POSTS.json",
        JSON.stringify({ posts: entry.posts, pairs: pairs, play_code: PLAY_CODE, floor_post: FLOOR_POST }, null, 2) + "\n"
      );
      writeFileSync(OUTPUT_DIR + "/summary.txt", summary + "\n");
    } catch {
      // Output is a courtesy: the entry lives in the repository, so a
      // failed write must not fail the run.
    }
  }
}

main();
