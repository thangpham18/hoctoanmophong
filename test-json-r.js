const jsonString = '{"text": "\\right)"}';
const obj = JSON.parse(jsonString);
console.log(JSON.stringify(obj.text));
console.log(obj.text.replace(/[\t\r\f\v]+/g, ' '));
