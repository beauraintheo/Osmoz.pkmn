export const cardDestination = (
  available: number[],
  current: number,
  key: string,
  columns: number,
  wholeGrid = false,
): number | undefined => {
  const row = Math.floor(current / columns);
  const sameRow = (index: number): boolean => Math.floor(index / columns) === row;
  const sameColumn = (index: number): boolean => index % columns === current % columns;

  switch (key) {
    case "ArrowRight":
      return available.find((index) => index > current);
    case "ArrowLeft":
      return available.findLast((index) => index < current);
    case "ArrowDown":
      return available.find((index) => index > current && sameColumn(index));
    case "ArrowUp":
      return available.findLast((index) => index < current && sameColumn(index));
    case "Home":
      return wholeGrid ? available[0] : available.find(sameRow);
    case "End":
      return wholeGrid ? available.at(-1) : available.findLast(sameRow);
    default:
      return undefined;
  }
};
