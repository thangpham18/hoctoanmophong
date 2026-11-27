const json = '{"text": "\\underbrace"}';
try {
  let obj = JSON.parse(json);
  console.log("Parsed:", JSON.stringify(obj.text));
} catch(e) {
  console.log("Error:", e.message);
}
