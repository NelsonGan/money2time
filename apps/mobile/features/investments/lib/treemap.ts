export interface TreemapRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Splits a rectangle into one for each of `values` (above zero, biggest first),
 * its area their share, as square as they go: rows are laid along the shorter
 * side for as long as that makes them squarer (Bruls, Huizing and van Wijk).
 */
export function treemap(values: readonly number[], width: number, height: number): TreemapRect[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!(total > 0) || width <= 0 || height <= 0) return [];
  const areas = values.map((value) => (value / total) * width * height);
  const rects: TreemapRect[] = [];
  let free: TreemapRect = { x: 0, y: 0, width, height };
  const worst = (row: readonly number[], side: number) => {
    const sum = row.reduce((all, area) => all + area, 0);
    return Math.max(
      ...row.map((area) =>
        Math.max((side * side * area) / sum ** 2, sum ** 2 / (side * side * area)),
      ),
    );
  };
  for (let start = 0; start < areas.length; ) {
    const side = Math.min(free.width, free.height);
    let end = start + 1;
    while (
      end < areas.length &&
      worst(areas.slice(start, end + 1), side) <= worst(areas.slice(start, end), side)
    ) {
      end += 1;
    }
    const row = areas.slice(start, end);
    const depth = row.reduce((all, area) => all + area, 0) / side;
    let along = 0;
    for (const area of row) {
      const length = area / depth;
      rects.push(
        free.width >= free.height
          ? { x: free.x, y: free.y + along, width: depth, height: length }
          : { x: free.x + along, y: free.y, width: length, height: depth },
      );
      along += length;
    }
    free =
      free.width >= free.height
        ? { ...free, x: free.x + depth, width: free.width - depth }
        : { ...free, y: free.y + depth, height: free.height - depth };
    start = end;
  }
  return rects;
}
