let json = '{"text": "\\right)"}'; // This simulates the API returning a JSON string with a single backslash before 'r'
try {
  let obj = JSON.parse(json);
  console.log("Parsed:", JSON.stringify(obj.text));
} catch (e) {
  console.log("Error:", e.message);
}
