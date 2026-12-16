/** First sentence of a (possibly HTML) About text, for use as a one-line hero
 * statement. Tags and entities are stripped; capped so it stays a single line
 * of large type. Returns "" when there is nothing usable. */
export const firstSentence = (html: string | null | undefined, max = 160): string => {
  if (!html) return "";
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  const m = text.match(/^.+?[.!?](\s|$)/);
  const sentence = (m ? m[0] : text).trim();
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")) || cut}…`;
};
