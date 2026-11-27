/**
 * Text & Math Sanitizer Utility
 * Handles Unicode normalization, Vietnamese diacritics repairing,
 * LaTeX formula cleansing, and ensures flawless formula & text rendering for Vietnamese Math.
 */

// Comprehensive list of Vietnamese characters with diacritics
export const VIETNAMESE_ACCENTED_CHARS = 'áàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴĐ';

/**
 * Common math unit names in Vietnamese textbooks that often appear in parentheses at the end of formulas.
 * (e.g., (giờ), (phút), (giây), (km), (m), (cm), (dm), (mm), (ha), (học sinh), (cây), (phần), (đồng), (tuổi)...)
 */
export const VIETNAMESE_MATH_UNITS = [
  'giờ', 'phút', 'giây', 'ngày', 'tháng', 'năm',
  'km', 'm', 'cm', 'dm', 'mm', 'ha',
  'km/h', 'km/giờ', 'm/s', 'm/phút',
  'học sinh', 'hs', 'em', 'bạn', 'người',
  'cây', 'quả', 'viên', 'viên bi', 'con', 'cái', 'chiếc', 'quyển', 'cuốn', 'trang', 'bộ',
  'lít', 'lit', 'l', 'ml',
  'kg', 'g', 'tấn', 'tạ', 'yến',
  'đồng', 'dong', 'đ', 'nghìn đồng', 'triệu đồng',
  'tuổi', 'đơn vị', 'dv', 'phần', 'bước', 'lần', 'đoạn',
  'm2', 'm^2', 'm^3', 'cm2', 'cm^2', 'cm^3', 'dm2', 'dm^2', 'dm^3', 'mm2', 'mm^2'
];

/**
 * Converts raw LaTeX expressions into clean, elegant pedagogical Unicode text.
 * Used as a 100% fail-safe fallback when KaTeX encounters syntax errors or in plain text modes.
 * Ensures NO raw commands like \times, \Rightarrow, \frac, or \text{} ever appear on PDFs or the UI.
 */
export function convertLatexToCleanUnicode(str: string): string {
  if (!str || typeof str !== 'string') return '';
  let s = str;

  // Unescape backslashes if double escaped
  s = s.replace(/\\\\([a-zA-Z]+)/g, '\\$1');

  // 1. Unwrap \text{...}, \mathrm{...}, \textbf{...}, \textit{...}
  s = s.replace(/\\(?:text|textbf|textit|mathrm|mathscr|mathcal)\{([^{}]*)\}/g, '$1');
  // Handle nested \text{} if any
  s = s.replace(/\\(?:text|textbf|textit|mathrm)\{([^{}]*)\}/g, '$1');

  // 2. Fractions: \frac{a}{b} or \dfrac{a}{b} -> a/b
  s = s.replace(/\\(?:dfrac|frac)\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2');

  // 3. Square roots: \sqrt{a} -> √(a)
  s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');

  // 4. Overlines (e.g. \overline{ab} -> ab)
  s = s.replace(/\\overline\{([^{}]+)\}/g, '$1');
  s = s.replace(/\\underline\{([^{}]+)\}/g, '$1');

  // 5. Logical implications and arrows
  s = s.replace(/\\Rightarrow\b/g, '⇒');
  s = s.replace(/\\rightarrow\b/g, '→');
  s = s.replace(/\\Leftarrow\b/g, '⇐');
  s = s.replace(/\\leftarrow\b/g, '←');
  s = s.replace(/\\Leftrightarrow\b/g, '⇔');

  // 6. Arithmetic and relational operators
  s = s.replace(/\\times\b/g, '×');
  s = s.replace(/\\div\b/g, '÷');
  s = s.replace(/\\cdot\b/g, '·');
  s = s.replace(/\\pm\b/g, '±');
  s = s.replace(/\\approx\b/g, '≈');
  s = s.replace(/\\le\b/g, '≤');
  s = s.replace(/\\ge\b/g, '≥');
  s = s.replace(/\\neq\b/g, '≠');
  s = s.replace(/\\degree\b/g, '°');
  s = s.replace(/\\circ\b/g, '°');
  s = s.replace(/\\(?:dots|ldots|cdots)\b/g, '...');
  s = s.replace(/\\(?:quad|qquad)\b/g, ' ');

  // 7. Strip stray backslashes before parentheses or brackets
  s = s.replace(/\\([()[\]{}])/g, '$1');

  // 8. Clean double spaces
  s = s.replace(/[ \t]{2,}/g, ' ');

  return s;
}

/**
 * Balances unclosed curly braces in a LaTeX expression to prevent KaTeX parse errors.
 */
export function balanceBraces(str: string | null | undefined): string {
  if (!str || typeof str !== 'string') return '';
  let openCount = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '{' && (i === 0 || str[i - 1] !== '\\')) {
      openCount++;
    } else if (str[i] === '}' && (i === 0 || str[i - 1] !== '\\')) {
      if (openCount > 0) openCount--;
    }
  }
  if (openCount > 0) {
    return str + '}'.repeat(openCount);
  }
  return str;
}

/**
 * Dedicated sanitizer for lesson plan solution mathLatex fields.
 * Strips accidental duplicate nested \text{ \text{...}}, unclosed braces, and trailing text notes.
 */
export function cleanSolutionMathLatex(math: string | null | undefined): string {
  if (!math || typeof math !== 'string') return '';
  let s = cleanLatexMathString(math.trim());

  // 1. Flatten duplicate nested \text{ \text{...}} to single \text{...}
  // Heal corrupted \le ft back to \left
  s = s.replace(/\\le\s*ft\b/gi, '\\left');
  s = s.replace(/\\le\s*ft\s*\(/gi, '\\left(');
  s = s.replace(/\\le\s*ft\s*\[/gi, '\\left[');
  s = s.replace(/\\le\s*ft\s*\\\{/gi, '\\left\\{');
  s = s.replace(/\\le\s*q\b/gi, '\\leq');
  s = s.replace(/\\ge\s*q\b/gi, '\\geq');

  while (/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/.test(s)) {
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{([^{}]*)\}\s*\}/g, '\\text{$1}');
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/g, '\\text{');
  }

  // 2. Remove empty \text{}
  s = s.replace(/\\(?:text|mathrm)\{\s*\}/g, '');

  // 3. Remove accidental parenthetical narrative notes in mathLatex
  // e.g. "(hoặc dựa vào số lượng thực tế: ...)" or "\text{ (hoặc: ...)}"
  s = s.replace(/\s*\\text\{\s*\((?:hoặc|hoặc là|dựa vào|theo đề|vì|do)[^)]*\)\s*\}\s*$/gi, '');
  s = s.replace(/\s*\((?:hoặc|hoặc là|dựa vào|theo đề|vì|do)[^)]*\)\s*$/gi, '');

  // 4. Strip stray trailing incomplete \text{
  s = s.replace(/\\(?:text|mathrm)\{\s*$/g, '').trim();

  // 5. Un-nest any other \text inside \text
  s = s.replace(/\\text\{([^{}]*)\\text\{([^{}]*)\}([^{}]*)\}/g, '\\text{$1$2$3}');

  // 6. Ensure proper space before unit \text
  s = s.replace(/([0-9\)])\\text/g, '$1 \\text');

  // 7. Balance braces
  s = balanceBraces(s);

  return s.trim();
}

/**
 * Safely wraps unescaped Vietnamese words / phrases inside math mode with \text{...}.
 * Guaranteed to NEVER swallow or corrupt LaTeX commands like \times, \frac, \sqrt, \Rightarrow, etc.
 */
