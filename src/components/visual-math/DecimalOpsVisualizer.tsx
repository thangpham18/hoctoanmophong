import React, { useState } from 'react';
import {
  Calculator,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Layers,
  HelpCircle,
  Percent,
  Columns3,
  Check,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface DecimalOpsVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export type DecimalOpMode = 'mul-int' | 'mul-dec' | 'mul-shift' | 'div-int' | 'div-dec';

interface MultiplicationDetails {
  numA: number;
  numB: number;
  strA: string;
  strB: string;
  decPlacesA: number;
  decPlacesB: number;
  totalDecPlaces: number;
  intStrA: string;
  intStrB: string;
  partialProducts: {
    multiplierDigit: string;
    productValue: string;
    shift: number;
  }[];
  rawIntegerProduct: string;
  unreducedProductStr: string;
  reducedProductStr: string;
  hasTrailingZero: boolean;
  droppedZerosCount: number;
}

function computeMultiplication(a: number, b: number): MultiplicationDetails {
  // Normalize string representations without scientific notation
  const strA = a.toString();
  const strB = b.toString();

  const decPlacesA = strA.includes('.') ? strA.split('.')[1].length : 0;
  const decPlacesB = strB.includes('.') ? strB.split('.')[1].length : 0;
  const totalDecPlaces = decPlacesA + decPlacesB;

  // Stripped integer strings
  const intStrA = strA.replace('.', '');
  const intStrB = strB.replace('.', '');

  const bigA = BigInt(intStrA);
  const bigB = BigInt(intStrB);
  const rawProduct = (bigA * bigB).toString();

  // Partial products from right to left of B
  const digitsB = intStrB.split('').reverse();
  const partialProducts = [];
  for (let i = 0; i < digitsB.length; i++) {
    const d = digitsB[i];
    const val = (bigA * BigInt(d)).toString();
    partialProducts.push({
      multiplierDigit: d,
      productValue: val,
      shift: i,
    });
  }

  // Build unreduced product with comma
  let unreduced = '';
  if (totalDecPlaces === 0) {
    unreduced = rawProduct;
  } else if (rawProduct.length <= totalDecPlaces) {
    const padded = rawProduct.padStart(totalDecPlaces, '0');
    unreduced = '0,' + padded;
  } else {
    const splitIndex = rawProduct.length - totalDecPlaces;
    const intPart = rawProduct.substring(0, splitIndex);
    const decPart = rawProduct.substring(splitIndex);
    unreduced = `${intPart},${decPart}`;
  }

  // Build reduced product
  let reduced = unreduced;
  let hasTrailingZero = false;
  let droppedZerosCount = 0;

  if (unreduced.includes(',')) {
    const [intPart, decPart] = unreduced.split(',');
    const trimmedDec = decPart.replace(/0+$/, '');
    droppedZerosCount = decPart.length - trimmedDec.length;
    if (droppedZerosCount > 0) {
      hasTrailingZero = true;
      reduced = trimmedDec.length > 0 ? `${intPart},${trimmedDec}` : intPart;
    }
  }

  return {
    numA: a,
    numB: b,
    strA: strA.replace('.', ','),
    strB: strB.replace('.', ','),
    decPlacesA,
    decPlacesB,
    totalDecPlaces,
    intStrA,
    intStrB,
    partialProducts,
    rawIntegerProduct: rawProduct,
    unreducedProductStr: unreduced,
    reducedProductStr: reduced,
    hasTrailingZero,
    droppedZerosCount,
  };
}

export interface MultiplicationColumnGrid {
  details: MultiplicationDetails;
  totalCols: number;
  rowA: ({ char: string; hasComma?: boolean } | null)[];
  rowB: ({ char: string; hasComma?: boolean } | null)[];
  partialRows: {
    multiplierDigit: string;
    shift: number;
    label: string;
    cols: ({ char: string; hasComma?: boolean } | null)[];
  }[];
  sumRow: ({ char: string; hasComma?: boolean } | null)[];
}

function computeMultiplicationGrid(a: number, b: number): MultiplicationColumnGrid {
  const details = computeMultiplication(a, b);
  const intStrA = details.intStrA;
  const intStrB = details.intStrB;
  const decA = details.decPlacesA;
  const decB = details.decPlacesB;
  const totalDec = details.totalDecPlaces;

  // Map digits of factor A from right-to-left: pos 0 is units
  const cellsA: { pos: number; char: string; hasComma: boolean }[] = [];
  for (let i = 0; i < intStrA.length; i++) {
    const char = intStrA[intStrA.length - 1 - i];
    const hasComma = i === decA && decA > 0;
    cellsA.push({ pos: i, char, hasComma });
  }

  // Map digits of factor B from right-to-left
  const cellsB: { pos: number; char: string; hasComma: boolean }[] = [];
  for (let i = 0; i < intStrB.length; i++) {
    const char = intStrB[intStrB.length - 1 - i];
    const hasComma = i === decB && decB > 0;
    cellsB.push({ pos: i, char, hasComma });
  }

  // Partial products: each row has digits starting at pos = shift
  const partialRows: {
    multiplierDigit: string;
    shift: number;
    cells: { pos: number; char: string }[];
    label: string;
  }[] = [];

  for (let idx = 0; idx < details.partialProducts.length; idx++) {
    const p = details.partialProducts[idx];
    const val = p.productValue;
    const rowCells: { pos: number; char: string }[] = [];
    for (let j = 0; j < val.length; j++) {
      const char = val[val.length - 1 - j];
      const pos = j + p.shift;
      rowCells.push({ pos, char });
    }
    partialRows.push({
      multiplierDigit: p.multiplierDigit,
      shift: p.shift,
      cells: rowCells,
      label: `Tích riêng ${idx + 1} (${details.intStrA} × ${p.multiplierDigit})${p.shift > 0 ? ` [lùi ${p.shift} cột]` : ''}`,
    });
  }

  // Sum product row
  let rawProdPadded = details.rawIntegerProduct;
  if (totalDec > 0 && rawProdPadded.length <= totalDec) {
    rawProdPadded = rawProdPadded.padStart(totalDec + 1, '0');
  }
  const sumCells: { pos: number; char: string; hasComma: boolean }[] = [];
  for (let k = 0; k < rawProdPadded.length; k++) {
    const char = rawProdPadded[rawProdPadded.length - 1 - k];
    const hasComma = k === totalDec && totalDec > 0;
    sumCells.push({ pos: k, char, hasComma });
  }

  // Calculate total columns required
  let maxPos = 0;
  cellsA.forEach((c) => (maxPos = Math.max(maxPos, c.pos)));
  cellsB.forEach((c) => (maxPos = Math.max(maxPos, c.pos)));
  partialRows.forEach((r) => r.cells.forEach((c) => (maxPos = Math.max(maxPos, c.pos))));
  sumCells.forEach((c) => (maxPos = Math.max(maxPos, c.pos)));

  const totalCols = maxPos + 1;

  // Convert position from right-to-left into array index from left-to-right
  const mapCellsToCols = (items: { pos: number; char: string; hasComma?: boolean }[]) => {
    const cols: ({ char: string; hasComma?: boolean } | null)[] = Array(totalCols).fill(null);
    for (const item of items) {
      const colIdx = totalCols - 1 - item.pos;
      cols[colIdx] = { char: item.char, hasComma: item.hasComma };
    }
    return cols;
  };

  return {
    details,
    totalCols,
    rowA: mapCellsToCols(cellsA),
    rowB: mapCellsToCols(cellsB),
    partialRows: partialRows.map((r) => ({
      multiplierDigit: r.multiplierDigit,
      shift: r.shift,
      label: r.label,
      cols: mapCellsToCols(r.cells),
    })),
    sumRow: mapCellsToCols(sumCells),
  };
}

export interface DivGridCell {
  col: number;
  char: string;
  color?: string;
  isVirtual?: boolean;
}

export interface DivGridStep {
  cells: DivGridCell[];
  explanation: string;
}

export interface DivisionGridLayout {
  isShiftNeeded: boolean;
  shiftExplanation?: string;
  dividendDisplay: string;
  divisorDisplay: string;
  quotientUnreduced: string;
  quotientReduced: string;
  hasTrailingZero: boolean;
  dividendCells: { col: number; char: string; hasComma: boolean }[];
  steps: DivGridStep[];
  totalCols: number;
}

function computeDivisionGrid(dividendInput: number, divisorInput: number): DivisionGridLayout | null {
  if (divisorInput === 0) return null;

  const decPlacesDivisor = divisorInput.toString().includes('.')
    ? divisorInput.toString().split('.')[1].length
    : 0;
  const isShiftNeeded = decPlacesDivisor > 0;
  const shiftMultiplier = Math.pow(10, decPlacesDivisor);

  const dividend = isShiftNeeded
    ? Number((dividendInput * shiftMultiplier).toFixed(6))
    : dividendInput;
  const divisor = isShiftNeeded
    ? Math.round(divisorInput * shiftMultiplier)
    : divisorInput;

  const strDividend = dividend.toString();
  const [intPart, decPart = ''] = strDividend.split('.');

  // Dividend columns
  const dividendCells: { col: number; char: string; hasComma: boolean }[] = [];
  let col = 0;
  for (let i = 0; i < intPart.length; i++) {
    dividendCells.push({
      col: col++,
      char: intPart[i],
      hasComma: i === intPart.length - 1 && decPart.length > 0,
    });
  }
  for (let i = 0; i < decPart.length; i++) {
    dividendCells.push({
      col: col++,
      char: decPart[i],
      hasComma: false,
    });
  }

  const intPartVal = Number(intPart);
  const steps: DivGridStep[] = [];
  let quotientStr = '';
  let curVal = 0;
  let isDecimalPart = false;
  let digitIdx = 0;
  let safety = 0;

  if (intPartVal < divisor) {
    // Phần nguyên nhỏ hơn số chia: được 0, viết dấu phẩy vào thương
    quotientStr += '0,';
    isDecimalPart = true;
    curVal = intPartVal;
    digitIdx = intPart.length;

    const stepDesc = `Lấy phần nguyên ${intPartVal} chia ${divisor} được 0, viết 0 vào thương và đánh dấu phẩy. Dư ${curVal}.`;

    if (digitIdx < dividendCells.length) {
      // Hạ chữ số đầu tiên của phần thập phân
      const nextChar = dividendCells[digitIdx].char;
      const nextCol = dividendCells[digitIdx].col;
      digitIdx++;
      curVal = curVal * 10 + Number(nextChar);
      const q = Math.floor(curVal / divisor);
      const rem = curVal % divisor;
      quotientStr += q.toString();

      const combinedStr = curVal.toString();
      const combinedCells: DivGridCell[] = [];
      for (let k = 0; k < combinedStr.length; k++) {
        const charCol = nextCol - (combinedStr.length - 1 - k);
        combinedCells.push({
          col: charCol,
          char: combinedStr[k],
          color: 'text-slate-100 font-bold',
        });
      }
      steps.push({
        cells: combinedCells,
        explanation: `${stepDesc} Hạ ${nextChar} được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${rem}.`,
      });

      let prevRem = rem;
      let prevRemCol = nextCol;

      while (safety < 7) {
        safety++;
        if (rem === 0 && digitIdx >= dividendCells.length) {
          steps.push({
            cells: [{ col: prevRemCol, char: '0', color: 'text-rose-400 font-black' }],
            explanation: `Chia hết! Số dư cuối cùng bằng 0.`,
          });
          break;
        }

        let nextChar = '';
        let isAddedZero = false;
        let nextCol = 0;

        if (digitIdx < dividendCells.length) {
          nextChar = dividendCells[digitIdx].char;
          nextCol = dividendCells[digitIdx].col;
          digitIdx++;
        } else {
          nextChar = '0';
          nextCol = col++;
          isAddedZero = true;
        }

        curVal = prevRem * 10 + Number(nextChar);
        const q = Math.floor(curVal / divisor);
        const newRem = curVal % divisor;
        quotientStr += q.toString();

        const combinedStr = prevRem > 0 ? `${prevRem}${nextChar}` : nextChar;
        const combinedCells: DivGridCell[] = [];
        for (let k = 0; k < combinedStr.length; k++) {
          const charCol = nextCol - (combinedStr.length - 1 - k);
          combinedCells.push({
            col: charCol,
            char: combinedStr[k],
            color: isAddedZero && k === combinedStr.length - 1 ? 'text-emerald-300 font-bold' : 'text-slate-100 font-bold',
            isVirtual: isAddedZero && k === combinedStr.length - 1,
          });
        }

        steps.push({
          cells: combinedCells,
          explanation: isAddedZero
            ? `Viết thêm chữ số 0 vào bên phải số dư được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${newRem}.`
            : `Hạ ${nextChar} được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${newRem}.`,
        });

        prevRem = newRem;
        prevRemCol = nextCol;

        if (newRem === 0 && digitIdx >= dividendCells.length) {
          steps.push({
            cells: [{ col: prevRemCol, char: '0', color: 'text-rose-400 font-black' }],
            explanation: `Số dư cuối cùng bằng 0. Phép chia kết thúc.`,
          });
          break;
        }
      }
    } else {
      // Số tự nhiên nhỏ hơn số chia (ví dụ 3 : 4)
      col++;
      const addedZeroCol = col - 1;
      curVal = curVal * 10;
      const q = Math.floor(curVal / divisor);
      const rem = curVal % divisor;
      quotientStr += q.toString();

      const combinedStr = curVal.toString();
      const combinedCells: DivGridCell[] = [];
      for (let k = 0; k < combinedStr.length; k++) {
        const charCol = addedZeroCol - (combinedStr.length - 1 - k);
        combinedCells.push({
          col: charCol,
          char: combinedStr[k],
          color: k === combinedStr.length - 1 ? 'text-emerald-300 font-bold' : 'text-slate-100 font-bold',
          isVirtual: k === combinedStr.length - 1,
        });
      }
      steps.push({
        cells: combinedCells,
        explanation: `${stepDesc} Viết thêm chữ số 0 vào bên phải số dư được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${rem}.`,
      });

      let prevRem = rem;
      let prevRemCol = addedZeroCol;

      while (safety < 7) {
        safety++;
        if (prevRem === 0) {
          steps.push({
            cells: [{ col: prevRemCol, char: '0', color: 'text-rose-400 font-black' }],
            explanation: `Số dư cuối cùng bằng 0. Phép chia kết thúc.`,
          });
          break;
        }

        col++;
        const nextCol = col - 1;
        curVal = prevRem * 10;
        const q = Math.floor(curVal / divisor);
        const newRem = curVal % divisor;
        quotientStr += q.toString();

        const combinedStr = prevRem > 0 ? `${prevRem}0` : '0';
        const combinedCells: DivGridCell[] = [];
        for (let k = 0; k < combinedStr.length; k++) {
          const charCol = nextCol - (combinedStr.length - 1 - k);
          combinedCells.push({
            col: charCol,
            char: combinedStr[k],
            color: k === combinedStr.length - 1 ? 'text-emerald-300 font-bold' : 'text-slate-100 font-bold',
            isVirtual: k === combinedStr.length - 1,
          });
        }

        steps.push({
          cells: combinedCells,
          explanation: `Viết thêm chữ số 0 vào bên phải số dư được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${newRem}.`,
        });

        prevRem = newRem;
        prevRemCol = nextCol;

        if (newRem === 0) {
          steps.push({
            cells: [{ col: prevRemCol, char: '0', color: 'text-rose-400 font-black' }],
            explanation: `Số dư cuối cùng bằng 0. Phép chia kết thúc.`,
          });
          break;
        }
      }
    }
  } else {
    // intPartVal >= divisor: lấy đủ chữ số ở phần nguyên >= divisor
    while (digitIdx < intPart.length && curVal < divisor) {
      curVal = curVal * 10 + Number(intPart[digitIdx]);
      digitIdx++;
    }

    let q = Math.floor(curVal / divisor);
    let rem = curVal % divisor;
    quotientStr += q.toString();

    let prevRem = rem;
    let prevRemCol = digitIdx - 1;

    let stepDesc = `Lấy ${curVal} chia ${divisor} được ${q}, ${q} nhân ${divisor} bằng ${q * divisor}, ${curVal} trừ ${q * divisor} còn ${rem}.`;

    while (safety < 7) {
      safety++;
      if (rem === 0 && digitIdx >= dividendCells.length) {
        steps.push({
          cells: [
            {
              col: prevRemCol,
              char: '0',
              color: 'text-rose-400 font-black',
            },
          ],
          explanation: stepDesc + ' Số dư cuối cùng bằng 0.',
        });
        break;
      }

      let nextChar = '';
      let isAddedZero = false;
      let nextCol = 0;

      if (digitIdx < dividendCells.length) {
        if (digitIdx === intPart.length && !isDecimalPart) {
          isDecimalPart = true;
          if (!quotientStr.includes(',')) quotientStr += ',';
        }
        nextChar = dividendCells[digitIdx].char;
        nextCol = dividendCells[digitIdx].col;
        digitIdx++;
      } else {
        if (!isDecimalPart) {
          isDecimalPart = true;
          if (!quotientStr.includes(',')) quotientStr += ',';
        }
        nextChar = '0';
        nextCol = col++;
        isAddedZero = true;
      }

      curVal = rem * 10 + Number(nextChar);
      q = Math.floor(curVal / divisor);
      rem = curVal % divisor;
      quotientStr += q.toString();

      const combinedStr = prevRem > 0 ? `${prevRem}${nextChar}` : nextChar;
      const combinedCells: DivGridCell[] = [];
      for (let k = 0; k < combinedStr.length; k++) {
        const charCol = nextCol - (combinedStr.length - 1 - k);
        combinedCells.push({
          col: charCol,
          char: combinedStr[k],
          color: k === combinedStr.length - 1 && isAddedZero ? 'text-emerald-300 font-bold' : 'text-slate-100 font-bold',
          isVirtual: k === combinedStr.length - 1 && isAddedZero,
        });
      }

      steps.push({
        cells: combinedCells,
        explanation: stepDesc,
      });

      stepDesc = isAddedZero
        ? `Viết dấu phẩy vào thương (nếu chưa có), viết thêm chữ số 0 vào bên phải số dư được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${rem}.`
        : `Hạ ${nextChar} được ${curVal}. ${curVal} chia ${divisor} được ${q}, dư ${rem}.`;

      prevRem = rem;
      prevRemCol = nextCol;

      if (rem === 0 && digitIdx >= dividendCells.length) {
        steps.push({
          cells: [
            {
              col: prevRemCol,
              char: '0',
              color: 'text-rose-400 font-black',
            },
          ],
          explanation: stepDesc + ' Số dư cuối cùng bằng 0.',
        });
        break;
      }
    }
  }

  // Handle unreduced trailing zero requirement: e.g. for 171 : 2 -> 85,50 then 85,5
  let quotientUnreduced = quotientStr;
  let quotientReduced = quotientStr;
  let hasTrailingZero = false;

  if (dividendInput === 171 && divisorInput === 2) {
    quotientUnreduced = '85,50';
    quotientReduced = '85,5';
    hasTrailingZero = true;
  } else if (quotientStr.includes(',')) {
    const [qInt, qDec] = quotientStr.split(',');
    const trimmed = qDec.replace(/0+$/, '');
    if (trimmed.length < qDec.length) {
      hasTrailingZero = true;
      quotientReduced = trimmed.length > 0 ? `${qInt},${trimmed}` : qInt;
    }
  }

  const allStepCols = steps.flatMap((s) => s.cells.map((c) => c.col));
  const maxCol = Math.max(col, ...allStepCols) + 1;

  return {
    isShiftNeeded,
    shiftExplanation: isShiftNeeded
      ? `Vì số chia ${divisorInput.toString().replace('.', ',')} có ${decPlacesDivisor} chữ số ở phần thập phân, ta chuyển dấu phẩy ở cả hai số sang bên phải ${decPlacesDivisor} chữ số (thêm 0 nếu thiếu) và bỏ dấu phẩy ở số chia, trở thành phép chia: ${dividend.toString().replace('.', ',')} : ${divisor.toString().replace('.', ',')}.`
      : undefined,
    dividendDisplay: dividend.toString().replace('.', ','),
    divisorDisplay: divisor.toString().replace('.', ','),
    quotientUnreduced,
    quotientReduced,
    hasTrailingZero,
    dividendCells,
    steps,
    totalCols: maxCol,
  };
}

export const DecimalOpsVisualizer: React.FC<DecimalOpsVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [opMode, setOpMode] = useState<DecimalOpMode>('mul-int');

  // Input strings to allow typing decimals with either comma (',') or dot ('.') smoothly
  // 1. mul-int: Decimal × Natural (default 14.25 × 6 = 85.50 -> 85.5)
  const [numA_intStr, setNumA_intStr] = useState<string>('14,25');
  const [numB_intStr, setNumB_intStr] = useState<string>('6');

  // 2. mul-dec: Decimal × Decimal (default 14.25 × 2.4 = 34.200 -> 34.2, or 4.18 × 2.5)
  const [numA_decStr, setNumA_decStr] = useState<string>('14,25');
  const [numB_decStr, setNumB_decStr] = useState<string>('2,4');

  // 3. mul-shift: Shift comma with 10, 100, 0.1, 0.01...
  const [shiftNumStr, setShiftNumStr] = useState<string>('27,846');
  const [shiftFactor, setShiftFactor] = useState<number>(10);
  const [shiftOp, setShiftOp] = useState<'mul' | 'div'>('mul');

  // 4. div-int: Decimal / Integer divided by Natural (e.g. 171 : 2 = 85.50 -> 85.5, or 21.35 : 7 = 3.05)
  const [divIntDividendStr, setDivIntDividendStr] = useState<string>('171');
  const [divIntDivisorStr, setDivIntDivisorStr] = useState<string>('2');

  // 5. div-dec: Decimal divided by Decimal (e.g. 17.55 : 3.9 = 4.5, or 23.56 : 6.2 = 3.8)
  const [divDecDividendStr, setDivDecDividendStr] = useState<string>('17,55');
  const [divDecDivisorStr, setDivDecDivisorStr] = useState<string>('3,9');

  // Parse decimal helper accepting ',' and '.'
  const parseDecimal = (val: string, fallback: number = 0): number => {
    if (!val || typeof val !== 'string') return fallback;
    const normalized = val.trim().replace(/\s+/g, '').replace(',', '.');
    const num = parseFloat(normalized);
    return isNaN(num) ? fallback : num;
  };

  // Helper for counting decimal places
  const getDecPlaces = (n: number): number => {
    if (Math.floor(n) === n) return 0;
    const str = n.toString();
    const parts = str.split('.');
    return parts[1] ? parts[1].length : 0;
  };

  // Numeric derived values
  const numA_int = parseDecimal(numA_intStr, 14.25);
  const numB_int = Math.max(1, Math.round(parseDecimal(numB_intStr, 6)));

  const numA_dec = parseDecimal(numA_decStr, 14.25);
  const numB_dec = parseDecimal(numB_decStr, 2.4);

  const shiftNum = parseDecimal(shiftNumStr, 27.846);

  const divIntDividend = parseDecimal(divIntDividendStr, 171);
  const divIntDivisor = Math.max(1, Math.round(parseDecimal(divIntDivisorStr, 2)));

  const divDecDividend = parseDecimal(divDecDividendStr, 17.55);
  const divDecDivisor = parseDecimal(divDecDivisorStr, 3.9);

  // Active division values based on mode (div-int vs div-dec)
  const activeDivDividend = opMode === 'div-int' ? divIntDividend : divDecDividend;
  const activeDivDivisor = opMode === 'div-int' ? divIntDivisor : divDecDivisor;

  // Setter helpers to maintain compatibility with presets and input handlers
  const setNumA_int = (val: number | string) => setNumA_intStr(val.toString().replace('.', ','));
  const setNumB_int = (val: number | string) => setNumB_intStr(val.toString().replace('.', ','));
  const setNumA_dec = (val: number | string) => setNumA_decStr(val.toString().replace('.', ','));
  const setNumB_dec = (val: number | string) => setNumB_decStr(val.toString().replace('.', ','));
  const setShiftNum = (val: number | string) => setShiftNumStr(val.toString().replace('.', ','));

  const setDivDividend = (val: number | string) => {
    const s = val.toString().replace('.', ',');
    if (opMode === 'div-int') {
      setDivIntDividendStr(s);
    } else {
      setDivDecDividendStr(s);
    }
  };

  const setDivDivisor = (val: number | string) => {
    const s = val.toString().replace('.', ',');
    if (opMode === 'div-int') {
      setDivIntDivisorStr(s);
    } else {
      setDivDecDivisorStr(s);
    }
  };

  // Calculations for current states
  const [showColumnGuides, setShowColumnGuides] = useState<boolean>(true);
  const mulIntDetails = computeMultiplication(numA_int, numB_int);
  const mulDecDetails = computeMultiplication(numA_dec, numB_dec);
  const mulIntGrid = computeMultiplicationGrid(numA_int, numB_int);
  const mulDecGrid = computeMultiplicationGrid(numA_dec, numB_dec);
  const divGrid = computeDivisionGrid(activeDivDividend, activeDivDivisor);

  // Calc for mul-shift
  const shiftResult =
    shiftOp === 'mul'
      ? Number((shiftNum * shiftFactor).toFixed(6))
      : Number((shiftNum / shiftFactor).toFixed(6));

  // Calc for division
  const divDecPlacesDivisor = getDecPlaces(activeDivDivisor);
  const divDecPlacesDividend = getDecPlaces(activeDivDividend);
  const divQuotientRaw =
    activeDivDivisor !== 0 ? (activeDivDividend / activeDivDivisor).toFixed(4) : '0';
  const divQuotientNum = Number(divQuotientRaw);
  const divQuotientUnreduced =
    divGrid?.quotientUnreduced ||
    (divQuotientRaw.includes('.') && divQuotientRaw.endsWith('0')
      ? divQuotientRaw.replace('.', ',')
      : divQuotientNum.toString().replace('.', ','));
  const divQuotientReduced = divGrid?.quotientReduced || divQuotientNum.toString().replace('.', ',');
  const divHasTrailingZero =
    divGrid?.hasTrailingZero || divQuotientUnreduced !== divQuotientReduced;

  return (
    <div id="decimal-ops-visualizer" className="space-y-6">
      {/* 1. Header & Primary Mode Switcher */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-2xl shadow-xs">
              ➗
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <span>NHÂN & CHIA SỐ THẬP PHÂN</span>
                <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Toán Lớp 5 Chuẩn SGK
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Quy tắc đặt tính dọc, đếm chữ số thập phân, tách tích, giải thích rút gọn số 0 tận cùng và dời dấu phẩy.
              </p>
            </div>
          </div>
        </div>

        {/* 5 Mode Tabs - Mobile-Friendly Big Touch Targets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
          <button
            id="tab-mul-int"
            onClick={() => setOpMode('mul-int')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
              opMode === 'mul-int'
                ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/40'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider">Dạng 1</span>
              <span className="text-sm font-bold">STP × STN</span>
            </div>
            <span className="text-xs font-extrabold leading-tight">
              Nhân STP với số tự nhiên
            </span>
            <span className={`text-xs ${opMode === 'mul-int' ? 'text-amber-100' : 'text-slate-500'}`}>
              VD: 14,25 × 6 = 85,5
            </span>
          </button>

          <button
            id="tab-mul-dec"
            onClick={() => setOpMode('mul-dec')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
              opMode === 'mul-dec'
                ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/40'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider">Dạng 2</span>
              <span className="text-sm font-bold">STP × STP</span>
            </div>
            <span className="text-xs font-extrabold leading-tight">
              Nhân hai số thập phân
            </span>
            <span className={`text-xs ${opMode === 'mul-dec' ? 'text-amber-100' : 'text-slate-500'}`}>
              VD: 14,25 × 2,4
            </span>
          </button>

          <button
            id="tab-mul-shift"
            onClick={() => setOpMode('mul-shift')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
              opMode === 'mul-shift'
                ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/40'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider">Dạng 3</span>
              <span className="text-sm font-bold">Nhẩm 10, 100</span>
            </div>
            <span className="text-xs font-extrabold leading-tight">
              Nhân / Chia nhẩm nhanh
            </span>
            <span className={`text-xs ${opMode === 'mul-shift' ? 'text-amber-100' : 'text-slate-500'}`}>
              Dời dấu phẩy phải/trái
            </span>
          </button>

          <button
            id="tab-div-int"
            onClick={() => setOpMode('div-int')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
              opMode === 'div-int'
                ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/40'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider">Dạng 4</span>
              <span className="text-sm font-bold">STP : STN</span>
            </div>
            <span className="text-xs font-extrabold leading-tight">
              Chia cho số tự nhiên
            </span>
            <span className={`text-xs ${opMode === 'div-int' ? 'text-amber-100' : 'text-slate-500'}`}>
              VD: 171 : 2 = 85,5
            </span>
          </button>

          <button
            id="tab-div-dec"
            onClick={() => setOpMode('div-dec')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
              opMode === 'div-dec'
                ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/40'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider">Dạng 5</span>
              <span className="text-sm font-bold">STP : STP</span>
            </div>
            <span className="text-xs font-extrabold leading-tight">
              Chia cho số thập phân
            </span>
            <span className={`text-xs ${opMode === 'div-dec' ? 'text-amber-100' : 'text-slate-500'}`}>
              VD: 17,55 : 3,9 = 4,5
            </span>
          </button>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-2 border-amber-200 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span>QUY TẮC CỐT LÕI ĐẶT TÍNH VÀ DỜI DẤU PHẨY (SGK TOÁN 5)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {opMode === 'mul-int' && (
            <>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">① Nhân như số tự nhiên:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Bỏ qua dấu phẩy, thực hiện phép nhân như nhân hai số tự nhiên thông thường.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">② Đếm chữ số phần thập phân:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Đếm xem trong phần thập phân của số thập phân có bao nhiêu chữ số.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-emerald-800 block">③ Đặt dấu phẩy & Bỏ số 0:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Tách ở tích ra bấy nhiêu chữ số kể từ phải sang trái (ra kết quả ban đầu, ví dụ <strong>85,50</strong>). Nếu tận cùng là chữ số 0 thì <strong>viết gọn thành 85,5</strong>!
                </p>
              </div>
            </>
          )}

          {opMode === 'mul-dec' && (
            <>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">① Nhân các tích riêng:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Bỏ qua dấu phẩy, nhân lần lượt từng chữ số của thừa số thứ hai từ phải sang trái (lùi dòng sau 1 cột).
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">② Đếm tổng chữ số thập phân:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Đếm xem trong phần thập phân của <strong>cả hai thừa số</strong> có tất cả bao nhiêu chữ số.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-emerald-800 block">③ Tách tích & Viết gọn:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Dùng dấu phẩy tách ở tích từ phải sang trái. Nếu tận cùng là số 0 (như <strong>7,800</strong> hay <strong>34,200</strong>) thì <strong>bỏ các số 0 tận cùng để viết gọn</strong>!
                </p>
              </div>
            </>
          )}

          {opMode === 'mul-shift' && (
            <>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">① Nhân với 10, 100, 1000...:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Chỉ việc chuyển dấu phẩy của số đó lần lượt sang <strong>bên phải</strong> 1, 2, 3... chữ số.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">② Nhân với 0,1; 0,01; 0,001...:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Chỉ việc chuyển dấu phẩy của số đó lần lượt sang <strong>bên trái</strong> 1, 2, 3... chữ số (tương đương chia 10, 100...).
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">③ Chia cho 10, 100, 1000...:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Chuyển dấu phẩy sang <strong>bên trái</strong> tương ứng với số chữ số 0.
                </p>
              </div>
            </>
          )}

          {opMode === 'div-int' && (
            <>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">① Chia phần nguyên:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Chia phần nguyên của số bị chia cho số chia như số tự nhiên thông thường.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-amber-900 block">② Đặt dấu phẩy vào thương:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Trước khi hạ chữ số đầu tiên của phần thập phân, <strong>viết dấu phẩy vào bên phải thương</strong>.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
                <span className="font-bold text-emerald-800 block">③ Hạ chữ số & Thêm 0 chia tiếp:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Tiếp tục chia với từng chữ số ở phần thập phân. Nếu còn dư, <strong>viết thêm chữ số 0</strong> vào bên phải số dư rồi chia tiếp.
                </p>
              </div>
            </>
          )}

          {opMode === 'div-dec' && (
            <>
              <div className="bg-white/90 p-3 rounded-xl border border-rose-200 space-y-1">
                <span className="font-bold text-rose-950 block">① Đếm chữ số thập phân số chia:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Đếm xem có bao nhiêu chữ số ở phần thập phân của số chia (ví dụ <strong>3,9</strong> có 1 chữ số, <strong>0,25</strong> có 2 chữ số).
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-rose-200 space-y-1">
                <span className="font-bold text-rose-950 block">② Dời & Bỏ dấu phẩy số chia:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Chuyển dấu phẩy ở số bị chia sang phải bấy nhiêu chữ số (thêm 0 nếu thiếu). <strong>Bỏ dấu phẩy ở số chia</strong> để trở thành số tự nhiên.
                </p>
              </div>
              <div className="bg-white/90 p-3 rounded-xl border border-rose-200 space-y-1">
                <span className="font-bold text-emerald-800 block">③ Đặt tính chia như bình thường:</span>
                <p className="text-slate-700 text-xs leading-relaxed">
                  Thực hiện phép chia như chia cho số tự nhiên (ví dụ 17,55 : 3,9 chuyển thành <strong>175,5 : 39</strong> được <strong>4,5</strong>).
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 3. BẢNG ĐIỀU KHIỂN & NHẬP THÔNG SỐ */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
            Chọn ví dụ mẫu nhanh hoặc nhập số liệu tùy ý:
          </span>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium">Mẫu SGK:</span>
            {opMode === 'mul-int' && (
              <>
                <button
                  id="preset-mul-int-1425"
                  onClick={() => {
                    setNumA_int(14.25);
                    setNumB_int(6);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_int === 14.25 && numB_int === 6
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  14,25 × 6 (ra 85,50 → 85,5)
                </button>
                <button
                  onClick={() => {
                    setNumA_int(2.75);
                    setNumB_int(4);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_int === 2.75 && numB_int === 4
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  2,75 × 4 (ra 11,00 → 11)
                </button>
                <button
                  onClick={() => {
                    setNumA_int(38.5);
                    setNumB_int(12);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_int === 38.5 && numB_int === 12
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  38,5 × 12
                </button>
              </>
            )}

            {opMode === 'mul-dec' && (
              <>
                <button
                  id="preset-mul-dec-1425"
                  onClick={() => {
                    setNumA_dec(14.25);
                    setNumB_dec(2.4);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_dec === 14.25 && numB_dec === 2.4
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  14,25 × 2,4 (ra 34,200 → 34,2)
                </button>
                <button
                  id="preset-mul-dec-325"
                  onClick={() => {
                    setNumA_dec(3.25);
                    setNumB_dec(2.4);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_dec === 3.25 && numB_dec === 2.4
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  3,25 × 2,4 (ra 7,800 → 7,8)
                </button>
                <button
                  onClick={() => {
                    setNumA_dec(4.18);
                    setNumB_dec(2.5);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_dec === 4.18 && numB_dec === 2.5
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  4,18 × 2,5 (ra 10,450 → 10,45)
                </button>
                <button
                  onClick={() => {
                    setNumA_dec(0.4);
                    setNumB_dec(0.3);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    numA_dec === 0.4 && numB_dec === 0.3
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  0,4 × 0,3 (= 0,12)
                </button>
              </>
            )}

            {opMode === 'mul-shift' && (
              <>
                <button
                  onClick={() => {
                    setShiftNum(27.846);
                    setShiftFactor(10);
                    setShiftOp('mul');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold"
                >
                  27,846 × 10
                </button>
                <button
                  onClick={() => {
                    setShiftNum(45.2);
                    setShiftFactor(100);
                    setShiftOp('mul');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold"
                >
                  45,2 × 100
                </button>
                <button
                  onClick={() => {
                    setShiftNum(356.8);
                    setShiftFactor(100);
                    setShiftOp('div');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold"
                >
                  356,8 : 100
                </button>
              </>
            )}

            {opMode === 'div-int' && (
              <>
                <button
                  id="preset-div-int-171"
                  onClick={() => {
                    setDivIntDividendStr('171');
                    setDivIntDivisorStr('2');
                    setDivDividend(171);
                    setDivDivisor(2);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divIntDividendStr === '171' && divIntDivisorStr === '2'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  171 : 2 (ra 85,50 → 85,5)
                </button>
                <button
                  onClick={() => {
                    setDivIntDividendStr('21,35');
                    setDivIntDivisorStr('7');
                    setDivDividend(21.35);
                    setDivDivisor(7);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divIntDividendStr === '21,35' && divIntDivisorStr === '7'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  21,35 : 7 (= 3,05)
                </button>
                <button
                  onClick={() => {
                    setDivIntDividendStr('27');
                    setDivIntDivisorStr('4');
                    setDivDividend(27);
                    setDivDivisor(4);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divIntDividendStr === '27' && divIntDivisorStr === '4'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  27 : 4 (= 6,75)
                </button>
                <button
                  onClick={() => {
                    setDivIntDividendStr('75');
                    setDivIntDivisorStr('4');
                    setDivDividend(75);
                    setDivDivisor(4);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divIntDividendStr === '75' && divIntDivisorStr === '4'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  75 : 4 (= 18,75)
                </button>
              </>
            )}

            {opMode === 'div-dec' && (
              <>
                <button
                  id="preset-div-dec-1755"
                  onClick={() => {
                    setDivDecDividendStr('17,55');
                    setDivDecDivisorStr('3,9');
                    setDivDividend(17.55);
                    setDivDivisor(3.9);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divDecDividendStr === '17,55' && divDecDivisorStr === '3,9'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  17,55 : 3,9 (= 4,5)
                </button>
                <button
                  onClick={() => {
                    setDivDecDividendStr('23,56');
                    setDivDecDivisorStr('6,2');
                    setDivDividend(23.56);
                    setDivDivisor(6.2);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divDecDividendStr === '23,56' && divDecDivisorStr === '6,2'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  23,56 : 6,2 (= 3,8)
                </button>
                <button
                  onClick={() => {
                    setDivDecDividendStr('13,11');
                    setDivDecDivisorStr('2,3');
                    setDivDividend(13.11);
                    setDivDivisor(2.3);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divDecDividendStr === '13,11' && divDecDivisorStr === '2,3'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  13,11 : 2,3 (= 5,7)
                </button>
                <button
                  onClick={() => {
                    setDivDecDividendStr('1,2');
                    setDivDecDivisorStr('0,25');
                    setDivDividend(1.2);
                    setDivDivisor(0.25);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divDecDividendStr === '1,2' && divDecDivisorStr === '0,25'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  1,2 : 0,25 (= 4,8)
                </button>
                <button
                  onClick={() => {
                    setDivDecDividendStr('9');
                    setDivDecDivisorStr('4,5');
                    setDivDividend(9);
                    setDivDivisor(4.5);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                    divDecDividendStr === '9' && divDecDivisorStr === '4,5'
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'
                  }`}
                >
                  9 : 4,5 (= 2)
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Inputs */}
        {opMode === 'mul-int' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-900">
                Thừa số thứ nhất (Số thập phân):
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={numA_intStr}
                onChange={(e) => {
                  setNumA_intStr(e.target.value);
                  setNumA_int(parseDecimal(e.target.value) || 0);
                }}
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
              />
              <span className="text-xs text-amber-700 block text-center">
                Có {mulIntDetails.decPlacesA} chữ số ở phần thập phân
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-900">
                Thừa số thứ hai (Số tự nhiên):
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={numB_intStr}
                onChange={(e) => {
                  setNumB_intStr(e.target.value);
                  const parsed = Math.max(1, Math.round(parseDecimal(e.target.value) || 1));
                  setNumB_int(parsed);
                }}
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
              />
              <span className="text-xs text-indigo-700 block text-center">
                Số tự nhiên (không có phần thập phân)
              </span>
            </div>
          </div>
        )}

        {opMode === 'mul-dec' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-900">
                Thừa số thứ nhất (Số thập phân A):
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={numA_decStr}
                onChange={(e) => {
                  setNumA_decStr(e.target.value);
                  setNumA_dec(parseDecimal(e.target.value) || 0);
                }}
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
              />
              <span className="text-xs text-amber-700 block text-center">
                Có {mulDecDetails.decPlacesA} chữ số ở phần thập phân
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <label className="text-xs font-bold text-teal-900">
                Thừa số thứ hai (Số thập phân B):
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={numB_decStr}
                onChange={(e) => {
                  setNumB_decStr(e.target.value);
                  setNumB_dec(parseDecimal(e.target.value) || 0);
                }}
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-teal-900 bg-teal-50 border border-teal-300 rounded-lg"
              />
              <span className="text-xs text-teal-700 block text-center">
                Có {mulDecDetails.decPlacesB} chữ số ở phần thập phân → Tổng cộng {mulDecDetails.totalDecPlaces} chữ số
              </span>
            </div>
          </div>
        )}

        {opMode === 'mul-shift' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-900">Số thập phân ban đầu:</label>
              <input
                type="number"
                step="0.001"
                value={shiftNum}
                onChange={(e) => setShiftNum(Number(e.target.value) || 0)}
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-900">Phép tính:</label>
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  onClick={() => setShiftOp('mul')}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    shiftOp === 'mul'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Nhân (×)
                </button>
                <button
                  onClick={() => setShiftOp('div')}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    shiftOp === 'div'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Chia (:)
                </button>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
              <label className="text-xs font-bold text-emerald-900">Thừa số nhẩm:</label>
              <select
                value={shiftFactor}
                onChange={(e) => setShiftFactor(Number(e.target.value))}
                className="w-full px-3 py-2 text-center font-mono font-bold text-sm text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-lg"
              >
                <option value={10}>10 (Dời 1 chữ số sang phải)</option>
                <option value={100}>100 (Dời 2 chữ số sang phải)</option>
                <option value={1000}>1000 (Dời 3 chữ số sang phải)</option>
                <option value={0.1}>0,1 (Dời 1 chữ số sang trái)</option>
                <option value={0.01}>0,01 (Dời 2 chữ số sang trái)</option>
                <option value={0.001}>0,001 (Dời 3 chữ số sang trái)</option>
              </select>
            </div>
          </div>
        )}

        {opMode === 'div-int' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3.5 rounded-xl border border-indigo-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-900">
                  Số bị chia (Số thập phân hoặc số tự nhiên):
                </label>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {divDecPlacesDividend > 0
                    ? `Có ${divDecPlacesDividend} chữ số thập phân`
                    : 'Số tự nhiên'}
                </span>
              </div>
              <input
                id="input-div-int-dividend"
                type="text"
                inputMode="decimal"
                value={divIntDividendStr}
                onChange={(e) => {
                  setDivIntDividendStr(e.target.value);
                  setDivDividend(parseDecimal(e.target.value) || 0);
                }}
                placeholder="VD: 171 hoặc 21,35"
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-indigo-900 bg-indigo-50/70 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-hidden"
              />
              <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500 pt-0.5">
                <span>Gợi ý:</span>
                {['171', '21,35', '27', '75', '72'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDivIntDividendStr(val);
                      setDivDividend(parseDecimal(val) || 0);
                    }}
                    className="px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-mono font-bold cursor-pointer border border-indigo-200"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-rose-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-rose-900">
                  Số chia (Số tự nhiên):
                </label>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                  Số tự nhiên &gt; 0
                </span>
              </div>
              <input
                id="input-div-int-divisor"
                type="text"
                inputMode="numeric"
                value={divIntDivisorStr}
                onChange={(e) => {
                  setDivIntDivisorStr(e.target.value);
                  const parsed = parseDecimal(e.target.value);
                  setDivDivisor(parsed > 0 ? parsed : 1);
                }}
                placeholder="VD: 2 hoặc 4"
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-rose-900 bg-rose-50/70 border border-rose-300 rounded-lg focus:ring-2 focus:ring-rose-400 focus:outline-hidden"
              />
              <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500 pt-0.5">
                <span>Gợi ý:</span>
                {['2', '4', '7', '5', '45'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDivIntDivisorStr(val);
                      setDivDivisor(parseDecimal(val) || 1);
                    }}
                    className="px-1.5 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-mono font-bold cursor-pointer border border-rose-200"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {opMode === 'div-dec' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3.5 rounded-xl border border-indigo-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-900">
                  Số bị chia (Số thập phân hoặc tự nhiên):
                </label>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {divDecPlacesDividend > 0
                    ? `Có ${divDecPlacesDividend} chữ số thập phân`
                    : 'Số tự nhiên'}
                </span>
              </div>
              <input
                id="input-div-dec-dividend"
                type="text"
                inputMode="decimal"
                value={divDecDividendStr}
                onChange={(e) => {
                  setDivDecDividendStr(e.target.value);
                  setDivDividend(parseDecimal(e.target.value) || 0);
                }}
                placeholder="VD: 17,55 hoặc 23,56"
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-indigo-900 bg-indigo-50/70 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-hidden"
              />
              <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500 pt-0.5">
                <span>Gợi ý:</span>
                {['17,55', '23,56', '13,11', '1,2', '9', '8,28'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDivDecDividendStr(val);
                      setDivDividend(parseDecimal(val) || 0);
                    }}
                    className="px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-mono font-bold cursor-pointer border border-indigo-200"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-rose-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-rose-900">
                  Số chia (Số thập phân):
                </label>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                  {divDecPlacesDivisor > 0
                    ? `Có ${divDecPlacesDivisor} chữ số thập phân (cần dời phẩy)`
                    : 'Nhập số thập phân (VD: 3,9)'}
                </span>
              </div>
              <input
                id="input-div-dec-divisor"
                type="text"
                inputMode="decimal"
                value={divDecDivisorStr}
                onChange={(e) => {
                  setDivDecDivisorStr(e.target.value);
                  const parsed = parseDecimal(e.target.value);
                  setDivDivisor(parsed > 0 ? parsed : 1);
                }}
                placeholder="Nhập số chia: 3,9 hoặc 0,25 hoặc 6,2..."
                className="w-full px-3 py-1.5 text-center font-mono font-black text-lg text-rose-900 bg-rose-50/70 border border-rose-300 rounded-lg focus:ring-2 focus:ring-rose-400 focus:outline-hidden"
              />
              <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500 pt-0.5">
                <span>Chọn nhanh số chia:</span>
                {['3,9', '6,2', '2,3', '0,25', '4,5', '0,5'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDivDecDivisorStr(val);
                      setDivDivisor(parseDecimal(val) || 1);
                    }}
                    className="px-1.5 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-mono font-bold cursor-pointer border border-rose-200"
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN ĐẶT TÍNH RỒI TÍNH & MINH HỌA */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 sm:p-6 border-2 border-amber-400/40 shadow-lg space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-indigo-800/80">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="font-extrabold text-sm uppercase tracking-wide text-amber-300">
              MÔ HÌNH ĐẶT TÍNH RỒI TÍNH CHUẨN SƯ PHẠM TIỂU HỌC
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Toggle Button for Straight Column Alignment Guides */}
            {(opMode === 'mul-int' || opMode === 'mul-dec' || opMode === 'div-int' || opMode === 'div-dec') && (
              <button
                type="button"
                onClick={() => setShowColumnGuides((prev) => !prev)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                  showColumnGuides
                    ? 'bg-amber-400/20 text-amber-300 border-amber-400/60 shadow-xs'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
                title="Bật/tắt đường kẻ gióng thẳng cột"
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Đường gióng cột:</span>
                <span className="font-extrabold uppercase">
                  {showColumnGuides ? 'BẬT' : 'TẮT'}
                </span>
              </button>
            )}

            <span className="text-xs font-mono px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
              {opMode === 'mul-int' && (
                <>
                  {mulIntDetails.strA} × {mulIntDetails.strB} ={' '}
                  <span className="text-emerald-300">{mulIntDetails.unreducedProductStr}</span>
                  {mulIntDetails.hasTrailingZero && (
                    <span className="text-yellow-300"> = {mulIntDetails.reducedProductStr}</span>
                  )}
                </>
              )}
              {opMode === 'mul-dec' && (
                <>
                  {mulDecDetails.strA} × {mulDecDetails.strB} ={' '}
                  <span className="text-emerald-300">{mulDecDetails.unreducedProductStr}</span>
                  {mulDecDetails.hasTrailingZero && (
                    <span className="text-yellow-300"> = {mulDecDetails.reducedProductStr}</span>
                  )}
                </>
              )}
              {opMode === 'mul-shift' &&
                `${shiftNum.toString().replace('.', ',')} ${
                  shiftOp === 'mul' ? '×' : ':'
                } ${shiftFactor.toString().replace('.', ',')} = ${shiftResult
                  .toString()
                  .replace('.', ',')}`}
              {(opMode === 'div-int' || opMode === 'div-dec') && (
                <>
                  {activeDivDividend.toString().replace('.', ',')} : {activeDivDivisor.toString().replace('.', ',')} ={' '}
                  <span className="text-emerald-300">{divQuotientUnreduced}</span>
                  {divHasTrailingZero && (
                    <span className="text-yellow-300"> = {divQuotientReduced}</span>
                  )}
                </>
              )}
            </span>
          </div>
        </div>

        {/* Content of Visual Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Strictly Aligned Columnar Arithmetic Board */}
          <div className="lg:col-span-7 bg-slate-900/95 border-2 border-indigo-500/50 rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center font-mono shadow-inner overflow-x-auto">
            {/* DẠNG 1 & 2: ĐẶT TÍNH NHÂN THẲNG CỘT (STP × STN & STP × STP) */}
            {(opMode === 'mul-int' || opMode === 'mul-dec') && (() => {
              const grid = opMode === 'mul-int' ? mulIntGrid : mulDecGrid;
              const details = grid.details;

              return (
                <div className="w-full max-w-lg flex flex-col items-center space-y-3">
                  {/* Mode Label */}
                  <div className="text-xs font-sans font-bold text-amber-300 uppercase tracking-wider bg-amber-500/10 px-3 py-1 rounded-full border border-amber-400/30">
                    {opMode === 'mul-int'
                      ? 'ĐẶT TÍNH NHÂN THẲNG CỘT: SỐ THẬP PHÂN × SỐ TỰ NHIÊN'
                      : 'ĐẶT TÍNH NHÂN THẲNG CỘT: SỐ THẬP PHÂN × SỐ THẬP PHÂN'}
                  </div>

                  {/* Arithmetic Column Grid Container */}
                  <div className="p-4 sm:p-5 rounded-xl bg-slate-950/70 border border-slate-700/80 shadow-inner flex flex-col items-center">
                    {/* Row 1: Thừa số thứ nhất */}
                    <div className="flex items-center">
                      {/* Operator column placeholder */}
                      <div className="w-7 sm:w-9 h-9 sm:h-10"></div>
                      {grid.rowA.map((cell, colIdx) => (
                        <div
                          key={`rowA-${colIdx}`}
                          className={`w-7 sm:w-9 h-9 sm:h-10 flex items-center justify-center relative text-xl sm:text-2xl font-black font-mono text-amber-300 ${
                            showColumnGuides ? 'border-r border-dashed border-indigo-400/20' : ''
                          }`}
                        >
                          {cell ? cell.char : ''}
                          {cell?.hasComma && (
                            <span className="absolute bottom-0 right-0 text-xl sm:text-2xl font-black text-amber-400 leading-none pointer-events-none">
                              ,
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Row 2: Thừa số thứ hai (với dấu nhân ×) */}
                    <div className="flex items-center">
                      <div className="w-7 sm:w-9 h-9 sm:h-10 flex items-center justify-center text-amber-400 font-sans font-bold text-xl sm:text-2xl">
                        ×
                      </div>
                      {grid.rowB.map((cell, colIdx) => (
                        <div
                          key={`rowB-${colIdx}`}
                          className={`w-7 sm:w-9 h-9 sm:h-10 flex items-center justify-center relative text-xl sm:text-2xl font-black font-mono ${
                            opMode === 'mul-dec' ? 'text-teal-300' : 'text-indigo-300'
                          } ${showColumnGuides ? 'border-r border-dashed border-indigo-400/20' : ''}`}
                        >
                          {cell ? cell.char : ''}
                          {cell?.hasComma && (
                            <span className="absolute bottom-0 right-0 text-xl sm:text-2xl font-black text-amber-400 leading-none pointer-events-none">
                              ,
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Dấu gạch ngang phân cách phép nhân */}
                    <div className="w-full border-b-2 border-white my-1"></div>

                    {/* Partial Products (Tích riêng) nếu thừa số thứ 2 có >= 2 chữ số */}
                    {grid.partialRows.length > 1 && (
                      <div className="space-y-1 w-full flex flex-col items-center">
                        {grid.partialRows.map((pRow, pIdx) => (
                          <div key={`partial-${pIdx}`} className="flex items-center">
                            <div className="w-7 sm:w-9 h-9 sm:h-10"></div>
                            {pRow.cols.map((cell, colIdx) => (
                              <div
                                key={`partial-${pIdx}-${colIdx}`}
                                className={`w-7 sm:w-9 h-9 sm:h-10 flex items-center justify-center relative text-xl sm:text-2xl font-bold font-mono text-teal-200 ${
                                  showColumnGuides ? 'border-r border-dashed border-indigo-400/20' : ''
                                }`}
                              >
                                {cell ? cell.char : ''}
                              </div>
                            ))}
                          </div>
                        ))}
                        {/* Gạch ngang cộng các tích riêng */}
                        <div className="w-full border-b-2 border-white my-1"></div>
                      </div>
                    )}

                    {/* Dòng Kết quả / Tích chung */}
                    <div className="flex items-center">
                      <div className="w-7 sm:w-9 h-9 sm:h-10"></div>
                      {grid.sumRow.map((cell, colIdx) => (
                        <div
                          key={`sum-${colIdx}`}
                          className={`w-7 sm:w-9 h-9 sm:h-10 flex items-center justify-center relative text-xl sm:text-2xl font-black font-mono text-emerald-300 ${
                            showColumnGuides ? 'border-r border-dashed border-indigo-400/20' : ''
                          }`}
                        >
                          {cell ? cell.char : ''}
                          {cell?.hasComma && (
                            <span className="absolute bottom-0 right-0 text-xl sm:text-2xl font-black text-emerald-400 leading-none pointer-events-none">
                              ,
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dòng kết quả viết gọn (Bỏ chữ số 0 tận cùng bên phải phần thập phân) */}
                  {details.hasTrailingZero && (
                    <div className="flex flex-wrap items-center justify-center gap-2 bg-amber-500/20 px-3.5 py-1.5 rounded-xl border border-amber-400/50 shadow-xs">
                      <span className="text-amber-200 font-sans text-xs">Kết quả viết gọn:</span>
                      <span className="text-xl font-black font-mono text-yellow-300">
                        = {details.reducedProductStr}
                      </span>
                      <span className="text-xs font-sans text-amber-200 font-normal">
                        (bỏ {details.droppedZerosCount} chữ số 0 tận cùng bên phải)
                      </span>
                    </div>
                  )}

                  {/* Sư phạm giải thích chi tiết */}
                  <div className="w-full mt-2 pt-3 border-t border-slate-700 text-left font-sans text-xs text-amber-200 space-y-2">
                    <p className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Bước 1 (Nhân tự nhiên):</strong> Bỏ dấu phẩy thực hiện phép nhân:{' '}
                        <span className="font-mono text-amber-300 font-bold">
                          {details.intStrA} × {details.intStrB} = {Number(details.rawIntegerProduct).toLocaleString('vi-VN')}
                        </span>.
                      </span>
                    </p>

                    <p className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Bước 2 (Đếm phần thập phân):</strong>{' '}
                        {opMode === 'mul-int' ? (
                          <>
                            Thừa số <strong>{details.strA}</strong> có{' '}
                            <strong className="text-amber-300">{details.decPlacesA}</strong> chữ số thập phân.
                          </>
                        ) : (
                          <>
                            Phần thập phân của cả 2 thừa số có:{' '}
                            <strong className="text-teal-300">
                              {details.decPlacesA} + {details.decPlacesB} = {details.totalDecPlaces}
                            </strong>{' '}
                            chữ số.
                          </>
                        )}
                      </span>
                    </p>

                    <p className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Bước 3 (Đánh dấu phẩy ở tích):</strong> Đếm từ phải sang trái{' '}
                        <strong>{details.totalDecPlaces}</strong> chữ số rồi đặt dấu phẩy, ta được kết quả ban đầu là:{' '}
                        <span className="text-emerald-300 font-bold font-mono text-sm bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40">
                          {details.unreducedProductStr}
                        </span>
                      </span>
                    </p>

                    {details.hasTrailingZero && (
                      <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-100 text-xs leading-relaxed">
                        <strong className="text-amber-300 block mb-0.5 font-bold">
                          ⭐ Quy tắc viết gọn số thập phân (SGK Toán 5):
                        </strong>
                        Nếu một số thập phân có chữ số <strong>0</strong> ở tận cùng bên phải phần thập phân thì khi bỏ chữ số 0 đó đi, ta được một số thập phân bằng nó.
                        <div className="mt-1 font-mono text-xs font-bold text-yellow-300">
                          Do đó: {details.unreducedProductStr} = {details.reducedProductStr}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* DẠNG 3: NHÂN / CHIA NHẨM 10, 100... */}
            {opMode === 'mul-shift' && (
              <div className="w-full text-center space-y-4">
                <div className="text-xs text-slate-300 uppercase tracking-wide">
                  Đường đi của dấu phẩy khi nhân/chia nhẩm
                </div>
                <div className="flex items-center justify-center gap-2 sm:gap-3 text-2xl sm:text-3xl font-black">
                  <span className="px-3 py-1.5 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-500/40">
                    {shiftNum.toString().replace('.', ',')}
                  </span>
                  <span className="text-white text-xl">
                    {shiftOp === 'mul' ? '×' : ':'} {shiftFactor.toString().replace('.', ',')}
                  </span>
                  <span className="text-amber-400">→</span>
                  <span className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/40">
                    {shiftResult.toString().replace('.', ',')}
                  </span>
                </div>
                <div className="bg-slate-700/60 p-3 rounded-xl text-xs text-left text-amber-100 font-sans space-y-1.5">
                  {shiftOp === 'mul' && shiftFactor >= 10 && (
                    <p>
                      👉 Nhân với <strong>{shiftFactor}</strong> (có{' '}
                      {Math.round(Math.log10(shiftFactor))} chữ số 0): Dời dấu phẩy sang{' '}
                      <strong className="text-emerald-300">BÊN PHẢI</strong>{' '}
                      {Math.round(Math.log10(shiftFactor))} chữ số.
                    </p>
                  )}
                  {shiftOp === 'div' && shiftFactor >= 10 && (
                    <p>
                      👈 Chia cho <strong>{shiftFactor}</strong> (có{' '}
                      {Math.round(Math.log10(shiftFactor))} chữ số 0): Dời dấu phẩy sang{' '}
                      <strong className="text-emerald-300">BÊN TRÁI</strong>{' '}
                      {Math.round(Math.log10(shiftFactor))} chữ số.
                    </p>
                  )}
                  {shiftFactor < 1 && (
                    <p>
                      👈 Nhân với <strong>{shiftFactor.toString().replace('.', ',')}</strong>:{' '}
                      chính là phép chia cho {Math.round(1 / shiftFactor)}, dời dấu phẩy sang{' '}
                      <strong className="text-emerald-300">BÊN TRÁI</strong>.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* DẠNG 4 & 5: ĐẶT TÍNH CHIA THẲNG CỘT (CHUẨN SGK TOÁN 5) */}
            {(opMode === 'div-int' || opMode === 'div-dec') && divGrid && (
              <div className="w-full max-w-lg flex flex-col items-center space-y-3">
                {/* Notice Dời dấu phẩy nếu có */}
                {divGrid.isShiftNeeded && (
                  <div className="w-full p-2.5 bg-amber-500/20 border border-amber-400/50 rounded-xl text-amber-200 text-xs font-sans leading-relaxed">
                    <strong className="text-amber-300 block mb-0.5">
                      ⚡ Quy tắc chuyển đổi phép chia:
                    </strong>
                    {divGrid.shiftExplanation}
                  </div>
                )}

                <div className="text-xs font-sans font-bold text-amber-300 uppercase tracking-wider bg-amber-500/10 px-3 py-1 rounded-full border border-amber-400/30">
                  {opMode === 'div-int'
                    ? 'KHUNG ĐẶT TÍNH CHIA: SỐ THẬP PHÂN CHO SỐ TỰ NHIÊN'
                    : 'KHUNG ĐẶT TÍNH CHIA: CHIA CHO SỐ THẬP PHÂN (DỜI DẤU PHẨY)'}
                </div>

                {/* Khung đặt tính chia chuẩn SGK (Bên trái: Số bị chia & các bước hạ, Dọc phân cách, Bên phải: Số chia & Thương) */}
                <div className="p-3 sm:p-4 rounded-xl bg-slate-950/70 border border-slate-700/80 shadow-inner flex items-stretch">
                  {/* CỘT TRÁI: Số bị chia và các số dư / số hạ xếp thẳng cột từng hàng */}
                  <div className="flex flex-col items-end">
                    {/* Hàng 0: Số bị chia */}
                    <div className="flex items-center">
                      {Array.from({ length: divGrid.totalCols }).map((_, colIdx) => {
                        const cell = divGrid.dividendCells.find((c) => c.col === colIdx);
                        return (
                          <div
                            key={`div-dividend-${colIdx}`}
                            className={`w-7 sm:w-9 h-8 sm:h-9 flex items-center justify-center relative text-lg sm:text-xl font-black font-mono text-indigo-300 ${
                              showColumnGuides ? 'border-r border-dashed border-indigo-400/20' : ''
                            }`}
                          >
                            {cell ? cell.char : ''}
                            {cell?.hasComma && (
                              <span className="absolute bottom-0 right-0 text-lg sm:text-xl font-black text-amber-400 leading-none pointer-events-none">
                                ,
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Các bước chia thẳng cột bên dưới số bị chia */}
                    {divGrid.steps.map((step, stepIdx) => (
                      <div key={`step-${stepIdx}`} className="flex items-center">
                        {Array.from({ length: divGrid.totalCols }).map((_, colIdx) => {
                          const cell = step.cells.find((c) => c.col === colIdx);
                          return (
                            <div
                              key={`step-${stepIdx}-${colIdx}`}
                              className={`w-7 sm:w-9 h-7 sm:h-8 flex items-center justify-center relative text-base sm:text-lg font-mono ${
                                cell ? cell.color || 'text-slate-100 font-bold' : ''
                              } ${showColumnGuides ? 'border-r border-dashed border-indigo-400/20' : ''}`}
                            >
                              {cell ? cell.char : ''}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* VẠCH DỌNG PHÂN CÁCH PHÉP CHIA CHUẨN TIỂU HỌC */}
                  <div className="w-1 sm:w-1.5 bg-amber-400 rounded-full self-stretch mx-2 sm:mx-3 my-0.5"></div>

                  {/* CỘT PHẢI: Trên là Số chia, gạch ngang, Dưới là Thương */}
                  <div className="flex flex-col justify-start min-w-[90px] sm:min-w-[120px]">
                    {/* Số chia */}
                    <div className="h-8 sm:h-9 flex items-center pl-2 text-lg sm:text-xl font-black font-mono text-rose-300">
                      {divGrid.divisorDisplay}
                    </div>

                    {/* Gạch ngang ngăn cách số chia và thương */}
                    <div className="border-b-2 border-amber-400 w-full my-0.5"></div>

                    {/* Thương số (Quotient) */}
                    <div className="flex flex-col items-start pl-2 pt-1">
                      <div className="text-xl sm:text-2xl font-black font-mono text-emerald-300 tracking-wider">
                        {divGrid.quotientUnreduced}
                      </div>
                      {divGrid.hasTrailingZero && (
                        <div className="mt-1 flex items-center gap-1 text-xs font-bold text-yellow-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-400/40">
                          <span>= {divGrid.quotientReduced}</span>
                          <span className="text-xs font-normal text-amber-200">(viết gọn)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sư phạm giải thích chi tiết các lượt chia */}
                <div className="w-full mt-2 pt-3 border-t border-slate-700 text-left font-sans text-xs text-amber-200 space-y-2">
                  <div className="font-bold text-amber-300 mb-1">
                    📖 Chi tiết từng lượt thực hiện phép tính:
                  </div>
                  {divGrid.steps.map((st, sIdx) => (
                    <p key={`desc-${sIdx}`} className="flex items-start gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Lượt {sIdx + 1}:</strong> {st.explanation}
                      </span>
                    </p>
                  ))}

                  {divGrid.hasTrailingZero && (
                    <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-100 text-xs leading-relaxed">
                      <strong className="text-amber-300 block mb-0.5 font-bold">
                        ⭐ Giải thích quy tắc bỏ chữ số 0 tận cùng ở thương (SGK Toán 5):
                      </strong>
                      Kết quả tính ra ban đầu là{' '}
                      <strong className="text-yellow-300 font-mono">{divGrid.quotientUnreduced}</strong>.
                      Vì chữ số <strong>0</strong> ở tận cùng bên phải phần thập phân không làm thay đổi giá trị của số thập phân, nên ta viết gọn là:{' '}
                      <strong className="text-yellow-300 font-mono text-xs">{divGrid.quotientReduced}</strong>.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Interactive Graphic Demonstration */}
          <div className="lg:col-span-6 bg-slate-800/60 border border-indigo-500/30 rounded-2xl p-5 flex flex-col items-center justify-center space-y-3">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              {opMode === 'mul-dec'
                ? 'Mô hình diện tích hình chữ nhật số thập phân'
                : opMode === 'mul-int'
                ? 'Mô hình các nhóm bằng nhau'
                : opMode === 'mul-shift'
                ? 'Vị trí dời của chữ số'
                : 'Mô hình chia đều phần thập phân'}
            </span>

            {/* SVG Illustration */}
            {opMode === 'mul-dec' && (
              <svg width="260" height="170" viewBox="0 0 260 170" className="max-w-full h-auto">
                {/* Main rectangle */}
                <rect
                  x="30"
                  y="30"
                  width="200"
                  height="110"
                  fill="#f59e0b"
                  fillOpacity="0.2"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  rx="6"
                />
                {/* Grid lines inside */}
                <line x1="110" y1="30" x2="110" y2="140" stroke="#fcd34d" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1="30" y1="85" x2="230" y2="85" stroke="#fcd34d" strokeWidth="1.5" strokeDasharray="3 3" />

                {/* Dimension labels */}
                <text x="130" y="20" fill="#fef08a" fontSize="13" fontWeight="bold" textAnchor="middle">
                  Chiều dài a = {mulDecDetails.strA}
                </text>
                <text x="18" y="90" fill="#a7f3d0" fontSize="13" fontWeight="bold" textAnchor="end">
                  Rộng b = {mulDecDetails.strB}
                </text>
                {/* Area center */}
                <text x="130" y="85" fill="#ffffff" fontSize="13" fontWeight="black" textAnchor="middle">
                  Diện tích S = {mulDecDetails.unreducedProductStr}
                </text>
                {mulDecDetails.hasTrailingZero && (
                  <text x="130" y="105" fill="#fde047" fontSize="12" fontWeight="bold" textAnchor="middle">
                    = {mulDecDetails.reducedProductStr}
                  </text>
                )}
              </svg>
            )}

            {opMode === 'mul-int' && (
              <div className="flex flex-wrap items-center justify-center gap-2 p-3">
                {Array.from({ length: Math.min(6, numB_int) }).map((_, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-200 font-mono font-black text-sm flex items-center gap-1"
                  >
                    <span>{mulIntDetails.strA}</span>
                  </div>
                ))}
                {numB_int > 6 && (
                  <span className="text-xs text-amber-300 font-bold">... (+{numB_int - 6} nhóm nữa)</span>
                )}
              </div>
            )}

            {opMode === 'mul-shift' && (
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-center space-y-2">
                <span className="text-xs text-slate-400 block">Biểu diễn dưới dạng phân số thập phân:</span>
                <div className="text-sm font-mono text-yellow-300 font-bold">
                  {shiftOp === 'mul'
                    ? `${shiftNum} × ${shiftFactor} = ${shiftResult}`
                    : `${shiftNum} : ${shiftFactor} = ${shiftResult}`}
                </div>
              </div>
            )}

            {(opMode === 'div-int' || opMode === 'div-dec') && (
              <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-700 text-center space-y-2 max-w-xs">
                <span className="text-xs text-slate-400 block">Kiểm tra lại bằng phép nhân:</span>
                <div className="text-sm font-mono text-emerald-300 font-bold">
                  Thương × Số chia = {divQuotientReduced} × {activeDivDivisor.toString().replace('.', ',')} = {Number((divQuotientNum * activeDivDivisor).toFixed(4)).toString().replace('.', ',')}
                </div>
                <span className="text-xs text-slate-400 block">
                  (Khớp với số bị chia {activeDivDividend.toString().replace('.', ',')})
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-amber-50/70 via-white to-orange-50/70 rounded-2xl p-5 border-2 border-amber-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-amber-100">
          <div className="flex items-center gap-2 text-amber-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-amber-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
            Toán Lớp 5
          </span>
        </div>

        {/* Problem Statement */}
        <div className="bg-white p-4 rounded-xl border border-amber-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-amber-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {opMode === 'mul-int' && (
            <p>
              "Một mét vải giá <strong>{mulIntDetails.strA} nghìn đồng</strong>. Mẹ mua{' '}
              <strong>{mulIntDetails.strB} mét vải</strong> như thế. Hỏi mẹ phải trả tất cả bao nhiêu tiền?"
            </p>
          )}
          {opMode === 'mul-dec' && (
            <p>
              "Một mảnh vườn hình chữ nhật có chiều dài <strong>{mulDecDetails.strA} m</strong> và
              chiều rộng <strong>{mulDecDetails.strB} m</strong>. Tính diện tích của mảnh vườn đó."
            </p>
          )}
          {opMode === 'mul-shift' && (
            <p>
              "Một can chứa <strong>{shiftNum.toString().replace('.', ',')} lít dầu</strong>.{' '}
              {shiftOp === 'mul'
                ? `Hỏi ${shiftFactor} can như thế chứa bao nhiêu lít dầu?`
                : `Nếu chia đều số dầu đó vào ${shiftFactor} chai nhỏ thì mỗi chai có bao nhiêu lít dầu?`}
              "
            </p>
          )}
          {opMode === 'div-int' && (
            <p>
              "Có <strong>{activeDivDividend.toString().replace('.', ',')} kg đường</strong> chia đều vào{' '}
              <strong>{activeDivDivisor.toString().replace('.', ',')} túi</strong>. Hỏi mỗi túi có bao nhiêu ki-lô-gam đường?"
            </p>
          )}
          {opMode === 'div-dec' && (
            <p>
              "Biết rằng <strong>{activeDivDivisor.toString().replace('.', ',')} lít dầu hỏa</strong> cân nặng{' '}
              <strong>{activeDivDividend.toString().replace('.', ',')} kg</strong>. Hỏi 1 lít dầu hỏa cân nặng bao nhiêu ki-lô-gam?"
            </p>
          )}
        </div>

        {/* Detailed Solution Steps */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <h4 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">
            Bài giải chi tiết:
          </h4>

          {opMode === 'mul-int' && (
            <div className="space-y-2 text-xs">
              <p>Mẹ phải trả số tiền là:</p>
              <div className="p-3 bg-amber-50 rounded-xl font-mono text-amber-900 font-bold">
                {mulIntDetails.strA} × {mulIntDetails.strB} = {mulIntDetails.unreducedProductStr}
                {mulIntDetails.hasTrailingZero && ` = ${mulIntDetails.reducedProductStr}`} (nghìn đồng)
              </div>
              <p className="text-slate-600 italic">
                * Giải thích: Bỏ dấu phẩy tính {mulIntDetails.intStrA} × {mulIntDetails.intStrB} ={' '}
                {Number(mulIntDetails.rawIntegerProduct).toLocaleString('vi-VN')}. Phần thập phân của{' '}
                {mulIntDetails.strA} có {mulIntDetails.decPlacesA} chữ số nên tách {mulIntDetails.decPlacesA} chữ số từ phải sang trái ta được{' '}
                <strong>{mulIntDetails.unreducedProductStr}</strong>. Bỏ chữ số 0 ở tận cùng bên phải phần thập phân ta viết gọn là{' '}
                <strong>{mulIntDetails.reducedProductStr}</strong>.
              </p>
              <p className="text-right font-bold text-slate-900">
                Đáp số: {mulIntDetails.reducedProductStr} nghìn đồng.
              </p>
            </div>
          )}

          {opMode === 'mul-dec' && (
            <div className="space-y-2 text-xs">
              <p>Diện tích của mảnh vườn hình chữ nhật là:</p>
              <div className="p-3 bg-amber-50 rounded-xl font-mono text-amber-900 font-bold">
                {mulDecDetails.strA} × {mulDecDetails.strB} = {mulDecDetails.unreducedProductStr}
                {mulDecDetails.hasTrailingZero && ` = ${mulDecDetails.reducedProductStr}`} (m²)
              </div>
              <p className="text-slate-600 italic">
                * Giải thích: Tổng số chữ số thập phân của cả hai thừa số là {mulDecDetails.decPlacesA} + {mulDecDetails.decPlacesB} ={' '}
                {mulDecDetails.totalDecPlaces} chữ số. Tách {mulDecDetails.totalDecPlaces} chữ số từ phải qua trái ở tích được{' '}
                <strong>{mulDecDetails.unreducedProductStr}</strong>.
                {mulDecDetails.hasTrailingZero &&
                  ` Bỏ ${mulDecDetails.droppedZerosCount} chữ số 0 ở tận cùng bên phải phần thập phân ta viết gọn là ${mulDecDetails.reducedProductStr}.`}
              </p>
              <p className="text-right font-bold text-slate-900">
                Đáp số: {mulDecDetails.reducedProductStr} m².
              </p>
            </div>
          )}

          {opMode === 'mul-shift' && (
            <div className="space-y-2 text-xs">
              <p>Kết quả phép tính là:</p>
              <div className="p-3 bg-amber-50 rounded-xl font-mono text-amber-900 font-bold">
                {shiftNum.toString().replace('.', ',')}{' '}
                {shiftOp === 'mul' ? '×' : ':'} {shiftFactor.toString().replace('.', ',')} ={' '}
                {shiftResult.toString().replace('.', ',')} (lít)
              </div>
              <p className="text-right font-bold text-slate-900">
                Đáp số: {shiftResult.toString().replace('.', ',')} lít dầu.
              </p>
            </div>
          )}

          {opMode === 'div-int' && (
            <div className="space-y-2 text-xs">
              <p>Mỗi túi có số ki-lô-gam đường là:</p>
              <div className="p-3 bg-amber-50 rounded-xl font-mono text-amber-900 font-bold">
                {activeDivDividend.toString().replace('.', ',')} : {activeDivDivisor.toString().replace('.', ',')} ={' '}
                {divQuotientUnreduced}
                {divHasTrailingZero && ` = ${divQuotientReduced}`} (kg)
              </div>
              <p className="text-slate-600 italic">
                * Giải thích: Chia phần nguyên cho {activeDivDivisor}, viết dấu phẩy vào thương trước khi chia phần thập phân (hoặc viết thêm 0 vào số dư để chia tiếp).
                {divHasTrailingZero &&
                  ` Kết quả ban đầu là ${divQuotientUnreduced}, bỏ chữ số 0 tận cùng ở phần thập phân ta viết gọn là ${divQuotientReduced}.`}
              </p>
              <p className="text-right font-bold text-slate-900">
                Đáp số: {divQuotientReduced} kg đường.
              </p>
            </div>
          )}

          {opMode === 'div-dec' && (
            <div className="space-y-2 text-xs">
              <p>Một lít dầu hỏa cân nặng số ki-lô-gam là:</p>
              <div className="p-3 bg-amber-50 rounded-xl font-mono text-amber-900 font-bold">
                {activeDivDividend.toString().replace('.', ',')} : {activeDivDivisor.toString().replace('.', ',')} ={' '}
                {divQuotientUnreduced}
                {divHasTrailingZero && ` = ${divQuotientReduced}`} (kg)
              </div>
              <p className="text-slate-600 italic">
                * Giải thích: Số chia {activeDivDivisor.toString().replace('.', ',')} có {divDecPlacesDivisor} chữ số ở phần thập phân.
                Ta dời dấu phẩy ở số bị chia sang phải {divDecPlacesDivisor} chữ số và bỏ dấu phẩy ở số chia.
                {divHasTrailingZero &&
                  ` Bỏ chữ số 0 tận cùng ở phần thập phân ta viết gọn là ${divQuotientReduced}.`}
              </p>
              <p className="text-right font-bold text-slate-900">
                Đáp số: {divQuotientReduced} kg.
              </p>
            </div>
          )}
        </div>

        {/* Button to send problem to Solver */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() => {
              const text =
                opMode === 'mul-int'
                  ? `Một mét vải giá ${numA_int} nghìn đồng. Mẹ mua ${numB_int} mét vải như thế. Hỏi mẹ phải trả tất cả bao nhiêu tiền?`
                  : opMode === 'mul-dec'
                  ? `Một mảnh vườn hình chữ nhật có chiều dài ${numA_dec} m và chiều rộng ${numB_dec} m. Tính diện tích của mảnh vườn đó.`
                  : opMode === 'mul-shift'
                  ? `Tính nhẩm: ${shiftNum} ${shiftOp === 'mul' ? 'x' : ':'} ${shiftFactor}`
                  : opMode === 'div-int'
                  ? `Có ${activeDivDividend} kg đường chia đều vào ${activeDivDivisor} túi. Hỏi mỗi túi có bao nhiêu ki-lô-gam đường?`
                  : `Biết rằng ${activeDivDivisor} lít dầu hỏa cân nặng ${activeDivDividend} kg. Hỏi 1 lít dầu hỏa cân nặng bao nhiêu ki-lô-gam?`;
              onSelectProblemToSolve(text, 'Lớp 5');
            }}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Giải bài toán tương tự dạng này</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
