import { SampleExamTemplate } from '../types';

export const SAMPLE_EXAM_TEMPLATES: SampleExamTemplate[] = [
  {
    id: 'exam_sample_1',
    title: 'Đề Kiểm tra Giữa Học kỳ I - Toán Lớp 5',
    gradeLevel: 'Lớp 5',
    durationMinutes: 40,
    examType: 'mid_term',
    badge: 'Giữa Kỳ • 40 phút',
    description: 'Cấu trúc gồm 6 câu Trắc nghiệm (3.0đ) và 4 bài Tự luận (7.0đ): Phân số, Số thập phân, Hình học & Toán chuyển động.',
    questionsCount: 10,
    content: `UBND QUẬN CẦU GIẤY - TRƯỜNG TIỂU HỌC DỊCH VỌNG A
ĐỀ KIỂM TRA ĐỊNH KỲ GIỮA HỌC KỲ I - NĂM HỌC 2025 - 2026
MÔN: TOÁN - LỚP 5 (Thời gian làm bài: 40 phút)

PHẦN I. TRẮC NGHIỆM (3,0 điểm) - Khoanh vào chữ cái đặt trước câu trả lời đúng:
Câu 1 (0,5 điểm): Chữ số 7 trong số thập phân 125,78 có giá trị là:
A. 7
B. 7/10
C. 7/100
D. 70

Câu 2 (0,5 điểm): Phân số thập phân 45/100 được viết dưới dạng số thập phân là:
A. 4,5
B. 0,45
C. 0,045
D. 45,0

Câu 3 (0,5 điểm): 5m 6dm = ...... m. Số thích hợp điền vào chỗ chấm là:
A. 5,6
B. 5,06
C. 56
D. 0,56

Câu 4 (0,5 điểm): Một mảnh đất hình chữ nhật có chiều dài 24m, chiều rộng bằng 2/3 chiều dài. Diện tích mảnh đất là:
A. 384 m²
B. 160 m²
C. 192 m²
D. 48 m²

Câu 5 (0,5 điểm): Hỗn số 3 2/5 được chuyển thành phân số nào sau đây?
A. 11/5
B. 17/5
C. 6/5
D. 15/5

Câu 6 (0,5 điểm): Một lớp học có 30 học sinh, trong đó có 18 học sinh nữ. Tỉ số phần trăm của số học sinh nữ so với cả lớp là:
A. 40%
B. 50%
C. 60%
D. 75%

PHẦN II. TỰ LUẬN (7,0 điểm)
Bài 1 (2,0 điểm): Đặt tính rồi tính:
a) 35,6 + 48,27
b) 92,4 - 36,85
c) 14,5 × 3,4
d) 75,6 : 6

Bài 2 (1,5 điểm): Tìm x:
a) x - 12,5 = 34,7
b) x × 2,4 = 19,2

Bài 3 (2,5 điểm): Một ô tô đi từ A lúc 7 giờ 30 phút và đến B lúc 10 giờ. Dọc đường ô tô nghỉ 15 phút. Vận tốc của ô tô là 48 km/giờ.
a) Tính thời gian ô tô thực đi trên quãng đường AB.
b) Tính độ dài quãng đường AB.

Bài 4 (1,0 điểm): Tính nhanh:
0,25 × 612 × 4 + 0,5 × 388 × 2`
  },
  {
    id: 'exam_sample_2',
    title: 'Đề Khảo sát Năng lực & Ôn thi Lớp 6 CLC - Toán Lớp 5',
    gradeLevel: 'Lớp 5',
    durationMinutes: 45,
    examType: 'gifted_entrance',
    badge: 'Thi CLC • 45 phút',
    description: 'Đề nâng cao đánh giá tư duy logic, dãy số có quy luật, cấu tạo số và toán chuyển động nâng cao.',
    questionsCount: 8,
    content: `TRƯỜNG THCS & THPT NGUYỄN TẤT THÀNH - ĐỀ THI ĐÁNH GIÁ NĂNG LỰC
MÔN: TOÁN LỚP 5 - VÀO LỚP 6 NÂNG CAO (Thời gian: 45 phút)

PHẦN 1: ĐIỀN ĐÁP SỐ (5,0 điểm - Mỗi câu 1,0 điểm)
Câu 1: Cho dãy số: 3, 8, 13, 18, 23, ... Tìm số hạng thứ 50 của dãy số trên.
Câu 2: Tổng của hai số là 2024. Nếu lấy số lớn chia cho số bé được thương là 3 và dư 24. Tìm số lớn.
Câu 3: Một hình chữ nhật có chu vi 120m. Nếu tăng chiều rộng thêm 6m và giữ nguyên chiều dài thì diện tích tăng thêm 216 m². Tính diện tích hình chữ nhật ban đầu.
Câu 4: Hiện nay tuổi mẹ gấp 3 lần tuổi con. 4 năm trước mẹ hơn con 24 tuổi. Hỏi hiện nay con bao nhiêu tuổi?
Câu 5: Có bao nhiêu số có 3 chữ số mà trong mỗi số đều có ít nhất một chữ số 5?

PHẦN 2: TỰ LUẬN TRÌNH BÀY CHI TIẾT (5,0 điểm)
Bài 1 (2,5 điểm): Hai bến sông A và B cách nhau 45 km. Một ca nô xuôi dòng từ A đến B hết 1 giờ 30 phút, ngược dòng từ B về A hết 2 giờ 15 phút. Tính vận tốc của ca nô khi nước lặng và vận tốc của dòng nước.
Bài 2 (2,5 điểm): Cho tam giác ABC có diện tích 180 cm². Trên cạnh BC lấy điểm M sao cho BM = 2/3 MC. Nối AM, trên cạnh AM lấy điểm N sao cho AN = 1/2 NM. Tính diện tích tam giác ABN.`
  },
  {
    id: 'exam_sample_3',
    title: 'Đề Kiểm tra 15 Phút - Phân số & Các phép tính (Lớp 4 & 5)',
    gradeLevel: 'Lớp 4',
    durationMinutes: 15,
    examType: '15_minutes',
    badge: '15 Phút • Nhanh',
    description: 'Đề kiểm tra nhanh củng cố kiến thức rút gọn phân số, quy đồng mẫu số và cộng trừ phân số.',
    questionsCount: 5,
    content: `TRƯỜNG TIỂU HỌC NGUYỄN DU - BÀI KIỂM TRA 15 PHÚT MÔN TOÁN LỚP 4
Chuyên đề: Phân số và các phép tính cơ bản

Câu 1 (2,0 điểm): Rút gọn các phân số sau về phân số tối giản:
a) 15/25
b) 36/48

Câu 2 (2,0 điểm): Quy đồng mẫu số hai phân số 3/4 và 5/6.

Câu 3 (3,0 điểm): Thực hiện phép tính:
a) 2/5 + 3/7
b) 7/9 - 1/3
c) 3/4 × 8/9

Câu 4 (3,0 điểm): Một cửa hàng buổi sáng bán được 3/8 bao gạo, buổi chiều bán được 2/5 bao gạo. Hỏi cả ngày cửa hàng bán được bao nhiêu phần của bao gạo và còn lại bao nhiêu phần?`
  },
  {
    id: 'exam_sample_4',
    title: 'Đề Kiểm tra Cuối Học kỳ I - Toán Lớp 6 (Kết nối tri thức)',
    gradeLevel: 'Lớp 6',
    durationMinutes: 60,
    examType: 'final_term',
    badge: 'Học kỳ I • 60 phút',
    description: 'Đề thi chuẩn THCS gồm Tập hợp số tự nhiên, Số nguyên, Tính chia hết, Hình học trực quan (Hình thoi, Hình bình hành).',
    questionsCount: 12,
    content: `PHÒNG GD&ĐT QUẬN HOÀN KIẾM - ĐỀ THI HỌC KỲ I MÔN TOÁN LỚP 6
Thời gian làm bài: 60 phút (Không kể thời gian phát đề)

I. PHẦN TRẮC NGHIỆM (3,0 điểm) - Chọn đáp án đúng nhất:
Câu 1: Tập hợp các số nguyên lớn hơn -3 và nhỏ hơn 2 là:
A. {-2; -1; 0; 1}
B. {-3; -2; -1; 0; 1}
C. {-2; -1; 0; 1; 2}
D. {-3; -2; -1; 0; 1; 2}

Câu 2: Số nào sau đây chia hết cho cả 2, 3, 5 và 9?
A. 1350
B. 1420
C. 1532
D. 2355

Câu 3: Kết quả của phép tính (-15) + (-25) là:
A. 40
B. -40
C. -10
D. 10

Câu 4: Hình thoi có độ dài hai đường chéo là 8cm và 10cm thì diện tích là:
A. 80 cm²
B. 40 cm²
C. 36 cm²
D. 18 cm²

II. PHẦN TỰ LUẬN (7,0 điểm)
Bài 1 (2,0 điểm): Thực hiện phép tính (hợp lý nếu có thể):
a) 35.64 + 35.36 - 1500
b) (-125) + 48 + 125 + (-38)
c) 250 : [50 - (4.5² - 2³.10)]

Bài 2 (2,0 điểm): Tìm số nguyên x biết:
a) 3x - 15 = 45
b) 2^(x+1) - 2^x = 32

Bài 3 (2,0 điểm): Một mảnh vườn hình chữ nhật có chiều dài 20m, chiều rộng 12m. Người ta để một phần đất làm lối đi rộng 2m bao quanh vườn, phần còn lại trồng rau.
a) Tính diện tích toàn bộ mảnh vườn.
b) Tính diện tích phần đất trồng rau.

Bài 4 (1,0 điểm): Tìm số tự nhiên n sao cho (2n + 7) chia hết cho (n + 1).`
  }
];
