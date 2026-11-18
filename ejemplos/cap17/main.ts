// A program that uses the garden only through its interface.
import { emptyGarden, height, nextDay, sow, water, width, type Garden } from "./garden.ts";

/** Waters every plot of the garden. */
function waterAll(garden: Garden): Garden {
  let result = garden;
  for (let y = 0; y < height(garden); y++) {
    for (let x = 0; x < width(garden); x++) {
      result = water(result, { x: x, y: y });
    }
  }
  return result;
}

/** The chapter's garden: four plants, watered every day for three days. */
export function threeDays(): Garden {
  let garden = emptyGarden(4, 3);
  garden = sow(garden, { x: 0, y: 2 }, "lettuce");
  garden = sow(garden, { x: 1, y: 2 }, "lettuce");
  garden = sow(garden, { x: 3, y: 1 }, "tomato");
  garden = sow(garden, { x: 2, y: 0 }, "carrot");
  for (let day = 0; day < 3; day++) {
    garden = nextDay(waterAll(garden));
  }
  return garden;
}
