// Tests for main.ts: brief examples, edge cases, and random lines
// checked against a brute-force reference. Run: node test_main.mjs
import { execFileSync } from "node:child_process";

function run(input) {
  return execFileSync("node", ["main.ts"], { input, encoding: "utf8" });
}

function brute(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j <= s.length; j++) {
      const sub = s.slice(i, j);
      if (sub === [...sub].reverse().join("") && sub.length > best) {
        best = sub.length;
      }
    }
  }
  return best;
}

const cases = [
  ["babad\ncbbd\nforgeeksskeegfor\na\n\n", "3\n2\n10\n1\n0\n"],
  ["Abba\n aba \nA man, a plan, a canal: Panama\n", "2\n5\n3\n"],
  ["\n", "0\n"],
  ["x\nxx\nxy\nxyx\n", "1\n2\n1\n3\n"],
  ["a".repeat(5000) + "\n", "5000\n"],
  ["ab".repeat(2500) + "\n", "4999\n"],
  // Whole-line palindromes (odd/even) hit the early return; the short
  // lines after a long one guard the reused scratch radius array.
  ["abcba\nabba\nab\na\n", "5\n4\n1\n1\n"],
  ["a".repeat(3000) + "\nxy\n" + "b".repeat(2999) + "\nzz\n", "3000\n1\n2999\n2\n"],
];
for (const [input, expected] of cases) {
  const got = run(input);
  if (got !== expected) {
    throw new Error(`input ${JSON.stringify(input.slice(0, 40))}: got ${got}, want ${expected}`);
  }
}

// Random small lines over a tiny alphabet (many palindromes) vs brute force.
let seed = 123456789;
const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const alphabet = "ab cA";
const lines = [];
for (let t = 0; t < 300; t++) {
  const len = Math.floor(rand() * 40);
  let s = "";
  for (let i = 0; i < len; i++) s += alphabet[Math.floor(rand() * alphabet.length)];
  lines.push(s);
}
const expected = lines.map((s) => brute(s)).join("\n") + "\n";
const got = run(lines.join("\n") + "\n");
if (got !== expected) throw new Error("random lines mismatch vs brute force");

console.log("all tests passed");
