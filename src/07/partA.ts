import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}

export default function partA(): void {
  interface Light {
    [id: string]: {
      coordinate?: { x: number; y: number };
      func: "between" | "at" | "from";
      relation?: string;
      relation2?: string;
      relatedDisplacement?: { x: number; y: number };
    };
  }
  let instructions: Light = {};
  const from = (
    coord: { x: number; y: number },
    displacement: { x: number; y: number },
  ) => {
    return { x: coord.x + displacement.x, y: coord.y + displacement.y };
  };
  const between = (
    coord1: { x: number; y: number },
    coord2: { x: number; y: number },
  ) => {
    return { x: (coord1.x + coord2.x) / 2, y: (coord1.y + coord2.y) / 2 };
  };

  syncReadFile("./input.txt")
    .split("\n")
    .map((line) => line.split(" is "))
    .forEach((instruction) => {
      if (instruction[1]!.includes("at ")) {
        const coord = instruction[1]!.replaceAll("at ", "").split(",");
        instructions[instruction[0]!] = {
          coordinate: { x: Number(coord![0]!), y: Number(coord![1]!) },
          func: "at",
        };
      } else if (instruction[1]!.includes(" from ")) {
        const [coord, related] = instruction[1]!.split(" from ");
        instructions[instruction[0]!] = {
          func: "from",
          relatedDisplacement: {
            x: Number(coord?.split(",")[0]),
            y: Number(coord?.split(",")[1]),
          },
          relation: related!,
        };
      } else if (instruction[1]!.includes("between")) {
        const relations = instruction[1]
          ?.replaceAll("between ", "")
          .split(" and ");
        instructions[instruction[0]!] = {
          func: "between",
          relation: relations![0] ?? "",
          relation2: relations![1] ?? "",
        };
      } else return instruction;
    });

  const follow = (location: string) => {
    const func = instructions[location]!.func;
    if (func === "between") {
      if (!instructions[instructions[location]!.relation!]?.coordinate) {
        follow(instructions[location]!.relation!);
      }
      if (!instructions[instructions[location]!.relation2!]?.coordinate) {
        follow(instructions[location]!.relation2!);
      }
      instructions[location]!.coordinate = between(
        instructions[instructions[location]!.relation!]!.coordinate!,
        instructions[instructions[location]!.relation2!]!.coordinate!,
      );
    } else if (func === "from") {
      if (!instructions[instructions[location]!.relation!]?.coordinate) {
        follow(instructions[location]!.relation!);
      }
      instructions[location]!.coordinate = from(
        instructions[instructions[location]!.relation!]!.coordinate!,
        instructions[location]?.relatedDisplacement!,
      );
    }
    return instructions[location]!.coordinate;
  };
  const shovelLocation = follow("SHOVEL");
  console.log(`Part A: ${shovelLocation?.x},${shovelLocation?.y}`);
}
