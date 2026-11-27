const json = '{"text": "\\\\left(\\\\dfrac{1}{1 \\times 3} + \\\\dots + \\\\dfrac{1}{19 \\times 21}\\right) \\times x = \\\\dfrac{10}{7}"}';
const text = JSON.parse(json).text;

console.log("Original parsed text:", JSON.stringify(text));

let s = text;
s = s.replace(/[\b](egin\b|f\b|ar\b|eta\b|oldsymbol\b|matrix\b|pmod\b)/g, '\\b$1');
s = s.replace(/\f(rac\b|orall\b)/g, '\\f$1');
s = s.replace(/\n(ewline\b|eq\b|abla\b|otin\b|ormal\b)/g, '\\n$1');
s = s.replace(/\r(ight\b|m\b|ightarrow\b|angle\b|ho\b|ef\b)/g, '\\r$1');
s = s.replace(/\t(imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b|o\b|op\b|riangle\b|triangleq\b|ilde\b|au\b|heta\b|vartheta\b)/g, '\\t$1');

console.log("Recovered:", JSON.stringify(s));
