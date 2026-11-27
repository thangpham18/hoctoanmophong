let s = "A \right) B \times C \text{ D } \newline E \frac{1}{2} \dots F \qquad G";
console.log("Original:", JSON.stringify(s));

// Recover logic
s = s.replace(/\right\b/g, '\\right'); // wait, \r is carriage return. 
// Let's use JS string literals where \r means CR.
let s2 = "A \right) B \times C \text{ D } \newline E \frac{1}{2} \dots F \qquad G";
console.log("JS Original:", JSON.stringify(s2));

s2 = s2.replace(/\r(ight\b)/g, '\\r$1');
s2 = s2.replace(/\n(ewline\b|eq\b)/g, '\\n$1');
s2 = s2.replace(/\t(imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b)/g, '\\t$1');
s2 = s2.replace(/\f(rac\b)/g, '\\f$1');

console.log("Recovered:", JSON.stringify(s2));
