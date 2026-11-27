const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Replace the fallback models block
code = code.replace(/const candidateModels = \[\s*requestedModel,\s*"gemini-3.7-flash",\s*"gemini-3.7-flash",\s*"gemini-3.7-flash",\s*\];/m, 
`const candidateModels = [
    requestedModel,
    "gemini-2.5-pro",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-flash-latest",
  ];`);

// Set teacher endpoint to gemini-2.5-pro (the smartest)
code = code.replace(/app\.post\("\/api\/gemini\/teacher-respond", async \(req, res\) => \{\s*try \{\s*const \{ studentMessage/g, 
`app.post("/api/gemini/teacher-respond", async (req, res) => {
    try {
      const { studentMessage`);
// Actually just replace all "gemini-3.7-flash" with "gemini-3.6-flash", except for teacher-respond which gets gemini-2.5-pro

code = code.replace(/preferredModel: "gemini-3.7-flash",/g, 'preferredModel: "gemini-3.6-flash",');

fs.writeFileSync('server.ts', code);
