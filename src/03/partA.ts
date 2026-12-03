import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}

export default function partA(): void {
  const input: string[][] = syncReadFile("./input.txt")
    .split("\n")
    .map((line) => line.split(""));
  const trees: { x: number; y: number }[] = [];
  const checkFor = (x: number, y: number) => {
    let squares: number = 0;
    for (const tree of trees) {
      if (tree.x > x && tree.y === y) {
        const diff = tree.x - x;
        if (y + diff >= input.length) {
          continue;
        }
        if (input[tree.x]![y + diff] === "#" && input[x]![y + diff] === "#") {
          squares++;
        }
      }
    }
    return squares;
  };
  for (let i = 0; i < input.length; i++) {
    for (let j = 0; j < input[i]!.length; j++) {
      if (input[i]![j] === "#") {
        trees.push({ x: i, y: j });
      }
    }
  }
  let culSquares = 0;
  for (const tree of trees) {
    culSquares += checkFor(tree.x, tree.y);
  }
  console.log(`Part A: ${culSquares}`);
}
