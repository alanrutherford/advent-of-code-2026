import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}
const input = syncReadFile("./input.txt").split("\n").map(Number);
const thing = new Map<number, number>();
console.log(input);
for (const num of input) {
  const num2 = thing.get(num);

  if (num2 === undefined) {
    thing.set(num, 1);
  } else {
    thing.set(num, num2 + 1);
  }
}
const partA = [...thing.entries()]
  .sort((a: [number, number], b: [number, number]) => b[1] - a[1])
  .slice(0, 3)
  .reduce((a, b) => a * b[0], 1);

const partB = [...thing.entries()]
  .sort((a: [number, number], b: [number, number]) => a[1] - b[1])
  .slice(0, 3)
  .reduce((a, b) => a * b[0], 1);

console.log(`Part A: ${partA}`);
console.log(`Part B: ${partB}`);
