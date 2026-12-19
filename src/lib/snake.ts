export const SIZE = 14;
export type Point = [number, number];
export type Snake = { body: Point[]; dir: Point; food: Point; dead: boolean };

export const start = (): Snake => ({ body: [[4, 7], [3, 7], [2, 7]], dir: [1, 0], food: [10, 7], dead: false });

const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

// Turning straight back into your own neck is ignored.
export const turn = (s: Snake, dir: Point): Snake => {
  const neck: Point = [s.body[1][0] - s.body[0][0], s.body[1][1] - s.body[0][1]];
  return same(dir, neck) ? s : { ...s, dir };
};

export function step(s: Snake, random = Math.random): Snake {
  if (s.dead) return s;
  const head: Point = [s.body[0][0] + s.dir[0], s.body[0][1] + s.dir[1]];
  const eats = same(head, s.food);
  // The tail moves away this tick unless the snake is growing.
  const trunk = eats ? s.body : s.body.slice(0, -1);
  const outside = head.some((v) => v < 0 || v >= SIZE);
  if (outside || trunk.some((p) => same(p, head))) return { ...s, dead: true };
  const body = [head, ...trunk];
  if (!eats) return { ...s, body };
  const free: Point[] = [];
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) if (!body.some((p) => same(p, [x, y]))) free.push([x, y]);
  return { ...s, body, food: free[Math.floor(random() * free.length)] ?? s.food };
}
