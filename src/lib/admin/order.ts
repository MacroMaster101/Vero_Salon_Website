// The order of cards in the dashboards (sort_order). Pure.

/** The whole list after some of its cards were moved: the moved ones share out
    the places they had, and everything else stays where it was. So dragging in a
    filtered list, or inside one category, never disturbs the rest. */
export function mergeOrder(all: string[], moved: string[]): string[] {
  const next = [...new Set(moved)].filter((id) => all.includes(id));
  const mine = new Set(next);
  return all.map((id) => (mine.has(id) ? next.shift()! : id));
}
