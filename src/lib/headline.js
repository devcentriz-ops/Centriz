// Helpers for the animated headline of the home hero.
// In the admin, wrapping words in *stars* highlights them in colour:
//   "Set up your company in *Dubai*, without the runaround"

/** The headline as plain text, without the stars. */
export function plainHeadline(text) {
  return String(text || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Splits a headline into words for the word-by-word entrance. Each word is a list of
 * pieces, because a highlighted word can carry plain punctuation: "*Dubai*," becomes
 * [{ text: 'Dubai', marked: true }, { text: ',', marked: false }].
 */
export function headlineGroups(text) {
  const groups = [];
  let open = false; // true while the last word can still grow (no space seen since)

  String(text || '')
    .split('*')
    .forEach((part, i) => {
      const marked = i % 2 === 1; // every second part sits between two stars
      part.split(/(\s+)/).forEach((piece) => {
        if (!piece) return;
        if (/^\s+$/.test(piece)) {
          open = false;
          return;
        }
        if (open) groups[groups.length - 1].push({ text: piece, marked });
        else groups.push([{ text: piece, marked }]);
        open = true;
      });
    });

  return groups;
}