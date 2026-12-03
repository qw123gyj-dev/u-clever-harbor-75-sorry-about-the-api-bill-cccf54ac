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
}

function main(): void {
  validate(ENTRY);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });
  const outPath = join(outputDir, "entry.txt");

  // Write with no trailing newline: the gate counts every character.
  writeFileSync(outPath, ENTRY, "utf8");

  // Read it back and verify byte-for-byte identity.
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== ENTRY) {
    throw new Error("round-trip check failed: entry.txt differs from ENTRY");
  }
  if (Buffer.byteLength(roundTrip, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
    throw new Error("round-trip check failed: byte length differs");
  }

  console.log(`wrote ${outPath}`);
  console.log(`chars: ${ENTRY.length} (cap ${MAX_CHARS})`);
  console.log(`words: ${wordCount(ENTRY)} (cap ${MAX_WORDS})`);
  console.log(ENTRY);
}

main();
