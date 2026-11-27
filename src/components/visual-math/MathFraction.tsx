import React from 'react';

/**
 * Math Operator component aligned precisely with fraction division bars
 */
export const MathOp: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span
    className={`inline-flex items-center justify-center self-center align-middle mx-1 font-mono font-bold leading-none select-none ${className}`}
    style={{ verticalAlign: '-0.15em' }}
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
      className={`inline-flex flex-col items-center justify-center self-center align-middle mx-1 font-mono leading-none ${className}`}
    >
      <span className={`px-1 text-center font-bold border-b-2 ${barColor} pb-0.5 w-full text-[0.9em]`}>
        {top}
      </span>
      <span className="px-1 text-center font-bold pt-0.5 w-full text-[0.9em]">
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
    <span className={`inline-flex items-center align-middle font-mono ${className}`}>
      {hasWhole && (
        <span className={`font-black mr-1 leading-none ${wholeClassName}`}>{whole}</span>
      )}
      <MathFraction num={num} den={den} />
    </span>
  );
};
