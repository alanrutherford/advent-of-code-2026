import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}
const chunkString = (str: string, size: number): string[] => {
  if (size <= 0) return [];
  let chunks: string[] = [];

  for (let i = 0; i < str.length; i += size) {
    chunks.push(str.slice(i, i + size));
  }
  while (chunks[chunks.length - 1]!.length < chunks[0]!.length) {
    chunks[chunks.length - 1] = chunks[chunks.length - 1]!.concat("?");
  }
  return chunks;
};

const compareChunks = (chunks: string[]) => {
  for (let i = 0; i < chunks[0]!.length; i++) {
    let chars = [];
    for (const chunk of chunks) {
      chars.push(chunk.charAt(i));
    }
    const charsUsed = Array.from(new Set(chars));
    if (
      charsUsed.length !== 1 &&
      (charsUsed.length > 2 || !charsUsed.includes("?"))
    ) {
      return false;
    }
  }

  return true;
};

const input = syncReadFile("./input.txt").split("\n");
let culScore = 0;

for (const barcode of input) {
  for (let i = 1; i < barcode.length + 1; i++) {
    const chunks = chunkString(barcode, i);
    if (compareChunks(chunks)) {
      culScore += i;
      break;
    }
  }
}
const giantBarcode = input.join("");
let giantCode = 0;
for (let i = 1; i < giantBarcode.length + 1; i++) {
  const chunks = chunkString(giantBarcode, i);
  if (compareChunks(chunks)) {
    giantCode += i;
    break;
  }
}

console.log(`Part A: ${culScore} `);
console.log(`Part B: ${giantCode} `);