export function wrapVietnameseWordsInMath(mathStr: string): string {
  if (!mathStr || typeof mathStr !== 'string') return '';
  let s = mathStr;

  // 0. Flatten duplicate nested \text{ \text{...}} at the very beginning
  while (/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/.test(s)) {
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{([^{}]*)\}\s*\}/g, '\\text{$1}');
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/g, '\\text{');
  }
  s = s.replace(/\\(?:text|mathrm)\{\s*\}/g, '');

  // 1. Un-nest incorrectly wrapped formulas inside \text{...}
  // e.g. "\text{ (3 \times Số sách Văn - 14)}" -> "(3 \times Số sách Văn - 14)"
  // e.g. "\text{v \times t}" -> "v \times t"
  // e.g. "\text{8 \times 3}" -> "8 \times 3"
  s = s.replace(/\\text\{\s*(\([^}]*\\[a-zA-Z]+[^}]*\))\s*\}/g, '$1');
  s = s.replace(/\\text\{([^{}]*\\(?:times|div|cdot|pm|le|ge|neq|approx|frac|dfrac|sqrt|pi|alpha|beta|gamma|degree|circ|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow)[^{}]*)\}/g, '$1');
  s = s.replace(/\\(?:text|mathrm)\{\s*([a-zA-Z0-9,\s]+[-+*:=/<>≤≥≠≈±][a-zA-Z0-9,\s]+)\s*\}/g, (_m, inner) => {
    // If it has Vietnamese accents, keep accents wrapped in \text{} but expose operators
    if (new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(inner)) {
      return inner.replace(new RegExp(`([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9]+(?:\\s+[a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9]+)*)`, 'g'), (w) => {
        if (new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(w)) {
          return `\\text{${w}}`;
        }
        return w;
      });
    }
    return inner;
  });

  // 2. Ensure compulsory space after LaTeX commands when followed by numbers or Vietnamese accents (100% safe)
  s = s.replace(/\\(times|cdot|div|pm|le|ge|leq|geq|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([0-9\u00C0-\u024F\u1EA0-\u1EF9])/g, '\\$1 $2');
  s = s.replace(/\\(times|div|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([a-zA-Z])/g, '\\$1 $2');
  s = s.replace(/\\cdot(?![sS])([a-zA-Z])/g, '\\cdot $1');
  s = s.replace(/\\pm(?![bB])([a-zA-Z])/g, '\\pm $1');
  s = s.replace(/([0-9a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\)])\\(times|div|cdot|pm|neq|approx|Rightarrow|rightarrow)/g, '$1 \\$2');

  // 3. Protect existing valid \text{...} and \mathrm{...} blocks with private Unicode delimiters
  const protectedBlocks: string[] = [];
  s = s.replace(/\\(?:text|textbf|textit|mathrm|mathscr|mathcal)\{[^{}]*\}/g, (match) => {
    const placeholder = `\uE000TEXT_${protectedBlocks.length}\uE001`;
    protectedBlocks.push(match);
    return placeholder;
  });

  // 4. Protect existing LaTeX commands (e.g. \times, \frac, \dfrac, \sqrt, \Rightarrow, \, \quad, \\, etc.)
  const latexCommands: string[] = [];
  s = s.replace(/\\[a-zA-Z]+|\\[,;! ]|\\\\/g, (match) => {
    const placeholder = `\uE000CMD_${latexCommands.length}\uE001`;
    latexCommands.push(match);
    return placeholder;
  });

  // 5. In the remaining string, wrap ONLY Vietnamese words/phrases that ACTUALLY contain Vietnamese diacritics
  // or match known Vietnamese units.
  // CRITICAL: NEVER wrap pure math variables, numbers, or clusters crossing LaTeX commands.
  const viWordRegex = new RegExp(`([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF90-9]+(?:\\s+[a-zA-Z\u00C0-\u024F\u1EA0-\u1EF90-9]+)*)`, 'g');
  s = s.replace(viWordRegex, (match) => {
    // If it contains private markers, preserve it
    if (match.includes('\uE000') || match.includes('\uE001')) {
      return match;
    }
    // If it's purely ASCII numbers or single variable letters (like "x", "y", "a", "b", "AB", "10", "45")
    if (/^\d+(?:\.\d+)?$/.test(match) || /^[a-zA-Z]$/.test(match) || /^[A-Z]{2,4}$/.test(match)) {
      return match;
    }

    const hasDiacritics = new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(match);
    const hasKnownUnit = VIETNAMESE_MATH_UNITS.some((u) => match.toLowerCase().includes(u));

    // ONLY wrap in \text{} if it has actual Vietnamese diacritics or known Vietnamese unit!
    if (hasDiacritics || hasKnownUnit) {
      return `\\text{${match}}`;
    }
    return match;
  });

  // 6. Restore LaTeX commands
  s = s.replace(/\uE000CMD_(\d+)\uE001/g, (_m, idx) => {
    return latexCommands[Number(idx)] || '';
  });

  // 7. Restore protected text blocks
  s = s.replace(/\uE000TEXT_(\d+)\uE001/g, (_m, idx) => {
    return protectedBlocks[Number(idx)] || '';
  });

  // 8. Fail-safe: Un-nest any math commands that were somehow wrapped inside \text{...}
  s = s.replace(/\\text\{([^{}]*\\(?:times|div|cdot|pm|le|ge|neq|approx|frac|dfrac|sqrt|pi|alpha|beta|gamma|degree|circ|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow)[^{}]*)\}/g, '$1');

  // 9. Clean up empty \text{} and nested \text inside \text
  s = s.replace(/\\(?:text|mathrm)\{\s*\}/g, '');
  while (/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/.test(s)) {
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{([^{}]*)\}\s*\}/g, '\\text{$1}');
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/g, '\\text{');
  }
  s = s.replace(/\\text\{([^{}]*)\\text\{([^{}]*)\}([^{}]*)\}/g, '\\text{$1$2$3}');

  // 10. Balance braces
  s = balanceBraces(s);

  return s;
}

/**
 * Sanitizes math formula content to prevent KaTeX rendering crashes and red error boxes:
 * 1. Wraps Vietnamese units in parentheses: "(giờ)" -> "\\text{ (giờ)}"
 * 2. Wraps any unescaped Vietnamese accented words in math mode with \\text{...}
 * 3. Converts numeric fractions "a/b" to "\\frac{a}{b}" (e.g. 3/5 -> \frac{3}{5})
 * 4. Normalizes exponents in units (e.g. cm2 -> \text{cm}^2)
 */
