import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import {
  cleanVietnameseText,
  cleanLatexMathString,
  prepareMarkdownWithMath,
  isVietnameseText,
  convertLatexToCleanUnicode,
  formatQuestionSentences,
} from '../utils/textSanitizer';

export { cleanVietnameseText, cleanLatexMathString, isVietnameseText, formatQuestionSentences };
export const cleanLatexMathStringClient = cleanLatexMathString;

interface LatexRendererProps {
  content?: string;
  latex?: string;
  className?: string;
  displayMode?: boolean;
  inline?: boolean;
}

export const LatexRenderer: React.FC<LatexRendererProps> = ({
  content = '',
  latex = '',
  className = '',
  displayMode = false,
  inline = false,
}) => {
  const text = content || latex || '';

  const preprocessedText = useMemo(() => {
    if (!text) return '';
    
    // If explicitly pure math displayMode (and not a full text paragraph)
    if (displayMode) {
      let clean = cleanLatexMathString(text).trim();

      // Check if text is a single formula accompanied by unit in parentheses (e.g. "$180 : (54 + 36) = 2$ (giờ)")
      const singleFormulaWithUnitMatch = clean.match(/^\$([^$]+)\$\s*(\([^)]+\))$/);
      if (singleFormulaWithUnitMatch) {
        const formulaPart = singleFormulaWithUnitMatch[1].trim();
        const unitPart = singleFormulaWithUnitMatch[2].trim();
        return "$$\n" + formulaPart + "\\ \\text{" + unitPart + "}\n$$";
      }

      // Check if text is actually a mixed sentence with multiple formulas or Vietnamese words
      const dollarCount = (clean.match(/\$/g) || []).length;
      const hasVietnameseConjunction = /(?:^|\s)(và|hoặc|với|khi|trong đó|suy ra|nên|áp dụng)(?:\s|$)/i.test(clean);
      const hasMultipleLines = clean.includes('\n');
      const hasVietnameseWords = isVietnameseText(clean.replace(/\\text\{[^{}]*\}/g, ''));

      // If text has multiple lines, or Vietnamese words, or multiple formulas:
      // Delegate to prepareMarkdownWithMath so KaTeX doesn't crash on multiline blocks
      if (
        hasMultipleLines ||
        hasVietnameseWords ||
        dollarCount >= 3 ||
        hasVietnameseConjunction ||
        (dollarCount === 2 && !(clean.startsWith('$') && clean.endsWith('$')))
      ) {
        return prepareMarkdownWithMath(clean);
      }

      // Safe stripping only if it wraps the entire single expression with NO other $ inside
      clean = clean
        .replace(/^\$\$([\s\S]+?)\$\$$/g, '$1')
        .replace(/^\$([^$]+)\$$/g, '$1')
        .replace(/^\\\[([\s\S]+?)\\\]$/g, '$1')
        .trim();

      if (clean.includes('$')) {
        return prepareMarkdownWithMath(clean);
      }

      return "$$\n" + clean + "\n$$";
    }

    // Normal or inline: prepare markdown with math formulas properly protected
    let res = prepareMarkdownWithMath(text);
    if (inline) {
      res = res.replace(/\$\$\n?([\s\S]*?)\n?\$\$/g, '$$$1$$');
    }
    return res;
  }, [text, displayMode, inline]);

  if (!preprocessedText) return null;

  return (
    <div className={`latex-content leading-relaxed ${inline ? 'inline' : ''} ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm, remarkBreaks]}
        rehypePlugins={[
          rehypeRaw,
          [
            rehypeKatex,
            {
              strict: 'ignore',
              throwOnError: false,
              errorColor: '#B91C1C',
              macros: {
                "\\ot": "\\otimes",
                "\\t": " ",
                "\\ext": "\\text",
                "\\imes": "\\times",
                "\\ight": "\\right",
                "\\timest": "\\times t",
                "\\timesr": "\\times r",
                "\\timesd": "\\times d",
                "\\timesn": "\\times n",
                "\\timesk": "\\times k",
                "\\timesa": "\\times a",
                "\\timesb": "\\times b",
                "\\timesc": "\\times c",
                "\\pmc": "\\pm c",
                "\\degree": "^{\\circ}",
                "\\circ": "^{\\circ}",
                "\\dots": "\\ldots",
                "\\div": "\\mathbin{:}",
                "\\km": "\\text{km}",
                "\\cm": "\\text{cm}",
                "\\m": "\\text{m}",
                "\\dm": "\\text{dm}",
                "\\mm": "\\text{mm}",
                "\\ha": "\\text{ha}",
                "\\kg": "\\text{kg}",
                "\\g": "\\text{g}",
                "\\lit": "\\text{l}",
                "\\dong": "\\text{đ}",
                "\\gio": "\\text{giờ}",
                "\\phut": "\\text{phút}",
                "\\giay": "\\text{giây}",
                "\\phan": "\\text{phần}",
                "\\hs": "\\text{học sinh}",
                "\\cfrac": "\\dfrac",
                "\\tfrac": "\\frac",
                "\\parallel": "\\mathbin{/\\!/}",
                "\\bm": "\\mathbf",
              }
            }
          ]
        ]}
        components={{
          p: ({ node, ...props }) =>
            inline ? (
              <span className="inline whitespace-pre-wrap" {...props} />
            ) : (
              <div className="mb-1.5 last:mb-0 whitespace-pre-wrap" {...props} />
            ),
          ul: ({ node, ...props }) => <ul className="list-disc pl-5 my-1.5 space-y-1" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal pl-5 my-1.5 space-y-1" {...props} />,
          li: ({ node, ...props }) => <li className="my-0.5 leading-relaxed" {...props} />,
          span: ({ node, className, ...props }: any) => {
            if (className?.includes('katex-error')) {
              const rawText = String(props.children || '');
              const clean = convertLatexToCleanUnicode(rawText.replace(/\\text\{([^{}]*)\}/g, '$1'));
              return <span className="font-semibold text-emerald-800">{clean}</span>;
            }
            return <span className={className} {...props} />;
          },
          a: ({ node, ...props }) => (
            <a
              className="text-amber-700 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          )
        }}
      >
        {preprocessedText}
      </ReactMarkdown>
    </div>
  );
};
