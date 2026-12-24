// Longest palindromic substring length, one answer per input line.
// Manacher's algorithm over the raw bytes: O(n) per line, exact character
// comparison (case, spaces and punctuation all count as written).
// Grader mode: reads the only file in /input, writes /output/<id>.out.
// Local mode (no /input): reads stdin, writes stdout.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

function longestPalindrome(buf, start, end) {
  const n = end - start;
  if (n <= 1) return n;
  let best = 1;

  // Odd-length palindromes: d1[i] = radius count centred at i.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Even-length palindromes: d2[i] = radius count centred between i-1 and i.
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function solve(data) {
  const answers = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      // LF ends a line; an empty line answers 0. Nothing after the
      // final LF is a line, so no extra answer is written for it.
      answers.push(longestPalindrome(data, lineStart, i));
      lineStart = i + 1;
    }
  }
  if (lineStart < data.length) {
    // Defensive: the brief guarantees a trailing LF, but answer a
    // final unterminated line rather than dropping it.
    answers.push(longestPalindrome(data, lineStart, data.length));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

if (existsSync("/input")) {
  const files = readdirSync("/input").filter((name) => name.endsWith(".in"));
  mkdirSync("/output", { recursive: true });
  for (const name of files) {
    const data = readFileSync("/input/" + name);
    writeFileSync("/output/" + name.slice(0, -3) + ".out", solve(data));
  }
} else {
  const chunks = [];
  process.stdin.on("data", (chunk) => chunks.push(chunk));
  process.stdin.on("end", () => {
    process.stdout.write(solve(Buffer.concat(chunks)));
  });
}
