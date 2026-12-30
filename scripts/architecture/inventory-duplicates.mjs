import { createHash } from 'node:crypto';

const size = 10;

// A window survives line shifts and partial removal of a larger clone.
export function duplicates(sources) {
  const windows = new Map();
  for (const [file, text] of sources) {
    const lines = [];
    for (const [index, raw] of text.split('\n').entries()) {
      const value = raw.trim();
      if (value && !value.startsWith('//') && !/^[{}()[\],;]+$/.test(value)) {
        lines.push({ value, number: index + 1 });
      }
    }
    for (let i = 0; i <= lines.length - size; i++) {
      const block = lines.slice(i, i + size).map(line => line.value).join('\n');
      if (block.length < 200) continue;
      const key = createHash('sha256').update(block).digest('hex').slice(0, 24);
      if (!windows.has(key)) windows.set(key, []);
      const hits = windows.get(key);
      const last = hits.at(-1);
      if (last?.file === file && last.index + size > i) continue;
      hits.push({ file, index: i, start: lines[i].number, end: lines[i + size - 1].number });
    }
  }

  const baseline = {};
  const blocks = [];
  const tails = new Map();
  for (const [key, hits] of windows) {
    if (hits.length < 2) continue;
    baseline[key] = hits.map(hit => hit.file);
    const signature = offset => JSON.stringify(hits.map(hit => [hit.file, hit.index + offset]));
    const previous = tails.get(signature(-1));
    if (previous) {
      previous.lines++;
      hits.forEach((hit, i) => { previous.locations[i].end = hit.end; });
    } else {
      blocks.push({ lines: size, locations: hits.map(({ file, start, end }) => ({ file, start, end })) });
    }
    tails.set(signature(0), previous ?? blocks.at(-1));
  }
  return { baseline, blocks: blocks.sort((a, b) => b.lines - a.lines) };
}

export function regressions(current, accepted) {
  return Object.entries(current).filter(([key, files]) => {
    const remaining = [...(accepted[key] ?? [])];
    return files.some(file => {
      const index = remaining.indexOf(file);
      if (index < 0) return true;
      remaining.splice(index, 1);
      return false;
    });
  });
}
