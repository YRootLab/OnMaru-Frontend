import { readFileSync } from 'node:fs';
function read(file) {
  const raw = readFileSync(file);
  return raw
    .toString(raw[0] === 255 ? 'utf16le' : 'utf8')
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line));
}
const rows = read(process.argv[2] ?? 'docs/planner-performance-results.jsonl');
const percentile = (samples, p = 95) =>
  Math.round([...samples].sort((a, b) => a - b)[Math.ceil((samples.length * p) / 100) - 1]);
const mean = (samples) => (samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(1);
const expected = Number(process.env.PLANNER_PAIRS || 30);
let complete = true;
console.log(
  '|Device|Days|Sender|Saves|Selection|List|Map|Both|Sends/100|Editor commits|Cursor n|Cursor p95|Cursor p99|Search / abort|',
);
console.log('|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const mobile of [false, true])
  for (const count of [14, 60]) {
    const cell = rows.filter((row) => row.mobile === mobile && row.count === count);
    const recovery = cell.find((row) => row.recovery);
    if (!recovery || recovery.changes < 2 || recovery.revision !== 2 * expected + 3) complete = false;
    for (const reference of [true, false]) {
      const group = cell.filter((row) => row.reference === reference);
      if (
        group.length !== expected ||
        group.some((row, i) => row.n !== i || row.renders <= 0 || !row.latencies.length)
      )
        complete = false;
      if (!group.length) continue;
      const values = (key) => group.map((row) => row[key]);
      const delays = group.flatMap((row) => row.latencies);
      console.log(
        '|' +
          [
            mobile ? 'Mobile' : 'Desktop',
            count,
            reference ? 'Per event' : 'Live',
            group.length,
            ...['selection', 'list', 'map', 'both'].map((key) => percentile(values(key))),
            mean(values('sends')),
            mean(values('commits')),
            delays.length,
            percentile(delays),
            percentile(delays, 99),
            mean(values('search')) + ' / ' + mean(values('cancel')),
          ].join('|') +
          '|',
      );
    }
  }
console.log(
  '\n|Device|Days|Initial LCP candidate|Reconnect|Changes calls|Final revision|\n|---|---:|---:|---:|---:|---:|',
);
for (const row of rows.filter((r) => r.recovery)) {
  const initial = rows.find((r) => r.mobile === row.mobile && r.count === row.count && 'lcp' in r);
  console.log(
    '|' +
      [
        row.mobile ? 'Mobile' : 'Desktop',
        row.count,
        initial?.lcp ?? 'N/A',
        Math.round(row.recovery),
        row.changes,
        row.revision,
      ].join('|') +
      '|',
  );
}
const navigation = read(process.argv[3] ?? 'docs/planner-performance-lcp.jsonl');
const recovery = read(process.argv[4] ?? 'docs/planner-performance-recovery.jsonl');
console.log(
  '\n|Device|Days|LCP n|LCP p75|LCP p95|Reconnect n|Reconnect p95|Changes calls|Hz|Rolling 1s max|\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
);
for (const mobile of [false, true])
  for (const count of [14, 60]) {
    const cell = (row) => row.mobile === mobile && row.count === count;
    const lcp = navigation.filter(cell);
    const rate = recovery.find(cell);
    if (
      !rate ||
      rate.recovery.length !== 30 ||
      rate.changes < 60 ||
      lcp.length !== 30 ||
      lcp.some((r, i) => r.i !== i || !(r.lcp > 0))
    )
      complete = false;
    if (rate && lcp.length)
      console.log(
        '|' +
          [
            mobile ? 'Mobile' : 'Desktop',
            count,
            lcp.length,
            percentile(
              lcp.map((r) => r.lcp),
              75,
            ),
            percentile(lcp.map((r) => r.lcp)),
            rate.recovery.length,
            percentile(rate.recovery),
            rate.changes,
            rate.hz,
            rate.peak,
          ].join('|') +
          '|',
      );
  }
console.log(
  '\n|Device|Days|Live HTTP first n|Both p95|Live WS first n|Both p95|\n|---|---:|---:|---:|---:|---:|',
);
for (const mobile of [false, true])
  for (const count of [14, 60]) {
    const samples = rows.filter(
      (r) => r.mobile === mobile && r.count === count && r.reference === false,
    );
    const cells = [0, 1].flatMap((parity) => {
      const values = samples.filter((r) => r.n % 2 === parity).map((r) => r.both);
      return [values.length, values.length ? percentile(values) : 'N/A'];
    });
    console.log('|' + [mobile ? 'Mobile' : 'Desktop', count, ...cells].join('|') + '|');
  }
if (!complete) {
  console.error('Incomplete sample matrix');
  process.exitCode = 1;
}
