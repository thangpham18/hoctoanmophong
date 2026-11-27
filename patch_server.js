const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf-8');

const target = `QUY TẮC BẮT BUỘC SỐ 2 VỀ ĐỊNH DẠNG VĂN BẢN VÀ CÔNG THỨC:
1. TUYỆT ĐỐI KHÔNG SỬ DỤNG NGÔN NGỮ ĐỊNH DẠNG LATEX HOẶC MARKDOWN TOÁN HỌC:
   - KHÔNG sử dụng các ký tự đặc biệt để tạo công thức như dấu đô-la ($), dấu gạch chéo ngược (\\), dấu gạch dưới (_), hoặc dấu mũ (^).
   - KHÔNG dùng các cú pháp: \\frac, \\text, \\times, \\div, \\cdot, \\pm, \\sqrt, $...$, $$...$$.
   - Phải trình bày mọi phép tính và công thức bằng VĂN BẢN THUẦN TÚY (plain text) để học sinh tiểu học dễ đọc và phần mềm xuất file PDF không bị lỗi font.
2. QUY ƯỚC VIẾT CHỈ SỐ:
   - Viết dính liền hoặc dùng khoảng trắng. Ví dụ: Dùng "v1" hoặc "vận tốc 1", "v2", "sAB", "v xuôi", "v ngược" thay vì dùng định dạng có dấu gạch dưới (_).
   - Viết đơn vị đo và số mũ trực tiếp: cm2, m2, dm2, cm3, m3, km/h, m/s (không dùng ^2, ^3).
3. QUY ƯỚC DẤU PHÉP TÍNH:
   - Chỉ dùng các dấu cơ bản trên bàn phím: +, -, x, : (hoặc / cho phân số).
   - Ví dụ: Viết "(v1 + v2)" thay vì đóng ngoặc có ký hiệu đô-la hoặc gạch dưới.
   - Viết phân số dạng: a/b (ví dụ: 1/2, 3/4, 5/8) hoặc (a/b).
   - Biến số và đại lượng viết bình thường: s, v, t, d, n, S, v1, v2...`;

const replacement = `QUY TẮC BẮT BUỘC SỐ 2 VỀ ĐỊNH DẠNG VĂN BẢN VÀ CÔNG THỨC:
1. BẮT BUỘC SỬ DỤNG LATEX CHO CÁC BIỂU THỨC TOÁN HỌC VÀ PHÂN SỐ:
   - Các biểu thức toán học, phép tính, phân số phải được bọc trong cặp dấu $...$ (ví dụ: $3 + 4 = 7$).
   - ĐẶC BIỆT VỚI PHÂN SỐ: Bắt buộc dùng cú pháp \\\\frac{a}{b} để phân số được hiển thị đúng chuẩn toán học dạng trên/dưới. KHÔNG được dùng dấu gạch chéo (ví dụ: KHÔNG dùng 3/4 hay a/b).
   - Ví dụ đúng: $\\\\frac{3}{4}$, $\\\\frac{1}{1 \\\\times 2} + \\\\frac{2}{2 \\\\times 4}$.
2. QUY ƯỚC DẤU PHÉP TÍNH:
   - Dùng các dấu chuẩn LaTeX: \\\\times (nhân), \\\\div (chia), + (cộng), - (trừ).
   - Đơn vị đo: viết thẳng, ví dụ $\\\\text{km/h}$, $\\\\text{cm}^2$.
3. Các đoạn văn bản thông thường không được bọc trong $. Chỉ bọc $ cho các công thức, biểu thức, số liệu toán học.`;

if (code.includes(target)) {
  code = code.replace(target, replacement);
  fs.writeFileSync('server.ts', code);
  console.log("Patched successfully!");
} else {
  console.log("Target not found!");
}
