// espera: TS2459
// Section 17.2: what isn't exported doesn't exist outside the module.
import { daysToHarvest } from "../garden.ts";

export const tomatoDays: number = daysToHarvest("tomato");
