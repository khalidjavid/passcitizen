// Checks the store listing text against Apple and Google character limits.
// Run: node store/check-listing.mjs
import { readFileSync } from "node:fs";

const md = readFileSync(new URL("./listing.md", import.meta.url), "utf8");
const field = (label) => {
  const m = md.match(new RegExp(`\\*\\*${label.replace(/[()]/g, "\\$&")}\\*\\*[^\\n]*\\n([^\\n]+)`));
  return m ? m[1].trim() : null;
};
const description = md.split("**Description** (4000 max)\n")[1]?.split("\n**Support URL**")[0].trim() ?? "";

const checks = [
  ["App Store name", field("Name"), 30],
  ["App Store subtitle", field("Subtitle"), 30],
  ["App Store keywords", field("Keywords"), 100],
  ["App Store promotional text", field("Promotional text"), 170],
  ["Description", description, 4000],
  ["Play app name", field("App name"), 30],
  ["Play short description", field("Short description"), 80],
];

let bad = 0;
for (const [name, text, max] of checks) {
  if (text === null) { console.log(`MISSING  ${name}`); bad++; continue; }
  const n = [...text].length;
  const ok = n <= max;
  if (!ok) bad++;
  console.log(`${ok ? "ok      " : "TOO LONG"} ${name}: ${n}/${max}`);
}
for (const word of ["official", "home office", "gov.uk"]) {
  const lines = md.toLowerCase().split("\n").filter((l) => l.includes(word) && !l.includes("not affiliated") && !l.includes("don't use"));
  if (lines.length) { console.log(`RISKY    "${word}" appears: ${lines[0].slice(0, 80)}`); bad++; }
}
process.exit(bad ? 1 : 0);