export function sanitizeMathFormulaContent(math: string): string {
  if (!math || typeof math !== 'string') return '';
  let res = math;

  // 0. Ensure compulsory space after LaTeX commands and separate attached letters/numbers safely
  res = res.replace(/\\(times|cdot|div|pm|le|ge|leq|geq|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([0-9\u00C0-\u024F\u1EA0-\u1EF9])/g, '\\$1 $2');
  res = res.replace(/\\(times|div|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([a-zA-Z])/g, '\\$1 $2');
  res = res.replace(/\\cdot(?![sS])([a-zA-Z])/g, '\\cdot $1');
  res = res.replace(/\\pm(?![bB])([a-zA-Z])/g, '\\pm $1');
  res = res.replace(/([0-9a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\)])\\(times|div|cdot|pm|neq|approx|Rightarrow|rightarrow)/g, '$1 \\$2');

  // 1. Wrap units in parentheses at end or inside formula:
  // e.g. " = 2 (giờ)" -> " = 2\\text{ (giờ)}"
  // e.g. " = 7 (phần)" -> " = 7\\text{ (phần)}"
  // e.g. " = 108 (km)" -> " = 108\\text{ (km)}"
  // e.g. " = 1500 (m^2)" -> " = 1500\\ (\\text{m}^2)"
  res = res.replace(/(\s*)\(([^()]+)\)\s*$/g, (_m, space, inner) => {
    const trimmed = inner.trim();
    if (trimmed.startsWith('\\text') || trimmed.startsWith('\\mathrm')) return `${space}(${inner})`;
    const hasVietnamese = new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(trimmed);
    const isKnownUnit = VIETNAMESE_MATH_UNITS.some(
      (u) => trimmed.toLowerCase() === u || trimmed.toLowerCase().startsWith(u)
    );
    if (hasVietnamese || isKnownUnit) {
      const unitCleaned = trimmed
        .replace(/([a-zA-Z]+)2\b/g, '$1^2')
        .replace(/([a-zA-Z]+)3\b/g, '$1^3');
      if (unitCleaned.includes('^')) {
        return `${space}\\ (\\text{${unitCleaned.replace(/\^([0-9]+)/g, '}^$1\\text{')}})`;
      }
      return `${space}\\text{ (${trimmed})}`;
    }
    return `${space}(${inner})`;
  });

  // 2. Also handle inline units in parentheses within multi-step formulas:
  // e.g. "2 (giờ) \\times 54" -> "2\\text{ (giờ)} \\times 54"
  res = res.replace(/(\s*)\(([^()]+)\)(?=\s*[+\-*/=:×÷]|\s*\\times|\s*\\div)/g, (_m, space, inner) => {
    const trimmed = inner.trim();
    if (trimmed.startsWith('\\text') || trimmed.startsWith('\\mathrm')) return `${space}(${inner})`;
    const hasVietnamese = new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(trimmed);
    const isKnownUnit = VIETNAMESE_MATH_UNITS.some(
      (u) => trimmed.toLowerCase() === u || trimmed.toLowerCase().startsWith(u)
    );
    if (hasVietnamese || isKnownUnit) {
      return `${space}\\text{ (${trimmed})}`;
    }
    return `${space}(${inner})`;
  });

  // 3. Replace standalone numeric fractions like 3/5, 1/4, 1/9 with \frac{3}{5}
  res = res.replace(/(?<![a-zA-Z/])(\d+)\s*\/\s*(\d+)(?![a-zA-Z/])/g, '\\frac{$1}{$2}');

  // 4. Safely wrap all Vietnamese words in \text{...} using robust tokenization
  res = wrapVietnameseWordsInMath(res);

  return res;
}

/**
 * Repairs decomposed or corrupted Vietnamese diacritics often caused by PDF font extraction / OCR
 * (e.g. "đế ́ n" -> "đến", "vận tố ́ c" -> "vận tốc", "về ̀" -> "về", "nhiề ̀u" -> "nhiều")
 */
export function cleanVietnameseText(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';
  let s = text;

  // 0. Recover JSON-parsed control characters that were originally LaTeX escapes
  // (e.g. \right parsed as <carriage_return>ight, \times parsed as <tab>imes)
  s = s.replace(/[\b](egin\b|f\b|ar\b|eta\b|oldsymbol\b|matrix\b|pmod\b|mod\b|ig\b|igcup\b|igcap\b|ullet\b|inom\b)/g, '\\b$1');
  s = s.replace(/\f(rac\b|orall\b|rown\b|lat\b)/g, '\\f$1');
  s = s.replace(/(?:\n|\\n)ewline\b/gi, '\n');
  s = s.replace(/\n(eq\b|abla\b|otin\b|ormal\b|u\b|mid\b|cong\b|equiv\b|geq\b|leq\b|Rightarrow\b|rightarrow\b|Leftarrow\b|leftarrow\b|Leftrightarrow\b|leftrightarrow\b|exists\b)/g, '\\n$1');
  s = s.replace(/\r(ight\b|m\b|ightarrow\b|angle\b|ho\b|ef\b|ightharpoonup\b)/g, '\\r$1');
  s = s.replace(/\t(imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b|o\b|op\b|riangle\b|triangleq\b|ilde\b|au\b|heta\b|vartheta\b|herefore\b|iny\b)/g, '\\t$1');

  // 1. Replace control characters (except \n) with space
  s = s.replace(/[\t\r\f\v]+/g, ' ');

  // 2. Remove spaces between letter and combining diacritics / tone marks
  s = s.replace(
    /([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9])\s+([\u0300-\u036F\u1DC0-\u1DFF\u00B4\u0060\u02CA\u02CB\u02C7\u02D9\u0300\u0301\u0302\u0303\u0309\u0323])/g,
    '$1$2'
  );

  // 3. Remove duplicate / spurious combining marks immediately following an already-accented Vietnamese letter
  s = s.replace(
    new RegExp(`([${VIETNAMESE_ACCENTED_CHARS}])\\s*[\\u0300-\\u036F\\u1DC0-\\u1DFF\\u00B4\\u0060\\u02CA\\u02CB\\u02C7\\u02D9̣́̀̃̉^~]+`, 'g'),
    '$1'
  );

  // 4. Normalize to Unicode NFC standard
  try {
    s = s.normalize('NFC');
  } catch {
    // Ignore if not supported
  }

  // 5. Common broken patterns in PDF extraction for Vietnamese math exams
  const directFixes: [RegExp, string | ((substring: string, ...args: any[]) => string)][] = [
    [/đế\s*[́´`\u0301\u0300]/gi, 'đế'],
    [/tố\s*[́´`\u0301\u0300]/gi, 'tố'],
    [/về\s*[́´`\u0301\u0300]/gi, 'về'],
    [/nhiề\s*[́´`\u0301\u0300]/gi, 'nhiề'],
    [/chiế\s*[́´`\u0301\u0300]/gi, 'chiế'],
    [/đồ\s*[́´`\u0301\u0300]/gi, 'đồ'],
    [/khuyế\s*[́´`\u0301\u0300]/gi, 'khuyế'],
    [/lấ\s*[́´`\u0301\u0300]/gi, 'lấy'],
    [/cắ\s*[́´`\u0301\u0300]/gi, 'cắt'],
    [/bố\s*[́´`\u0301\u0300]/gi, 'bốn'],
    [/thấ\s*[́´`\u0301\u0300]/gi, 'thấp'],
    [/tiế\s*[́´`\u0301\u0300]/gi, 'tiếp'],
    [/biế\s*[́´`\u0301\u0300]/gi, 'biết'],
    [/mộ\s*[́´`\u0301\u0300]/gi, 'một'],
    [/([Qq])uãng\s*đường/g, (_m, q) => `${q}uãng đường`],
    [/([Vv])ận\s*tốc/g, (_m, v) => `${v}ận tốc`],
  ];

  for (const [pattern, replacement] of directFixes) {
    s = s.replace(pattern, replacement as any);
  }

  // Double normalize after replacements
  try {
    s = s.normalize('NFC');
  } catch {}

  return s;
}

/**
 * Checks if a string contains significant Vietnamese text (words with spaces or Vietnamese diacritics)
 */
export function isVietnameseText(str: string): boolean {
  if (!str) return false;
  // Has Vietnamese accented characters
  if (new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(str)) {
    return true;
  }
  // Has common math keywords in Vietnamese (excluding single letter variables and unit abbreviations like m, cm, km)
  if (/\b(Một|Cho|Tính|Tìm|Biết|Nếu|Trong|Hình|Câu|Bài|Phần|đoạn thẳng|điểm|tam giác|đường tròn|thời gian|vận tốc|quãng đường|học sinh|diện tích|thể tích|bán kính|chiều cao|độ dài|đáp số|phút|giờ|số hạng|khoảng cách|tổng|hiệu|tỉ số|phần trăm)\b/i.test(str)) {
    return true;
  }
  // Has 3 or more spaced plain words of 2+ latin letters without math operators
  if (!/[-+*=:/<>≤≥≠≈±\\_{}^]/.test(str)) {
    const words = str.trim().split(/\s+/);
    if (words.length >= 3 && words.some(w => w.length >= 3)) {
      return true;
    }
  }
  return false;
}

/**
 * Checks if an inline $...$ or $$...$$ block is mistakenly wrapping a full Vietnamese sentence or question title
 * rather than a genuine mathematical formula or equation.
 */
export function isMistakenlyWrappedSentence(inner: string): boolean {
  if (!inner) return false;
  // If it contains structural LaTeX math commands, it's definitely math!
  if (/\\(frac|dfrac|sqrt|overline|underline|sum|int|lim|vec|alpha|beta|theta|Delta|times|div|cdot|pm|le|ge|neq|approx|equiv|forall|exists)/.test(inner)) {
    return false;
  }

  // Strip content inside \text{...} or \mathrm{...} before inspecting natural language words
  const textWithoutLatexText = inner.replace(/\\(text|textbf|textit|mathrm)\{[^{}]*\}/g, '').trim();

  // If it starts with common question/answer prefix like "Câu 1:", "Bài 2:", "Đáp số:"
  if (/^(Câu|Bài|Phần|Đáp số|Lời giải|Gợi ý|Hướng dẫn)\s*[0-9IVXLCDM]*\s*:/i.test(textWithoutLatexText)) {
    return true;
  }

  // Count Vietnamese words with actual diacritics outside \text{...}
  const accentedMatches = textWithoutLatexText.match(new RegExp(`\\b[a-zA-Z0-9]*[${VIETNAMESE_ACCENTED_CHARS}][a-zA-Z0-9]*\\b`, 'gi')) || [];
  if (accentedMatches.length >= 2) {
    return true;
  }

  // Check if it has 2+ spaced common Vietnamese sentence keywords
  const commonWords = textWithoutLatexText.match(/\b(Một|Cho|Tính|Tìm|Biết|Nếu|Trong|Hình|tam giác|đường tròn|thời gian|vận tốc|quãng đường|học sinh|diện tích|thể tích|chiều cao|độ dài)\b/gi) || [];
  if (commonWords.length >= 2) {
    return true;
  }

  return false;
}

/**
 * Normalizes elementary math multiplication symbols to \times (which KaTeX renders as the standard × sign).
 * Prevents letter 'x' from being confused with unknown variable x (e.g. 12xt -> 12 \times t, 12 x 0.5 -> 12 \times 0.5).
 */
export function normalizeElementaryMultiplication(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';
  let s = text;

  // 1. Fix squished letter-x multiplications: 12xt -> 12 \times t, 36xt -> 36 \times t, 48xt -> 48 \times t, 54xt -> 54 \times t, 18xt -> 18 \times t
  s = s.replace(/(\d+)\s*x\s*([tTvVsSndh])\b/g, '$1 \\times $2');

  // 2. Convert common variable subscripts: s1, s2, s3, v1, v2, t1, t2 -> s_1, s_2, s_3, v_1, v_2, t_1, t_2
  s = s.replace(/\b([svtVLdh])([1-9])\b/g, '$1_$2');

  // 3. Fix number x number: 12 x 0.5 -> 12 \times 0.5, 38 x 3 -> 38 \times 3, 45 x 2.5 -> 45 \times 2.5
  s = s.replace(/(\d+(?:\.\d+)?)\s*[xX*×]\s*(\d+(?:\.\d+)?)/g, '$1 \\times $2');

  // 4. Fix math operands with separated " x ", " X ", " * ", " × "
  // Left: number, variable with optional subscript, or closing bracket ) ] }
  // Right: number, variable, opening bracket ( [ {, or LaTeX command \frac \dfrac \sqrt
  const leftMath = '(?:\\d+(?:\\.\\d+)?|\\b[a-zA-Z](?:_\\{[^{}]+\\}|_\\w+|\\d+)?\\b|[\\)\\]\\}])';
  const rightMath = '(?:\\d+(?:\\.\\d+)?|\\b[a-zA-Z](?:_\\{[^{}]+\\}|_\\w+|\\d+)?\\b|[\\(\\[\\{]|\\\\(?:frac|dfrac|sqrt))';
  const mathMulRegex = new RegExp(`(${leftMath})\\s+[xX*×]\\s+(${rightMath})`, 'g');

  s = s.replace(mathMulRegex, '$1 \\times $2');
  s = s.replace(mathMulRegex, '$1 \\times $2');

  return s;
}

/**
 * Cleans LaTeX and math formulas, repairing corrupted LaTeX strings, unescaping double slashes,
 * fixing escaped newlines, eliminating stray \t artifacts, and wrapping Vietnamese words in \text{}.
 */
export function cleanLatexMathString(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';
  let s = cleanVietnameseText(text);

  // Normalize elementary math multiplications (converts 12xt -> 12 \times t, 12 x 0.5 -> 12 \times 0.5)
  s = normalizeElementaryMultiplication(s);

  // 0. Convert LaTeX line break commands \newline, \linebreak, \break, or corrupted \newlinen to actual newline \n
  s = s.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');
  s = s.replace(/\bnewlinen?\b(?=\s*[a-zA-Z0-9][).:])/gi, '\n');

  // 1. Unescape literal string "\n" (backslash + n) and "\r" into actual line breaks
  s = s.replace(/\\r\\n/g, '\n');
  s = s.replace(/\\n(?!eq|u\b|abla|otin|ormal|mid\b|cong\b|equiv\b|geq\b|leq\b|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|exists\b)/g, '\n');
  s = s.replace(/\\r(?!ight|m\b|ightarrow|angle|ho\b|ef\b|ightharpoonup\b)/g, '');

  // 1b. Re-run line break conversion after unescaping \n
  s = s.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');
  s = s.replace(/\n(?:newline|linebreak|break)\b\s*/gi, '\n');

  // 2. Replace ASCII control characters (Tab, Form Feed, Vertical Tab) with spaces
  s = s.replace(/[\t\f\v]+/g, ' ');

  // 3. ERADICATE ALL STRAY "\t" / "\\t" / "\t \t" ARTIFACTS:
  // Match any backslash + 't' or multiple "\t \t" sequences
  s = s.replace(/(?:\\+\s*[tT]\s*)+(?:\\+times|times|imes|×|\*)/gi, ' \\times ');
  s = s.replace(/(?:\\+\s*[tT]\s*){2,}/g, ' ');
  s = s.replace(/\\+[tT](?![a-zA-Z])/g, ' ');
  s = s.replace(/\\+[tT](?!(au\b|heta\b|vartheta\b|imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b|o\b|op\b|riangle\b|triangleq\b|ilde\b|ag\b|herefore\b|iny\b|frac\b|dfrac\b))/gi, ' ');
  s = s.replace(/\\[tT]\b/g, ' ');

  // 3b. Fix hallucinated \ot \times or \ot\times to \otimes
  s = s.replace(/\\ot\s*\\times/g, '\\otimes');
  s = s.replace(/\\ot\b/g, '\\otimes');

  // 3c. Heal corrupted "left" / "right" from truncated or mis-split \left \right (e.g. \le ft -> \left, \le q -> \leq, \ge q -> \geq)
  s = s.replace(/\\le\s*ft\b/gi, '\\left');
  s = s.replace(/\\le\s*ft\s*\(/gi, '\\left(');
  s = s.replace(/\\le\s*ft\s*\[/gi, '\\left[');
  s = s.replace(/\\le\s*ft\s*\\\{/gi, '\\left\\{');
  s = s.replace(/\\le\s*ft\s*\|/gi, '\\left|');
  s = s.replace(/\\le\s*ft\s*\./gi, '\\left.');
  s = s.replace(/\\le\s*q\b/gi, '\\leq');
  s = s.replace(/\\ge\s*q\b/gi, '\\geq');
  s = s.replace(/(^|[^\\])\bight\s*([)\]}|.])/g, '$1\\right$2');
  s = s.replace(/(^|[^\\])\bightarrow\b/g, '$1\\rightarrow');
  s = s.replace(/(^|[^\\])\bho\b(?=\s*=[^a-zA-Z])/g, '$1\\rho');

  // 4. REPAIR: Fix corrupted "ext{...}" back to "\text{...}" ONLY when NOT already preceded by \ or \t
  s = s.replace(/(^|[^\\])(?<!\\t)\bext\{([^{}]+)\}/gi, '$1\\text{$2}');

  // 5. Fix corrupted "imes" or missing backslash in "times" (e.g. "(n - 1)imesd", "5 imes 4")
  s = s
    .replace(/(^|[^a-zA-Z\\])(times|imes)(?=[a-zA-Z0-9_])/gi, '$1\\times ')
    .replace(/(^|[^a-zA-Z\\])(times|imes)/gi, '$1\\times');

  // 5b. Un-nest formulas that were mistakenly wrapped entirely in \text{...} by AI
  // e.g. "\text{ (3 \times Số sách Văn - 14)}" -> "(3 \times Số sách Văn - 14)"
  s = s.replace(/\\text\{\s*(\([^}]*\\[a-zA-Z]+[^}]*\))\s*\}/g, '$1');
  s = s.replace(/\\text\{([^{}]*\\(?:times|div|cdot|frac|dfrac|sqrt|pm|approx|Rightarrow|rightarrow)[^{}]*)\}/g, '$1');

  // 6. Ensure space after \times, \cdot, \div, \pm, \approx, \Rightarrow, etc. when immediately followed by numbers or Vietnamese accented characters (100% safe)
  s = s.replace(/\\(times|cdot|div|pm|le|ge|leq|geq|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([0-9\u00C0-\u024F\u1EA0-\u1EF9])/g, '\\$1 $2');
  s = s.replace(/\\(times|div|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([a-zA-Z])/g, '\\$1 $2');
  s = s.replace(/\\cdot(?![sS])([a-zA-Z])/g, '\\cdot $1');
  s = s.replace(/\\pm(?![bB])([a-zA-Z])/g, '\\pm $1');
  s = s.replace(/([0-9a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\)])\\(times|div|cdot|pm|neq|approx|Rightarrow|rightarrow)/g, '$1 \\$2');

  // 7. Fix double / triple backslashes for valid LaTeX commands
  s = s
    .replace(/\\\\+(frac|dfrac|times|div|cdot|begin|end|text|textbf|textit|mathrm|sqrt|overline|underline|approx|le|ge|neq|dots|ldots|cdots|pm|quad|qquad|left|right)/g, '\\$1');

  // 7b. Convert \bar{...} to \overline{...} for numbers (e.g. \bar{352a} -> \overline{352a})
  s = s.replace(/\\bar\{([0-9a-zA-Z]+)\}/g, '\\overline{$1}');
  s = s.replace(/\\bar\{([^}]+)\}/g, '\\overline{$1}');
  s = s.replace(/\\bar\s+([a-zA-Z0-9]{1,4})\b/g, '\\overline{$1}');
  s = s.replace(/\\overline\s+([a-zA-Z0-9]{2,4})\b/g, '\\overline{$1}');

  // 7c. Replace literal \newline, \\a) or \\b) or \a) with newlines (common generation artifact)
  s = s.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');
  s = s.replace(/\\+\s*([a-zA-Z0-9])\)/g, '\n$1)');
  s = s.replace(/\\+\s*([a-zA-Z0-9])\./g, '\n$1.');
  s = s.replace(/\n[ \t]+([a-zA-Z0-9][).:])/g, '\n$1');

  // 8. Auto-wrap Vietnamese subscripts in \text{...} so KaTeX doesn't break or squish letters (e.g. v_{tổng} -> v_{\text{tổng}}, t_{gặp} -> t_{\text{gặp}})
  s = s.replace(/_\{\s*([^}]+?)\s*\}/g, (_m, inner) => {
    const trimmed = inner.trim();
    if (new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(trimmed) && !trimmed.includes('\\text')) {
      return `_{\\text{${trimmed}}}`;
    }
    return `_{${trimmed}}`;
  });
  s = s.replace(/_([a-zA-ZÀ-ỹ0-9]+)/g, (_m, inner) => {
    if (new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(inner)) {
      return `_{\\text{${inner}}}`;
    }
    return `_${inner}`;
  });

  // 9. Fix single-letter variables followed immediately by Vietnamese words like tgặp -> t_{\text{gặp}}, vtổng -> v_{\text{tổng}}
  s = s.replace(/\b([tvsdhSRV])(gặp|tổng|cách|xe|xuất|đến|đi|về|đầu|cuối|ngược|xuôi)\b/gi, (_m, v, word) => {
    return `${v}_{\\text{${word}}}`;
  });

  // 10. Remove accidental dollar signs wrapping section/question numbers
  s = s.replace(/^\s*\$(Câu\s+[0-9IVXLCDM]+(?:\s*\([^)]*\))?:?)/gi, '$1');
  s = s.replace(/^\s*\$(Bài\s+[0-9IVXLCDM]+(?:\s*\([^)]*\))?:?)/gi, '$1');
  s = s.replace(/^\s*\$(Phần\s+[0-9IVXLCDM]+(?:\s*\([^)]*\))?:?)/gi, '$1');
  s = s.replace(/\$(Câu\s+[0-9IVXLCDM]+(?:\s*\([^)]*\))?:?)\s*/gi, '$1 ');
  s = s.replace(/\$(Bài\s+[0-9IVXLCDM]+(?:\s*\([^)]*\))?:?)\s*/gi, '$1 ');

  // 10b. Line-by-line repair of lone/unmatched dollar signs and orphaned \text{}
  const rawLines = s.split('\n');
  const repairedLines = rawLines.map((line) => {
    let l = line.trim();
    if (!l) return line;

    // Remove stray dollar at line end if odd number of dollars on this line
    // e.g. "\text{Tổng các chữ số của 105 là:}$" -> "\text{Tổng các chữ số của 105 là:}"
    // e.g. "\text{Số cần tìm là:}$" -> "\text{Số cần tìm là:}"
    const dollarMatches = l.match(/\$/g) || [];
    if (dollarMatches.length % 2 === 1) {
      if (l.endsWith('$')) {
        l = l.slice(0, -1).trim();
      } else if (l.startsWith('$')) {
        l = l.slice(1).trim();
      }
    }

    // Unwrap entire Vietnamese sentence or explanation wrapped inside \text{...}
    // e.g. "\text{Tổng các chữ số của 105 là:}" -> "Tổng các chữ số của 105 là:"
    // e.g. "$\text{Vậy, kết quả sai chính là số cần tìm nhân với 6.}$" -> "Vậy, kết quả sai chính là số cần tìm nhân với 6."
    // e.g. "\text{Tích đúng là số cần tìm nhân với 105.}" -> "Tích đúng là số cần tìm nhân với 105."
    // e.g. "\text{Kết quả bị giảm đi 4950 đơn vị, tức là:}" -> "Kết quả bị giảm đi 4950 đơn vị, tức là:"
    // e.g. "\text{Số cần tìm là:}" -> "Số cần tìm là:"
    const fullTextMatch = l.match(/^\s*(\$?)\s*\\text\{\s*([^{}]+?)\s*\}\s*(\$?)$/);
    if (fullTextMatch) {
      const inner = fullTextMatch[2].trim();
      // If it contains Vietnamese letters, punctuation, spaces or ends with colon/period
      if (isVietnameseText(inner) || /[:.?!]$/.test(inner) || inner.split(/\s+/).length >= 2) {
        return inner;
      }
    }

    // If line has single \text{...} followed by colon or ends with colon
    l = l.replace(/^\\text\{\s*([^{}]+?)\s*\}\s*(:?)$/, '$1$2');

    return l;
  });
  s = repairedLines.join('\n');

  // 11. FIX: If an entire Vietnamese sentence / paragraph or answer text is wrapped in $...$ or \(...\)
  // (which causes KaTeX to squish Vietnamese letters without spaces like "20sốhạng"), unwrap it!
  if (/^(\$|\\\()([\s\S]+?)(\$|\\\))$/.test(s.trim())) {
    const inner = s.trim().replace(/^(\$|\\\()/, '').replace(/(\$|\\\))$/, '').trim();
    if (isMistakenlyWrappedSentence(inner) || inner.includes(';') || /^[a-d]\)/i.test(inner)) {
      s = inner; // Unwrap the whole paragraph / question!
    }
  }

  // 12. If there's an unmatched trailing $ or leading $ in a text paragraph, clean it
  if (s.endsWith('$') && (s.match(/\$/g) || []).length % 2 === 1) {
    s = s.slice(0, -1).trim();
  }
  if (s.startsWith('$') && (s.match(/\$/g) || []).length % 2 === 1) {
    s = s.slice(1).trim();
  }

  // 13. Sanitize math blocks inside $...$ and $$...$$ to ensure all units and Vietnamese words have \text{}
  s = s.replace(/(\$\$[\s\S]*?\$\$|\$[^$]+?\$)/g, (mathBlock) => {
    if (mathBlock.startsWith('$$') && mathBlock.endsWith('$$')) {
      const inner = mathBlock.slice(2, -2);
      return `$$${sanitizeMathFormulaContent(inner)}$$`;
    }
    if (mathBlock.startsWith('$') && mathBlock.endsWith('$')) {
      const inner = mathBlock.slice(1, -1);
      return `$${sanitizeMathFormulaContent(inner)}$`;
    }
    return mathBlock;
  });

  // 14. Clean up redundant spaces (preserving actual newlines \n)
  s = s.replace(/[ \t]{2,}/g, ' ');

  // 15. Un-nest any duplicate \text{ \text{...}} and balance braces
  while (/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/.test(s)) {
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{([^{}]*)\}\s*\}/g, '\\text{$1}');
    s = s.replace(/\\(?:text|mathrm)\s*\{\s*\\(?:text|mathrm)\s*\{/g, '\\text{');
  }
  s = s.replace(/\\(?:text|mathrm)\{\s*\}/g, '');
  s = s.replace(/\\text\{([^{}]*)\\text\{([^{}]*)\}([^{}]*)\}/g, '\\text{$1$2$3}');
  s = balanceBraces(s);

  return s.trim();
}

