import type { ReactNode } from 'react';

const statistics = /(?<![a-z])(?:logMAR|η(?:p|ₚ)?[²2]|[pFN](?=\s*[(=<>≤≥]))(?![a-z])/gu;

function stats(text: string): ReactNode[] {
  return text.split(new RegExp('(' + statistics.source + ')', 'gu')).map((part, index) =>
    index % 2 ? (
      <em className="stat-symbol" key={index}>
        {part}
      </em>
    ) : (
      part
    ),
  );
}

export function HighlightedText({ text }: { text: string; limit?: number }) {
  return <>{stats(text)}</>;
}

export function splitFindingPhrases(text: string, phrases: readonly string[] = []) {
  const anchors = [...new Set(phrases)].slice(0, 2)
    .filter((phrase) => phrase && phrase !== text)
    .map((phrase) => ({ start: text.indexOf(phrase), phrase }))
    .filter(({ start }) => start >= 0)
    .sort((a, b) => a.start - b.start || b.phrase.length - a.phrase.length);

  const parts: { start: number; text: string; marked: boolean }[] = [];
  let offset = 0;
  for (const { start, phrase } of anchors) {
    if (start < offset) continue;
    if (start > offset) parts.push({ start: offset, text: text.slice(offset, start), marked: false });
    parts.push({ start, text: phrase, marked: true });
    offset = start + phrase.length;
  }
  if (offset < text.length) parts.push({ start: offset, text: text.slice(offset), marked: false });
  return parts;
}
