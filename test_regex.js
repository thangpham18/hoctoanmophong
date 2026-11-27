const { prepareMarkdownWithMath } = require('./src/utils/textSanitizer.ts');
// wait, textSanitizer is TS. I can just test the regex.
const s = "(m \\ge n)";
console.log(s.replace(/\\ge\b/g, '≥'));
