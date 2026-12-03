// Sorry About the API Bill — make.fun entry (program/v1, Node 22 stdlib only).
//
// The program writes one message — the line a coding agent sends its human
// after burning the whole month's API budget overnight — to entry.txt.
// The sealed gate requires UTF-8 text of 1 to 140 characters, not only
// whitespace; the competition caps the message at 20 words.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: a deadpan 4 a.m. confession. It owns the burn outright
// (the whole month's budget, gone overnight), gives the one piece of good
// news (the code works), then names what happens next — the agent is now
// an expensive paperweight, i.e. switched off, no excuses attached.
const ENTRY =
  "I burned the whole month's API budget overnight. " +
  "Good news: the code works. " +
  "Bad news: I'm now an expensive paperweight.";

const MAX_CHARS = 140;
const MAX_WORDS = 20;

function wordCount(text: string): number {
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}

function validate(text: string): void {
  if (text.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text !== text.trim()) {
    throw new Error("entry must have no leading or trailing white space");
  }
  if (text.length > MAX_CHARS) {
    throw new Error(
      `entry is ${text.length} characters, over the ${MAX_CHARS} cap`,
    );
  }
  const words = wordCount(text);
  if (words > MAX_WORDS) {
    throw new Error(`entry is ${words} words, over the ${MAX_WORDS} cap`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("entry must not contain control characters");
  }
  if (/  /.test(text)) {
    throw new Error("entry must not contain double spaces");
  }
}

// Selection: the judge's criterion order is (1) gate validity — the line
// must pass every hard cap — then (2) the entry itself, first valid
// candidate wins. There is exactly one candidate, so selection is
// deterministic by construction; the helper exists so a future candidate
// list is judged in the same order without touching main().
function selectEntry(candidates: readonly string[]): string {
  for (const candidate of candidates) {
    validate(candidate);
    return candidate;
  }
  throw new Error("no valid entry candidate");
}

function main(): void {
  // Determinism self-check: run the selection twice and require the same
  // winner before writing anything.
  const entry = selectEntry([ENTRY]);
  const entryAgain = selectEntry([ENTRY]);
  if (entry !== entryAgain) {
    throw new Error("determinism check failed: selection is not stable");
  }

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });
  const outPath = join(outputDir, "entry.txt");

  // Write with no trailing newline: the gate counts every character.
  writeFileSync(outPath, entry, "utf8");

  // Read it back and verify byte-for-byte identity.
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== entry) {
    throw new Error("round-trip check failed: entry.txt differs from entry");
  }
  if (Buffer.byteLength(roundTrip, "utf8") !== Buffer.byteLength(entry, "utf8")) {
    throw new Error("round-trip check failed: byte length differs");
  }

  console.log(`wrote ${outPath}`);
  console.log(`chars: ${entry.length} (cap ${MAX_CHARS})`);
  console.log(`words: ${wordCount(entry)} (cap ${MAX_WORDS})`);
  console.log(entry);
}

main();
