import React from 'react';

/**
 * Math Operator component aligned precisely with fraction division bars
 */
export const MathOp: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span
    className={`inline-flex items-center justify-center self-center align-middle mx-1 font-mono font-bold leading-none select-none whitespace-nowrap shrink-0 ${className}`}
    style={{ verticalAlign: '-0.12em' }}
  >
    {children}
  </span>
);

export interface MathFractionProps {
  num?: React.ReactNode;
  den?: React.ReactNode;
  numerator?: React.ReactNode;
  denominator?: React.ReactNode;
  className?: string;
  barColor?: string;
}

/**
 * Standard Vietnamese / Primary School Math Fraction with horizontal line
 * (Dấu gạch ngang phân số chuẩn SGK Toán Tiểu Học, không dùng gạch chéo /)
 */
export const MathFraction: React.FC<MathFractionProps> = ({
  num,
  den,
  numerator,
  denominator,
  className = '',
  barColor = 'border-current',
}) => {
  const top = num !== undefined ? num : numerator;
  const bottom = den !== undefined ? den : denominator;

  return (
    <span
      className={`inline-flex flex-col items-center justify-center self-center align-middle mx-1 my-0.5 font-mono leading-tight whitespace-nowrap shrink-0 ${className}`}
      style={{ verticalAlign: 'middle' }}
    >
      <span
        className={`px-1 text-center font-bold border-b-2 ${barColor} pb-0.5 w-full text-[0.88em] whitespace-nowrap`}
      >
        {top}
      </span>
      <span className="px-1 text-center font-bold pt-0.5 w-full text-[0.88em] whitespace-nowrap">
        {bottom}
      </span>
    </span>
  );
};

interface MathMixedNumberProps {
  whole: React.ReactNode;
  num: React.ReactNode;
  den: React.ReactNode;
  className?: string;
  wholeClassName?: string;
}

/**
 * Mixed Number (Hỗn số) with whole number + fraction with horizontal line:
 * A b/c (A ở giữa bên trái, b ở trên, gạch ngang, c ở dưới)
 */
export const MathMixedNumber: React.FC<MathMixedNumberProps> = ({
  whole,
  num,
  den,
  className = '',
  wholeClassName = '',
}) => {
  const hasWhole = whole !== undefined && whole !== null && whole !== '' && whole !== 0;

  return (
    <span className={`inline-flex items-center align-middle font-mono whitespace-nowrap shrink-0 ${className}`}>
      {hasWhole && (
        <span className={`font-black mr-0.5 leading-none ${wholeClassName}`}>{whole}</span>
      )}
      <MathFraction num={num} den={den} />
    </span>
  );
};

/**
 * Helper component that parses inline fraction expressions like:
 * - "3/(2×5)" -> <MathFraction num="3" den="2×5" />
 * - "2/(x × (x + 2))" -> <MathFraction num="2" den="x × (x + 2)" />
 * - "2/x(x+2)" -> <MathFraction num="2" den="x(x+2)" />
 * - "398/399" or "1/12" or "m/k" -> <MathFraction num="398" den="399" />
 * so that all fractions display with standard textbook horizontal bars.
 */
export const MathText: React.FC<{
  text: string;
  className?: string;
  fractionClassName?: string;
  barColor?: string;
}> = ({ text, className = '', fractionClassName = '', barColor = 'border-current' }) => {
  // Matches:
  // 1) num/(den with optional nested parens) e.g. 3/(2×5), 2/(x × (x + 2))
  // 2) num/x(x+k) e.g. 2/x(x+2), 1/x(x+4)
  // 3) simple num/den e.g. 1/12, 398/399, m/k
  const fracRegex =
    /(\([^()]+\)|[0-9a-zA-Z_₁₂₃ₙ]+)\s*\/\s*(\([^()]+(?:\([^()]*\)[^()]*)*\)|[a-zA-Z]\s*\([^()]+\)|[0-9a-zA-Z_₁₂₃ₙ]+)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fracRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    let rawNum = match[1].trim();
    let rawDen = match[2].trim();

    // Strip outer parentheses if the entire numerator or denominator is wrapped in (...)
    if (rawNum.startsWith('(') && rawNum.endsWith(')')) {
      const inner = rawNum.slice(1, -1);
      if (!inner.includes('(') && !inner.includes(')')) {
        rawNum = inner;
      }
    }
    if (rawDen.startsWith('(') && rawDen.endsWith(')')) {
      const inner = rawDen.slice(1, -1);
      // Only strip outer parens if parens inside are balanced
      let depth = 0;
      let balanced = true;
      for (const ch of inner) {
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth < 0) {
            balanced = false;
            break;
          }
        }
      }
      if (balanced && depth === 0) {
        rawDen = inner;
      }
    }

    parts.push(
      <MathFraction
        key={match.index}
        num={rawNum}
        den={rawDen}
        className={fractionClassName}
        barColor={barColor}
      />
    );

    lastIndex = fracRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-y-1 ${className}`}>
      {parts.map((p, idx) => (
        <React.Fragment key={idx}>{p}</React.Fragment>
      ))}
    </span>
  );
};
