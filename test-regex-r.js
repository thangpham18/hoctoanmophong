let s = "\\left( x \\right)";
console.log("Original:", s);
s = s.replace(/\\r(?!ight|m\b|ightarrow|angle|ho\b|ef\b|floor|ceil)/g, '');
console.log("After:", s);
