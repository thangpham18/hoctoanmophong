const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf-8');

const target1 = 'và ĐẶC BIỆT LÀ BẮT BUỘC 100% BÁM SÁT ĐÚNG DẠNG TOÁN ĐƯỢC CHỌN';
code = code.replace(target1, '${referenceFileBase64 ? "và ĐẶC BIỆT LÀ BẮT BUỘC 100% MÔ PHỎNG LẠI CHÍNH XÁC DẠNG TOÁN TRONG TÀI LIỆU MẪU ĐÍNH KÈM (Bỏ qua hoàn toàn các chủ đề đã chọn trên form)" : "và ĐẶC BIỆT LÀ BẮT BUỘC 100% BÁM SÁT ĐÚNG DẠNG TOÁN ĐƯỢC CHỌN"}');

const target2 = `QUY TẮC BẮT BUỘC SỐ 1: \${referenceFileBase64 ? 'ƯU TIÊN 100% THEO TÀI LIỆU MẪU ĐÍNH KÈM' : \`100% CÂU HỎI PHẢI THUỘC ĐÚNG DẠNG TOÁN ĐÃ CHỌN ("\${combinedTopic}")\`}`;
const replacement2 = `QUY TẮC BẮT BUỘC SỐ 1: \${referenceFileBase64 ? 'ƯU TIÊN 100% THEO TÀI LIỆU MẪU ĐÍNH KÈM' : \`100% CÂU HỎI PHẢI THUỘC ĐÚNG DẠNG TOÁN ĐÃ CHỌN ("\${combinedTopic}")\`}`;
// No wait, let's just do a big replace on systemPrompt.

fs.writeFileSync('server.ts', code);
