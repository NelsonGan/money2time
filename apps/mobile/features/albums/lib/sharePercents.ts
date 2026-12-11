/**
 * Whole percentages of a bill's shares that add up to 100, so three equal
 * shares read 34/33/33 rather than 33/33/33. Each share is rounded down,
 * and the points left go to the shares that lost the most to rounding
 * (ties to the earlier share). An empty total gives every share 0.
 */
export function sharePercents(amounts: readonly number[]): number[] {
  const total = amounts.reduce((sum, amount) => sum + Math.max(0, amount), 0);
  if (total <= 0) return amounts.map(() => 0);
  const exact = amounts.map((amount) => (Math.max(0, amount) / total) * 100);
  const percents = exact.map(Math.floor);
  let left = 100 - percents.reduce((sum, percent) => sum + percent, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byRemainder) {
    if (left <= 0) break;
    percents[index]! += 1;
    left -= 1;
  }
  return percents;
}
