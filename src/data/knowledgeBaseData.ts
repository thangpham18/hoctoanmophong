import { KnowledgeDocument } from '../types';

export const INITIAL_KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: 'doc_water_current',
    title: 'Chuyên Đề Toán Chuyển Động Dòng Nước (Cano, Thuyền & Cụm Bèo)',
    fileName: 'Chuyen_De_Toan_Dong_Nuoc_Thay_Tran_Nam.pdf',
    fileType: 'pdf',
    fileSize: '1.4 MB',
    uploadedAt: '2026-08-20',
    gradeLevel: 'Lớp 5',
    topic: 'Toán chuyển động đều',
    authorNote: 'Tài liệu bồi dưỡng học sinh giỏi & thi vào lớp 6 CLC của Thầy Trần Nam.',
    extractedText: `TOÁN CHUYỂN ĐỘNG DÒNG NƯỚC:
1. Bản chất: Khi vật chuyển động trên sông, vận tốc bị tác động bởi vận tốc dòng nước chảy.
2. Hệ thống công thức cốt lõi:
- Vận tốc xuôi dòng: v_xuôi = v_thực + v_nước
- Vận tốc ngược dòng: v_ngược = v_thực - v_nước
- Hiệu vận tốc xuôi và ngược dòng: v_xuôi - v_ngược = 2 * v_nước
- Vận tốc dòng nước: v_nước = (v_xuôi - v_ngược) / 2
- Vận tốc thực của cano (khi nước lặng): v_thực = (v_xuôi + v_ngược) / 2
- Cụm bèo / chiếc thuyền không chèo trôi theo dòng nước: v_bèo = v_nước. Thời gian cụm bèo trôi = Quãng đường / v_nước.
3. Bẫy tỉ số thời gian và vận tốc: Trên cùng một quãng đường sông S, vận tốc và thời gian là hai đại lượng tỉ lệ nghịch: t_xuôi / t_ngược = v_ngược / v_xuôi.`,
    learnedSummary:
      'Tài liệu chuẩn hóa phương pháp giải toán cano dòng nước. Quy tắc then chốt: Hiệu vận tốc xuôi dòng và ngược dòng luôn bằng 2 lần vận tốc dòng nước ($2 \\times v_{nước}$). Vận tốc trôi của bè nứa/cụm bèo chính bằng vận tốc dòng nước. Sử dụng tỉ số thời gian để thiết lập tỉ số vận tốc trên cùng một quãng sông.',
    keyRules: [
      '$v_{xuôi} = v_{thực} + v_{nước}$',
      '$v_{ngược} = v_{thực} - v_{nước}$',
      '$v_{nước} = \\frac{v_{xuôi} - v_{ngược}}{2}$',
      '$v_{thực} = \\frac{v_{xuôi} + v_{ngược}}{2}$',
      'Trên cùng một khúc sông $S$: $\\frac{v_{xuôi}}{v_{ngược}} = \\frac{t_{ngược}}{t_{xuôi}}$',
      'Cụm bèo trôi: $v_{bèo} = v_{nước} \\Rightarrow t_{bèo} = \\frac{S}{v_{nước}}$',
    ],
    sampleProblemPatterns: [
      {
        problem:
          'Một cano đi xuôi dòng từ bến A đến bến B hết 2 giờ, đi ngược dòng từ B về A hết 3 giờ. Biết vận tốc dòng nước là 3 km/h. Tính quãng đường sông AB.',
        method: 'Phương pháp phân tích tỉ số vận tốc và thời gian trên cùng quãng đường',
        formula: '$\\frac{v_{xuôi}}{v_{ngược}} = \\frac{t_{ngược}}{t_{xuôi}} = \\frac{3}{2}; v_{xuôi} - v_{ngược} = 2 \\times v_{nước} = 6 \\text{ km/h}$',
        solutionSnippet:
          'Tỉ số vận tốc xuôi dòng và ngược dòng là 3/2. Hiệu hai vận tốc là 2 * 3 = 6 km/h. Vận tốc xuôi dòng là 6 / (3 - 2) * 3 = 18 km/h. Quãng đường AB = 18 * 2 = 36 km.',
      },
      {
        problem:
          'Một chiếc thuyền xuôi dòng từ A đến B mất 32 phút, một cụm bèo trôi từ A đến B mất bao lâu biết vận tốc thuyền khi nước lặng là 25 km/h và dòng nước là 5 km/h?',
        method: 'Tính vận tốc xuôi và quy đổi thời gian bèo trôi',
        formula: '$v_{xuôi} = 25 + 5 = 30 \\text{ km/h}; S = 30 \\times \\frac{32}{60} = 16 \\text{ km}; t_{bèo} = \\frac{16}{5} = 3.2 \\text{ giờ}$',
        solutionSnippet:
          'Vận tốc xuôi dòng là 30 km/h. Quãng đường sông là 16 km. Thời gian cụm bèo trôi là 16 : 5 = 3.2 giờ = 3 giờ 12 phút.',
      },
    ],
    isActive: true,
    status: 'ready',
  },
  {
    id: 'doc_supposition_method',
    title: 'Bí Kíp Phương Pháp Giả Thiết Tạm - Toán Gà Chó & Xe 2 Bánh, 4 Bánh',
    fileName: 'Bi_Kip_Gia_Thiet_Tam_Co_Mai_Huong.docx',
    fileType: 'docx',
    fileSize: '850 KB',
    uploadedAt: '2026-08-21',
    gradeLevel: 'Lớp 5',
    topic: 'Toán có lời văn',
    authorNote: 'Phương pháp giả thiết thuận và giả thiết nghịch của Cô Mai Hương.',
    extractedText: `PHƯƠNG PHÁP GIẢ THIẾT TẠM (BÀI TOÁN GÀ VÀ CHÓ, BÃI ĐỖ XE, BÀI THI CỘNG TRỪ ĐIỂM):
Quy trình 4 bước giải kinh điển:
Bước 1: Giả sử tất cả các đối tượng đều thuộc về một loại (Ví dụ: Giả sử tất cả 36 con đều là gà).
Bước 2: Tính tổng đại lượng suy ra từ giả thiết (Tổng số chân gà giả định = 36 * 2 = 72 chân).
Bước 3: So sánh với đại lượng thực tế trong đề bài để tìm độ lệch (chênh lệch/độ dôi hoặc độ hụt): Độ hụt = 100 - 72 = 28 chân.
Bước 4: Tính số đối tượng loại kia bằng cách chia độ lệch tổng cho độ lệch của 1 đối tượng:
- Mỗi con chó nhiều hơn mỗi con gà: 4 - 2 = 2 (chân).
- Số con chó là: 28 / 2 = 14 (con).
- Số con gà là: 36 - 14 = 22 (con).
Mở rộng: Áp dụng tương tự cho bài toán thi đúng cộng 5 điểm, làm sai trừ 3 điểm.`,
    learnedSummary:
      'Kỹ thuật giả thiết tạm cực mạnh cho các bài toán hai đại lượng biến thiên. Bốn bước chuẩn mực: 1) Giả sử tất cả là loại A; 2) Tính tổng theo giả định; 3) Tìm độ chênh lệch (dôi/hụt) so với đề bài; 4) Chia cho độ chênh lệch đơn vị để tìm số lượng loại B.',
    keyRules: [
      'Giả định cực trị: Giả sử $N$ đối tượng đều là loại $A$ có giá trị $k_A$',
      'Tổng giả định: $T_{giả} = N \\times k_A$',
      'Độ chênh lệch tổng: $\\Delta T = |T_{thực} - T_{giả}|$',
      'Độ chênh lệch đơn vị: $\\Delta k = |k_B - k_A|$ (hoặc $k_{đúng} - (-k_{sai}) = k_{đúng} + k_{sai}$ trong bài thi điểm)',
      'Số đối tượng loại $B$: $N_B = \\frac{\\Delta T}{\\Delta k}$',
      'Số đối tượng loại $A$: $N_A = N - N_B$',
    ],
    sampleProblemPatterns: [
      {
        problem:
          'Vừa gà vừa chó, bó lại cho tròn, 36 con, 100 chân chẵn. Hỏi có bao nhiêu con gà, bao nhiêu con chó?',
        method: 'Giả thiết tạm giả sử tất cả là gà',
        formula: 'N_{chó} = \\frac{100 - (36 \\times 2)}{4 - 2} = \\frac{28}{2} = 14 \\text{ con}',
        solutionSnippet:
          'Giả sử cả 36 con đều là gà, tổng số chân là 36 * 2 = 72 chân. Số chân hụt đi là 100 - 72 = 28 chân. Mỗi con chó nhiều hơn mỗi con gà 2 chân. Số con chó là 28 : 2 = 14 con. Số con gà là 36 - 14 = 22 con.',
      },
      {
        problem:
          'Một bài kiểm tra có 20 câu hỏi. Mỗi câu đúng được 5 điểm, mỗi câu sai hoặc không làm bị trừ 2 điểm. Bạn Nam được 58 điểm. Hỏi Nam làm đúng bao nhiêu câu?',
        method: 'Giả thiết tạm bài toán thi điểm',
        formula: 'N_{sai} = \\frac{(20 \\times 5) - 58}{5 + 2} = \\frac{42}{7} = 6 \\text{ câu}',
        solutionSnippet:
          'Giả sử Nam làm đúng cả 20 câu thì được 20 * 5 = 100 điểm. Số điểm bị giảm là 100 - 58 = 42 điểm. Thay 1 câu đúng bằng 1 câu sai giảm 5 + 2 = 7 điểm. Số câu Nam làm sai là 42 : 7 = 6 câu. Số câu đúng là 20 - 6 = 14 câu.',
      },
    ],
    isActive: true,
    status: 'ready',
  },
  {
    id: 'doc_sum_ratio_trap',
    title: 'Kỹ Thuật Sơ Đồ Đoạn Thẳng Toán Tổng - Tỉ & Hiệu - Tỉ Nâng Cao (Bẫy Cho - Nhận)',
    fileName: 'So_Do_Doan_Thang_Tong_Ti_Hieu_Ti.png',
    fileType: 'image',
    fileSize: '2.1 MB',
    uploadedAt: '2026-08-22',
    gradeLevel: 'Lớp 4',
    topic: 'Toán có lời văn',
    authorNote: 'Ảnh chụp bảng sơ đồ đoạn thẳng phương pháp trực quan thi HSG Lớp 4 & 5.',
    extractedText: `TOÁN TỔNG - TỈ VÀ HIỆU - TỈ NÂNG CAO (DẠNG TOÁN CHO NHẬN):
Quy tắc bất biến:
1. Khi hai người (hoặc 2 thùng) chuyển qua chuyển lại cho nhau: TỔNG KHÔNG ĐỔI.
- Hãy vẽ sơ đồ ở THỜI ĐIỂM LÚC SAU (khi đã biết tỉ số mới) để tìm số lượng lúc sau của mỗi bên dựa vào Tổng không đổi.
- Sau đó tìm số lượng lúc đầu: Trả lại lượng đã nhận / Lấy lại lượng đã cho.
2. Khi hai đối tượng CÙNG THÊM hoặc CÙNG BỚT một lượng như nhau (hoặc cùng tăng theo năm tuổi): HIỆU KHÔNG ĐỔI.
- Hiệu số tuổi của hai người không bao giờ thay đổi theo thời gian.
- Vẽ sơ đồ đoạn thẳng tại thời điểm biết tỉ số, lấy Hiệu chia cho Hiệu số phần bằng nhau để tìm giá trị 1 phần.`,
    learnedSummary:
      'Kỹ thuật xác định đại lượng bất biến trong toán tỉ số: Trong bài toán chuyển đổi qua lại, TỔNG LÀ ĐẠI LƯỢNG BẤT BIẾN; Trong bài toán cùng thêm/cùng bớt hoặc toán tuổi, HIỆU LÀ ĐẠI LƯỢNG BẤT BIẾN. Luôn vẽ sơ đồ tại thời điểm đã biết tỉ số rõ ràng.',
    keyRules: [
      'Hai đối tượng chuyển cho nhau: $\\text{Tổng}_{lúc\\,đầu} = \\text{Tổng}_{lúc\\,sau} = \\text{Hằng số}$',
      'Cùng thêm / Cùng bớt $k$ đơn vị hoặc bài toán tuổi: $\\text{Hiệu}_{lúc\\,đầu} = \\text{Hiệu}_{lúc\\,sau} = \\text{Hằng số}$',
      'Giá trị một phần: $1\\,\\text{phần} = \\frac{\\text{Tổng}}{\\text{Tổng số phần}} = \\frac{\\text{Hiệu}}{\\text{Hiệu số phần}}$',
      'Số bé = Giá trị 1 phần $\\times$ Số phần số bé; Số lớn = Giá trị 1 phần $\\times$ Số phần số lớn',
    ],
    sampleProblemPatterns: [
      {
        problem:
          'Hai thùng dầu có tất cả 120 lít dầu. Nếu chuyển 15 lít từ thùng thứ nhất sang thùng thứ hai thì số dầu ở thùng thứ hai gấp đôi số dầu ở thùng thứ nhất. Tính số dầu ban đầu của mỗi thùng.',
        method: 'Dùng quy tắc Tổng không đổi vẽ sơ đồ lúc sau',
        formula: '\\text{Thùng 1 lúc sau} = \\frac{120}{1 + 2} \\times 1 = 40 \\text{ lít}; \\text{Thùng 1 ban đầu} = 40 + 15 = 55 \\text{ lít}',
        solutionSnippet:
          'Khi chuyển dầu qua lại giữa hai thùng, tổng số lít dầu không đổi là 120 lít. Lúc sau thùng 2 gấp đôi thùng 1 (thùng 1: 1 phần, thùng 2: 2 phần). Tổng số phần là 3. Thùng 1 lúc sau có: 120 : 3 * 1 = 40 lít. Số dầu thùng 1 ban đầu là: 40 + 15 = 55 lít. Thùng 2 ban đầu là: 120 - 55 = 65 lít.',
      },
    ],
    isActive: true,
    status: 'ready',
  },
  {
    id: 'doc_geometry_cut_paste',
    title: 'Hình Học Lớp 5: Kỹ Thuật Ghép Hình, Cắt Dán & Tỉ Số Diện Tích Tam Giác',
    fileName: 'Hinh_Hoc_Ti_So_Dien_Tich_Tam_Giac.pdf',
    fileType: 'pdf',
    fileSize: '3.2 MB',
    uploadedAt: '2026-08-22',
    gradeLevel: 'Lớp 5',
    topic: 'Hình học & Đo lường',
    authorNote: 'Tuyển tập 50 bài hình học chuyên sâu thi vào lớp 6 Chuyên Hà Nội - Amsterdam.',
    extractedText: `TỈ SỐ DIỆN TÍCH TAM GIÁC & CẮT GHÉP HÌNH HỌC LỚP 5:
Định lý tỉ số diện tích:
1. Hai tam giác có CHUNG CHIỀU CAO (hoặc chiều cao bằng nhau) thì tỉ số diện tích bằng tỉ số hai đáy tương ứng:
S_1 / S_2 = a_1 / a_2.
2. Hai tam giác có CHUNG ĐÁY (hoặc đáy bằng nhau) thì tỉ số diện tích bằng tỉ số hai chiều cao tương ứng:
S_1 / S_2 = h_1 / h_2.
3. Trong hình thang ABCD (AB // CD) có hai đường chéo AC và BD cắt nhau tại O:
- S_AOD = S_BOC (Hai cánh bướm bằng nhau).
- S_AOB * S_COD = S_AOD * S_BOC = (S_AOD)^2.`,
    learnedSummary:
      'Kỹ thuật giải hình học phẳng nâng cao bằng tỉ số diện tích. Nhận diện các cặp tam giác có chung đáy hoặc chung chiều cao. Đặc biệt trong hình thang, hai tam giác hai bên đường chéo (cánh bướm) luôn có diện tích bằng nhau và tích diện tích hai đáy bằng bình phương diện tích cánh bướm.',
    keyRules: [
      'Chung chiều cao $h$: $\\frac{S_1}{S_2} = \\frac{a_1}{a_2}$',
      'Chung đáy $a$: $\\frac{S_1}{S_2} = \\frac{h_1}{h_2}$',
      'Hình thang có 2 đường chéo cắt nhau tại $O$: $S_{AOD} = S_{BOC}$ (Diện tích 2 tam giác sườn bằng nhau)',
      'Hệ thức hình thang: $S_{AOB} \\times S_{COD} = S_{AOD} \\times S_{BOC} = (S_{AOD})^2$',
    ],
    sampleProblemPatterns: [
      {
        problem:
          'Cho hình thang ABCD (đáy nhỏ AB, đáy lớn CD) có hai đường chéo cắt nhau tại O. Biết diện tích tam giác AOB là 4 cm² và diện tích tam giác COD là 9 cm². Tính diện tích hình thang ABCD.',
        method: 'Áp dụng hệ thức tỉ số diện tích hình thang',
        formula: 'S_{AOD} = S_{BOC} = \\sqrt{S_{AOB} \\times S_{COD}} = \\sqrt{4 \\times 9} = 6 \\text{ cm}^2; S_{ABCD} = 4 + 9 + 6 + 6 = 25 \\text{ cm}^2',
        solutionSnippet:
          'Diện tích tam giác AOD = BOC = căn bậc hai của (4 * 9) = 6 cm². Diện tích hình thang ABCD = 4 + 9 + 6 + 6 = 25 cm².',
      },
    ],
    isActive: true,
    status: 'ready',
  },
  {
    id: 'doc_cauchy_inequality',
    title: 'Đại Số Lớp 8-9: Kỹ Thuật Chọn Điểm Rơi Bất Đẳng Thức Cauchy & Tìm Min - Max',
    fileName: 'Bat_Dang_Thuc_Cauchy_Diem_Roi_Lop9.docx',
    fileType: 'docx',
    fileSize: '1.1 MB',
    uploadedAt: '2026-08-23',
    gradeLevel: 'Lớp 9',
    topic: 'Đại số',
    authorNote: 'Tài liệu chuyên đề Bất đẳng thức thi vào Lớp 10 Chuyên Toán.',
    extractedText: `BẤT ĐẲNG THỨC CAUCHY (AM-GM) VÀ KỸ THUẬT CHỌN ĐIỂM RƠI:
1. Bất đẳng thức Cauchy cho 2 số không âm:
a + b >= 2 * sqrt(a * b). Dấu "=" xảy ra khi và chỉ khi a = b.
Hệ quả: (a + b)^2 >= 4 * a * b; a * b <= ((a + b)/2)^2; 1/a + 1/b >= 4/(a + b).
2. Kỹ thuật tách ghép chọn điểm rơi:
- Dự đoán dấu bằng xảy ra tại điểm đối xứng (ví dụ a = b = c = 1 hoặc a = 2).
- Tách một hạng tử thành tỉ lệ thích hợp k * a để khi nhân với biểu thức nghịch đảo sẽ triệt tiêu biến số đúng tại điểm rơi.`,
    learnedSummary:
      'Chuyên đề bất đẳng thức AM-GM cho lớp 8-9. Bí quyết: Luôn dự đoán dấu bằng (điểm rơi đối xứng hoặc biên), từ đó thêm bớt hằng số hoặc tách hạng tử theo hệ số cân bằng trước khi áp dụng Cauchy.',
    keyRules: [
      'Cauchy cho 2 số dương $a, b > 0$: $a + b \\ge 2\\sqrt{ab}$. Dấu "=" khi $a = b$',
      'Cauchy Schwarz dạng Engel (BĐT Svac-xơ): $\\frac{x_1^2}{a_1} + \\frac{x_2^2}{a_2} \\ge \\frac{(x_1 + x_2)^2}{a_1 + a_2}$',
      'Bất đẳng thức nghịch đảo: $\\frac{1}{a} + \\frac{1}{b} \\ge \\frac{4}{a + b}$',
      'Kỹ thuật điểm rơi: Tách $x = \\alpha x + (1 - \\alpha) x$ sao cho $\\alpha x = \\frac{k}{x}$ tại điểm dấu bằng',
    ],
    sampleProblemPatterns: [
      {
        problem:
          'Cho số thực dương $x \\ge 2$. Tìm giá trị nhỏ nhất của biểu thức $P = x + \\frac{1}{x}$.',
        method: 'Tách ghép hạng tử chọn điểm rơi tại x = 2',
        formula: 'P = \\left(\\frac{x}{4} + \\frac{1}{x}\\right) + \\frac{3x}{4} \\ge 2\\sqrt{\\frac{x}{4} \\cdot \\frac{1}{x}} + \\frac{3 \\cdot 2}{4} = 1 + \\frac{3}{2} = \\frac{5}{2}',
        solutionSnippet:
          'Dự đoán dấu "=" xảy ra khi x = 2. Khi đó 1/x = 1/2, ta ghép với x/4 (vì 2/4 = 1/2). Ta tách P = (x/4 + 1/x) + 3x/4. Áp dụng Cauchy cho 2 số dương x/4 và 1/x: x/4 + 1/x >= 2 * sqrt(1/4) = 1. Vì x >= 2 nên 3x/4 >= 6/4 = 3/2. Do đó P >= 1 + 3/2 = 5/2. GTNN là 5/2 khi x = 2.',
      },
    ],
    isActive: true,
    status: 'ready',
  },
];
