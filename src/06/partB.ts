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

type lightPlaced = {
  id: number;
  coordinate?: { x: number; y: number };
};
export default function partB(): void {
  interface Light {
    [id: number]: {
      neighbours: number[];
      coordinate?: { x: number; y: number };
    };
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
      connections[light.id]!.neighbours = [
        ...connections[light.id]!.neighbours,
        ...light.neighbours,
      ];
      for (const neighbour of light.neighbours) {
        if (connections[neighbour]) {
          connections[neighbour].neighbours = [
            ...connections[neighbour]!.neighbours,
            light.id,
          ];
        } else {
          connections[neighbour]! = { neighbours: [light.id] };
        }
      }
    } else {
      connections[light.id]! = { neighbours: light.neighbours };
      for (const neighbour of light.neighbours) {
        if (connections[neighbour]) {
          connections[neighbour].neighbours = [
            ...connections[neighbour]!.neighbours,
            light.id,
          ];
        } else {
          connections[neighbour] = { neighbours: [light.id] };
        }
      }
    }
  }

  const corners: number[] = [];
  let i = 0;
  for (const node in connections) {
    i++;
    if (connections[node]!.neighbours.length === 2) {
      corners.push(Number(node));
    }
  }

  const fixedPositions = [
    { id: 1, position: { x: 47, y: 30 } },
    { id: 2, position: { x: 29, y: 59 } },
    { id: 3, position: { x: 56, y: 35 } },
  ];

  // Test case
  // const fixedPositions = [
  //   { id: 1, position: { x: 11, y: 20 } },
  //   { id: 2, position: { x: 10, y: 22 } },
  //   { id: 3, position: { x: 12, y: 20 } },
  // ];

  const paths: number[][] = [];
  const searchCorners = (start: number) => {
    const visited = new Set<number>([start]);
    const queue: { id: number; path: number[] }[] = [
      { id: start, path: [start] },
    ];
    while (queue.length) {
      const { id, path } = queue.shift()!;
      if (corners.includes(id) && path.length > 1) {
        paths.push(path);
      }

      for (const neighbour of connections[id]!.neighbours) {
        if (visited.has(neighbour)) {
          continue;
        }
        visited.add(neighbour);
        queue.push({ id: neighbour, path: [...path, neighbour] });
      }
    }
  };
  const search = (start: number, end: number) => {
    const visited = new Set<number>([start]);
    const queue: { id: number; path: number[] }[] = [
      { id: start, path: [start] },
    ];
    let returnPath: number[] = [];
    while (queue.length) {
      const { id, path } = queue.shift()!;
      if (id === end) {
        returnPath = path;
      }

      for (const neighbour of connections[id]!.neighbours) {
        if (visited.has(neighbour)) {
          continue;
        }
        visited.add(neighbour);
        queue.push({ id: neighbour, path: [...path, neighbour] });
      }
    }
    return returnPath;
  };
  // go from corner 1 to other corners
  searchCorners(corners[0]!);
  // shortest paths are adjacent corners, choose one as the first row of layout
  const firstRow = paths.sort((a, b) => a.length - b.length)[0];
  let layout: lightPlaced[][] = [];

  //keep track of palced lights so that if we go down the rows, there should only be one neighbour per end to choose the next start/ends for getting the next path
  const lightsThatHaveBeenPlaced = new Set<number>();
  // create array for first row
  const placedLight: lightPlaced[] = firstRow!.map((item, index) => {
    connections[item] = {
      neighbours: connections[item]!.neighbours,
      coordinate: { x: index, y: 0 },
    };
    lightsThatHaveBeenPlaced.add(item);
    return { id: item, coordinate: { x: index, y: 0 } };
  });
  // push first row to final layout
  layout.push(placedLight);

  //loop through the layout, each time looking if there are new neighbours to add on the ends, then find the path and add that to the layout
  for (let i = 0; i < layout.length; i++) {
    let start =
      connections[layout[i]![0]!.id]?.neighbours.filter(
        (light) => !lightsThatHaveBeenPlaced.has(light),
      )[0] ?? 0;
    let end =
      connections[layout[i]![layout[i]!.length - 1]!.id]?.neighbours.filter(
        (light) => !lightsThatHaveBeenPlaced.has(light),
      )[0] ?? 0;
    if (start === 0 && end === 0) {
      break;
    }
    let path: lightPlaced[] = search(start!, end!).map((item, index) => {
      connections[item] = {
        neighbours: connections[item]!.neighbours,
        coordinate: { x: index, y: i },
      };
      return { id: item, coordinate: { x: index, y: 0 } };
    });

    layout.push(path);
    path.forEach((light) => lightsThatHaveBeenPlaced.add(light.id));
  }
  // go through layout and assign a coordinate to the connections based on the layout
  for (let i = 0; i < layout.length; i++) {
    for (let j = 0; j < layout[i]!.length; j++) {
      connections[layout[i]![j]!.id] = {
        neighbours: connections[layout[i]![j]!.id]!.neighbours,
        coordinate: { x: j, y: i },
      };
    }
  }

  //get the deltas for the x and y directions between the new grid vs the old grid
  const xDirection = fixedPositions.map((pos) => {
    return connections[pos.id]!.coordinate!.x - pos.position.x;
  });
  const yDirection = fixedPositions.map((pos) => {
    return connections[pos.id]!.coordinate!.y - pos.position.y;
  });
  // if there are differences in the deltas, that will mean that that axis is inverted, if so, reverse that array
  if (!xDirection.every((delta) => delta === xDirection[0])) {
    for (let i = 0; i < layout.length; i++) {
      layout[i]!.reverse();
    }
  }
  if (!yDirection.every((delta) => delta === yDirection[0])) {
    layout = layout.reverse();
  }
  // get new layout and assign new coordinates to the connections objects, this time the directions will agree with the new coordinate system
  for (let i = 0; i < layout.length; i++) {
    let row: number[] = [];
    for (let j = 0; j < layout[i]!.length; j++) {
      connections[layout[i]![j]!.id] = {
        neighbours: connections[layout[i]![j]!.id]!.neighbours,
        coordinate: { x: j, y: i },
      };
      row.push(layout[i]![j]!.id);
    }
  }
  //get new deltas
  const newXDirection = fixedPositions.map((pos) => {
    return connections[pos.id]!.coordinate!.x - pos.position.x;
  });
  const newYDirection = fixedPositions.map((pos) => {
    return connections[pos.id]!.coordinate!.y - pos.position.y;
  });

  //get the light in question and apply the delta to the coordinate to get it in the new system
  let coord = connections[2026]?.coordinate;
  console.log(
    `Part B: ${coord!.x - newXDirection[0]!},${coord!.y - newYDirection[0]!}`,
  );
}
