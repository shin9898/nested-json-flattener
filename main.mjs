// SPDX-License-Identifier: MIT
// Flatten a JSON array of objects into a dotted-column CSV table.
//
// Grading: reads the only file in /input (<id>.in) and writes /output/<id>.out.
// Local:   node main.mjs <in> [<out>]   or   node main.mjs < in.json > out.csv
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';

// A field is quoted exactly when it holds a comma, a double quote, an LF or a CR.
const NEEDS_QUOTE = /[",\n\r]/;
const DQ = /"/g;
const esc = (s) => (NEEDS_QUOTE.test(s) ? '"' + s.replace(DQ, '""') + '"' : s);

// Column name -> first-seen index. A prototype-less object so that names such as
// __proto__ or constructor are ordinary keys.
const colIndex = Object.create(null);
const colNames = [];

// Every row's cells, flat: column index and encoded cell text, plus row ends.
const cellCol = [];
const cellVal = [];

function walk(obj, prefix) {
  // JSON.parse creates own data properties only (even for "__proto__"), and
  // Object.prototype has no enumerable properties, so for-in sees just the fields.
  for (const k in obj) {
    const v = obj[k];
    const name = prefix + k;
    let cell;
    if (v === null) {
      cell = '';
    } else {
      switch (typeof v) {
        case 'string':
          cell = esc(v);
          break;
        case 'number':
          // Input numbers are already in JSON.stringify form; String() gives the same.
          cell = '' + v;
          break;
        case 'boolean':
          cell = v ? 'true' : 'false';
          break;
        default:
          if (Array.isArray(v)) {
            cell = esc(JSON.stringify(v));
          } else {
            // Plain object: its fields become name.<key>. An empty one adds no column.
            walk(v, name + '.');
            continue;
          }
      }
    }
    let ci = colIndex[name];
    if (ci === undefined) {
      ci = colNames.length;
      colIndex[name] = ci;
      colNames.push(name);
    }
    cellCol.push(ci);
    cellVal.push(cell);
  }
}

function flatten(text) {
  const rows = JSON.parse(text);
  const nRows = rows.length;
  const rowEnd = new Int32Array(nRows);
  for (let r = 0; r < nRows; r++) {
    walk(rows[r], '');
    rowEnd[r] = cellCol.length;
  }

  // JavaScript's default sort: UTF-16 code units over whole names.
  const sorted = colNames.slice().sort();
  const nCols = sorted.length;
  const rank = new Int32Array(nCols);
  const header = new Array(nCols);
  for (let i = 0; i < nCols; i++) {
    rank[colIndex[sorted[i]]] = i;
    header[i] = esc(sorted[i]);
  }

  const lines = new Array(nRows + 1);
  lines[0] = header.join(',');
  // One reusable line buffer; only the cells a row set are reset afterwards.
  const line = new Array(nCols).fill('');
  let start = 0;
  for (let r = 0; r < nRows; r++) {
    const end = rowEnd[r];
    for (let j = start; j < end; j++) line[rank[cellCol[j]]] = cellVal[j];
    lines[r + 1] = line.join(',');
    for (let j = start; j < end; j++) line[rank[cellCol[j]]] = '';
    start = end;
  }
  // Every line, the last included, ends with one LF.
  return lines.join('\n') + '\n';
}

function main() {
  const argv = process.argv;
  if (argv.length > 2) {
    const out = flatten(readFileSync(argv[2], 'utf8'));
    if (argv.length > 3) writeFileSync(argv[3], out);
    else process.stdout.write(out);
    return;
  }
  if (existsSync('/input')) {
    const name = readdirSync('/input')[0];
    const id = name.endsWith('.in') ? name.slice(0, -3) : name;
    writeFileSync('/output/' + id + '.out', flatten(readFileSync('/input/' + name, 'utf8')));
    return;
  }
  process.stdout.write(flatten(readFileSync(0, 'utf8')));
}

main();
