import { cleanLatexMathString } from './src/utils/textSanitizer.ts';

const text = "\\left(\\dfrac{1}{1 \\times 3} + \\dots + \\dfrac{1}{19 \\times 21}\\right) \\times x = \\dfrac{10}{7}";
console.log("0:", JSON.stringify(text));
let res = cleanLatexMathString(text);
console.log("Final:", JSON.stringify(res));

// Now simulate what happens if the AI produced a single backslash
const text2 = "\\left(\\dfrac{1}{1 \times 3} + \\dots + \\dfrac{1}{19 \times 21}\right) \times x = \\dfrac{10}{7}";
console.log("0 (simulated single backslash):", JSON.stringify(text2));
let res2 = cleanLatexMathString(text2);
console.log("Final:", JSON.stringify(res2));