/**
 * Prepares a mixed text string containing both Vietnamese text and LaTeX formulas for ReactMarkdown / KaTeX.
 * Ensures inline and block formulas are preserved, while unwrapped equations and LaTeX constructs
 * are safely wrapped so they render beautifully.
 */
export function prepareMarkdownWithMath(rawText: string | null | undefined): string {
  if (!rawText || typeof rawText !== 'string') return '';
  let processed = cleanLatexMathString(rawText);

  // Normalize \[ \] to $$ $$ and \( \) to $ $
  processed = processed.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');
  processed = processed.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');

  // Pre-sanitize: If accidental dollar signs formed around pure Vietnamese words or conjunctions (e.g. "$ và $" caused by unmatched outer math), unwrap them
  processed = processed.replace(/\$\s*(và|hoặc|với|khi|trong đó|suy ra|nên|áp dụng)\s*\$/gi, ' $1 ');

  // Line-by-line inspection for standalone mathematical equations and list items with formulas
  const lines = processed.split('\n');
  const processedLines = lines.map((line) => {
    let trimmed = line.trim();
    if (!trimmed) return line;

    // Check for stray lone dollar sign on this line
    const dollarCount = (trimmed.match(/\$/g) || []).length;
    if (dollarCount % 2 === 1) {
      if (trimmed.endsWith('$')) trimmed = trimmed.slice(0, -1).trim();
      else if (trimmed.startsWith('$')) trimmed = trimmed.slice(1).trim();
    }

    // Check if line is already wrapped in $$...$$
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4) {
      const inner = trimmed.slice(2, -2).trim();
      return `\n\n$$\n${sanitizeMathFormulaContent(inner)}\n$$\n\n`;
    }

    // Extract bullet prefix if present (e.g. "- ", "• ", "* ")
    const bulletMatch = trimmed.match(/^([•\-\*]\s*)(.+)$/);
    const coreText = bulletMatch ? bulletMatch[2].trim() : trimmed;

    // If coreText is wrapped in $$...$$, convert bullet item to inline $...$ or clean block
    if (coreText.startsWith('$$') && coreText.endsWith('$$') && coreText.length >= 4) {
      const inner = coreText.slice(2, -2).trim();
      if (bulletMatch) {
        return `${bulletMatch[1]}$${sanitizeMathFormulaContent(inner)}$`;
      }
      return `\n\n$$\n${sanitizeMathFormulaContent(inner)}\n$$\n\n`;
    }

    // If the line ALREADY contains balanced dollar signs '$' (e.g. "$1 + 0 + 5 = 6$"):
    if (trimmed.includes('$')) {
      return trimmed;
    }

    // Check if line is purely an explanation label (ends with colon or question mark)
    // e.g. "Tổng các chữ số của 105 là:", "Số cần tìm là:", "Lời giải:"
    if (/[:?]$/.test(trimmed) || /^(Tổng|Hiệu|Tích|Thương|Số|Vận tốc|Quãng đường|Thời gian|Chiều dài|Chiều rộng|Diện tích|Chu vi|Bước \d+|Bài \d+|Câu \d+|Đáp số)\s+.*:$/i.test(trimmed)) {
      return trimmed; // Plain text explanation, do not math-wrap
    }

    // Text outside of \text{...}
    const textOutsideLatex = coreText.replace(/\\(?:text|mathrm|textbf|textit)\{[^{}]*\}/g, '').trim();

    // Check if this line is Vietnamese narrative text or contains fill-in-the-blank dots (e.g. .........)
    const hasVietnameseContent = isVietnameseText(textOutsideLatex) || 
      new RegExp(`[${VIETNAMESE_ACCENTED_CHARS}]`, 'i').test(textOutsideLatex) ||
      /\.{2,}/.test(coreText) ||
      /^(Một|Cho|Biết|Nếu|Hỏi|Vậy|Khi đó|Ta có|Theo đề bài|Suy ra|Trong số|Chữ số|Giá trị|Hãy|Viết|Tìm|So sánh|Phân tích|Tính|Đổi)\b/i.test(textOutsideLatex);

    // Check if the core text (WITHOUT bullet) is a standalone formula / mathematical equation or contains raw LaTeX:
    // (e.g. "\frac{a}{m} + \frac{b}{m} = \frac{a+b}{m}; \quad \frac{a}{m} - \frac{b}{m} = \frac{a-b}{m}", "1 + 0 + 5 = 6", "x + 5 = 12")
    const hasLatex = /\\(?:dfrac|frac|sqrt|times|div|cdot|left|right|dots|ldots|cdots|pm|approx|overline|underline|sum|prod|int|alpha|beta|gamma|pi|degree|circ|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad|mathbb|in|ge|le|neq)/.test(coreText);
    const hasMathEquality = /[-+*=<>≤≥≠≈]\s*[0-9a-zA-Z\\(]/.test(coreText) || /^[A-Za-z]\s*=\s*/.test(coreText);
    const hasPureArithmetic = /^\s*\(?[\d\s+\-*/xX:()=.]+\)?\s*$/.test(coreText) && /[=+\-*/xX:]/.test(coreText);

    if (!hasVietnameseContent && (hasLatex || hasMathEquality || hasPureArithmetic)) {
      if (bulletMatch) {
        return `${bulletMatch[1]}$${sanitizeMathFormulaContent(bulletMatch[2])}$`;
      }
      return `\n\n$$\n${sanitizeMathFormulaContent(trimmed)}\n$$\n\n`;
    }

    return trimmed;
  });

  processed = processedLines.join('\n');

  // Process math segments vs non-math segments
  // Split by $...$ or $$...$$
  const parts = processed.split(/(\$\$[\s\S]*?\$\$|\$[^$]+?\$)/g);

  const balancedBraces = '\\{(?:[^{}]*|\\{(?:[^{}]*|\\{[^{}]*\\})*\\})*\\}';
  const numberOrVar = '(?:[0-9]+(?:\\.[0-9]+)?|[a-zA-Z0-9]+(?:_[0-9a-zA-Z]+|_' + balancedBraces + '|\\^[0-9a-zA-Z]+|\\^' + balancedBraces + ')*)';
  const latexCmd = `(?:\\\\(?:left|right)\\s*[\\[\\](){}|.]|\\\\(?:dots|ldots|cdots|vdots|ddots)\\b|\\\\text\\{[^{}]+\\}|\\\\(?:dfrac|frac)${balancedBraces}${balancedBraces}|\\\\(?:sqrt|overline|underline)${balancedBraces}|\\\\(?:times|div|cdot|pm|le|ge|neq|approx|quad|qquad|alpha|beta|gamma|pi|circ|degree|mathbb|in|forall|exists)\\b|\\\\[a-zA-Z]+)`;
  const mathToken = `(?:${latexCmd}|${numberOrVar}|[-+*=:/<>≤≥≠≈±()[\\]{}|])`;
  const mathRegex = new RegExp(`(?:(?<=^|[\\s,;:(["]|^))(${mathToken}(?:\\s*${mathToken})*)(?=$|[\\s,;:)\\!?"]|\\.(?:\\s|$))`, 'g');

  const cleanedParts = parts.map((part) => {
    // If this part is a block formula $$...$$
    if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
      let inner = part.slice(2, -2).trim();

      // Fix nested / stray dollar signs inside $$...$$:
      if (inner.includes('$')) {
        const dollarCount = (inner.match(/\$/g) || []).length;
        if (dollarCount >= 2) {
          return inner;
        }
        inner = inner.replace(/\$/g, '').trim();
      }

      // If inner is mistakenly a full Vietnamese sentence, unwrap it
      if (isMistakenlyWrappedSentence(inner) && !inner.includes('\\frac') && !inner.includes('\\dfrac')) {
        return inner.replace(/\\text\{([^{}]*)\}/g, '$1');
      }
      inner = sanitizeMathFormulaContent(inner);
      return `\n\n$$\n${inner}\n$$\n\n`;
    }

    // If this part is an inline formula $...$
    if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
      let inner = part.slice(1, -1).trim();
      if (inner.includes('$')) {
        inner = inner.replace(/\$/g, '').trim();
      }
      if (isMistakenlyWrappedSentence(inner)) {
        return inner.replace(/\\text\{([^{}]*)\}/g, '$1');
      }
      inner = sanitizeMathFormulaContent(inner);
      return `$${inner}$`;
    }

    // THIS PART IS PLAIN / MIXED TEXT (OUTSIDE $...$)
    // Auto-detect any raw LaTeX formulas in plain text (e.g. \frac{a}{b}, \sqrt{x}, a \times b)
    let textPart = part.replace(mathRegex, (match) => {
      const m = match.trim();
      if (/\\(times|div|cdot|pm|le|ge|neq|approx|dfrac|frac|sqrt|overline|underline|text|left|right|dots|alpha|beta|gamma|pi|Delta|mathbb|in|quad|qquad)|=|_|\^/.test(m)) {
        if (m === '=' || m === '+' || m === '-' || m === ':' || m === '/') return match;
        return `$${m}$`;
      }
      return match;
    });

    // Sub-split by $...$ to ensure standalone exponent wrapping ONLY applies to plain text, NEVER inside $...$
    const subParts = textPart.split(/(\$[^$]+?\$)/g);
    const resolvedSubParts = subParts.map((sub) => {
      if (sub.startsWith('$') && sub.endsWith('$')) {
        return sub; // Preserve protected math block
      }

      let plain = sub;
      // Wrap standalone exponents like x^2, 10^3, cm^2 in plain text only
      plain = plain.replace(
        /\b([a-zA-Z0-9]+(?:\^[0-9a-zA-Z{}]+)+)\b/g,
        (_m, g1) => `$${g1}$`
      );

      plain = plain.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');
      plain = plain.replace(/\\text\{([^{}]*)\}/g, '$1');
      plain = plain.replace(/\\textbf\{([^{}]*)\}/g, '**$1**');
      plain = plain.replace(/\\textit\{([^{}]*)\}/g, '*$1*');
      plain = plain.replace(/\\Rightarrow\b/g, '⇒');
      plain = plain.replace(/\\rightarrow\b/g, '→');
      plain = plain.replace(/\\Leftarrow\b/g, '⇐');
      plain = plain.replace(/\\leftarrow\b/g, '←');
      plain = plain.replace(/\\Leftrightarrow\b/g, '⇔');
      plain = plain.replace(/\\times\b/g, '×');
      plain = plain.replace(/(\d+(?:\.\d+)?)\s*[xX*]\s*(\d+(?:\.\d+)?)/g, '$1 × $2');
      plain = plain.replace(/\\div\b/g, '÷');
      plain = plain.replace(/\\pm\b/g, '±');
      plain = plain.replace(/\\approx\b/g, '≈');
      plain = plain.replace(/\\le\b/g, '≤');
      plain = plain.replace(/\\ge\b/g, '≥');
      plain = plain.replace(/\\neq\b/g, '≠');
      plain = plain.replace(/\\cdot\b/g, '·');
      plain = plain.replace(/\\degree\b/g, '°');
      plain = plain.replace(/\\circ\b/g, '°');
      plain = plain.replace(/\\(?:quad|qquad)\b/g, ' ');
      plain = convertLatexToCleanUnicode(plain);
      return plain;
    });

    return resolvedSubParts.join('');
  });

  let result = cleanedParts.join('');
  // Clean multiple consecutive newlines while preserving block math spacing
  result = result.replace(/\n{4,}/g, '\n\n\n');
  return result;
}

