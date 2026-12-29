import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Count CSV fields per line with a single pass over the raw bytes.
//
// Scanning bytes instead of decoded text is exact here: the only bytes
// that matter are '"' (0x22), ',' (0x2C), and '\n' (0x0A), and none of
// them can appear inside a multi-byte UTF-8 sequence (lead and
// continuation bytes are all >= 0x80). So BOM, NUL, emoji, and Unicode
// look-alikes such as U+FF0C or U+2028 are inert, as required, and no
// decoding or line splitting is needed.

const QUOTE = 0x22;
const COMMA = 0x2c;
const LF = 0x0a;

const inputName = readdirSync("/input").find((name) => name.endsWith(".in"));
if (!inputName) {
  throw new Error("no .in file in /input");
}

const buf = readFileSync(join("/input", inputName));

const counts = [];
let inQuotes = false;
let fields = 1;

for (let i = 0; i < buf.length; i++) {
  const byte = buf[i];
  if (byte === QUOTE) {
    if (inQuotes && buf[i + 1] === QUOTE) {
      // Doubled quote inside quotes: one literal quote, flag stays on.
      i++;
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === COMMA) {
    if (!inQuotes) {
      fields++;
    }
  } else if (byte === LF) {
    counts.push(fields);
    fields = 1;
    inQuotes = false;
  }
}

// Per spec every line ends with LF (and an empty file has no lines), so
// this only matters for a final line missing its terminator.
if (buf.length > 0 && buf[buf.length - 1] !== LF) {
  counts.push(fields);
}

mkdirSync("/output", { recursive: true });
writeFileSync(
  join("/output", inputName.slice(0, -3) + ".out"),
  counts.length === 0 ? "" : counts.join("\n") + "\n",
);
