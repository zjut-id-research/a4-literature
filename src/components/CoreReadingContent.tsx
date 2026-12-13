import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import type { CoreReading } from '../data/coreReading';
import { GlossaryText } from './GlossaryText';

const remarkPlugins = [remarkGfm, remarkMath];
const rehypePlugins = [rehypeKatex];

export function ReadingMarkdown({ markdown }: { markdown: string }) {
  const source = markdown
    .replace(/\\\(([^\n]+?)\\\)/g, (_, latex: string) => '$' + latex + '$')
    .replace(/\n---\s*$/, '');
  return (
    <div className="reading-markdown">
      <Markdown
        skipHtml
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
          table: ({ children }) => <div className="table-scroll"><table className="data-table">{children}</table></div>,
          p: ({ children }) => <p>{typeof children === 'string' ? <GlossaryText text={children} /> : children}</p>,
        }}
      >
        {source}
      </Markdown>
    </div>
  );
}

export function CoreReadingContent({ reading, research }: { reading: CoreReading; research: boolean }) {
  const body = (research ? reading.research : reading.enterprise)
    .filter(({ title }) => title !== '研究问题' && title !== '中文摘要');
  const overview = reading.overview.filter(({ title }) => title !== '核心结论');
  const conclusions = reading.overview.filter(({ title }) => title === '核心结论');
  const sections = [...conclusions, ...overview, ...body];
  return (
    <div className="core-reading-content detail-copy">
      {body.length > 0 && (
        <nav className="pill-list" aria-label="本文目录">
          {body.map(({ title }, index) => (
            <button
              key={index}
              className="filter-pill"
              type="button"
              onClick={() => {
                const target = document.getElementById('reading-section-' + (reading.overview.length + index));
                target?.focus({ preventScroll: true });
                target?.scrollIntoView({ block: 'start' });
              }}
            >
              {title}
            </button>
          ))}
        </nav>
      )}
      {sections.map(({ title, markdown }, index) => (
        <section
          className="detail-section"
          id={'reading-section-' + index}
          key={index}
          tabIndex={-1}
        >
          <h2>{title}</h2>
          <ReadingMarkdown markdown={markdown} />
        </section>
      ))}
    </div>
  );
}
