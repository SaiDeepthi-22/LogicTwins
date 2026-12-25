export const games = [
  [
    "Move zeroes",
    [0, 1, 2, 3],
    "Move zeroes to the end",
    "Keep other numbers in their original order",
    "Swap each zero with the last remaining nonzero",
    [2, 0, -3, 0, 2],
  ],
  [
    "Remove duplicates",
    [2, 3, 2, 5],
    "Remove duplicates",
    "Keep the first copy of each value",
    "Drop every repeated value",
    [6, 6, 4, 1, 4],
  ],
  [
    "Second highest",
    [9, 9, 7, 4],
    "Find the second highest score",
    "Count distinct scores only",
    "Count tied positions separately",
    [5, 5],
  ],
  [
    "Parity groups",
    [3, 4, 2, 1],
    "Put even numbers first",
    "Keep the original order within each group",
    "Sort each group in ascending order",
    [5, 2, 0, 3],
  ],
  [
    "Sort numbers",
    [2, 7, 1, 7],
    "Sort the numbers",
    "Use ascending order",
    "Use descending order",
    [2, -1, 0, 0],
  ],
];
export function solve(i, arr, b = false) {
  let a = [...arr],
    uniq = [...new Set(a)],
    cmp = (x, y) => x - y;
  switch (i) {
    case 0:
      if (!b) return [...a.filter(Boolean), ...a.filter((x) => !x)];
      for (let j = 0, k = a.length - 1; j < k; j++) {
        if (!a[j]) {
          while (k > j && !a[k]) k--;
          [a[j], a[k]] = [a[k], a[j]];
          k--;
        }
      }
      return a;
    case 1:
      return b
        ? uniq.filter((x) => a.filter((y) => x === y).length === 1)
        : uniq;
    case 2:
      return [(b ? a : uniq).sort((x, y) => y - x)[1] ?? "None"];
    case 3:
      if (b) a.sort(cmp);
      return [...a.filter((x) => x % 2 === 0), ...a.filter((x) => x % 2 !== 0)];
    case 4:
      return a.sort((x, y) => (b ? y - x : x - y));
  }
}
export const testSets = [[0, 1, 2, 0, 3], [], [-1, -1, 2, 4, 0]];
export const match = (a, b) =>
  Math.round((100 * a.filter((x, i) => x === b[i]).length) / a.length);
export function calendar(date) {
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  let t = new Date(date + ":00+05:30");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LogicTwins//EN",
    "BEGIN:VEVENT",
    "UID:" + crypto.randomUUID() + "@logictwins",
    "DTSTAMP:" + stamp(new Date()),
    "DTSTART:" + stamp(t),
    "SUMMARY:LogicTwins reminder",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
