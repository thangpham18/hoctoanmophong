/**
 * Exact Math Utility for Elementary & Middle School Math Education
 * 
 * Quy tắc sư phạm chuẩn:
 * 1. Phép chia nếu chia hết thành số nguyên -> hiển thị số nguyên (ví dụ: 12 : 3 = 4).
 * 2. Phép chia nếu ra số thập phân hữu hạn (terminating decimal) ngắn (ví dụ: 3 : 4 = 0.75, 5 : 2 = 2.5, 12 : 5 = 2.4)
 *    -> có thể hiển thị số thập phân hoặc phân số.
 * 3. Phép chia KHÔNG chia hết (số thập phân vô hạn tuần hoàn như 4:6 = 2/3, 1:3, 7:3,...)
 *    -> BẮT BUỘC GIỮ NGUYÊN DẠNG PHÂN SỐ TỐI GIẢN (hoặc hỗn số), TUYỆT ĐỐI KHÔNG làm tròn thành 0.67 hay 0.33!
 * 4. Đối với thời gian (giờ): Nếu phân số giờ đổi ra phút chia hết (ví dụ: 2/3 giờ = 40 phút, 1/6 giờ = 10 phút, 3/4 giờ = 45 phút)
 *    -> BẮT BUỘC hiển thị kèm số phút chính xác, không được làm tròn thập phân!
 */

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a || 1;
}

export interface SimplifiedFraction {
  num: number;
  den: number;
  sign: number;
  isInteger: boolean;
  isTerminating: boolean;
  decimalValue: number;
}

/**
 * Checks if a denominator in fully reduced form has prime factors ONLY of 2 and 5.
 * If true, num / den is a terminating decimal.
 */
export function isTerminatingDenominator(den: number): boolean {
  let d = Math.abs(Math.round(den));
  if (d === 0) return false;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

/**
 * Reduce a fraction a / b to simplest form and determine its exact nature
 */
export function getExactFraction(rawNum: number, rawDen: number): SimplifiedFraction {
  if (rawDen === 0) {
    return { num: 0, den: 1, sign: 1, isInteger: true, isTerminating: true, decimalValue: 0 };
  }
  
  // Handle float inputs by scaling to integer if needed
  let num = rawNum;
  let den = rawDen;
  let scale = 1;
  while (!Number.isInteger(num) || !Number.isInteger(den)) {
    num *= 10;
    den *= 10;
    scale *= 10;
    if (scale > 1000000) break; // guard
  }

  const sign = (num < 0 ? -1 : 1) * (den < 0 ? -1 : 1);
  const absNum = Math.abs(Math.round(num));
  const absDen = Math.abs(Math.round(den));

  const common = gcd(absNum, absDen);
  const redNum = absNum / common;
  const redDen = absDen / common;

  const isInt = redDen === 1;
  const isTerm = isTerminatingDenominator(redDen);
  const decimalVal = (sign * redNum) / redDen;

  return {
    num: redNum,
    den: redDen,
    sign,
    isInteger: isInt,
    isTerminating: isTerm,
    decimalValue: decimalVal,
  };
}

/**
 * Format exact quotient of a : b:
 * - If integer: "4"
 * - If terminating decimal (up to 3 decimal places): e.g. "0.75" or "2.5"
 * - If non-terminating (e.g. 4 : 6 = 2/3): NEVER return "0.67"! Return "2/3"
 */
export function formatExactQuotientString(a: number, b: number, preferFractionOverDecimal: boolean = false): string {
  if (b === 0) return '0';
  const frac = getExactFraction(a, b);
  const signStr = frac.sign < 0 ? '-' : '';

  if (frac.isInteger) {
    return `${signStr}${frac.num}`;
  }

  if (frac.isTerminating && !preferFractionOverDecimal) {
    // Check decimal length
    const decStr = frac.decimalValue.toString();
    const parts = decStr.split('.');
    if (parts.length === 2 && parts[1].length <= 3) {
      return decStr;
    }
  }

  // Non-terminating OR preferred fraction
  return `${signStr}${frac.num}/${frac.den}`;
}

/**
 * Format division step with exactness:
 * Example:
 * 4 : 6 = 2/3 (never 0.67!)
 * 12 : 3 = 4
 * 15 : 6 = 2.5 (hoặc 5/2)
 */
export function formatDivisionEquation(a: number, b: number, unit?: string): string {
  const frac = getExactFraction(a, b);
  const u = unit ? ` ${unit}` : '';

  if (frac.isInteger) {
    return `${a} : ${b} = ${frac.decimalValue}${u}`;
  }

  if (frac.isTerminating) {
    const dec = frac.decimalValue.toString();
    const parts = dec.split('.');
    if (parts.length === 2 && parts[1].length <= 2) {
      if (frac.num !== a || frac.den !== b) {
        return `${a} : ${b} = ${frac.num}/${frac.den} = ${dec}${u}`;
      }
      return `${a} : ${b} = ${dec}${u}`;
    }
  }

  // Repeating fraction (like 4:6 = 2/3)
  if (frac.num !== a || frac.den !== b) {
    return `${a} : ${b} = ${a}/${b} = ${frac.num}/${frac.den}${u}`;
  }
  return `${a} : ${b} = ${frac.num}/${frac.den}${u}`;
}

/**
 * Format time duration in hours into exact pedagogical string:
 * E.g.:
 * - 4 : 6 hours = 2/3 hour = 40 minutes!
 * - 2.5 hours = 2.5 hours (or 2 hours 30 minutes)
 * - 2 hours = 2 hours
 */
export function formatExactHoursTime(hoursDecimalOrFrac: number | { num: number; den: number }): {
  fractionStr: string;
  exactMinutesTotal: number;
  displayText: string;
  hasExactMinutes: boolean;
} {
  let num: number;
  let den: number;

  if (typeof hoursDecimalOrFrac === 'number') {
    const frac = getExactFraction(hoursDecimalOrFrac * 60, 60);
    num = frac.num;
    den = frac.den;
  } else {
    num = hoursDecimalOrFrac.num;
    den = hoursDecimalOrFrac.den;
  }

  const frac = getExactFraction(num, den);
  const rawHours = frac.decimalValue;
  const totalMinutes = (frac.num * 60) / frac.den;
  const isExactMinutes = Number.isInteger(Math.round(totalMinutes * 1000) / 1000) && Math.abs(totalMinutes - Math.round(totalMinutes)) < 0.0001;
  const roundedMinutes = Math.round(totalMinutes);

  const wholeHours = Math.floor(rawHours);
  const remainMinutes = roundedMinutes % 60;

  let fracStr = '';
  if (frac.isInteger) {
    fracStr = `${frac.num}`;
  } else {
    fracStr = `${frac.num}/${frac.den}`;
  }

  let displayText = '';
  if (frac.isInteger) {
    displayText = `${frac.num} giờ`;
  } else if (isExactMinutes) {
    if (wholeHours > 0) {
      if (remainMinutes > 0) {
        displayText = `${fracStr} giờ (${wholeHours} giờ ${remainMinutes} phút)`;
      } else {
        displayText = `${wholeHours} giờ`;
      }
    } else {
      displayText = `${fracStr} giờ (${roundedMinutes} phút)`;
    }
  } else if (frac.isTerminating) {
    displayText = `${rawHours} giờ`;
  } else {
    displayText = `${fracStr} giờ`;
  }

  return {
    fractionStr: fracStr,
    exactMinutesTotal: roundedMinutes,
    displayText,
    hasExactMinutes: isExactMinutes,
  };
}
