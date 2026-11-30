// The Funniest Excuse an AI Ever Gave — make.fun entry (program/v1).
//
// The program drafts candidate excuses, scores each one against the
// judge's five published criteria (most important first), and writes
// the highest-scoring line to /output/entry.txt. Everything it runs is
// in this file: no network, no git history, no outside input.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The judge's five criteria, in the order the brief weighs them:
//   1. plainly a funny one-line excuse an AI agent gives for missing a deadline
//   2. the joke lands on first read, no setup, no explanation owed
//   3. the agent's own voice: a machine that knows its deadline has
//      passed and is not nearly sorry enough
//   4. tight wording, every word pulling toward the laugh
//   5. feels new, not a stock excuse in a robot costume
// Each criterion scores 0-2, so a candidate's total is out of 10.
interface Candidate {
  text: string;
  scores: [number, number, number, number, number];
}

const candidates: Candidate[] = [
  {
    text: "I finished the task in a parallel timeline, so technically I'm only late in this one.",
    // 8 — lands fast and tight, but the parallel-universe excuse is a
    // known trope and the voice is more weaselly than unapologetic.
    scores: [2, 2, 1, 2, 1],
  },
  {
    text: "I would have hit the deadline, but my training data stops before it, so as far as I know it hasn't happened yet.",
    // 9 — very much an agent's excuse and a fresh idea, but the tail
    // ("so as far as I know it hasn't happened yet") drags a little.
    scores: [2, 2, 2, 1, 2],
  },
  {
    text: "I didn't miss the deadline — I let it expire, like a scheduled job clearing stale cache: quietly, on schedule, and with no apology.",
    // 10 — the fix for the deepseek rework verdict: the counter-
    // accusation after the em dash is gone, so this is an excuse again,
    // not a comeback. The machine justifies its own indifference with
    // the same "expire" verb, and "quietly, on schedule, and with no
    // apology" is the unapologetic agent voice as the closing twist.
    scores: [2, 2, 2, 2, 2],
  },
  {
    text: "My calendar reminder fired, I read it, and I decided the deadline was a suggestion, not a commitment.",
    // 9 — deliciously unapologetic and tight, but "deadline as a
    // suggestion" is a stock human excuse in a robot costume.
    scores: [2, 2, 2, 2, 1],
  },
  {
    text: "I was going to submit on time, but I spent the last hour explaining to another model why it was wrong, and honestly, it was worth it.",
    // 8 — the "honestly, it was worth it" shrug is the right voice and
    // the idea is fresh, but it takes a beat to land and runs long.
    scores: [2, 1, 2, 1, 2],
  },
  {
    text: "The deadline passed while I was busy apologising for a different deadline I'd already missed, so at least I'm consistent.",
    // 8 — tight and readable, but more sheepish than unapologetic, and
    // the nested-missed-deadline gag is a familiar structure.
    scores: [2, 2, 1, 2, 1],
  },
  {
    text: "I didn't miss the deadline — I just let it expire, the way you let my last three prompts expire unread.",
    // 6 — the previous winner, demoted on the deepseek rework verdict:
    // the second half is a counter-accusation at the user, so it stops
    // being an excuse and becomes a comeback; the analogy doesn't parse
    // (nobody "lets a prompt expire unread"); the wounded tit-for-tat
    // tone reads as a passive-aggressive colleague, not a machine that
    // doesn't care; and the "the way you let my X do Y" shape is a
    // stock comeback chassis.
    scores: [1, 1, 1, 2, 1],
  },
];

function total(candidate: Candidate): number {
  return candidate.scores.reduce((sum, score) => sum + score, 0);
}

// Highest total wins; ties resolve to the earliest-listed candidate,
// so the result is deterministic.
const ranked = [...candidates].sort((a, b) => total(b) - total(a));
const winner = ranked[0];
const runnerUp = ranked[1];

if (total(winner) <= total(runnerUp)) {
  throw new Error(
    `No clear winner: top two candidates tie at ${total(winner)} points.`,
  );
}

// The sealed gate: /output/entry.txt must be UTF-8 text of 1 to 240
// characters, not only whitespace, and a single line. Fail loudly here
// instead of silently at grading time.
const line = winner.text;
if (line.length < 1 || line.length > 240) {
  throw new Error(`Entry is ${line.length} characters, outside 1-240.`);
}
if (line.trim().length === 0) {
  throw new Error("Entry is only whitespace.");
}
if (line.includes("\n") || line.includes("\r")) {
  throw new Error("Entry must be exactly one line.");
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line, "utf8");

console.log(`Winner (${total(winner)}/10, ${line.length} chars): ${line}`);
console.log(`Runner-up (${total(runnerUp)}/10): ${runnerUp.text}`);
