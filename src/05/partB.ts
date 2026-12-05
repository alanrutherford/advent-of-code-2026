import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}

type Button = (currentValue: string) => string;

export default function partB(): void {
  const buttons: Button[] = [];
  const EveryNumberReached = new Set<number>();

  syncReadFile("./input.txt")
    .replaceAll("[", "")
    .replaceAll("]", "")
    .split(" ")
    .map((button) => {
      if (button === "bksp") {
        buttons.push((currentValue: string) =>
          currentValue.slice(0, currentValue.length - 1),
        );
      } else if (button === "oct") {
        buttons.push((currentValue: string) =>
          parseInt(currentValue).toString(8),
        );
      } else if (button.includes("->")) {
        const values =
          button
            .split("->")
            .map(Number)
            .filter((item) => item !== undefined) || [];
        buttons.push((currentValue: string) =>
          currentValue.replaceAll(values[0]!.toString(), values[1]!.toString()),
        );
      } else if (button.includes("*")) {
        buttons.push((currentValue: string) =>
          (
            Number(currentValue) * Number(button.replaceAll("*", ""))
          ).toString(),
        );
      } else if (button.includes("/")) {
        buttons.push((currentValue: string) =>
          Math.floor(
            Number(currentValue) / Number(button.replaceAll("/", "")),
          ).toString(),
        );
      } else {
        buttons.push((currentValue: string) =>
          currentValue.concat(Number(button).toString()),
        );
      }
    });

  const getOptions = (current: number) => {
    if (EveryNumberReached.has(current) || current.toString().length > 4) {
      return;
    }
    EveryNumberReached.add(current);
    for (const button of buttons) {
      getOptions(Number(button(current.toString())));
    }
  };

  getOptions(0);

  console.log(
    `Part B: ${Array.from(EveryNumberReached).reduce((a, b) => a + b)}`,
  );
}
