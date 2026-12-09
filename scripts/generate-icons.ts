/**
 * Builds the PWA icons as PNG files, without extra dependencies.
 * Run: "$FREEBUFF_BUN" run scripts/generate-icons.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { deflateSync } from "node:zlib";

const BRAND = { r: 37, g: 99, b: 235 };

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeAndData = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData), 0);
  return Buffer.concat([length, typeAndData, crc]);
}

function encodePng(size: number, rgba: Uint8Array): Buffer {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t =
    lengthSquared === 0
      ? 0
      : clamp(((px - ax) * dx + (py - ay) * dy) / lengthSquared);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

type IconOptions = {
  cornerRadius: number;
  glyphScale: number;
};

/**
 * Blue rounded square with a white code mark: smaller-than and greater-than
 * brackets around a slash.
 */
function drawIcon(size: number, options: IconOptions): Uint8Array {
  const rgba = new Uint8Array(size * size * 4);
  const radius = size * options.cornerRadius;
  const stroke = size * 0.075 * options.glyphScale;
  const center = size / 2;
  const scale = size * options.glyphScale;

  const point = (x: number, y: number) => ({
    x: center + (x - 0.5) * scale,
    y: center + (y - 0.5) * scale,
  });

  const leftTop = point(0.35, 0.33);
  const leftMid = point(0.19, 0.5);
  const leftBottom = point(0.35, 0.67);
  const rightTop = point(0.65, 0.33);
  const rightMid = point(0.81, 0.5);
  const rightBottom = point(0.65, 0.67);
  const slashTop = point(0.56, 0.36);
  const slashBottom = point(0.44, 0.64);

  const segments = [
    [leftTop, leftMid],
    [leftMid, leftBottom],
    [rightTop, rightMid],
    [rightMid, rightBottom],
    [slashTop, slashBottom],
  ] as const;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Rounded rectangle test, with a soft edge.
      const nearestX = Math.min(Math.max(px, radius), size - radius);
      const nearestY = Math.min(Math.max(py, radius), size - radius);
      const outside = Math.hypot(px - nearestX, py - nearestY) - radius;
      const background = clamp(0.5 - outside);

      let glyph = 0;
      if (background > 0) {
        let nearest = Number.POSITIVE_INFINITY;
        for (const [a, b] of segments) {
          nearest = Math.min(nearest, distanceToSegment(px, py, a.x, a.y, b.x, b.y));
        }
        glyph = clamp(stroke / 2 + 0.5 - nearest);
      }

      const index = (y * size + x) * 4;
      rgba[index] = Math.round(BRAND.r * (1 - glyph) + 255 * glyph);
      rgba[index + 1] = Math.round(BRAND.g * (1 - glyph) + 255 * glyph);
      rgba[index + 2] = Math.round(BRAND.b * (1 - glyph) + 255 * glyph);
      rgba[index + 3] = Math.round(background * 255);
    }
  }

  return rgba;
}

const outputDir = resolve(process.cwd(), "public/icons");
mkdirSync(outputDir, { recursive: true });

const targets = [
  { file: "icon-192.png", size: 192, options: { cornerRadius: 0.22, glyphScale: 1 } },
  { file: "icon-512.png", size: 512, options: { cornerRadius: 0.22, glyphScale: 1 } },
  { file: "maskable-512.png", size: 512, options: { cornerRadius: 0, glyphScale: 0.72 } },
  { file: "apple-touch-icon.png", size: 180, options: { cornerRadius: 0, glyphScale: 0.8 } },
];

for (const target of targets) {
  const png = encodePng(target.size, drawIcon(target.size, target.options));
  writeFileSync(resolve(outputDir, target.file), png);
  console.log(`Wrote public/icons/${target.file} (${png.length} bytes)`);
}
