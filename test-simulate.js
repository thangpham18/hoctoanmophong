let s = "\\left(\\dfrac{1}{1 \\times 3} + \\dots + \\dfrac{1}{19 \\times 21}\\right) \\times x = \\dfrac{10}{7}";
console.log("0:", s);
s = s.replace(/[\b](egin\b|f\b|ar\b|eta\b|oldsymbol\b|matrix\b|pmod\b)/g, '\\b$1');
s = s.replace(/\f(rac\b|orall\b)/g, '\\f$1');
s = s.replace(/\n(ewline\b|eq\b|abla\b|otin\b|ormal\b)/g, '\\n$1');
s = s.replace(/\r(ight\b|m\b|ightarrow\b|angle\b|ho\b|ef\b)/g, '\\r$1');
s = s.replace(/\t(imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b|o\b|op\b|riangle\b|triangleq\b|ilde\b|au\b|heta\b|vartheta\b)/g, '\\t$1');

s = s.replace(/[\t\r\f\v]+/g, ' ');

// from cleanLatexMathString
s = s.replace(/\\r\\n/g, '\n');
s = s.replace(/\\n(?!ewline|eq|u\b|abla|otin|ormal|rightarrow)/g, '\n');
s = s.replace(/\\r(?!ight|m\b|ightarrow|angle|ho\b|ef\b|floor|ceil)/g, '');

s = s.replace(/(?:\\+\s*[tT]\s*)+(?:\\+times|times|imes|×|\*)/gi, ' \\times ');
s = s.replace(/(?:\\+\s*[tT]\s*){2,}/g, ' ');
s = s.replace(/\\+[tT](?![a-zA-Z])/g, ' ');
s = s.replace(/\\+[tT](?!(au\b|heta\b|vartheta\b|imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b|o\b|op\b|riangle\b|triangleq\b|ilde\b|ag\b|herefore\b|iny\b|frac\b|dfrac\b))/gi, ' ');
s = s.replace(/\\[tT]\b/g, ' ');

s = s.replace(/(^|[^a-zA-Z\\])(times|imes)(?=[a-zA-Z0-9_])/gi, '$1\\times ');
s = s.replace(/(^|[^a-zA-Z\\])(times|imes)/gi, '$1\\times');

s = s.replace(/\\(times|cdot|div)([a-zA-Z0-9])/gi, '\\$1 $2');
s = s.replace(/\\\\+(frac|dfrac|times|div|cdot|begin|end|text|textbf|textit|mathrm|sqrt|overline|underline|approx|le|ge|neq|dots|ldots|cdots|pm|quad|qquad|left|right)/g, '\\$1');

console.log("Final:", s);
