import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}

export default function partA(): void {
  const farms = "roygbv";
  const input = syncReadFile("./input.txt").split("");
  let currentPos = "r";
  let culDistance = 0;
  for (const colour of input) {
    const currentIndex = farms.lastIndexOf(currentPos) + 1;
    const nextIndex = farms.lastIndexOf(colour) + 1;
    let distance = 0;
    if (currentIndex < nextIndex) {
      distance = nextIndex - currentIndex;
    } else {
      distance = farms.length - currentIndex + nextIndex;
    }
    currentPos = colour;
    culDistance += distance;
  }
  console.log(`Part A: ${culDistance}`);
}
