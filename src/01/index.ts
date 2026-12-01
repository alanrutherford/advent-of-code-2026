import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}
const input = syncReadFile("./input.txt").split("\n").map(Number);
const supplyIds = new Map<number, number>();
for (const num of input) {
  const occurrences = supplyIds.get(num);
  const newOccurrences = occurrences ? occurrences + 1 : 1;
  supplyIds.set(num, newOccurrences);
}
const partA = [...supplyIds.entries()]
  .sort((a: [number, number], b: [number, number]) => b[1] - a[1])
  .slice(0, 3)
  .reduce((a, b) => a * b[0], 1);

const partB = [...supplyIds.entries()]
  .sort((a: [number, number], b: [number, number]) => a[1] - b[1])
  .slice(0, 3)
  .reduce((a, b) => a * b[0], 1);

console.log(`Part A: ${partA}`);
console.log(`Part B: ${partB}`);
