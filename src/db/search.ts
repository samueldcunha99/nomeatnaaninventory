/** Escape LIKE syntax so a name printed on a pack or bill is searched literally. */
export function containsText(value: string): string {
  return '%' + value.replace(/[\\%_]/g, '\\$&') + '%';
}
