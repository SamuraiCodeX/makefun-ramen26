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
  for (const { step, mustMention } of stations) {
    for (const token of mustMention) {
      if (!step.includes(token)) {
        throw new Error(`recipe step lost its quantity: ${token}`);
      }
    }
  }
  return stations.map((s) => s.step).join("; ") + ".";
}

function assertGate(text: string): string {
  const problems: string[] = [];
  if (text.length === 0 || text.length > MAX_CHARS)
    problems.push(`length ${text.length} outside 1-${MAX_CHARS}`);
  if (/[\r\n]/.test(text)) problems.push("not a single line");
  if (text !== text.trim() || text.includes("  "))
    problems.push("padded or double-spaced");
  // One sentence: exactly one full stop, and it closes the line.
  if ((text.match(/\./g) ?? []).length !== 1 || !text.endsWith("."))
    problems.push("not exactly one sentence");
  if (problems.length > 0) throw new Error(`ramen entry invalid: ${problems.join(", ")}`);
  return text;
}

const entry = assertGate(assemble(STATIONS));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "entry.txt"), entry, "utf8");
