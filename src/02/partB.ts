import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}

export default function partB(): void {
  const farms = "roygbv";
  const input = syncReadFile("./input.txt").split("");
  const getFurthest = (colour: string, left: string) => {
    const currentIndex = farms.lastIndexOf(colour);
    let distance = 0;
    let nextColour = "";
    for (const step of left) {
      let nextdistance = 0;
      const nextIndex = farms.lastIndexOf(step);
      if (nextIndex === currentIndex) {
        nextdistance = farms.length;
        nextColour = step;
      } else if (currentIndex < nextIndex) {
        nextdistance = nextIndex - currentIndex;
      } else {
        nextdistance = farms.length - currentIndex + nextIndex;
      }
      if (nextdistance > distance) {
        distance = nextdistance;
        nextColour = step;
      }
    }
    return nextColour;
  };
  const getCount = (colour: string) => input.join("").split(colour).length - 1;
  let currentPos = "r";
  let culDistance = 0;
  let newProgram = "";
  let farmUsed = "roygbv";
  while (newProgram.length !== input.length) {
    const nextColour = getFurthest(currentPos, farmUsed);
    const num = getCount(nextColour);
    const colours = new Array<string>(num).fill(nextColour);
    newProgram = newProgram.concat(colours.join(""));
    farmUsed = farmUsed.replaceAll(nextColour, "");
    currentPos = nextColour;
  }

  currentPos = "r";
  for (const colour of newProgram) {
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
  console.log(`Part B: ${culDistance}`);
}