/**
 * Normalizes multiple choice options for comparison and fill-in sign questions
 * (e.g. "Điền dấu thích hợp vào chỗ chấm: 15 + 45 : 5 ... 70 - 4 x 8")
 * Instead of writing full expressions like:
 * A. 15 + 45 : 5 > 70 - 4 x 8
 * B. 15 + 45 : 5 < 70 - 4 x 8
 * C. 15 + 45 : 5 = 70 - 4 x 8
 * D. Không thể so sánh
 *
 * It normalizes the options to clean, standard symbols:
 * A. >
 * B. <
 * C. =
 * D. Không thể so sánh
 */
export function normalizeComparisonOptions(
  question: string,
  options: string[] | undefined,
  correctAnswer?: string
): { options: string[] | undefined; correctAnswer?: string } {
  if (!options || !Array.isArray(options) || options.length < 3) {
    return { options, correctAnswer };
  }

  const cleanQ = (question || '').toLowerCase();
  // Question has comparison or fill-in blank keywords
  const hasComparisonKeyword =
    /điền dấu|chọn dấu|dấu thích hợp|dấu cần điền|dấu nào|so sánh|vào ô trống|vào chỗ chấm|thích hợp vào/i.test(cleanQ) ||
    /(\.\.\.|…|___|__|\?\s*$)/.test(cleanQ);

  // Extract body without "A. ", "B. ", "C. ", "D. " prefix
  const cleanedBodies = options.map((opt) => {
    let b = (opt || '').trim();
    b = b.replace(/^[A-D]\s*[\.:\)]\s*/i, '').trim();
    // Remove $ wrappers if whole string is wrapped
    if (b.startsWith('$') && b.endsWith('$') && b.length > 2) {
      b = b.slice(1, -1).trim();
    }
    return b;
  });

  // Check if options contain comparison signs (> , < , = , \ge, \le)
  const hasGt = cleanedBodies.some((b) => b.includes('>') || /\\(?:gt|ge|geq)\b/.test(b) || b.includes('≥'));
  const hasLt = cleanedBodies.some((b) => b.includes('<') || /\\(?:lt|le|leq)\b/.test(b) || b.includes('≤'));
  const hasEq = cleanedBodies.some((b) => b.includes('=') || /\\(?:eq|equiv)\b/.test(b));

  // Check if at least one option is an expression longer than 3 characters containing a sign
  const isExpressionRepeating = cleanedBodies.some((b) => {
    return (
      b.length > 3 &&
      (b.includes('>') || b.includes('<') || b.includes('=') || b.includes('≥') || b.includes('≤'))
    );
  });

  // Only transform if:
  // (1) The question asks to fill in a sign or compare, OR options have both > and < (meaning comparison set),
  // AND (2) at least one option repeats a longer expression with a comparison operator.
  if ((hasComparisonKeyword || (hasGt && hasLt)) && (isExpressionRepeating || (hasGt && hasLt && hasEq))) {
    // Check if options are already just clean signs
    const alreadyClean = cleanedBodies.every((b) => {
      const trimmed = b.replace(/[\$\s]/g, '');
      return (
        trimmed === '>' ||
        trimmed === '<' ||
        trimmed === '=' ||
        trimmed === '≥' ||
        trimmed === '≤' ||
        trimmed.length === 0 ||
        /không\s*thể|không\s*so\s*sánh|không\s*có\s*dấu|dấu\s*khác/i.test(b)
      );
    });

    if (alreadyClean) {
      const letters = ['A', 'B', 'C', 'D', 'E'];
      const formatted = options.map((opt, idx) => {
        const letter = letters[idx] || `${idx + 1}`;
        const body = cleanedBodies[idx];
        if (opt.match(/^[A-D]\.\s*/i)) return opt;
        return `${letter}. ${body}`;
      });
      return { options: formatted, correctAnswer };
    }

    const letters = ['A', 'B', 'C', 'D', 'E'];
    const newOptions: string[] = [];

    cleanedBodies.forEach((body, idx) => {
      const letter = letters[idx] || `${idx + 1}`;
      const lower = body.toLowerCase();

      // Case: Text indicating "cannot compare" or "other sign"
      if (
        lower.includes('không thể') ||
        lower.includes('không so sánh') ||
        lower.includes('không có dấu') ||
        lower.includes('không xác định') ||
        lower.includes('đáp án khác') ||
        lower.includes('cả 3') ||
        lower.includes('không điền')
      ) {
        newOptions.push(`${letter}. Không thể so sánh`);
        return;
      }

      // Check for operators in priority order
      if (body.includes('\\ge') || body.includes('≥') || body.includes('>=')) {
        newOptions.push(`${letter}. ≥`);
      } else if (body.includes('\\le') || body.includes('≤') || body.includes('<=')) {
        newOptions.push(`${letter}. ≤`);
      } else if (body.includes('>')) {
        newOptions.push(`${letter}. >`);
      } else if (body.includes('<')) {
        newOptions.push(`${letter}. <`);
      } else if (body.includes('=')) {
        newOptions.push(`${letter}. =`);
      } else {
        // If it's the 4th option and 3 preceding options are >, <, =, fallback to "Không thể so sánh"
        if (idx === 3 && newOptions.some((o) => o.includes('>')) && newOptions.some((o) => o.includes('<'))) {
          newOptions.push(`${letter}. Không thể so sánh`);
        } else {
          newOptions.push(`${letter}. ${body}`);
        }
      }
    });

    // Normalize correctAnswer if needed
    let newCorrectAnswer = correctAnswer;
    if (correctAnswer) {
      const trimmedCA = correctAnswer.trim();
      const matchLetter = trimmedCA.match(/^([A-D])(?:\.|\:|\s|$)/i);
      if (matchLetter) {
        newCorrectAnswer = matchLetter[1].toUpperCase();
      } else if (trimmedCA.includes('<')) {
        const idx = newOptions.findIndex((o) => o.includes('<'));
        if (idx !== -1) newCorrectAnswer = letters[idx];
      } else if (trimmedCA.includes('>')) {
        const idx = newOptions.findIndex((o) => o.includes('>'));
        if (idx !== -1) newCorrectAnswer = letters[idx];
      } else if (trimmedCA.includes('=')) {
        const idx = newOptions.findIndex((o) => o.includes('='));
        if (idx !== -1) newCorrectAnswer = letters[idx];
      }
    }

    return { options: newOptions, correctAnswer: newCorrectAnswer };
  }

  return { options, correctAnswer };
}

