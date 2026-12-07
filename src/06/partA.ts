import { readFileSync } from "fs";
import { join } from "path";
export function syncReadFile(filename: string) {
  const result = readFileSync(join(import.meta.dirname, filename), "utf-8");
  return result;
}
type light = {
  id: number;
  neighbours: number[];
};
export default function partA(): void {
  interface Light {
    [id: number]: number[];
  }
  let connections: Light = {};
  const lights = syncReadFile("./input.txt")
    .split("\n")
    .map((line) => {
      const light: light = {
        id: Number(line.split("-")[0]),
        neighbours: line.split("-")[1]?.split(",").map(Number) || [],
      };
      return light;
    });
  //this could probably be a lot neater, but this is what my brain produced
  for (const light of lights) {
    if (connections[light.id]) {
      connections[light.id] = [...connections[light.id]!, ...light.neighbours];
      for (const neighbour of light.neighbours) {
        if (connections[neighbour]) {
          connections[neighbour] = [...connections[neighbour]!, light.id];
        } else {
          connections[neighbour] = [light.id];
        }
      }
    } else {
      connections[light.id] = light.neighbours;
      for (const neighbour of light.neighbours) {
        if (connections[neighbour]) {
          connections[neighbour] = [...connections[neighbour]!, light.id];
        } else {
          connections[neighbour] = [light.id];
        }
      }
    }
  }

  const corners: number[] = [];
  let finalPath: number[] = [];
  let i = 0;
  for (const node in connections) {
    i++;
    if (connections[node]!.length === 2) {
      corners.push(Number(node));
    }
  }
  const visited = new Set<number>(corners);
  const queue: { id: number; path: number[] }[] = corners.map((corner) => {
    return { id: corner, path: [corner] };
  });

  let furthestNodeSoFar = 0;
  let longestPath = 0;
  while (queue.length) {
    const { id, path } = queue.shift()!;
    if (path.length > longestPath) {
      longestPath = path.length;
      furthestNodeSoFar = id;
    }
    for (const neighbour of connections[id]!) {
      if (visited.has(neighbour)) {
        continue;
      }
      visited.add(neighbour);
      queue.push({ id: neighbour, path: [...path, neighbour] });
    }
  }
  console.log(`Part A: ${furthestNodeSoFar}`);
}
