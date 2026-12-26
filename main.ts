// Tahini Tonkotsu in Fifteen Minutes — reviser pass, 26 Dec 2026.
// The recipe is modelled as an ordered station list: broth, tare, noodles,
// toppings. Reviser sharpening vs builder: tahini goes in OFF the heat (it
// splits if boiled), the chili crisp gets a real quantity (1 tsp), and
// "fake 12-hour tonkotsu" replaces the softer "tastes like" — same trick,
// stated as the cheat it proudly is. Still one cookable sentence.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Station = { step: string; mustMention: string[] };

const MAX_CHARS = 200;

const STATIONS: Station[] = [
  {
    step: "Simmer 600ml chicken stock, ginger and garlic 15 min",
    mustMention: ["600ml", "15 min"],
  },
  {
    step: "off heat whisk 1 tbsp tahini, 2 tbsp soy, 1 tsp chili crisp\u2014fake 12-hour tonkotsu",
    mustMention: ["off heat", "1 tbsp tahini", "2 tbsp soy", "1 tsp chili crisp"],
  },
  {
    step: "boil fresh ramen 90 sec, top 6-min egg, scallions, corn",
    mustMention: ["90 sec", "6-min egg"],
  },
];

function assemble(stations: Station[]): string {
  // Station order is cooking order — broth, tare, noodles — so the list
  // itself is checked, not just the words inside each step.
  if (stations.length !== 3)
    throw new Error(`recipe needs exactly 3 stations, got ${stations.length}`);
  for (const { step, mustMention } of stations) {
    if (step.trim() !== step || step.length === 0)
      throw new Error("every station step must be clean and non-empty");
    // Steps carry no terminal punctuation of their own; the assembler owns
    // the semicolons and the single closing full stop.
    if (/[.;]$/.test(step))
      throw new Error(`station step must not end in punctuation: ${step}`);
    if (mustMention.length === 0)
      throw new Error(`station step declares no quantities to protect: ${step}`);
    for (const token of mustMention) {
      if (!step.includes(token)) {
        throw new Error(`recipe step lost its quantity: ${token}`);
      }
    }
  }
  // The tahini trick only works off the heat, and only once the broth
  // exists: station 2 must say so, after station 1 has simmered.
  if (!stations[0].step.startsWith("Simmer"))
    throw new Error("the broth must simmer first");
  if (!stations[1].step.startsWith("off heat"))
    throw new Error("tahini goes in off the heat, or it splits");
  return stations.map((s) => s.step).join("; ") + ".";
}

function assertGate(text: string): string {
  const problems: string[] = [];
  if (text.length === 0 || text.length > MAX_CHARS)
    problems.push(`length ${text.length} outside 1-${MAX_CHARS}`);
  if (/[\t\r\n]/.test(text)) problems.push("not a single line");
  if (text !== text.trim() || text.includes("  "))
    problems.push("padded or double-spaced");
  // One sentence: exactly one full stop, and it closes the line.
  if ((text.match(/\./g) ?? []).length !== 1 || !text.endsWith("."))
    problems.push("not exactly one sentence");
  // Three stations means exactly two semicolons joining them.
  if ((text.match(/;/g) ?? []).length !== 2)
    problems.push("stations are not joined by exactly two semicolons");
  if (!/^[A-Z]/.test(text)) problems.push("recipe must open with a capital");
  if (problems.length > 0) throw new Error(`ramen entry invalid: ${problems.join(", ")}`);
  return text;
}

const entry = assertGate(assemble(STATIONS));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "entry.txt"), entry, "utf8");