/**
 * Interface cho bài giải và đáp số đã chuẩn hóa
 */
export interface SyncedHomeworkSolution {
  solutionSteps: string[];
  calculationSteps: string[];
  finalAnswer: string;
}

/**
 * Chuẩn hóa, đồng bộ và làm sạch bài giải cùng đáp số BTVN.
 * - Trích xuất đáp số chính xác từ bước cuối của chuỗi suy luận (chain-of-thought)
 * - Khắc phục tình trạng AI tính ra một đằng (5/4 giờ) nhưng điền đáp số một nẻo (6/8 giờ)
 * - Tách dòng "Đáp số:" ra khỏi các bước tính trung gian để không bị đánh số thứ tự như (12)
 * - Đảm bảo loại bỏ tiền tố thừa "Đáp số:" để tránh hiển thị lặp "Đáp số: Đáp số: ..."
 */
export function cleanAndSyncHomeworkSolution(
  rawSteps?: string[],
  rawFinalAnswer?: string
): SyncedHomeworkSolution {
  const steps = Array.isArray(rawSteps) ? [...rawSteps] : [];
  let answer = (rawFinalAnswer || '').trim();

  let extractedAnswerFromSteps = '';
  const calculationSteps: string[] = [];

  for (let i = 0; i < steps.length; i++) {
    const rawStep = (steps[i] || '').trim();
    if (!rawStep) continue;

    // Kiểm tra xem bước này có phải là dòng kết luận đáp số không
    // Ví dụ: "Đáp số: 5/4 giờ", "12. Đáp số: 5/4 giờ", "Bước 12: Đáp số: ...", "Đáp án: ..."
    const dapSoMatch = rawStep.match(/^(?:(?:bước\s*\d+|\d+)[\.\:\)]\s*)?(?:(?:đ|Đ)áp\s*(?:số|án)|(?:k|K)ết\s*quả)(?:\s*là)?\s*[:\-]?\s*(.+)$/i);

    if (dapSoMatch && dapSoMatch[1]) {
      extractedAnswerFromSteps = dapSoMatch[1].trim();
      // Không đưa vào calculationSteps để tránh bị đánh số như (12)
    } else {
      calculationSteps.push(rawStep);
    }
  }

  // Nếu trong các bước giải có dòng Đáp số suy luận từng bước (Chain-of-thought)
  // thì đó là kết quả tính toán có độ tin cậy và chính xác cao nhất!
  if (extractedAnswerFromSteps) {
    answer = extractedAnswerFromSteps;
  } else if (answer) {
    // Làm sạch tiền tố "Đáp số:" trong finalAnswer nếu có sẵn
    answer = answer.replace(/^(?:(?:đ|Đ)áp\s*(?:số|án)|(?:k|K)ết\s*quả)(?:\s*là)?\s*[:\-]?\s*/i, '').trim();
  }

  return {
    solutionSteps: calculationSteps.length > 0 ? calculationSteps : steps,
    calculationSteps: calculationSteps.length > 0 ? calculationSteps : steps,
    finalAnswer: answer,
  };
}

