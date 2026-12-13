import katex from 'katex';
import 'katex/dist/katex.min.css';
import './reading-formula.css';

function MathExpression({ latex, displayMode = false }: { latex: string; displayMode?: boolean }) {
  const html = katex.renderToString(latex, { displayMode, throwOnError: false, trust: false });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function ReadingFormula({ latex }: { latex: string }) {
  return (
    <span className="reading-formula">
      {latex.split(/(?<=,)\s*\\quad\s+/).map((expression, index) => (
        <MathExpression key={index} latex={expression} displayMode />
      ))}
    </span>
  );
}

export function FormulaSymbol({ symbol }: { symbol: string }) {
  const latex = symbol.replace(/_([a-z]{2,})/gi, '_{\\text{$1}}').replace(/π/g, '\\pi ');
  return <MathExpression latex={latex} />;
}
