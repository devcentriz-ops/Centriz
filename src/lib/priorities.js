// The arithmetic behind the "drag your priorities into order" section.
// Each priority points to one kind of company. The higher it sits in the list,
// the more it counts, and the kind of company with the most points is suggested.

export const OUTCOMES = ['mainland', 'freezone', 'offshore'];

// Names match the choices in the cost calculator, so the suggestion can be passed on to it.
export const OUTCOME_NAMES = { mainland: 'Mainland', freezone: 'Free zone', offshore: 'Offshore' };

/** Points for a place in the list: first 5, second 3, third 2, every place after that 1. */
export function positionWeight(position) {
  return [5, 3, 2][position] ?? 1;
}

/** A copy of `order` with the entry at `from` moved to `to`. */
export function moveItem(order, from, to) {
  const next = [...order];
  const target = Math.min(Math.max(to, 0), next.length - 1);
  const [moved] = next.splice(from, 1);
  next.splice(target, 0, moved);
  return next;
}

/**
 * Works out the suggestion.
 * `items` is the list as saved ({ label, favours }); `order` holds their indexes from top to bottom.
 * Returns the winning outcome, the points and share of each outcome, and the priority that decided it.
 */
export function recommend(items = [], order = []) {
  const scores = { mainland: 0, freezone: 0, offshore: 0 };
  const highest = {}; // the best place each outcome holds

  order.forEach((itemIndex, position) => {
    const key = items[itemIndex]?.favours;
    if (!(key in scores)) return;
    scores[key] += positionWeight(position);
    if (!(key in highest)) highest[key] = { label: items[itemIndex].label, position };
  });

  const total = OUTCOMES.reduce((sum, key) => sum + scores[key], 0);
  // Most points wins; on equal points the outcome holding the higher place wins.
  const ranked = OUTCOMES.filter((key) => scores[key] > 0).sort((a, b) => scores[b] - scores[a] || highest[a].position - highest[b].position);
  const winner = ranked[0] || null;

  return {
    winner,
    scores,
    shares: Object.fromEntries(OUTCOMES.map((key) => [key, total ? scores[key] / total : 0])),
    because: winner ? highest[winner] : null,
  };
}