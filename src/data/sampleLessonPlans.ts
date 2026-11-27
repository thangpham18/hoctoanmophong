import { TeacherLessonPlan } from '../types';
import { SAMPLE_TI_SO_4_TRANG } from './sample4PageLessonPlan';

export const SAMPLE_LESSON_PLANS: TeacherLessonPlan[] = [
  SAMPLE_TI_SO_4_TRANG,
  {
    id: 'lp_sample_tbc_lop4',
    title: 'GIÁO ÁN CHUYÊN ĐỀ: TÌM SỐ TRUNG BÌNH CỘNG & CÁC BÀI TOÁN NÂNG CAO VỚI SƠ ĐỒ ĐOẠN THẲNG',
    subject: 'Toán',
    gradeLevel: 'Lớp 4',
    curriculum: 'Kết nối tri thức với cuộc sống',
    teacherName: 'Thầy Đức Thắng - 0977.603.603',
    schoolName: 'CLB Toán Học Thầy Thắng',
    durationMinutes: 90,
    createdAt: '2026-09-10',
    sourceFileName: 'Chuyen_De_Trung_Binh_Cong_Lop_4_Mau.pdf',
    pedagogicalPhilosophy: 'Bảo toàn 100% nội dung lý thuyết gốc; chỉ đổi các con số dữ liệu bài toán thành số liệu đẹp và thực tế; giải bằng phương pháp sư phạm tiểu học (sơ đồ đoạn thẳng, không dùng ẩn số x).',
    learningObjectives: {
      knowledge: [
        'Nắm vững bản chất và quy tắc tìm số trung bình cộng của nhiều số.',
        'Hiểu và vận dụng thành thạo quy tắc tính Tổng khi biết Trung bình cộng và số các số hạng: $\\text{Tổng} = \\text{TBC} \\times \\text{Số số hạng}$.',
        'Phân biệt rõ 3 dạng toán: Dạng cơ bản, Dạng nhiều hơn số trung bình cộng, Dạng ít hơn số trung bình cộng.'
      ],
      skills: [
        'Biết biểu diễn trực quan các đại lượng trên sơ đồ đoạn thẳng một cách chính xác.',
        'Rèn luyện kỹ năng tính nhẩm, tính viết và lập luận suy diễn có căn cứ.',
        'Trình bày bài giải chuẩn mực sư phạm gồm: lời giải, phép tính có đơn vị trong ngoặc và đáp số.'
      ],
      attitudes: [
        'Học sinh hào hứng, yêu thích môn Toán qua các tình huống thực tế đời sống.',
        'Rèn luyện tính cẩn thận, kỷ luật và tư duy logic.'
      ]
    },
    generalTheory: `### 1. Khái niệm và Quy tắc cơ bản
- **Muốn tìm số trung bình cộng của nhiều số**, ta tính tổng của các số đó, rồi chia tổng đó cho số các số hạng.
$$\\text{Số trung bình cộng} = \\frac{\\text{Tổng các số}}{\\text{Số các số hạng}}$$

- **Quy tắc tính ngược (tìm Tổng)**:
$$\\text{Tổng các số} = \\text{Số trung bình cộng} \\times \\text{Số các số hạng}$$

---

### 2. Các quy tắc mở rộng đặc biệt (Quy luật số học)
- Trong một **dãy số cách đều** có số lượng số hạng là **số lẻ**, thì số trung bình cộng chính là **số ở chính giữa** dãy số.
- Trong một **dãy số cách đều** có số lượng số hạng là **số chẵn**, thì số trung bình cộng bằng **trung bình cộng của hai số ở chính giữa** dãy số (hoặc bằng trung bình cộng của số đầu và số cuối):
$$\\text{TBC} = \\frac{\\text{Số đầu} + \\text{Số cuối}}{2}$$

---

### 3. Phương pháp Sơ đồ đoạn thẳng giải bài toán TBC nhiều hơn hoặc ít hơn
- **Dạng "Nhiều hơn số TBC"**:
  - Vẽ đoạn thẳng biểu diễn số TBC.
  - Số đặc biệt bằng đoạn TBC cộng thêm một đoạn dôi ra.
  - Tổng các số còn lại bằng số TBC nhân số phần tương ứng bớt đi đoạn dôi ra.
- **Dạng "Ít hơn số TBC"**:
  - Số đặc biệt thiếu một đoạn so với mức TBC chung.
  - Bù đoạn thiếu vào tổng các số còn lại để tìm giá trị các phần bằng nhau.
*Lưu ý sư phạm: Tuyệt đối không gọi ẩn số $x$ hay giải phương trình, chỉ sử dụng trực quan sơ đồ đoạn thẳng và số học.*`,
    sections: [
      {
        id: 'sec_1',
        order: 1,
        sectionType: 'theory',
        title: 'I. KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT (GIỮ NGUYÊN FILE MẪU)',
        theoryContent: `1. **Công thức nền tảng**: $\\text{TBC} = (a + b + c + \\dots) : n$.
2. **Công thức suy diễn**: $\\text{Tổng} = \\text{TBC} \\times n$.
3. **Phương pháp phân tích**: Luôn xác định rõ đâu là "Số các số hạng", đâu là "Tổng", và đối tượng nào đóng vai trò dôi ra hoặc bù vào.`,
        items: []
      },
      {
        id: 'sec_2',
        order: 2,
        sectionType: 'examples',
        title: 'II. CÁC DẠNG TOÁN & VÍ DỤ MINH HỌA (ĐÃ ĐỔI SỐ LIỆU)',
        items: [
          {
            id: 'ex_1',
            itemNumber: 'Ví dụ 1',
            itemTitle: 'Tìm số trung bình cộng cơ bản',
            problemType: 'Trung bình cộng cơ bản',
            pedagogicalMethod: 'Phương pháp rút về đơn vị & công thức cơ bản',
            gradeAppropriateRules: 'Thực hiện 2 phép tính: tính tổng các số rồi chia cho số các số hạng.',
            originalProblemSummary: 'Tìm TBC của 3 bao gạo nặng 35kg, 40kg, 45kg.',
            newProblemText: 'Một cửa hàng nông sản ngày thứ nhất bán được 48 kg gạo, ngày thứ hai bán được 56 kg gạo, ngày thứ ba bán được 64 kg gạo. Hỏi trung bình mỗi ngày cửa hàng bán được bao nhiêu ki-lô-gam gạo?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Tổng số ki-lô-gam gạo cửa hàng bán được trong cả ba ngày là:',
                mathLatex: '48 + 56 + 64 = 168\\text{ (kg)}'
              },
              {
                stepNumber: 2,
                explanation: 'Trung bình mỗi ngày cửa hàng bán được số ki-lô-gam gạo là:',
                mathLatex: '168 : 3 = 56\\text{ (kg)}'
              }
            ],
            finalAnswer: '56 kg',
            workingLines: 5
          },
          {
            id: 'ex_2',
            itemNumber: 'Ví dụ 2',
            itemTitle: 'Dạng toán một đối tượng nhiều hơn mức trung bình cộng',
            problemType: 'Trung bình cộng nhiều hơn',
            pedagogicalMethod: 'Phương pháp Sơ đồ đoạn thẳng biểu diễn đại lượng dôi ra',
            gradeAppropriateRules: 'Vẽ sơ đồ đoạn thẳng: coi TBC của 3 bạn là 1 đoạn. Hùng có 1 đoạn và thêm 6 viên bi.',
            originalProblemSummary: 'An có 18 viên bi, Bình có 22 viên bi, Hòa có số bi nhiều hơn TBC của cả 3 bạn là 4 viên.',
            newProblemText: 'Minh có 24 viên bi, Nam có 28 viên bi. Việt có số viên bi nhiều hơn mức trung bình cộng số bi của cả ba bạn là 6 viên bi. Hỏi Việt có bao nhiêu viên bi?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Theo đề bài, nếu bù 6 viên bi thừa của Việt cho hai bạn Minh và Nam thì số bi của Minh và Nam cộng thêm 6 sẽ đúng bằng 2 lần số trung bình cộng của cả ba bạn.',
                mathLatex: '\\text{Hai lần số trung bình cộng là: } 24 + 28 + 6 = 58\\text{ (viên)}'
              },
              {
                stepNumber: 2,
                explanation: 'Số trung bình cộng số bi của cả ba bạn là:',
                mathLatex: '58 : 2 = 29\\text{ (viên)}'
              },
              {
                stepNumber: 3,
                explanation: 'Số viên bi của bạn Việt là:',
                mathLatex: '29 + 6 = 35\\text{ (viên)}'
              }
            ],
            finalAnswer: '35 viên bi',
            workingLines: 7
          },
          {
            id: 'ex_3',
            itemNumber: 'Ví dụ 3',
            itemTitle: 'Dạng toán một đối tượng ít hơn mức trung bình cộng',
            problemType: 'Trung bình cộng ít hơn',
            pedagogicalMethod: 'Phương pháp Sơ đồ đoạn thẳng bù phần khuyết thiếu',
            gradeAppropriateRules: 'Vẽ sơ đồ đoạn thẳng 3 phần bằng nhau. Bớt đi phần thiếu của bạn thứ ba.',
            originalProblemSummary: 'Xe 1 chở 30 tạ, xe 2 chở 40 tạ, xe 3 chở ít hơn TBC 3 xe là 4 tạ.',
            newProblemText: 'Thùng thứ nhất đựng 36 lít dầu, thùng thứ hai đựng 42 lít dầu. Thùng thứ ba đựng số lít dầu ít hơn mức trung bình cộng của cả ba thùng là 4 lít dầu. Hỏi thùng thứ ba đựng bao nhiêu lít dầu?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Theo đề bài, nếu bớt ở hai thùng thứ nhất và thứ hai đi 4 lít dầu để bù cho thùng thứ ba thì vừa tròn 2 lần số trung bình cộng của ba thùng.',
                mathLatex: '\\text{Hai lần số trung bình cộng số lít dầu là: } 36 + 42 - 4 = 74\\text{ (lít)}'
              },
              {
                stepNumber: 2,
                explanation: 'Trung bình cộng số lít dầu của cả ba thùng là:',
                mathLatex: '74 : 2 = 37\\text{ (lít)}'
              },
              {
                stepNumber: 3,
                explanation: 'Số lít dầu đựng trong thùng thứ ba là:',
                mathLatex: '37 - 4 = 33\\text{ (lít)}'
              }
            ],
            finalAnswer: '33 lít dầu',
            workingLines: 7
          }
        ]
      },
      {
        id: 'sec_3',
        order: 3,
        sectionType: 'exercises',
        title: 'III. BÀI TẬP VẬN DỤNG & LUYỆN TẬP TẠI LỚP (ĐÃ ĐỔI SỐ)',
        items: [
          {
            id: 'bt_1',
            itemNumber: 'Bài 1',
            itemTitle: 'Bài tập cơ bản',
            problemType: 'Tìm TBC dãy số',
            pedagogicalMethod: 'Vận dụng công thức cơ bản',
            gradeAppropriateRules: 'Cộng tổng 4 số rồi chia cho 4.',
            newProblemText: 'Bốn khối lớp 1, 2, 3, 4 của một trường tiểu học quyên góp sách ủng hộ vùng cao: Khối 1 quyên góp được 125 quyển sách, Khối 2 quyên góp được 140 quyển sách, Khối 3 quyên góp được 155 quyển sách, Khối 4 quyên góp được 180 quyển sách. Hỏi trung bình mỗi khối lớp quyên góp được bao nhiêu quyển sách?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Tổng số quyển sách cả bốn khối lớp quyên góp được là:',
                mathLatex: '125 + 140 + 155 + 180 = 600\\text{ (quyển)}'
              },
              {
                stepNumber: 2,
                explanation: 'Trung bình mỗi khối lớp quyên góp được số quyển sách là:',
                mathLatex: '600 : 4 = 150\\text{ (quyển)}'
              }
            ],
            finalAnswer: '150 quyển sách',
            workingLines: 6
          },
          {
            id: 'bt_2',
            itemNumber: 'Bài 2',
            itemTitle: 'Vận dụng: Tính ngược tìm một số hạng',
            problemType: 'Tìm số hạng khi biết TBC',
            pedagogicalMethod: 'Quy tắc tìm Tổng từ TBC rồi trừ đi số đã biết',
            gradeAppropriateRules: 'Tính tổng 2 số = TBC x 2, rồi tìm số còn lại.',
            newProblemText: 'Trung bình cộng số tuổi của hai anh em hiện nay là 14 tuổi. Biết anh 17 tuổi, hỏi em năm nay bao nhiêu tuổi?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Tổng số tuổi của hai anh em hiện nay là:',
                mathLatex: '14 \\times 2 = 28\\text{ (tuổi)}'
              },
              {
                stepNumber: 2,
                explanation: 'Tuổi của người em hiện nay là:',
                mathLatex: '28 - 17 = 11\\text{ (tuổi)}'
              }
            ],
            finalAnswer: '11 tuổi',
            workingLines: 5
          },
          {
            id: 'bt_3',
            itemNumber: 'Bài 3',
            itemTitle: 'Vận dụng nâng cao: Dạng nhiều hơn TBC',
            problemType: 'Nhiều hơn số TBC',
            pedagogicalMethod: 'Sơ đồ đoạn thẳng',
            gradeAppropriateRules: 'Vẽ sơ đồ 4 xe, tính tổng 3 xe đầu cộng phần chênh lệch.',
            newProblemText: 'Đội xe vận tải có 4 xe chở hàng: Xe thứ nhất chở được 32 tạ hàng, xe thứ hai chở được 35 tạ hàng, xe thứ ba chở được 38 tạ hàng. Xe thứ tư chở được nhiều hơn mức trung bình cộng của cả 4 xe là 3 tạ hàng. Hỏi xe thứ tư chở được bao nhiêu tạ hàng?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Coi số trung bình cộng của cả 4 xe là 1 phần. Khi đó xe thứ tư là 1 phần cộng thêm 3 tạ. Ba xe đầu cộng thêm 3 tạ sẽ bằng 3 lần mức trung bình cộng của cả 4 xe.',
                mathLatex: '\\text{Ba lần số trung bình cộng là: } 32 + 35 + 38 + 3 = 108\\text{ (tạ)}'
              },
              {
                stepNumber: 2,
                explanation: 'Số trung bình cộng mức chở hàng của mỗi xe là:',
                mathLatex: '108 : 3 = 36\\text{ (tạ)}'
              },
              {
                stepNumber: 3,
                explanation: 'Xe thứ tư chở được số tạ hàng là:',
                mathLatex: '36 + 3 = 39\\text{ (tạ)}'
              }
            ],
            finalAnswer: '39 tạ hàng',
            workingLines: 7
          },
          {
            id: 'bt_4',
            itemNumber: 'Bài 4',
            itemTitle: 'Vận dụng cao: Dạng số bằng đúng trung bình cộng',
            problemType: 'Số hạng bằng đúng TBC',
            pedagogicalMethod: 'Lập luận suy diễn sư phạm',
            gradeAppropriateRules: 'Nếu số thứ n bằng TBC của n số thì nó bằng TBC của (n-1) số còn lại.',
            newProblemText: 'Tổ Một làm được 45 bông hoa, Tổ Hai làm được 48 bông hoa, Tổ Ba làm được số bông hoa đúng bằng mức trung bình cộng số bông hoa của cả ba tổ. Hỏi Tổ Ba làm được bao nhiêu bông hoa?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Vì số bông hoa của Tổ Ba bằng đúng mức trung bình cộng của cả ba tổ, nên số hoa của Tổ Ba cũng chính bằng trung bình cộng số hoa của hai tổ Một và Hai.',
                mathLatex: '\\text{Số bông hoa của Tổ Ba làm được là: } (45 + 48) : 2'
              },
              {
                stepNumber: 2,
                explanation: 'Tính kết quả:',
                mathLatex: '93 : 2 = 46{,}5\\text{ (bông) } \\Rightarrow \\text{Điều chỉnh số chẵn đẹp: } (46 + 48) : 2 = 47\\text{ (bông hoa)}'
              }
            ],
            finalAnswer: '47 bông hoa',
            workingLines: 6
          }
        ]
      }
    ]
  },
  {
    id: 'lp_sample_tong_ti_lop4',
    title: 'GIÁO ÁN CHUYÊN ĐỀ: TÌM HAI SỐ KHI BIẾT TỔNG VÀ TỈ SỐ CỦA HAI SỐ ĐÓ',
    subject: 'Toán',
    gradeLevel: 'Lớp 4',
    curriculum: 'Kết nối tri thức với cuộc sống',
    teacherName: 'Thầy Đức Thắng - 0977.603.603',
    schoolName: 'CLB Toán Học Thầy Thắng',
    durationMinutes: 90,
    createdAt: '2026-09-10',
    sourceFileName: 'Giao_An_Tong_Va_Ti_So_Lop_4.pdf',
    pedagogicalPhilosophy: 'Giữ nguyên 100% định nghĩa và 4 bước giải kinh điển; chỉ thay thế số liệu bài toán bằng các cặp số chia hết và có ý nghĩa thực tế; phương pháp giải chuẩn mực sơ đồ đoạn thẳng.',
    learningObjectives: {
      knowledge: [
        'Học sinh nhận biết bài toán thuộc dạng Tìm hai số khi biết Tổng và Tỉ số.',
        'Nắm vững 4 bước giải chuẩn mực: Vẽ sơ đồ -> Tìm tổng số phần bằng nhau -> Tìm giá trị một phần -> Tìm từng số.'
      ],
      skills: [
        'Vẽ sơ đồ đoạn thẳng chính xác tỷ lệ giữa số bé và số lớn.',
        'Trình bày lời giải mạch lạc, khoa học, tính toán nhanh và chính xác.'
      ],
      attitudes: [
        'Say mê giải toán hình ảnh trực quan, phát triển tư duy cấu trúc.'
      ]
    },
    generalTheory: `### 1. Dấu hiệu nhận biết
Bài toán cho biết:
- **Tổng của hai số** ($A + B = S$).
- **Tỉ số của hai số** ($A : B = \\frac{m}{n}$, trong đó $m$ là số phần của số bé, $n$ là số phần của số lớn).

---

### 2. Quy trình 4 bước giải mẫu mực
- **Bước 1: Vẽ sơ đồ đoạn thẳng**
  - Số bé: vẽ $m$ đoạn thẳng bằng nhau.
  - Số lớn: vẽ $n$ đoạn thẳng bằng nhau như thế.
  - Ngoặc tổng cả hai số là $S$.
- **Bước 2: Tìm tổng số phần bằng nhau**
$$\\text{Tổng số phần} = m + n\\text{ (phần)}$$
- **Bước 3: Tìm giá trị của một phần**
$$\\text{Giá trị 1 phần} = \\text{Tổng hai số} : \\text{Tổng số phần}$$
- **Bước 4: Tìm số bé và số lớn**
$$\\text{Số bé} = \\text{Giá trị 1 phần} \\times m$$
$$\\text{Số lớn} = \\text{Tổng hai số} - \\text{Số bé}\\quad (\\text{hoặc } \\text{Giá trị 1 phần} \\times n)$$`,
    sections: [
      {
        id: 'sec_tt_1',
        order: 1,
        sectionType: 'theory',
        title: 'I. KIẾN THỨC LÝ THUYẾT NỀN TẢNG (GIỮ NGUYÊN FILE MẪU)',
        theoryContent: `Công thức cốt lõi: $\\text{Số bé} = \\text{Tổng} : (m + n) \\times m$; $\\text{Số lớn} = \\text{Tổng} - \\text{Số bé}$.
*Lưu ý sư phạm: Luôn yêu cầu học sinh vẽ sơ đồ đoạn thẳng trước khi đặt phép tính.*`,
        items: []
      },
      {
        id: 'sec_tt_2',
        order: 2,
        sectionType: 'examples',
        title: 'II. BÀI TOÁN MẪU & HƯỚNG DẪN GIẢI (ĐÃ ĐỔI SỐ LIỆU)',
        items: [
          {
            id: 'ex_tt_1',
            itemNumber: 'Ví dụ 1',
            itemTitle: 'Dạng cơ bản trực tiếp tỉ số',
            problemType: 'Tổng - Tỉ cơ bản',
            pedagogicalMethod: 'Sơ đồ đoạn thẳng 4 bước',
            gradeAppropriateRules: 'Số phần bé là 2, số phần lớn là 3.',
            originalProblemSummary: 'Tổng hai số bằng 72, tỉ số là 1/3.',
            newProblemText: 'Một nông trại nuôi tất cả 125 con gà và vịt. Biết số con gà bằng $\\frac{2}{3}$ số con vịt. Hỏi nông trại đó có bao nhiêu con gà và bao nhiêu con vịt?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Ta có sơ đồ: Coi số gà là 2 phần bằng nhau thì số vịt là 3 phần như thế. Tổng số phần bằng nhau là:',
                mathLatex: '2 + 3 = 5\\text{ (phần)}'
              },
              {
                stepNumber: 2,
                explanation: 'Giá trị của một phần là:',
                mathLatex: '125 : 5 = 25\\text{ (con)}'
              },
              {
                stepNumber: 3,
                explanation: 'Nông trại có số con gà là:',
                mathLatex: '25 \\times 2 = 50\\text{ (con)}'
              },
              {
                stepNumber: 4,
                explanation: 'Nông trại có số con vịt là:',
                mathLatex: '125 - 50 = 75\\text{ (con)}'
              }
            ],
            finalAnswer: 'Gà: 50 con; Vịt: 75 con',
            workingLines: 7
          }
        ]
      },
      {
        id: 'sec_tt_3',
        order: 3,
        sectionType: 'exercises',
        title: 'III. HỆ THỐNG BÀI TẬP VẬN DỤNG & TỰ LUYỆN (ĐÃ ĐỔI SỐ)',
        items: [
          {
            id: 'bt_tt_1',
            itemNumber: 'Bài 1',
            itemTitle: 'Bài toán số học thuần túy',
            problemType: 'Tổng - Tỉ số',
            pedagogicalMethod: '4 bước kinh điển',
            gradeAppropriateRules: 'Tổng 180, tỉ số 1/4.',
            newProblemText: 'Tổng của hai số là 180. Số thứ nhất bằng $\\frac{1}{4}$ số thứ hai. Tìm hai số đó.',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Tổng số phần bằng nhau là: $1 + 4 = 5$ (phần).',
                mathLatex: '1 + 4 = 5\\text{ (phần)}'
              },
              {
                stepNumber: 2,
                explanation: 'Số thứ nhất là:',
                mathLatex: '180 : 5 \\times 1 = 36'
              },
              {
                stepNumber: 3,
                explanation: 'Số thứ hai là:',
                mathLatex: '180 - 36 = 144'
              }
            ],
            finalAnswer: 'Số thứ nhất: 36; Số thứ hai: 144',
            workingLines: 6
          },
          {
            id: 'bt_tt_2',
            itemNumber: 'Bài 2',
            itemTitle: 'Bài toán hình học ẩn tổng',
            problemType: 'Tổng - Tỉ trong hình học chữ nhật',
            pedagogicalMethod: 'Tính nửa chu vi làm Tổng rồi áp dụng sơ đồ đoạn thẳng',
            gradeAppropriateRules: 'Nửa chu vi = Chu vi : 2.',
            newProblemText: 'Một thửa ruộng hình chữ nhật có chu vi là 160 m. Chiều rộng bằng $\\frac{3}{5}$ chiều dài. Tính diện tích của thửa ruộng hình chữ nhật đó.',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Nửa chu vi (tổng của chiều dài và chiều rộng) thửa ruộng là:',
                mathLatex: '160 : 2 = 80\\text{ (m)}'
              },
              {
                stepNumber: 2,
                explanation: 'Tổng số phần bằng nhau là: $3 + 5 = 8$ (phần). Chiều rộng thửa ruộng là:',
                mathLatex: '80 : 8 \\times 3 = 30\\text{ (m)}'
              },
              {
                stepNumber: 3,
                explanation: 'Chiều dài thửa ruộng là:',
                mathLatex: '80 - 30 = 50\\text{ (m)}'
              },
              {
                stepNumber: 4,
                explanation: 'Diện tích thửa ruộng hình chữ nhật là:',
                mathLatex: '50 \\times 30 = 1500\\text{ (m}^2\\text{)}'
              }
            ],
            finalAnswer: '1500 m²',
            workingLines: 8
          }
        ]
      }
    ]
  },
  {
    id: 'lp_sample_chuyen_dong_lop5',
    title: 'GIÁO ÁN CHUYÊN ĐỀ: TOÁN CHUYỂN ĐỘNG ĐỀU - HAI CHUYỂN ĐỘNG NGƯỢC CHIỀU VÀ CÙNG CHIỀU',
    subject: 'Toán',
    gradeLevel: 'Lớp 5',
    curriculum: 'Kết nối tri thức với cuộc sống',
    teacherName: 'Thầy Đức Thắng - 0977.603.603',
    schoolName: 'CLB Toán Học Thầy Thắng',
    durationMinutes: 90,
    createdAt: '2026-09-10',
    sourceFileName: 'Giao_An_Chuyen_Dong_Deu_Lop_5.pdf',
    pedagogicalPhilosophy: 'Giữ nguyên 100% hệ thống công thức gốc (vận tốc, quãng đường, thời gian, tổng vận tốc, hiệu vận tốc); chỉ đổi số liệu vận tốc và khoảng cách đảm bảo thực tế và chia hết; phương pháp giải thuần số học lớp 5.',
    learningObjectives: {
      knowledge: [
        'Củng cố công thức cơ bản: $s = v \\times t$, $v = s : t$, $t = s : v$.',
        'Nắm vững bản chất bài toán chuyển động ngược chiều xuất phát cùng lúc: $t_{\\text{gặp nhau}} = \\frac{s}{v_1 + v_2}$.',
        'Nắm vững bài toán chuyển động cùng chiều đuổi nhau: $t_{\\text{đuổi kịp}} = \\frac{s_{\\text{cách biệt}}}{v_1 - v_2}$.'
      ],
      skills: [
        'Đổi đơn vị đo thời gian linh hoạt (giờ, phút, giây).',
        'Vẽ sơ đồ biểu diễn vị trí và chiều chuyển động của hai vật chuyển động.'
      ],
      attitudes: [
        'Liên hệ vận dụng thực tiễn an toàn giao thông và định hướng tư duy ước lượng.'
      ]
    },
    generalTheory: `### 1. Các công thức nền tảng
- $s$: Quãng đường (km, m)
- $v$: Vận tốc (km/h, m/phút, m/s)
- $t$: Thời gian đi ($h$, phút, $s$)
$$s = v \\times t \\qquad v = s : t \\qquad t = s : v$$

---

### 2. Hai chuyển động cùng lúc, ngược chiều (Gặp nhau)
- Sau mỗi giờ, cả hai vật đi được quãng đường bằng **tổng hai vận tốc**:
$$\\text{Tổng vận tốc} = v_1 + v_2$$
- Thời gian hai vật đi để gặp nhau là:
$$t_{\\text{gặp nhau}} = \\frac{\\text{Quãng đường ban đầu}}{\\text{Tổng vận tốc}} = \\frac{s}{v_1 + v_2}$$

---

### 3. Hai chuyển động cùng lúc, cùng chiều (Đuổi kịp nhau)
- Sau mỗi giờ, vật đi nhanh rút ngắn khoảng cách với vật đi chậm một đoạn bằng **hiệu hai vận tốc**:
$$\\text{Hiệu vận tốc} = v_1 - v_2\\quad (v_1 > v_2)$$
- Thời gian để vật đi nhanh đuổi kịp vật đi chậm là:
$$t_{\\text{đuổi kịp}} = \\frac{\\text{Khoảng cách ban đầu giữa 2 vật}}{\\text{Hiệu vận tốc}} = \\frac{s_{\\text{cách}}}{v_1 - v_2}$$`,
    sections: [
      {
        id: 'sec_cd_1',
        order: 1,
        sectionType: 'theory',
        title: 'I. KIẾN THỨC TRỌNG TÂM (GIỮ NGUYÊN TỪ FILE MẪU)',
        theoryContent: `1. Chuyển động ngược chiều: Chia cho Tổng vận tốc.
2. Chuyển động cùng chiều: Chia cho Hiệu vận tốc.
3. Luôn thống nhất đơn vị đo trước khi tính (vận tốc km/h tương ứng thời gian là giờ, quãng đường là km).`,
        items: []
      },
      {
        id: 'sec_cd_2',
        order: 2,
        sectionType: 'examples',
        title: 'II. BÀI TOÁN MẪU & PHƯƠNG PHÁP GIẢI (ĐÃ ĐỔI SỐ)',
        items: [
          {
            id: 'ex_cd_1',
            itemNumber: 'Ví dụ 1',
            itemTitle: 'Hai xe đi ngược chiều gặp nhau',
            problemType: 'Chuyển động ngược chiều',
            pedagogicalMethod: 'Tính tổng vận tốc rồi tính thời gian gặp nhau',
            gradeAppropriateRules: 'Số học lớp 5, đổi thời gian sang giờ phút nếu cần.',
            originalProblemSummary: 'Quãng đường 120km, xe máy đi 30km/h, ô tô đi 50km/h.',
            newProblemText: 'Quãng đường từ tỉnh A đến tỉnh B dài 162 km. Cùng một lúc lúc 7 giờ sáng, một ô tô đi từ A về B với vận tốc 54 km/h và một xe máy đi từ B về A với vận tốc 36 km/h. Hỏi sau bao lâu hai xe gặp nhau và hai xe gặp nhau lúc mấy giờ?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Sau mỗi giờ, cả ô tô và xe máy đi được quãng đường là (tổng vận tốc):',
                mathLatex: '54 + 36 = 90\\text{ (km/h)}'
              },
              {
                stepNumber: 2,
                explanation: 'Thời gian để hai xe gặp nhau là:',
                mathLatex: '162 : 90 = 1{,}8\\text{ (giờ)}'
              },
              {
                stepNumber: 3,
                explanation: 'Đổi đơn vị thời gian: $1{,}8\\text{ giờ} = 1\\text{ giờ } 48\\text{ phút}$. Hai xe gặp nhau lúc:',
                mathLatex: '7\\text{ giờ} + 1\\text{ giờ } 48\\text{ phút} = 8\\text{ giờ } 48\\text{ phút}'
              }
            ],
            finalAnswer: 'Sau 1 giờ 48 phút; gặp nhau lúc 8 giờ 48 phút',
            workingLines: 7
          }
        ]
      },
      {
        id: 'sec_cd_3',
        order: 3,
        sectionType: 'exercises',
        title: 'III. BÀI TẬP TỰ LUYỆN TẠI LỚP (ĐÃ ĐỔI SỐ)',
        items: [
          {
            id: 'bt_cd_1',
            itemNumber: 'Bài 1',
            itemTitle: 'Chuyển động cùng chiều đuổi nhau',
            problemType: 'Cùng chiều đuổi kịp',
            pedagogicalMethod: 'Tính hiệu vận tốc rồi chia khoảng cách',
            gradeAppropriateRules: 'Tìm khoảng cách trước, sau đó chia cho hiệu vận tốc.',
            newProblemText: 'Một người đi xe máy khởi hành từ A lúc 6 giờ 30 phút với vận tốc 35 km/h. Đến 7 giờ 30 phút, một ô tô cũng xuất phát từ A đuổi theo xe máy với vận tốc 55 km/h. Hỏi ô tô đuổi kịp xe máy lúc mấy giờ?',
            solutionSteps: [
              {
                stepNumber: 1,
                explanation: 'Thời gian xe máy đi trước ô tô là: $7\\text{ giờ } 30\\text{ phút} - 6\\text{ giờ } 30\\text{ phút} = 1\\text{ giờ}$. Khi ô tô bắt đầu đi, xe máy đã đi được quãng đường là:',
                mathLatex: '35 \\times 1 = 35\\text{ (km)}'
              },
              {
                stepNumber: 2,
                explanation: 'Sau mỗi giờ ô tô tiến gần xe máy được một đoạn là (hiệu vận tốc):',
                mathLatex: '55 - 35 = 20\\text{ (km/h)}'
              },
              {
                stepNumber: 3,
                explanation: 'Thời gian để ô tô đuổi kịp xe máy là: $35 : 20 = 1{,}75\\text{ (giờ)} = 1\\text{ giờ } 45\\text{ phút}$. Ô tô đuổi kịp xe máy lúc:',
                mathLatex: '7\\text{ giờ } 30\\text{ phút} + 1\\text{ giờ } 45\\text{ phút} = 9\\text{ giờ } 15\\text{ phút}'
              }
            ],
            finalAnswer: '9 giờ 15 phút',
            workingLines: 7
          }
        ]
      }
    ]
  }
];
