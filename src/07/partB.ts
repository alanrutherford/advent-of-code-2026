import { readFileSync } from "fs";
import { solve } from "yalps";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}

export default function partB(): void {
  type Instruction = {
    coordinate?: { x: number; y: number };
    coll: {
      func: "between" | "at" | "from";
      relation?: string;
      relation2?: string;
      relatedDisplacement?: { x: number; y: number };
    }[];
  };
  let instructions: Record<string, Instruction> = {};

  const addInstruction = (location: string, instruction: Instruction) => {
    if (instructions[location] === undefined) {
      instructions[location] = instruction;
    } else {
      if (instruction.coordinate !== undefined) {
        instructions[location].coordinate = instruction.coordinate;
      }
      instructions[location].coll.push(...instruction.coll);
    }
  };
  syncReadFile("./input.txt")
    .split("\n")
    .map((line) => line.split(" is "))
    .forEach((instruction) => {
      if (instruction[1]!.includes("at ")) {
        const coord = instruction[1]!.replaceAll("at ", "").split(",");
        addInstruction(instruction[0]!, {
          coordinate: { x: Number(coord![0]!), y: Number(coord![1]!) },
          coll: [{ func: "at" }],
        });
      } else if (instruction[1]!.includes(" from ")) {
        const [coord, related] = instruction[1]!.split(" from ");
        addInstruction(instruction[0]!, {
          coll: [
            {
              func: "from",
              relatedDisplacement: {
                x: Number(coord?.split(",")[0]),
                y: Number(coord?.split(",")[1]),
              },
              relation: related!,
            },
          ],
        });
        addInstruction(related!, {
          coll: [
            {
              func: "from",
              relatedDisplacement: {
                x: -Number(coord?.split(",")[0]),
                y: -Number(coord?.split(",")[1]),
              },
              relation: instruction[0]!,
            },
          ],
        });
      } else if (instruction[1]!.includes("between")) {
        const relations = instruction[1]
          ?.replaceAll("between ", "")
          .split(" and ");
        addInstruction(instruction[0]!, {
          coll: [
            {
              func: "between",
              relation: relations![0] ?? "",
              relation2: relations![1] ?? "",
            },
          ],
        });
      } else return instruction;
    });

  // these are needed to be populated for the solve function below
  const constraints: Record<string, { equal: number }> = {};
  const variables: Record<string, Record<string, number>> = {};
  let i = 0;

  // term is a name(variable - v) with its coefficient -0 c, value is the RHS of the below eqs
  // eq for between => cv1 - v2 - v3 = 0
  // eq for from => v1 - v2 = dispacementValue
  // eq for at => v1 = coordinateValue
  const addEquation = (terms: [string, number][], value: number) => {
    const id = `eq${i++}`;
    // add in the constraints
    constraints[id] = { equal: value };
    for (const [variable, coefficient] of terms) {
      variables[variable] ??= {};
      variables[variable][id] = (variables[variable][id] ?? 0) + coefficient;
    }
  };

  for (const name in instructions) {
    const instruction = instructions[name]!;
    // need to enter equations for both x and y values
    for (const dimension of ["x", "y"] as const) {
      if (instruction?.coordinate) {
        const terms: [string, number] = [`${name}_${dimension}`, 1];
        const value = instructions[name]!.coordinate![dimension];
        addEquation([terms], value);
      }
      for (const rule of instruction.coll) {
        if (rule.func === "between") {
          const terms: [string, number][] = [
            [`${name}_${dimension}`, 2],
            [`${rule.relation}_${dimension}`, -1],
            [`${rule.relation2}_${dimension}`, -1],
          ];
          const value = 0;
          addEquation(terms, value);
        } else if (rule.func === "from") {
          const terms: [string, number][] = [
            [`${name}_${dimension}`, 1],
            [`${rule.relation}_${dimension}`, -1],
          ];
          const value = rule.relatedDisplacement![dimension];
          addEquation(terms, value);
        }
      }
    }
  }

  const result = solve({ variables, constraints });
  const mappedResults = new Map(result.variables);
  console.log(
    `Part B: ${mappedResults.get("X_x")},${mappedResults.get("X_y")}`,
  );
}
