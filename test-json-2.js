const strings = [
  '{"text": "A \\right) B"}',
  '{"text": "A \\times B"}',
  '{"text": "A \\text{ B }"}',
  '{"text": "A \\newline B"}'
];
strings.forEach(s => {
  const obj = JSON.parse(s);
  console.log("Original JSON:", s);
  console.log("Parsed string:", JSON.stringify(obj.text));
});
