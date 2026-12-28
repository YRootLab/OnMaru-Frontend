import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const expectedCodes = [
  "stamp_andong",
  "stamp_bukchon",
  "stamp_eunpyeong",
  "stamp_gangneung",
  "stamp_hwaseong",
  "stamp_jeju_seongup",
  "stamp_jeonju",
  "stamp_national_master",
  "stamp_night_hanok",
  "stamp_oeam",
  "stamp_unjoru",
  "stamp_yangdong",
];

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const assetDirectory = path.resolve(scriptDirectory, "../public/images/stamps");

function readAttribute(attributes, name) {
  const match = attributes.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, "i"));
  return match?.[1] ?? null;
}

function paeth(left, above, upperLeft) {
  const estimate = left + above - upperLeft;
  const leftDistance = Math.abs(estimate - left);
  const aboveDistance = Math.abs(estimate - above);
  const upperLeftDistance = Math.abs(estimate - upperLeft);
  if (leftDistance <= aboveDistance && leftDistance <= upperLeftDistance) return left;
  if (aboveDistance <= upperLeftDistance) return above;
  return upperLeft;
}

function inspectPngAlpha(png, filename) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(png.subarray(0, 8).equals(signature), `${filename}: embedded payload is not PNG`);

  let offset = 8;
  let ihdr;
  const idatChunks = [];
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    assert.ok(dataEnd + 4 <= png.length, `${filename}: malformed PNG chunk`);
    const chunk = png.subarray(dataStart, dataEnd);
    if (type === "IHDR") ihdr = chunk;
    if (type === "IDAT") idatChunks.push(chunk);
    offset = dataEnd + 4;
    if (type === "IEND") break;
  }

  assert.ok(ihdr && ihdr.length === 13, `${filename}: missing PNG IHDR`);
  assert.ok(idatChunks.length > 0, `${filename}: missing PNG image data`);

  const width = ihdr.readUInt32BE(0);
  const height = ihdr.readUInt32BE(4);
  const bitDepth = ihdr[8];
  const colorType = ihdr[9];
  const compression = ihdr[10];
  const filterMethod = ihdr[11];
  const interlace = ihdr[12];
  assert.equal(bitDepth, 8, `${filename}: PNG must use 8-bit channels`);
  assert.ok(colorType === 4 || colorType === 6, `${filename}: PNG must contain an alpha channel`);
  assert.equal(compression, 0, `${filename}: unsupported PNG compression`);
  assert.equal(filterMethod, 0, `${filename}: unsupported PNG filter method`);
  assert.equal(interlace, 0, `${filename}: interlaced PNG is not supported by this validator`);

  const bytesPerPixel = colorType === 6 ? 4 : 2;
  const rowLength = width * bytesPerPixel;
  const inflated = inflateSync(Buffer.concat(idatChunks));
  assert.equal(inflated.length, height * (rowLength + 1), `${filename}: unexpected PNG payload size`);

  let previous = Buffer.alloc(rowLength);
  let inputOffset = 0;
  let hasTransparentPixel = false;
  let hasVisiblePixel = false;
  for (let y = 0; y < height; y += 1) {
    const filter = inflated[inputOffset];
    inputOffset += 1;
    const encoded = inflated.subarray(inputOffset, inputOffset + rowLength);
    inputOffset += rowLength;
    const row = Buffer.allocUnsafe(rowLength);
    for (let x = 0; x < rowLength; x += 1) {
      const left = x >= bytesPerPixel ? row[x - bytesPerPixel] : 0;
      const above = previous[x];
      const upperLeft = x >= bytesPerPixel ? previous[x - bytesPerPixel] : 0;
      if (filter === 0) row[x] = encoded[x];
      else if (filter === 1) row[x] = (encoded[x] + left) & 0xff;
      else if (filter === 2) row[x] = (encoded[x] + above) & 0xff;
      else if (filter === 3) row[x] = (encoded[x] + Math.floor((left + above) / 2)) & 0xff;
      else if (filter === 4) row[x] = (encoded[x] + paeth(left, above, upperLeft)) & 0xff;
      else assert.fail(`${filename}: unsupported PNG row filter ${filter}`);
    }
    for (let x = bytesPerPixel - 1; x < rowLength; x += bytesPerPixel) {
      const alpha = row[x];
      if (alpha === 0) hasTransparentPixel = true;
      if (alpha > 0) hasVisiblePixel = true;
    }
    previous = row;
  }

  assert.ok(hasTransparentPixel, `${filename}: artwork has no transparent background pixels`);
  assert.ok(hasVisiblePixel, `${filename}: artwork has no visible pixels`);
}

const svgFiles = (await readdir(assetDirectory))
  .filter((filename) => filename.endsWith(".svg"))
  .sort();
const expectedFiles = expectedCodes.map((code) => `${code}.svg`).sort();
assert.deepEqual(svgFiles, expectedFiles, "stamp asset directory must contain the exact server code set");

for (const filename of svgFiles) {
  const svg = await readFile(path.join(assetDirectory, filename), "utf8");
  const root = svg.match(/^\s*<svg\b([^>]*)>/i);
  assert.ok(root, `${filename}: missing root SVG element`);
  assert.equal(readAttribute(root[1], "width"), "86", `${filename}: root width must be 86`);
  assert.equal(readAttribute(root[1], "height"), "86", `${filename}: root height must be 86`);
  assert.match(readAttribute(root[1], "viewBox") ?? "", /^0\s+0\s+86\s+86$/, `${filename}: root viewBox must be 0 0 86 86`);

  assert.doesNotMatch(svg, /<script\b|<foreignObject\b|<!DOCTYPE|<!ENTITY|javascript:/i, `${filename}: unsafe SVG content`);
  assert.doesNotMatch(svg, /\bon[a-z]+\s*=/i, `${filename}: event handler attributes are forbidden`);
  assert.doesNotMatch(svg, /\b(?:href|xlink:href)\s*=\s*["'](?!data:image\/png;base64,|#)[^"']+/i, `${filename}: external references are forbidden`);
  assert.doesNotMatch(svg, /url\(\s*["']?\s*(?:https?:|\/\/)/i, `${filename}: external paint URLs are forbidden`);
  assert.doesNotMatch(svg, /<(?:rect|path|circle|ellipse|polygon|polyline|use)\b/i, `${filename}: unexpected background or vector layers`);

  const images = [...svg.matchAll(/<image\b[^>]*\bhref=["']data:image\/png;base64,([A-Za-z0-9+/=]+)["'][^>]*\/?\s*>/gi)];
  assert.equal(images.length, 1, `${filename}: expected exactly one embedded PNG image`);
  assert.ok(Buffer.byteLength(images[0][1], "base64") > 0, `${filename}: embedded image is empty`);
  inspectPngAlpha(Buffer.from(images[0][1], "base64"), filename);
}

console.log(`Validated ${svgFiles.length} transparent stamp SVG assets.`);
