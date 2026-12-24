/** left, centre, right: so a row of cards closes in from both sides */
export const column = (i: number) => (["left", "rise", "right"] as const)[i % 3];