/**
 * Chuẩn hóa đề bài bài tập (đặc biệt trong BTVN cá nhân):
 * - Bắt buộc xuống dòng khi hết câu hoặc hết ý, không để các câu viết liền nhau thành một khối.
 * - Tách các câu/ý nối nhau bằng dấu gạch ngang (—, –, -) thành từng dòng riêng có gạch đầu dòng.
 * - Xuống dòng sau câu dẫn có dấu hai chấm (:).
 * - Xuống dòng trước các mục chọn hoặc các ý a), b), c), d), A., B., C., D.
 * - Xuống dòng khi kết thúc một câu bằng dấu chấm (.) theo sau là một câu mới.
 * - Loại bỏ triệt để các dấu $ vô tình bọc quanh các dấu chấm điền khuyết (.........) hoặc văn bản tiếng Việt.
 */
export function formatQuestionSentences(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';
  let s = text.trim();

  // If the text is purely a display math equation ($$...$$ or single $...$) or markdown document, preserve it safely
  if (
    (s.startsWith('$$') && s.endsWith('$$')) ||
    (s.startsWith('$') && s.endsWith('$') && !s.slice(1, -1).includes('$')) ||
    s.includes('###') ||
    s.includes('##')
  ) {
    return s;
  }

  // 1. Loại bỏ các dấu $ bọc nhầm quanh dấu chấm điền khuyết (ví dụ: $......$ hoặc $...............$)
  s = s.replace(/\$\s*(\.{2,})\s*\$/g, '$1');
  // Loại bỏ các cặp $ bọc nhầm văn bản tiếng Việt có dấu chấm điền khuyết
  s = s.replace(/\$([^\$\n]*?\.{2,}[^\$\n]*?)\$/g, (_match, inner) => {
    return convertLatexToCleanUnicode(inner);
  });
  // Gỡ bỏ dấu $ đơn độc quanh chỗ chấm nếu có (TRÁNH làm hỏng $$ của LaTeX)
  s = s.replace(/(?<!\$)\$(\s*\.{2,})/g, '$1');
  s = s.replace(/(\.{2,}\s*)\$(?!\$)/g, '$1');

  // Chỉ gỡ bỏ dấu $ ở cuối nếu tổng số dấu $ trong toàn bộ văn bản là số lẻ (bị lệch cặp)
  const totalDollars = (s.match(/\$/g) || []).length;
  if (totalDollars % 2 === 1 && s.endsWith('$') && !s.endsWith('$$')) {
    s = s.slice(0, -1).trim();
  }

  // Khôi phục khoảng trắng nếu từng bị dính chữ (ví dụ "-Chữ số 0ở hàng.........")
  s = s.replace(/^-([a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐàáâãèéêìíòóôõùúýđ\d])/gm, '- $1');
  s = s.replace(/(\d+)\s*(ở\s+hàng)/gi, '$1 $2');

  // 2. Chuẩn hóa dấu gạch ngang phân tách câu/ý (—, –, -):
  // Ví dụ: "... thuộc lớp ......... — Chữ số 0 ở hàng ......... — Chữ số 6 ở hàng ........."
  // Thay thế các dấu gạch ngang này thành ngắt dòng kèm gạch đầu dòng "- "
  s = s.replace(/\s*[—–]\s*([A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐ0-9a-z])/g, '\n- $1');
  s = s.replace(/([.?!:…\s]+|\.{2,})\s*-\s+([A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐ])/g, '$1\n- $2');

  // 3. Xuống dòng sau dấu hai chấm (:) dẫn đầu bài toán nếu theo sau là một câu hoặc ý mới
  // Ví dụ: "Trong số 987 406: Chữ số 9..." -> "Trong số 987 406:\n- Chữ số 9..."
  // Tránh ngắt ở tỉ số (1:2) hoặc giờ phút (14:30)
  s = s.replace(/([a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐàáâãèéêìíòóôõùúýđ\d]\s*:)\s+([A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐ])/g, '$1\n- $2');

  // 4. Xuống dòng trước các mục a), b), c), d) hoặc A., B., C., D. nếu đang viết liền trên cùng 1 hàng
  s = s.replace(/([^\n])\s+([a-dA-D][\)\.](?:\s+|$))/g, '$1\n$2');

  // 5. Nếu có các gạch đầu dòng "- " bị dính liền vào câu trước mà không xuống dòng
  s = s.replace(/([^\n])\s+-\s+([A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐ])/g, '$1\n- $2');

  // 6. Xuống dòng khi hết câu bằng dấu chấm câu (.) theo sau là chữ in hoa bắt đầu câu mới
  // (Ngoại trừ số thập phân như 3.14, viết tắt như TP., ThS., và dấu chấm điền khuyết ...)
  s = s.replace(/(?<!\d|\b(?:TP|ThS|TS|PGS|GS|BS|KS|Mr|Mrs|Ms|STT|Số|số))\.(?!\.|\d)\s+([A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĐ])/g, '.\n$1');

  // 7. Đồng bộ hóa gạch đầu dòng sau câu dẫn:
  // Nếu sau câu dẫn (dòng có dấu hai chấm ":") là dòng không có gạch đầu dòng nhưng dòng tiếp theo lại có "- "
  const lines = s.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const curr = lines[i].trim();
    if (i > 0 && lines[i - 1].trim().endsWith(':')) {
      const next = i + 1 < lines.length ? lines[i + 1].trim() : '';
      if (
        next.startsWith('- ') &&
        !curr.startsWith('- ') &&
        !curr.startsWith('a)') &&
        !curr.startsWith('1)') &&
        !curr.startsWith('$$') &&
        !curr.startsWith('$') &&
        !curr.includes('\\frac') &&
        !curr.includes('\\dfrac') &&
        !curr.startsWith('#')
      ) {
        lines[i] = '- ' + curr;
      }
    }
  }
  s = lines.join('\n');

  // 8. Dọn dẹp khoảng trắng và các dòng trống thừa
  s = s.replace(/\n{3,}/g, '\n\n');
  s = s.replace(/^-\s*-\s*/gm, '- ');

  return s.trim();
}


