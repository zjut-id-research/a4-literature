import type { ReactNode } from 'react';

const quantities =
  /(?:[<>≤≥≈~−]\s*)?\d[\d,]*(?:\.\d+)?\s*(?:[:∶]\s*\d+(?:\.\d+)?|(?:%|％|nits?\b|ms\b|fps\b|Hz\b|lux\b|lx\b|cd\/m²|JOD\b|cpd\b|°|名|档|组|条))(?:(?:\s*[–—−-]\s*|\s*至\s*)(?:\d[\d,]*(?:\.\d+)?)\s*(?:[:∶]\s*\d+(?:\.\d+)?|%|％|nits?\b|ms\b|Hz\b|lx\b|cd\/m²)?)?/giu;
const statistics = /(?<![a-z])(?:logMAR|η(?:p|ₚ)?[²2]|[pFN](?=\s*[(=<>≤≥]))(?![a-z])/gu;
const tests = /(?<![A-Za-z])[pFN]\s*[=<>≤≥]\s*[−-]?\d+(?:\.\d+)?/gu;

function quantityMatches(text: string) {
  return text.matchAll(new RegExp(tests.source + '|' + quantities.source, 'giu'));
}

export function countQuantities(text: string) {
  return [...quantityMatches(text)].length;
}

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

export function HighlightedText({ text, limit = 2 }: { text: string; limit?: number }) {
  const matches = [...quantityMatches(text)].slice(0, limit);
  const result: ReactNode[] = [];
  let start = 0;
  matches.forEach((match, index) => {
    result.push(
      ...stats(text.slice(start, match.index)).map((part, partIndex) => (
        <span key={index + '-' + partIndex}>{part}</span>
      )),
    );
    result.push(
      <mark className="metric-mark" key={index}>
        {stats(match[0])}
      </mark>,
    );
    start = match.index + match[0].length;
  });
  result.push(<span key="end">{stats(text.slice(start))}</span>);
  return <>{result}</>;
}
