const STOPWORDS = new Set([
  "the","is","in","at","of","a","an","and","or","to","for","on","with","as","by","from","that","this","these","those","are","was","were","be","been","it","its","into","their","there","which","what","when","where","how","why","who","whom","whose","about","than","then","also","can","could","should","would","may","might","will","just","not","no","yes","if","but","so","we","you","they","he","she","i","me","my","our","your","his","her","them"
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s\.\?!]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function splitIntoSentences(text: string): string[] {
  // Split on sentence enders while preserving order
  const rough = text
    .replace(/\s+/g, " ")
    .split(/(?<=[\.!?])\s+/);
  // Further split on line breaks that act like ends
  const final: string[] = [];
  for (const chunk of rough) {
    for (const part of chunk.split(/\n+/)) {
      const s = part.trim();
      if (s.length > 0) final.push(s);
    }
  }
  return final;
}

export function summarizeTextToBullets(text: string, bulletCount: number): string[] {
  const sentences = splitIntoSentences(text).filter((s) => s.split(" ").length >= 6);
  if (sentences.length === 0) return [];

  // Build word frequency map
  const freq = new Map<string, number>();
  const allTokens = tokenize(text);
  for (const t of allTokens) {
    if (STOPWORDS.has(t)) continue;
    if (t.length <= 2) continue;
    freq.set(t, (freq.get(t) || 0) + 1);
  }

  if (freq.size === 0) return sentences.slice(0, Math.min(bulletCount, sentences.length));

  // Score sentences
  type Scored = { idx: number; sentence: string; score: number };
  const scored: Scored[] = sentences.map((s, idx) => {
    const tokens = tokenize(s).filter((t) => !STOPWORDS.has(t) && t.length > 2);
    const tokenCount = Math.max(1, tokens.length);
    const score = tokens.reduce((sum, t) => sum + (freq.get(t) || 0), 0) / tokenCount;
    return { idx, sentence: s, score };
  });

  // Pick top N by score, then restore original order for readability
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(bulletCount, scored.length))
    .sort((a, b) => a.idx - b.idx)
    .map((x) => tidySentence(x.sentence));

  return dedupePreserveOrder(top);
}

function tidySentence(s: string): string {
  const t = s.replace(/\s+/g, " ").trim();
  // Capitalize first letter and ensure it ends with period-like punctuation
  const cap = t.charAt(0).toUpperCase() + t.slice(1);
  if (/([\.!?])$/.test(cap)) return cap;
  return cap + ".";
}

function dedupePreserveOrder(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of arr) {
    const k = s.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}
