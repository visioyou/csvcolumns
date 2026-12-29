# csvcolumns

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![make.fun rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/visioyou/csvcolumns/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard)
[![make.fun reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/visioyou/csvcolumns/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

Counts the CSV fields on each line of an input file and writes one count
per line.

## How it works

The program makes a single pass over the raw input bytes. Only three
bytes matter: `"` (0x22), `,` (0x2C), and LF (0x0A). Scanning bytes
instead of decoded text is exact for UTF-8 input, because none of those
ASCII bytes can occur inside a multi-byte UTF-8 sequence (lead and
continuation bytes are all >= 0x80). That means a BOM, NUL bytes, emoji,
and Unicode look-alikes such as the fullwidth comma U+FF0C or the line
separator U+2028 are naturally inert, with no decoding or line splitting
needed.

Per line, an `inQuotes` flag starts off:

- A `"` toggles the flag, except that a `"` immediately followed by
  another `"` while the flag is on is consumed together with it as one
  literal quote and the flag stays on.
- A `,` while the flag is off separates fields, so the field count is
  1 + the number of commas outside quotes. An empty line has 1 field.
- If a quote is never closed, commas after it do not separate fields;
  the flag resets at the next line.

For example, `a,b,c` gives `3`, `"a,b",c` gives `2`, and `a,"b""c",d`
gives `3`.

## Run

```sh
node main.ts
```

No arguments. The program reads the single `<id>.in` file in `/input`
and writes the field counts, one per line, to `/output/<id>.out`,
creating `/output` if it does not exist. An empty input file produces
an empty output file.
