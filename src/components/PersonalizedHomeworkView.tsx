import { LatexRenderer } from './LatexRenderer';
import { safeFetchJson } from '../utils/apiClient';
import { cleanAndSyncHomeworkSolution, formatQuestionSentences } from '../utils/textSanitizer';
import { enrichSolutionWithRatioTapeDiagram } from '../utils/ratioTapeDiagramGenerator';
import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Sparkles,
  Download,
  Printer,
  Copy,
  Check,
  User,
  GraduationCap,
  Award,
  BookOpen,
  HelpCircle,
  Clock,
  Calendar,
  AlertCircle,
  FileCheck,
  ChevronRight,
  Lightbulb,
  Edit3,
  RefreshCw,
  Share2,
  CheckCircle2,
  Flame,
  ArrowRight,
  BrainCircuit,
  MessageSquare,
  Plus,
  X,
  Layers,
  Tag,
  CheckSquare,
  Square,
  Trash2,
} from 'lucide-react';
import {
  GradeLevel,
  CurriculumType,
  StudentProficiencyLevel,
  PersonalizedHomework,
  HomeworkProblem,
} from '../types';
import { exportHomeworkToPdf, printHomeworkDirect } from '../utils/pdfExport';
import { exportHomeworkToWord } from '../utils/docxExport';
import {
  SAMPLE_STUDENT_PRESETS,
  INITIAL_SAMPLE_HOMEWORKS,
  TOPIC_SAMPLE_HOMEWORKS,
  getDifferentiatedHomeworkForTopic,
  StudentPreset,
} from '../data/personalizedHomeworkData';

/**
 * Utility function to clean up any remaining LaTeX markup into readable plain text.
 * Strictly uses basic keyboard operators: +, -, x, :, / and removes all \frac, \text, $, _, ^
 */
export function cleanMathToPlainText(input: string | undefined | null): string {
  if (!input) return '';
  let str = formatQuestionSentences(input);

  // 1. Remove LaTeX tags and convert standard commands
  str = str.replace(/\\text\s*\{([^}]+)\}/g, '$1');
  str = str.replace(/\\mathrm\s*\{([^}]+)\}/g, '$1');
  str = str.replace(/\\mathbf\s*\{([^}]+)\}/g, '$1');
  
  // 2. Fractions \frac{a}{b} -> a/b or (a/b)
  str = str.replace(/\\frac\s*\{([^}]+)\}\s*\{([^}]+)\}/g, '($1 / $2)');
  
  // 3. Operators: \times -> x, \div -> :, \cdot -> x, \pm -> +-
  str = str.replace(/\\times/g, ' x ');
  str = str.replace(/\\cdot/g, ' x ');
  str = str.replace(/\\div/g, ' : ');
  str = str.replace(/\\pm/g, ' +- ');
  str = str.replace(/\\approx/g, ' ≈ ');
  str = str.replace(/\\leq/g, ' <= ');
  str = str.replace(/\\geq/g, ' >= ');
  str = str.replace(/\\neq/g, ' != ');
  str = str.replace(/\\Rightarrow/g, ' => ');
  str = str.replace(/\\rightarrow/g, ' -> ');
  str = str.replace(/\\sqrt\s*\{([^}]+)\}/g, 'căn($1)');

  // 4. Units & Subscripts/Superscripts clean up
  str = str.replace(/\\,/g, ' ');
  str = str.replace(/\\;/g, ' ');
  str = str.replace(/\\quad/g, '  ');
  str = str.replace(/\\qquad/g, '    ');
  str = str.replace(/\\left\(/g, '(');
  str = str.replace(/\\right\)/g, ')');
  str = str.replace(/\\left\[/g, '[');
  str = str.replace(/\\right\]/g, ']');

  // Subscripts: v_{\text{xuôi}} -> v xuôi, s_1 -> s1, s_{AB} -> s(AB)
  str = str.replace(/_\{([^}]+)\}/g, ' $1');
  str = str.replace(/_([a-zA-Z0-9])/g, '$1');

  // Superscripts: cm^2 -> cm2, m^3 -> m3, x^2 -> x² hoặc x^2
  str = str.replace(/\^2/g, '2');
  str = str.replace(/\^3/g, '3');
  str = str.replace(/\^\{([^}]+)\}/g, '^$1');

  // 5. Remove all $ and $$ signs
  str = str.replace(/\$\$+/g, '');
  str = str.replace(/\$/g, '');

  // 6. Clean remaining backslashes
  str = str.replace(/\\([a-zA-Z]+)/g, '$1');

  // 7. Normalize spaces per line while preserving newlines
  str = str
    .split('\n')
    .map((line) => line.replace(/[^\S\r\n]+/g, ' ').trim())
    .join('\n')
    .trim();

  return str;
}

interface PersonalizedHomeworkViewProps {
  knowledgeList?: any[];
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  selectedCurriculum: CurriculumType;
  setSelectedCurriculum: (curriculum: CurriculumType) => void;
  onSelectProblemToSolve?: (problemText: string, grade: GradeLevel) => void;
  onOpenGuide?: () => void;
}

export const PersonalizedHomeworkView: React.FC<PersonalizedHomeworkViewProps> = ({
  knowledgeList,
  selectedGrade,
  setSelectedGrade,
  selectedCurriculum,
  setSelectedCurriculum,
  onSelectProblemToSolve,
  onOpenGuide,
}) => {
  // Form State
  const [studentName, setStudentName] = useState('Nguyễn Bảo An');
  const [className, setClassName] = useState('5A1');
  const [schoolName, setSchoolName] = useState('CLB ĐỒNG HÀNH CÙNG CON');
  const [proficiencyLevel, setProficiencyLevel] = useState<StudentProficiencyLevel>('Giỏi / Nâng cao');
  const [dueDateInput, setDueDateInput] = useState('');

  // SỬA 1: Danh sách nhiều dạng toán được chọn & gõ trực tiếp dạng toán
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [customTopicInput, setCustomTopicInput] = useState('');

  const [questionCount, setQuestionCount] = useState<number>(4);
  const [teacherNote, setTeacherNote] = useState(
    'Thầy Thắng gửi em Bảo An phiếu bài tập rèn luyện tư duy. Các bài toán đòi hỏi lập luận logic và nhiều bước tính, chúc em chinh phục điểm 10!'
  );
  const [customFocus, setCustomFocus] = useState('');
  const [includeLinedArea, setIncludeLinedArea] = useState(false);
  const [includeHints, setIncludeHints] = useState(true);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);

  // Active Homework Data (Mặc định dùng chuyên đề số học / dãy số tư duy, không mặc định chuyển động đều)
  const [homework, setHomework] = useState<PersonalizedHomework>(
    TOPIC_SAMPLE_HOMEWORKS.day_so_cach_deu['Giỏi / Nâng cao']
  );

  // Reference File State
  const [referenceFileBase64, setReferenceFileBase64] = useState<string>('');
  const [referenceMimeType, setReferenceMimeType] = useState<string>('');
  const [referenceFileName, setReferenceFileName] = useState<string>('');

  
  
  const handleReferenceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReferenceFileName(file.name);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        const base64 = result.split(',')[1];
        setReferenceFileBase64(base64);
        
        let mime = file.type;
        if (!mime) {
           if (file.name.endsWith('.pdf')) mime = 'application/pdf';
           else if (file.name.endsWith('.docx')) mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
           else if (file.name.endsWith('.png')) mime = 'image/png';
           else if (file.name.endsWith('.jpg') || file.name.endsWith('.jpeg')) mime = 'image/jpeg';
           else mime = 'application/pdf'; // fallback
        }
        setReferenceMimeType(mime);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveReferenceFile = () => {
    setReferenceFileBase64('');
    setReferenceMimeType('');
    setReferenceFileName('');
  };

  // Handle global paste for images
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Don't intercept if pasting into an input/textarea and it's text
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        const text = e.clipboardData?.getData('text/plain');
        if (text) return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;
      
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            setReferenceFileName(file.name || 'pasted-image.png');
            
            const reader = new FileReader();
            reader.onload = (event) => {
              const result = event.target?.result as string;
              const base64 = result.split(',')[1];
              setReferenceFileBase64(base64);
              setReferenceMimeType(file.type);
            };
            reader.readAsDataURL(file);
            e.preventDefault();
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste as any);
    return () => window.removeEventListener('paste', handlePaste as any);
  }, []);

  // View state
  const [activeSubTab, setActiveSubTab] = useState<'worksheet' | 'answerKey'>('worksheet');
  const [isGenerating, setIsGenerating] = useState(false);
  const [solvingProblemId, setSolvingProblemId] = useState<string | null>(null);
  const [replacingProblemId, setReplacingProblemId] = useState<string | null>(null);
  const [activeReplaceMenuId, setActiveReplaceMenuId] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfStatus, setPdfStatus] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const worksheetRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Danh mục các dạng toán phong phú theo chương trình GDPT 2018 để chọn nhiều dạng
  const availableTopicCategories = [
    {
      group: 'Dãy Số Cách Đều & Quy Luật Số Học',
      topics: [
        'Bài toán về dãy số cách đều: Tìm số số hạng, tính tổng, tìm số hạng thứ n',
        'Dãy số cách đều: Tính số chữ số khi viết dãy số, bài toán đánh số trang sách',
        'Dãy số cách đều & Bài toán trồng cây',
        'Tìm quy luật dãy số và điền số tiếp theo',
        'Dãy phân số có quy luật & Tính nhanh phân số',
      ],
    },
    {
      group: 'Toán Chuyển Động & Đại Lượng',
      topics: [
        'Toán chuyển động đều: Hai xe ngược chiều gặp nhau',
        'Toán chuyển động đều: Cùng chiều đuổi nhau',
        'Toán cano xuôi dòng & ngược dòng nước',
        'Toán chuyển động có chiều dài (Đoàn tàu vượt cầu, hầm, người đi bộ)',
        'Toán chuyển động có bẫy thời gian & nghỉ giữa đường',
      ],
    },
    {
      group: 'Toán Tỉ Số & Điển Hình Cấp 1 & 2',
      topics: [
        'Toán tìm hai số khi biết Tổng và Tỉ số',
        'Toán tìm hai số khi biết Hiệu và Tỉ số',
        'Toán về Tỉ số phần trăm & Ứng dụng thực tế mua bán lãi lỗ',
        'Toán tỉ lệ thuận & tỉ lệ nghịch (Đại lượng tỉ lệ)',
        'Phương pháp Giả thiết tạm & Phương pháp Khử',
        'Toán công việc chung - công việc riêng (Vòi nước chảy)',
        'Toán tính tuổi qua các thời điểm',
      ],
    },
    {
      group: 'Số Học & Phân Số',
      topics: [
        'Phân số và các phép tính: Rút gọn, quy đồng, cộng trừ nhân chia',
        'Dãy phân số có quy luật & Tính nhanh',
        'Số thập phân: Bốn phép tính và đổi đơn vị đo lường',
        'Dấu hiệu chia hết, Ước chung & Bội chung',
      ],
    },
    {
      group: 'Hình Học & Đo Lường',
      topics: [
        'Hình học: Chu vi & Diện tích hình tam giác, hình thang',
        'Hình học: Chu vi & Diện tích hình tròn',
        'Hình không gian: Diện tích & Thể tích hình hộp chữ nhật, hình lập phương',
        'Hình học Cấp 2: Định lý góc, tam giác bằng nhau, định lý Pytago',
      ],
    },
    {
      group: 'Đại Số Cấp 2',
      topics: [
        'Đại số: Tìm x, Biểu thức đại số và Rút gọn',
        'Đại số: Phương trình bậc nhất một ẩn và Bất phương trình',
        'Đại số: Hệ phương trình bậc nhất hai ẩn',
      ],
    },
  ];

  // Helper sinh lời dặn mặc định theo tên và trình độ
  const generateDefaultTeacherNote = (name: string, lvl: StudentProficiencyLevel) => {
    const cleanName = name.trim() || 'em';
    switch (lvl) {
      case 'Cơ bản / Củng cố':
        return `Thầy Thắng gửi em ${cleanName} phiếu bài tập rèn công thức gốc. Có phần gợi ý tỉ mỉ từng bước, em làm kiên nhẫn nhé!`;
      case 'Trung bình':
        return `Thầy Thắng gửi em ${cleanName} phiếu bài tập củng cố chuẩn SGK. Em chú ý đổi đơn vị và tính toán cẩn thận nha!`;
      case 'Khá':
        return `Thầy Thắng gửi em ${cleanName} phiếu bài tập vận dụng. Em nhớ vẽ sơ đồ đoạn thẳng và phân tích kỹ dữ kiện nhé!`;
      case 'Giỏi / Nâng cao':
      default:
        return `Thầy Thắng gửi em ${cleanName} phiếu bài tập nâng cao. Đòi hỏi tư duy suy luận logic và nhiều bước tính, chúc em chinh phục điểm 10!`;
    }
  };

  // SỬA 4: Khi người dùng gõ thay đổi tên học sinh, tự động cập nhật tên trong lời dặn của thầy cô
  const handleStudentNameChange = (newName: string) => {
    const oldName = studentName;
    setStudentName(newName);

    // Cập nhật tên trong Lời dặn dò thầy cô
    if (teacherNote) {
      if (oldName.trim() && teacherNote.includes(oldName.trim())) {
        // Thay thế tên cũ bằng tên mới
        const updatedNote = teacherNote.replaceAll(oldName.trim(), newName.trim() || 'em');
        setTeacherNote(updatedNote);
      } else {
        // Hoặc sinh mới nếu note mặc định
        setTeacherNote(generateDefaultTeacherNote(newName, proficiencyLevel));
      }
    } else {
      setTeacherNote(generateDefaultTeacherNote(newName, proficiencyLevel));
    }

    // Cập nhật ngay tên trên bản xem trước hiện tại
    setHomework((prev) => ({
      ...prev,
      studentName: newName,
      teacherNote: prev.teacherNote
        ? prev.teacherNote.replaceAll(oldName.trim(), newName.trim() || 'em')
        : generateDefaultTeacherNote(newName, proficiencyLevel),
    }));
  };

  // Select Preset Student
  const handleSelectPreset = (preset: StudentPreset) => {
    setStudentName(preset.name);
    setClassName(preset.className);
    setSchoolName(preset.schoolName);
    setSelectedGrade(preset.gradeLevel);
    setProficiencyLevel(preset.proficiencyLevel);
    setTeacherNote(preset.teacherPersonalNote);
    setSelectedTopics([preset.recommendedTopic]);

    // Load differentiated homework matching recommended topic & level
    const templ = getDifferentiatedHomeworkForTopic(
      preset.recommendedTopic,
      preset.proficiencyLevel,
      preset.name,
      preset.className,
      preset.schoolName,
      preset.gradeLevel,
      selectedCurriculum,
      questionCount
    );
    setHomework({
      ...templ,
      teacherNote: preset.teacherPersonalNote,
    });

    showToast(`Đã tải hồ sơ: ${preset.name} (${preset.proficiencyLevel})`);
  };

  // Level change updates default note with current student name
  const handleProficiencyChange = (lvl: StudentProficiencyLevel) => {
    setProficiencyLevel(lvl);
    const newNote = generateDefaultTeacherNote(studentName, lvl);
    setTeacherNote(newNote);

    // Update preview with differentiated homework for current topic & level
    const topicStr = selectedTopics.join('; ') || 'Toán học';
    const updated = getDifferentiatedHomeworkForTopic(
      topicStr,
      lvl,
      studentName,
      className,
      schoolName,
      selectedGrade,
      selectedCurriculum,
      questionCount
    );
    setHomework({
      ...updated,
      teacherNote: newNote,
    });
  };

  // SỬA 1: Toggle chọn/bỏ chọn một dạng toán
  const handleToggleTopic = (topicItem: string) => {
    let newTopics: string[];
    if (selectedTopics.includes(topicItem)) {
      newTopics = selectedTopics.filter((t) => t !== topicItem);
    } else {
      newTopics = [...selectedTopics, topicItem];
    }
    setSelectedTopics(newTopics);

    // Cập nhật ngay phiếu bài tập theo đúng dạng toán mới chọn
    const topicStr = newTopics.join('; ');
    const updated = getDifferentiatedHomeworkForTopic(
      topicStr,
      proficiencyLevel,
      studentName,
      className,
      schoolName,
      selectedGrade,
      selectedCurriculum,
      questionCount
    );
    setHomework((prev) => ({
      ...updated,
      teacherNote: prev.teacherNote || updated.teacherNote,
      includeLinedArea,
      includeAnswerKey,
      includeHints,
    }));
  };

  // Chọn duy nhất 1 dạng toán (để chỉ có bài tập thuộc dạng đó)
  const handleSelectOnlyTopic = (topicItem: string) => {
    const newTopics = [topicItem];
    setSelectedTopics(newTopics);
    const updated = getDifferentiatedHomeworkForTopic(
      topicItem,
      proficiencyLevel,
      studentName,
      className,
      schoolName,
      selectedGrade,
      selectedCurriculum,
      questionCount
    );
    setHomework((prev) => ({
      ...updated,
      teacherNote: prev.teacherNote || updated.teacherNote,
      includeLinedArea,
      includeAnswerKey,
      includeHints,
    }));
    showToast(`Đã chọn duy nhất dạng: "${topicItem}" (Phiếu bài tập đã cập nhật 100% dạng này!)`);
  };

  // SỬA 1: Thêm dạng toán gõ trực tiếp
  const handleAddCustomTopic = () => {
    const trimmed = customTopicInput.trim();
    if (!trimmed) return;
    if (selectedTopics.includes(trimmed)) {
      showToast('Dạng toán này đã có trong danh sách!');
      return;
    }
    const newTopics = [...selectedTopics, trimmed];
    setSelectedTopics(newTopics);
    setCustomTopicInput('');

    // Cập nhật phiếu bài tập
    const topicStr = newTopics.join('; ');
    const updated = getDifferentiatedHomeworkForTopic(
      topicStr,
      proficiencyLevel,
      studentName,
      className,
      schoolName,
      selectedGrade,
      selectedCurriculum,
      questionCount
    );
    setHomework((prev) => ({
      ...updated,
      teacherNote: prev.teacherNote || updated.teacherNote,
      includeLinedArea,
      includeAnswerKey,
      includeHints,
    }));
    showToast(`Đã thêm dạng toán: "${trimmed}"`);
  };

  // Remove a topic from list
  const handleRemoveTopic = (topicToRemove: string) => {
    const newTopics = selectedTopics.filter((t) => t !== topicToRemove);
    setSelectedTopics(newTopics);

    const topicStr = newTopics.join('; ');
    const updated = getDifferentiatedHomeworkForTopic(
      topicStr,
      proficiencyLevel,
      studentName,
      className,
      schoolName,
      selectedGrade,
      selectedCurriculum,
      questionCount
    );
    setHomework((prev) => ({
      ...updated,
      teacherNote: prev.teacherNote || updated.teacherNote,
      includeLinedArea,
      includeAnswerKey,
      includeHints,
    }));
  };

  // Chuỗi tổng hợp các dạng toán
  const combinedTopicsString =
    selectedTopics.length > 0
      ? selectedTopics.join('; ')
      : customTopicInput.trim() || (referenceFileName ? 'Theo dạng toán trong tài liệu mẫu' : 'Toán học & Rèn luyện kỹ năng giải toán');

  // SỬA 2 & 3: Generate with AI (100% đúng dạng toán, đúng số lượng câu hỏi requested)
  const handleGenerateHomeworkWithAI = async () => {
    if (!studentName.trim()) {
      showToast('Vui lòng nhập tên học sinh!');
      return;
    }

    let activeTopics = [...selectedTopics];
    if (activeTopics.length === 0 && customTopicInput.trim()) {
      activeTopics = [customTopicInput.trim()];
      setSelectedTopics(activeTopics);
    }

    // Khi người dùng đã đính kèm file mẫu thì không cần chọn 1 dạng toán bắt buộc
    if (!referenceFileBase64 && activeTopics.length === 0) {
      showToast('Vui lòng chọn hoặc nhập ít nhất một dạng toán muốn giao bài (hoặc đính kèm file mẫu)!');
      return;
    }

    const topicToGenerate = referenceFileBase64
      ? (activeTopics.length > 0 ? activeTopics.join('; ') : 'Tự động dựa theo dạng toán trong tài liệu mẫu đính kèm')
      : activeTopics.join('; ');

    setIsGenerating(true);
    if (referenceFileBase64) {
      showToast(`AI Thầy Thắng đang đổi câu từ ngữ cảnh & giữ nguyên số liệu chuẩn từ tài liệu mẫu cho em ${studentName}...`);
    } else {
      showToast(`AI Thầy Thắng đang tạo ĐÚNG ${questionCount} bài tập dạng "${topicToGenerate}" cho em ${studentName}...`);
    }

    try {
      const data = await safeFetchJson('/api/gemini/generate-personalized-homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          className,
          schoolName,
          gradeLevel: selectedGrade,
          curriculum: selectedCurriculum,
          proficiencyLevel,
          topic: topicToGenerate,
          topics: activeTopics,
          questionCount,
          teacherNote,
          customFocus,
          referenceFileBase64,
          referenceMimeType,
        }),
      });

      if (data && data.success && data.homework) {
        let rawProblems = data.homework.problems || [];
        
        // Đảm bảo số lượng câu đúng bằng questionCount (chỉ khi không có tài liệu mẫu)
        if (!referenceFileBase64) {
          if (rawProblems.length > questionCount) {
            rawProblems = rawProblems.slice(0, questionCount);
          } else if (rawProblems.length < questionCount && rawProblems.length > 0) {
            const needed = questionCount - rawProblems.length;
            for (let i = 0; i < needed; i++) {
              const baseProb = rawProblems[i % rawProblems.length];
              const newNum = rawProblems.length + 1;
              rawProblems.push({
                ...baseProb,
                id: `hw_${newNum}_${Date.now()}`,
                questionNumber: newNum,
                question: `(Bài ${newNum} - Luyện tập nâng cao) ${baseProb.question.replace(/(\d+)/g, (m: string) => String(Math.round(Number(m) * 1.2)))}`,
                solutionSteps: (baseProb.solutionSteps || []).map((step: string) =>
                  step.replace(/(\d+)/g, (m: string) => String(Math.round(Number(m) * 1.2)))
                ),
              });
            }
          }
        }

        const ptsPerProblem = Number((10 / (rawProblems.length || 1)).toFixed(1));
        const cleanedProblems = rawProblems.map((p: HomeworkProblem, idx: number) => {
          const synced = cleanAndSyncHomeworkSolution(p.solutionSteps, p.finalAnswer);
          return {
            ...p,
            id: p.id || `hw_${idx + 1}`,
            questionNumber: idx + 1,
            points: p.points || ptsPerProblem,
            question: formatQuestionSentences(p.question),
            hint: p.hint || '',
            keyFormula: p.keyFormula || '',
            finalAnswer: synced.finalAnswer,
            solutionSteps: synced.solutionSteps,
          };
        });


        const todayStr = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' });
        setHomework({
          ...data.homework,
          assignedDate: todayStr,
          dueDate: dueDateInput || 'Buổi học tiếp theo',
          problems: cleanedProblems,
          includeLinedArea,
          includeAnswerKey,
          createdAt: new Date().toISOString(),
        });

        setActiveSubTab('worksheet');
        const detectedTopicMsg = data.homework?.topic ? ` dạng "${data.homework.topic}"` : '';
        showToast(`Đã tạo thành công ${cleanedProblems.length} bài tập BTVN${detectedTopicMsg} cho học sinh ${studentName}!`);
      } else {
        throw new Error(data.error || 'Lỗi xử lý');
      }
    } catch (err: any) {
      console.warn('Fallback to local differentiated template:', err);
      // Fallback: construct differentiated homework from topic-specific template
      const fallbackHw = getDifferentiatedHomeworkForTopic(
        combinedTopicsString,
        proficiencyLevel,
        studentName,
        className,
        schoolName,
        selectedGrade,
        selectedCurriculum,
        questionCount
      );

      const todayStr = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' });
      setHomework({
        ...fallbackHw,
        assignedDate: todayStr,
        dueDate: dueDateInput || 'Buổi học tiếp theo',
        teacherNote: teacherNote || generateDefaultTeacherNote(studentName, proficiencyLevel),
        includeLinedArea,
        includeAnswerKey,
      });

      setActiveSubTab('worksheet');
      showToast(`Đã tạo phiếu bài tập ĐÚNG ${fallbackHw.problems.length} câu theo trình độ ${proficiencyLevel}!`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Thêm thủ công 1 câu hỏi vào phiếu bài tập
  const handleAddProblemManually = () => {
    setHomework((prev) => {
      const currentList = [...prev.problems];
      const newNum = currentList.length + 1;
      const baseProb = currentList[currentList.length - 1] || {
        difficulty: 'Vận dụng',
        question: 'Một bài toán vận dụng mở rộng rèn luyện kỹ năng giải toán.',
        hint: 'Phân tích kỹ các dữ kiện đề bài cho và đổi đơn vị trước khi tính.',
        keyFormula: '',
        finalAnswer: '',
        solutionSteps: ['Bước 1: Lập luận giải toán', 'Bước 2: Thực hiện phép tính', 'Đáp số: ...'],
        workingLines: 6,
      };

      const newProb: HomeworkProblem = {
        id: `hw_manual_${newNum}_${Date.now()}`,
        questionNumber: newNum,
        difficulty: baseProb.difficulty || 'Vận dụng',
        question: `(Bài ${newNum}) Một ô tô đi từ A đến B với vận tốc 50 km/h. Sau đó quay về A với vận tốc 60 km/h. Thời gian về ít hơn thời gian đi là 30 phút. Tính quãng đường AB.`,
        hint: 'Đổi 30 phút = 0.5 giờ. Thiết lập tỉ số vận tốc và tỉ số thời gian.',
        keyFormula: 't1 / t2 = v2 / v1',
        finalAnswer: 'Quãng đường AB = 150 km',
        solutionSteps: [
          'Đổi: 30 phút = 0.5 giờ.',
          'Tỉ số vận tốc đi và về là: 50 / 60 = 5/6.',
          'Vì cùng quãng đường AB nên tỉ số thời gian đi và về là: 6/5.',
          'Thời gian đi từ A đến B là: 0.5 : (6 - 5) x 6 = 3 (giờ).',
          'Quãng đường AB là: 50 x 3 = 150 (km).',
          'Đáp số: 150 km.',
        ],
        points: 2.0,
        workingLines: 6,
      };

      const updated = [...currentList, newProb];
      const ptsPerProblem = Number((10 / updated.length).toFixed(1));
      setQuestionCount(updated.length);
      showToast(`Đã thêm Bài ${newNum} vào phiếu bài tập!`);
      return {
        ...prev,
        problems: updated.map((p, idx) => ({
          ...p,
          questionNumber: idx + 1,
          id: p.id || `hw_${idx + 1}`,
          points: ptsPerProblem,
        })),
      };
    });
  };

  // Xóa 1 câu hỏi khỏi phiếu bài tập
  const handleDeleteProblem = (indexToDelete: number) => {
    setHomework((prev) => {
      if (prev.problems.length <= 1) {
        showToast('Phiếu bài tập cần có ít nhất 1 câu hỏi!');
        return prev;
      }
      const updated = prev.problems.filter((_, idx) => idx !== indexToDelete);
      const ptsPerProblem = Number((10 / updated.length).toFixed(1));
      setQuestionCount(updated.length);
      showToast(`Đã xóa Bài ${indexToDelete + 1}. Phiếu bài tập hiện có ${updated.length} câu.`);
      return {
        ...prev,
        problems: updated.map((p, idx) => ({
          ...p,
          questionNumber: idx + 1,
          id: p.id || `hw_${idx + 1}`,
          points: ptsPerProblem,
        })),
      };
    });
  };

  // Đổi đề bài tập cá nhân thành bài mới (Dễ hơn / Khó hơn / Tương đương), các bài khác giữ nguyên 100%
  const handleReplaceHomeworkProblem = async (
    prob: HomeworkProblem,
    index: number,
    direction: 'easier' | 'harder' | 'same',
    customTargetDifficulty?: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao'
  ) => {
    setActiveReplaceMenuId(null);
    setReplacingProblemId(prob.id);

    try {
      const diffLevels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
      let targetDiff = customTargetDifficulty;
      if (!targetDiff) {
        const currIdx = diffLevels.indexOf(prob.difficulty) !== -1 ? diffLevels.indexOf(prob.difficulty) : 1;
        if (direction === 'easier') targetDiff = diffLevels[Math.max(0, currIdx - 1)] as any;
        else if (direction === 'harder') targetDiff = diffLevels[Math.min(diffLevels.length - 1, currIdx + 1)] as any;
        else targetDiff = prob.difficulty;
      }

      const payload = {
        context: 'homework',
        currentQuestion: prob.question,
        topic: combinedTopicsString || 'Toán học',
        gradeLevel: selectedGrade,
        curriculum: selectedCurriculum,
        currentDifficulty: prob.difficulty,
        changeDirection: direction,
        targetDifficulty: targetDiff,
        questionType: 'essay',
        points: prob.points || 2.0,
      };

      let newProbData: any = null;
      try {
        const res = await safeFetchJson('/api/gemini/replace-single-question', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res?.question) {
          newProbData = res.question;
        }
      } catch (e) {
        console.warn('API replace error, using local fallback:', e);
      }

      if (!newProbData) {
        if (targetDiff === 'Nhận biết') {
          newProbData = {
            question: `Một mảnh đất hình chữ nhật có chiều dài 25 m, chiều rộng 12 m. Tính chu vi và diện tích của mảnh đất đó.`,
            difficulty: 'Nhận biết',
            hint: 'Áp dụng trực tiếp công thức: Chu vi = (dài + rộng) x 2; Diện tích = dài x rộng.',
            keyFormula: 'P = (a + b) x 2, S = a x b',
            finalAnswer: 'Chu vi = 74 m, Diện tích = 300 m2',
            solutionSteps: [
              'Chu vi mảnh đất là: (25 + 12) x 2 = 74 (m).',
              'Diện tích mảnh đất là: 25 x 12 = 300 (m2).',
              'Đáp số: Chu vi: 74 m; Diện tích: 300 m2.',
            ],
          };
        } else if (targetDiff === 'Thông hiểu') {
          newProbData = {
            question: `Một thửa ruộng hình chữ nhật có chiều dài 30 m, chiều rộng bằng 2/3 chiều dài. Tính diện tích của thửa ruộng đó.`,
            difficulty: 'Thông hiểu',
            hint: 'Tính chiều rộng bằng cách lấy chiều dài nhân 2/3, sau đó tính diện tích.',
            keyFormula: 'b = a x 2/3, S = a x b',
            finalAnswer: 'Diện tích = 600 m2',
            solutionSteps: [
              'Chiều rộng thửa ruộng là: 30 x 2/3 = 20 (m).',
              'Diện tích thửa ruộng là: 30 x 20 = 600 (m2).',
              'Đáp số: 600 m2.',
            ],
          };
        } else if (targetDiff === 'Vận dụng') {
          newProbData = {
            question: `Một khu vườn hình chữ nhật có chu vi 160 m. Chiều dài hơn chiều rộng 20 m. Người ta dùng 3/5 diện tích để trồng hoa, còn lại làm đường đi. Tính diện tích đường đi.`,
            difficulty: 'Vận dụng',
            hint: 'Tính nửa chu vi (tổng), áp dụng dạng Tổng - Hiệu để tìm chiều dài và chiều rộng.',
            keyFormula: 'Nửa chu vi = Tổng, a = (Tổng + Hiệu) / 2',
            finalAnswer: 'Diện tích đường đi = 600 m2',
            solutionSteps: [
              'Nửa chu vi khu vườn là: 160 : 2 = 80 (m).',
              'Chiều dài khu vườn là: (80 + 20) : 2 = 50 (m).',
              'Chiều rộng khu vườn là: 50 - 20 = 30 (m).',
              'Diện tích khu vườn là: 50 x 30 = 1500 (m2).',
              'Diện tích đường đi là: 1500 x (1 - 3/5) = 600 (m2).',
              'Đáp số: 600 m2.',
            ],
          };
        } else {
          newProbData = {
            question: `Một mảnh đất hình chữ nhật có chu vi 120 m. Nếu tăng chiều rộng thêm 5 m và giảm chiều dài đi 5 m thì mảnh đất trở thành hình vuông. Tính diện tích mảnh đất ban đầu.`,
            difficulty: 'Vận dụng cao',
            hint: 'Tăng rộng 5m và giảm dài 5m thành hình vuông -> chiều dài hơn chiều rộng là 5 + 5 = 10m.',
            keyFormula: 'Hiệu = 5 + 5 = 10 m, Nửa chu vi = Tổng',
            finalAnswer: 'Diện tích ban đầu = 875 m2',
            solutionSteps: [
              'Nửa chu vi mảnh đất là: 120 : 2 = 60 (m).',
              'Chiều dài hơn chiều rộng số mét là: 5 + 5 = 10 (m).',
              'Chiều dài ban đầu là: (60 + 10) : 2 = 35 (m).',
              'Chiều rộng ban đầu là: 35 - 10 = 25 (m).',
              'Diện tích mảnh đất ban đầu là: 35 x 25 = 875 (m2).',
              'Đáp số: 875 m2.',
            ],
          };
        }
      }

      const updatedProb: HomeworkProblem = {
        ...prob,
        ...newProbData,
        id: `hw_replaced_${index + 1}_${Date.now()}`,
        questionNumber: index + 1,
        points: prob.points || 2.0,
        showAiSolutionInWorksheet: false,
      };

      setHomework((prev) => ({
        ...prev,
        problems: prev.problems.map((p, idx) => (idx === index ? updatedProb : p)),
      }));

      const diffDesc = direction === 'easier' ? 'dễ hơn' : direction === 'harder' ? 'khó hơn' : 'tương đương';
      showToast(`Đã đổi Bài ${index + 1} thành bài ${diffDesc} (Mức: ${updatedProb.difficulty}). Các bài khác giữ nguyên!`);
    } catch (error: any) {
      showToast(`Lỗi khi đổi bài: ${error?.message || 'Vui lòng thử lại.'}`);
    } finally {
      setReplacingProblemId(null);
    }
  };

  // Giải bài tập cụ thể bằng AI ngay tại chỗ và trình bày vào phần BÀI GIẢI
  const handleSolveProblemWithAI = async (problem: HomeworkProblem, index: number) => {
    setSolvingProblemId(problem.id);
    try {
      const data = await safeFetchJson('/api/gemini/solve-homework-problem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: problem.question,
          gradeLevel: homework.gradeLevel,
          curriculum: homework.curriculum,
          difficulty: problem.difficulty,
          hint: problem.hint || '',
        }),
      });

      if (data && data.success && data.solution) {
        const enriched = enrichSolutionWithRatioTapeDiagram(data.solution, problem.question);
        const sol = enriched;
        const synced = cleanAndSyncHomeworkSolution(sol.solutionSteps, sol.finalAnswer);
        setHomework((prev) => {
          const updatedProblems = prev.problems.map((p) => {
            if (p.id === problem.id) {
              return {
                ...p,
                solutionSteps: synced.solutionSteps.length > 0 ? synced.solutionSteps : (sol.solutionSteps || p.solutionSteps),
                finalAnswer: synced.finalAnswer || sol.finalAnswer || p.finalAnswer,
                keyFormula: sol.keyFormula || p.keyFormula,
                svgDiagram: sol.svgDiagram || p.svgDiagram,
                diagramSvg: sol.diagramSvg || p.diagramSvg,
                isAiSolved: true,
                showAiSolutionInWorksheet: true, // Trình bày ngay dưới đề bài trong BÀI GIẢI
              };
            }
            return p;
          });
          return { ...prev, problems: updatedProblems };
        });
        showToast(`Đã giải xong Bài ${index + 1} bằng AI và cập nhật vào phần BÀI GIẢI!`);
      } else {
        throw new Error(data?.error || 'Lỗi khi giải bài');
      }
    } catch (err: any) {
      console.error('Error solving problem with AI:', err);
      // Fallback: nếu đã có solutionSteps sẵn, bật hiển thị
      if (problem.solutionSteps && problem.solutionSteps.length > 0) {
        setHomework((prev) => ({
          ...prev,
          problems: prev.problems.map((p) =>
            p.id === problem.id
              ? { ...p, isAiSolved: true, showAiSolutionInWorksheet: true }
              : p
          ),
        }));
        showToast(`Đã hiển thị bài giải chi tiết cho Bài ${index + 1}!`);
      } else {
        showToast(`Không thể giải bài tự động: ${err.message || 'Vui lòng thử lại'}`);
      }
    } finally {
      setSolvingProblemId(null);
    }
  };

  // Bật/tắt hiển thị lời giải AI trong phiếu bài tập
  const toggleProblemAiSolution = (problemId: string) => {
    setHomework((prev) => ({
      ...prev,
      problems: prev.problems.map((p) =>
        p.id === problemId
          ? {
              ...p,
              showAiSolutionInWorksheet: !p.showAiSolutionInWorksheet,
            }
          : p
      ),
    }));
  };

  // Bật/tắt hiển thị gợi ý cho từng bài tập cụ thể
  const toggleProblemHint = (problemId: string) => {
    setHomework((prev) => {
      let nowState = true;
      const updatedProblems = prev.problems.map((p) => {
        if (p.id === problemId) {
          const nextVal = p.showHint === false ? true : false;
          nowState = nextVal;
          return { ...p, showHint: nextVal };
        }
        return p;
      });
      showToast(nowState ? 'Đã bật hiển thị gợi ý bài này!' : 'Đã ẩn gợi ý bài này khi in và tải PDF!');
      return { ...prev, problems: updatedProblems };
    });
  };

  // Bật/tắt hiển thị gợi ý toàn cục trước khi tải PDF / In
  const handleToggleGlobalHints = (enabled: boolean) => {
    setIncludeHints(enabled);
    setHomework((prev) => ({
      ...prev,
      includeHints: enabled,
      problems: prev.problems.map((p) => ({ ...p, showHint: enabled })),
    }));
    showToast(
      enabled
        ? 'Đã BẬT hiển thị gợi ý trên phiếu bài tập & khi xuất PDF'
        : 'Đã ẨN toàn bộ gợi ý khi xem trước và khi tải file PDF'
    );
  };

  // SỬA 3: Download PDF (Phiếu BTVN / Đáp án chuẩn A4)
  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    setPdfStatus('Đang chuẩn bị file PDF chuẩn A4...');
    try {
      await exportHomeworkToPdf(
        homework,
        worksheetRef.current,
        (status) => setPdfStatus(status),
        activeSubTab
      );
      showToast(`Đã tải xuống file PDF (${activeSubTab === 'worksheet' ? 'Phiếu Bài Tập' : 'Đáp Án'}) cho học sinh ${homework.studentName}!`);
    } catch (err) {
      console.warn('PDF generation encountered issue, fallback to direct print/save:', err);
      showToast('Đang kích hoạt chế độ in/lưu PDF chuẩn A4...');
      printHomeworkDirect(homework, activeSubTab);
    } finally {
      setIsExportingPdf(false);
      setPdfStatus('');
    }
  };

  // SỬA 3: Direct Print A4 (Isolated iframe printing)
  const handlePrint = () => {
    printHomeworkDirect(homework, activeSubTab);
    showToast(`Đang mở lệnh in A4 (${activeSubTab === 'worksheet' ? 'Phiếu Bài Tập' : 'Đáp Án & Hướng Dẫn Chấm'})...`);
  };

  // Tải xuống file Word (.doc/.docx)
  const handleDownloadWord = (mode?: 'worksheet' | 'answers' | 'both' | React.MouseEvent) => {
    try {
      const exportMode = typeof mode === 'string' && mode === 'worksheet'
        ? 'worksheet'
        : typeof mode === 'string' && mode === 'answers'
        ? 'answerKey'
        : activeSubTab === 'worksheet'
        ? 'worksheet'
        : 'answerKey';
      exportHomeworkToWord(homework, exportMode);
      showToast(`Đã tải xuống file Word cho học sinh ${homework.studentName}!`);
    } catch (err) {
      console.error('Word export error:', err);
      showToast('Có lỗi khi tạo file Word, vui lòng thử lại.');
    }
  };

  // Copy Worksheet text for Zalo / Word (Văn bản thông thường)
  const handleCopyText = () => {
    let text = `=== ${homework.title} ===\n`;
    text += `Họ và tên học sinh: ${homework.studentName} - Lớp: ${homework.className}\n`;
    text += `Trường: ${homework.schoolName} | Khối: ${homework.gradeLevel}\n`;
    text += `Trình độ: ${homework.proficiencyLevel} | Chủ đề/Dạng toán: ${homework.topic}\n`;
    text += `Ngày giao: ${homework.assignedDate} | Hạn nộp: ${homework.dueDate}\n`;
    
    text += `--- DANH SÁCH BÀI TẬP ---\n\n`;

    homework.problems.forEach((p, idx) => {
      text += `Bài ${idx + 1} (${p.points} điểm) [Mức: ${p.difficulty}]:\n`;
      text += `${cleanMathToPlainText(p.question)}\n`;
      if (p.hint) {
        text += `👉 Gợi ý: ${cleanMathToPlainText(p.hint)}\n`;
      }
      text += `\n`;
    });

    if (includeAnswerKey) {
      text += `--- ĐÁP SỐ VÀ HƯỚNG DẪN CHẤM ---\n`;
      homework.problems.forEach((p, idx) => {
        text += `Bài ${idx + 1}: Đáp số: ${cleanMathToPlainText(p.finalAnswer)}\n`;
        if (p.keyFormula) {
          text += `  Công thức: ${cleanMathToPlainText(p.keyFormula)}\n`;
        }
        if (p.solutionSteps && p.solutionSteps.length > 0) {
          p.solutionSteps.forEach((s) => {
            text += `  - ${cleanMathToPlainText(s)}\n`;
          });
        }
        text += `\n`;
      });
    }

    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    showToast('Đã sao chép nội dung bài tập (văn bản thuần túy) vào bộ nhớ tạm!');
    setTimeout(() => setCopySuccess(false), 2500);
  };

  // Proficiency color scheme
  const getProficiencyBadge = (level: StudentProficiencyLevel) => {
    switch (level) {
      case 'Giỏi / Nâng cao':
        return {
          bg: 'bg-[#FDE8E8]',
          text: 'text-[#C81E1E]',
          border: 'border-[#F98080]',
          icon: '🔴',
          desc: 'Tư duy nâng cao, thi HSG & Chuyên',
        };
      case 'Khá':
        return {
          bg: 'bg-[#FEF3C7]',
          text: 'text-[#B45309]',
          border: 'border-[#F59E0B]',
          icon: '🟡',
          desc: 'Vận dụng tốt, suy luận 2-3 bước',
        };
      case 'Trung bình':
        return {
          bg: 'bg-[#EBF5FF]',
          text: 'text-[#1E429F]',
          border: 'border-[#76A9FA]',
          icon: '🔵',
          desc: 'Chuẩn SGK, rèn kỹ năng tính toán',
        };
      case 'Cơ bản / Củng cố':
        return {
          bg: 'bg-[#DEF7EC]',
          text: 'text-[#03543F]',
          border: 'border-[#31C48D]',
          icon: '🟢',
          desc: 'Củng cố kiến thức gốc, có kèm gợi ý',
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#4A2B0F] text-white px-4 py-3 rounded-xl shadow-lg border border-[#D97706] flex items-center gap-3 animate-fade-in text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 text-[#D97706] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner (No Print) */}
      <div className="bg-[#4A2B0F] text-[#FFF8DC] rounded-3xl p-6 sm:p-8 shadow-sm border border-[#2C2E43] relative overflow-hidden no-print">
        <div className="relative z-10 max-w-4xl space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#D97706] text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-2xs">
              <FileCheck className="w-3.5 h-3.5" />
              Công Cụ Sư Phạm Toán Học
            </span>
            <span className="px-3 py-1 rounded-full bg-[#FBBF24] text-[#4A2B0F] text-xs font-bold">
              Phân Hóa Trình Độ Học Sinh
            </span>
            <span className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center gap-1">
              <Download className="w-3 h-3" />
              Xuất File PDF A4 & In Trực Tiếp
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-[#FFF8DC] tracking-tight">
            Tạo Phiếu Bài Tập Về Nhà
          </h1>

                    <p className="text-sm text-[#D4AF37]/90 leading-relaxed font-normal">
            Nhập tên học sinh, chọn <strong>nhiều dạng toán</strong> hoặc gõ trực tiếp dạng toán mong muốn, chọn trình độ (<strong>Giỏi</strong>, <strong>Khá</strong>, <strong>Trung bình</strong>, hoặc <strong>Cơ bản</strong>). AI sẽ biên soạn phiếu bài tập trình bày bằng văn bản thông thường (không dùng LaTeX), lời dặn tự động theo tên học sinh và hỗ trợ tải PDF hoặc In A4 ngay lập tức!
          </p>
          {knowledgeList && knowledgeList.filter(d => d.isActive).length > 0 && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#D97706]/20 text-[#FDE68A] text-xs font-medium border border-[#D97706]/40">
              <Sparkles className="w-4 h-4 text-[#FBBF24]" />
              <span>AI đã học {knowledgeList.filter(d => d.isActive).length} tài liệu của giáo viên để ra đề sát nhất</span>
            </div>
          )}

          {/* Quick Preset Selector */}
          <div className="pt-2">
            <div className="text-xs text-[#D4AF37]/80 font-bold mb-2 flex items-center gap-1.5">
              <span>⚡ Chọn nhanh hồ sơ học sinh mẫu:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {SAMPLE_STUDENT_PRESETS.map((preset) => {
                const badge = getProficiencyBadge(preset.proficiencyLevel);
                const isSelected = studentName === preset.name;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2.5 rounded-2xl text-left transition-all border cursor-pointer flex items-center gap-2.5 ${
                      isSelected
                        ? 'bg-[#FDE68A] text-[#4A2B0F] border-[#D97706] shadow-md scale-102 ring-2 ring-[#D97706]'
                        : 'bg-[#FFF8DC]/10 hover:bg-[#FFF8DC]/20 text-white border-white/15'
                    }`}
                  >
                    <span className="text-2xl">{preset.avatar}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black truncate flex items-center gap-1">
                        <span>{preset.name}</span>
                        <span className="text-[10px] opacity-75">({preset.className})</span>
                      </div>
                      <div className="text-[10px] font-semibold opacity-90 truncate">
                        {badge.icon} {preset.proficiencyLevel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Control Panel & Right A4 Worksheet Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Input Form & Personalization Controls (No Print) */}
        <div className="lg:col-span-5 bg-[#FFF8DC] p-5 sm:p-6 rounded-3xl border border-[#D4AF37] shadow-xs space-y-5 no-print">
          <div className="flex items-center justify-between border-b border-[#D4AF37] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#D97706]/20 flex items-center justify-center text-[#92400E]">
                <User className="w-4 h-4" />
              </div>
              <h2 className="text-base font-black text-[#4A2B0F]">1. Thông Tin Học Sinh</h2>
            </div>
            <button
              onClick={onOpenGuide}
              className="text-xs text-[#D97706] hover:underline font-bold flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Hướng dẫn</span>
            </button>
          </div>

          {/* Student Name, Class, School */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#4A2B0F] mb-1 flex items-center justify-between">
                <span>
                  Họ và tên học sinh <span className="text-[#DC2626]">*</span>:
                </span>
                <span className="text-[10px] text-[#D97706] font-semibold">
                  (Lời dặn sẽ tự động đổi theo tên này)
                </span>
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => handleStudentNameChange(e.target.value)}
                placeholder="Ví dụ: Nguyễn Bảo An, Trần Minh Khang..."
                className="w-full px-3.5 py-2.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-sm font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">Lớp:</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Ví dụ: 5A1"
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">Hạn nộp (Tự nhập):</label>
                <input
                  type="text"
                  value={dueDateInput}
                  onChange={(e) => { setDueDateInput(e.target.value); setHomework(prev => ({...prev, dueDate: e.target.value})); }}
                  placeholder="Ví dụ: Thứ 6 tuần này"
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706] mb-3"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">Trường học:</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Ví dụ: Tiểu học Chu Văn An"
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">Khối lớp:</label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                >
                  <option value="Lớp 1">Lớp 1</option>
                  <option value="Lớp 2">Lớp 2</option>
                  <option value="Lớp 3">Lớp 3</option>
                  <option value="Lớp 4">Lớp 4</option>
                  <option value="Lớp 5">Lớp 5</option>
                  <option value="Lớp 6">Lớp 6</option>
                  <option value="Lớp 7">Lớp 7</option>
                  <option value="Lớp 8">Lớp 8</option>
                  <option value="Lớp 9">Lớp 9</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">Bộ sách:</label>
                <select
                  value={selectedCurriculum}
                  onChange={(e) => setSelectedCurriculum(e.target.value as CurriculumType)}
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                >
                  <option value="Kết nối tri thức với cuộc sống">Kết nối tri thức</option>
                  <option value="Chuẩn Bộ GD&ĐT">Chương trình GDPT 2018</option>
                </select>
              </div>
            </div>
          </div>

          {/* Student Proficiency Level */}
          <div className="space-y-2 pt-2 border-t border-[#D4AF37]">
            <label className="block text-xs font-extrabold text-[#4A2B0F] flex items-center justify-between">
              <span>🎯 Trình độ học lực của học sinh:</span>
              <span className="text-[11px] text-[#92400E] font-semibold">Quyết định cấu trúc đề</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  'Cơ bản / Củng cố',
                  'Trung bình',
                  'Khá',
                  'Giỏi / Nâng cao',
                ] as StudentProficiencyLevel[]
              ).map((lvl) => {
                const badge = getProficiencyBadge(lvl);
                const isSelected = proficiencyLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleProficiencyChange(lvl)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? `${badge.bg} ${badge.border} shadow-sm scale-102 ring-1 ring-black/10`
                        : 'bg-[#FFF8DC] border-[#D4AF37] hover:bg-[#F4F1DE]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#4A2B0F] flex items-center gap-1.5">
                        <span>{badge.icon}</span>
                        <span>{lvl}</span>
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-[#D97706]" />}
                    </div>
                    <p className="text-[10px] text-[#6B3E11] mt-1 font-medium leading-snug">
                      {badge.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SỬA 1: Chủ đề / Dạng toán muốn giao (CHỌN NHIỀU HOẶC GÕ TRỰC TIẾP) */}
          <div className="space-y-3 pt-2 border-t border-[#D4AF37]">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-black text-[#4A2B0F] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#D97706]" />
                  <span>Chủ đề / Dạng toán muốn giao:</span>
                </label>
                {referenceFileName ? (
                  <span className="text-[10px] bg-[#DEF7EC] text-[#03543F] font-bold px-2 py-0.5 rounded-full border border-[#31C48D]">
                    ✨ Tự động theo file mẫu
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-[#D97706]">
                    Đã chọn {selectedTopics.length} dạng
                  </span>
                )}
              </div>

              {referenceFileName && (
                <div className="mb-2 p-2.5 rounded-xl bg-[#DEF7EC]/80 border border-[#31C48D] text-xs text-[#03543F] flex items-start gap-2">
                  <FileCheck className="w-4 h-4 text-[#31C48D] shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong>Đang kích hoạt file mẫu "{referenceFileName}":</strong> AI sẽ tự động phân tích và dựa vào dạng toán trong file mẫu này để tạo tài liệu. Bạn <strong>không cần chọn 1 dạng toán bắt buộc</strong> (danh sách dưới là tùy chọn).
                  </div>
                </div>
              )}

              {/* Ô gõ trực tiếp tên dạng toán */}
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomTopic();
                    }
                  }}
                  placeholder="Gõ trực tiếp tên dạng toán muốn giao rồi bấm Thêm..."
                  className="flex-1 px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-semibold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomTopic}
                  className="px-3.5 py-2 bg-[#D97706] hover:bg-[#6FA088] text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm</span>
                </button>
              </div>

              {/* Danh sách các dạng toán đã chọn (Selected Topics Chips) */}
              <div className="p-2.5 bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] space-y-2 mb-3">
                <div className="text-[11px] font-bold text-[#92400E] flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Các dạng toán sẽ giao trong đề:</span>
                  </span>
                  {selectedTopics.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTopics([]);
                        const updated = getDifferentiatedHomeworkForTopic(
                          '',
                          proficiencyLevel,
                          studentName,
                          className,
                          schoolName,
                          selectedGrade,
                          selectedCurriculum,
                          questionCount
                        );
                        setHomework((prev) => ({
                          ...updated,
                          teacherNote: prev.teacherNote || updated.teacherNote,
                          includeLinedArea,
                          includeAnswerKey,
                          includeHints,
                        }));
                        showToast('Đã bỏ tất cả dạng toán đã chọn');
                      }}
                      className="text-[10px] text-[#DC2626] hover:underline font-semibold cursor-pointer"
                    >
                      Bỏ chọn tất cả
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTopics.length === 0 ? (
                    <span className="text-xs text-[#6B3E11]/75 italic py-1">
                      {referenceFileName ? (
                        <span className="text-[#03543F] font-bold">
                          ✓ Sẽ tự động nhận diện dạng toán từ file mẫu "{referenceFileName}" (không cần chọn trước).
                        </span>
                      ) : (
                        'Chưa chọn dạng toán nào. Vui lòng tích chọn từ danh sách bên dưới hoặc gõ trực tiếp tên dạng toán ở ô trên.'
                      )}
                    </span>
                  ) : (
                    selectedTopics.map((top, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FDE68A] border border-[#F59E0B] text-[#4A2B0F] text-xs font-bold"
                      >
                        <span className="truncate max-w-[240px]">{top}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTopic(top)}
                          className="text-[#DC2626] hover:text-red-700 cursor-pointer p-0.5 rounded-md hover:bg-[#FFF8DC]/50"
                          title="Bỏ dạng toán này"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Thư viện chọn nhanh nhiều dạng toán theo nhóm */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                <div className="text-[11px] font-bold text-[#6B3E11]">
                  📌 Hoặc tích chọn thêm các dạng toán phổ biến dưới đây:
                </div>
                {availableTopicCategories.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-1">
                    <div className="text-[10px] font-black uppercase text-[#D97706] tracking-wider pt-1">
                      {group.group}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {group.topics.map((tItem, tIdx) => {
                        const isChecked = selectedTopics.includes(tItem);
                        return (
                          <div
                            key={tIdx}
                            className={`p-2 rounded-xl text-left text-xs transition-all flex items-start justify-between gap-2 border ${
                              isChecked
                                ? 'bg-[#DEF7EC] border-[#31C48D] text-[#03543F] font-bold'
                                : 'bg-[#FFF8DC] border-[#D4AF37] text-[#6B3E11] hover:bg-[#F4F1DE]/50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleTopic(tItem)}
                              className="flex items-start gap-2 flex-1 text-left cursor-pointer"
                              title="Bấm để thêm/bỏ dạng toán này"
                            >
                              {isChecked ? (
                                <CheckSquare className="w-3.5 h-3.5 text-[#31C48D] shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-[#A0A4B8] shrink-0 mt-0.5" />
                              )}
                              <span className="leading-snug">{tItem}</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectOnlyTopic(tItem);
                              }}
                              className="text-[10px] px-1.5 py-0.5 rounded-lg bg-[#FFF8DC]/80 hover:bg-[#D97706] hover:text-white border border-[#D4AF37] text-[#4A2B0F] font-bold shrink-0 transition-colors cursor-pointer"
                              title="Chỉ giao duy nhất 1 dạng toán này trong phiếu bài tập"
                            >
                              Chỉ dạng này
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#D4AF37]">
              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">
                  Số lượng câu hỏi ({referenceFileName ? 'Theo tài liệu mẫu' : `${questionCount} câu`}):
                </label>
                <select
                  value={questionCount}
                  disabled={!!referenceFileName}
                  onChange={(e) => {
                    const count = Number(e.target.value);
                    setQuestionCount(count);
                    // Đồng bộ ngay lập tức số lượng câu hỏi trong phiếu bài tập
                    setHomework((prev) => {
                      let newProblems = [...prev.problems];
                      if (newProblems.length > count) {
                        newProblems = newProblems.slice(0, count);
                      } else if (newProblems.length < count) {
                        const needed = count - newProblems.length;
                        for (let i = 0; i < needed; i++) {
                          const baseProb = newProblems[i % newProblems.length] || {
                            id: `hw_extra_${i + 1}`,
                            questionNumber: newProblems.length + 1,
                            difficulty: 'Vận dụng',
                            question: 'Một bài toán rèn luyện kỹ năng và tư duy logic.',
                            hint: 'Đọc kỹ đề bài, tóm tắt và thực hiện từng bước giải.',
                            keyFormula: '',
                            finalAnswer: '',
                            solutionSteps: ['Bước 1: Lập luận giải toán', 'Bước 2: Thực hiện phép tính', 'Đáp số: ...'],
                            points: 2.0,
                            workingLines: 6,
                          };
                          const newNum = newProblems.length + 1;
                          newProblems.push({
                            ...baseProb,
                            id: `hw_${newNum}_${Date.now()}`,
                            questionNumber: newNum,
                            question: `(Bài ${newNum} - Luyện thêm) ${baseProb.question.replace(/(\d+)/g, (m) => String(Math.round(Number(m) * 1.25)))}`,
                            solutionSteps: (baseProb.solutionSteps || []).map((step) =>
                              step.replace(/(\d+)/g, (m) => String(Math.round(Number(m) * 1.25)))
                            ),
                          });
                        }
                      }
                      const ptsPerProblem = Number((10 / (newProblems.length || 1)).toFixed(1));
                      return {
                        ...prev,
                        problems: newProblems.map((p, idx) => ({
                          ...p,
                          id: p.id || `hw_${idx + 1}`,
                          questionNumber: idx + 1,
                          points: ptsPerProblem,
                        })),
                      };
                    });
                    showToast(`Đã chọn số lượng: ${count} bài tập. Bấm "Tạo BTVN Với AI" để tạo mới!`);
                  }}
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-bold text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value={2}>2 bài tập (Kiểm tra nhanh)</option>
                  <option value={3}>3 bài tập (Ngắn gọn / 15 phút)</option>
                  <option value={4}>4 bài tập (Chuẩn tiết)</option>
                  <option value={5}>5 bài tập (Đầy đủ các mức)</option>
                  <option value={6}>6 bài tập (Tổng hợp / 6 câu)</option>
                  <option value={7}>7 bài tập (Nâng cao)</option>
                  <option value={8}>8 bài tập (Ôn tập tuần)</option>
                  <option value={10}>10 bài tập (Luyện đề chuyên sâu)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">
                  Yêu cầu trọng tâm:
                </label>
                <input
                  type="text"
                  value={customFocus}
                  onChange={(e) => setCustomFocus(e.target.value)}
                  placeholder="Ví dụ: Rèn tính toán cẩn thận, vẽ sơ đồ, giải chi tiết từng bước"
                  className="w-full px-3 py-2 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-medium text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                />
              </div>
            </div>
            {/* Options Checkboxes */}
            <div className="bg-[#FFF8DC] p-3 rounded-2xl border border-[#D4AF37] space-y-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-[#4A2B0F]">
                <input
                  type="checkbox"
                  checked={includeHints}
                  onChange={(e) => setIncludeHints(e.target.checked)}
                  className="w-4 h-4 rounded text-[#D97706] focus:ring-[#D97706]"
                />
                <span>Kèm phần gợi ý tư duy phương pháp cho học sinh</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-[#4A2B0F]">
                <input
                  type="checkbox"
                  checked={includeAnswerKey}
                  onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                  className="w-4 h-4 rounded text-[#D97706] focus:ring-[#D97706]"
                />
                <span>Kèm bảng đáp số & hướng dẫn chấm cho phụ huynh/giáo viên</span>
              </label>
            </div>
          </div>

          {/* File Reference Upload */}
          <div className="space-y-3 pt-2 border-t border-[#D4AF37]">
            <div>
              <label className="block text-xs font-black text-[#4A2B0F] flex items-center gap-1.5 mb-1.5">
                <FileText className="w-4 h-4 text-[#DC2626]" />
                <span>Hoặc đính kèm tài liệu mẫu (Ảnh/PDF/Word):</span>
              </label>
              <div className="text-[11px] text-[#6B3E11] mb-2 leading-relaxed">
                Tải lên file đề mẫu (Ảnh/PDF/Word). AI sẽ <strong>tự động dựa vào dạng toán trong file mẫu</strong> để tạo tài liệu với nội dung kiến thức y hệt (<strong>không cần chọn 1 dạng toán bắt buộc</strong>).
              </div>
              
              {!referenceFileName ? (
                <div>
                  <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handleReferenceFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    title="Bấm để tải lên ảnh hoặc tài liệu"
                  />
                  <div className="w-full px-4 py-3 border-2 border-dashed border-[#D97706]/50 bg-[#FDE68A]/30 rounded-2xl flex flex-col items-center justify-center gap-1 hover:bg-[#FDE68A]/50 transition-colors">
                    <FileText className="w-6 h-6 text-[#D97706]" />
                    <span className="text-xs font-bold text-[#92400E]">Bấm để chọn file Ảnh/PDF/Word mẫu</span>
                    <span className="text-[10px] text-[#92400E]/80">Tối đa 15MB</span>
                  </div>
                    

                </div>
                  <div className="flex justify-center mt-2">
                    
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between px-3 py-2 bg-[#FDE68A]/50 border border-[#D97706]/30 rounded-xl">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <FileCheck className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span className="text-xs font-bold text-[#4A2B0F] truncate max-w-[200px]">
                      {referenceFileName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveReferenceFile}
                    className="text-[#DC2626] hover:bg-[#FFF8DC]/50 p-1.5 rounded-lg cursor-pointer"
                    title="Xóa tài liệu đính kèm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Generate Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleGenerateHomeworkWithAI}
              disabled={isGenerating}
              className={`w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                isGenerating
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-[#D97706] hover:bg-[#B45309] hover:scale-101 active:scale-99'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>AI Đang Soạn Đề Cho {studentName}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>
                    {referenceFileName
                      ? `Tạo Đề BTVN Theo Dạng Toán Trong File Mẫu`
                      : `Tạo Đề BTVN Với AI (${questionCount} câu)`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: A4 Worksheet Live Preview & PDF Download / Print */}
        <div className="lg:col-span-7 space-y-4">
          {/* SỬA 3: Action Toolbar (No Print) */}
          <div className="bg-[#FFF8DC] p-4 rounded-3xl border border-[#D4AF37] shadow-xs flex flex-wrap items-center justify-between gap-3 no-print">
            {/* View Sub-Tabs */}
            <div className="flex items-center gap-1.5 bg-[#FFF8DC] p-1 rounded-2xl border border-[#D4AF37]">
              <button
                type="button"
                onClick={() => setActiveSubTab('worksheet')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  activeSubTab === 'worksheet'
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'text-[#4A2B0F] hover:bg-[#FFF8DC]'
                }`}
              >
                📄 Phiếu Bài Tập Học Sinh
              </button>

              <button
                type="button"
                onClick={() => setActiveSubTab('answerKey')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  activeSubTab === 'answerKey'
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'text-[#4A2B0F] hover:bg-[#FFF8DC]'
                }`}
              >
                🔑 Đáp Án & Hướng Dẫn Chấm
              </button>
            </div>

            {/* SỬA 3: Export Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Tùy chọn Bật/Tắt Gợi ý trước khi tải PDF / In */}
              <label
                className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer select-none shadow-2xs ${
                  includeHints
                    ? 'bg-[#FDE68A] border-[#D97706] text-[#4A2B0F]'
                    : 'bg-[#FFF8DC] border-[#D4AF37] text-gray-400'
                }`}
                title="Tích chọn để hiển thị hoặc ẩn phần GỢI Ý trên phiếu bài tập và khi tải PDF / In A4"
              >
                <input
                  type="checkbox"
                  checked={includeHints}
                  onChange={(e) => handleToggleGlobalHints(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-[#D97706] focus:ring-[#D97706] cursor-pointer"
                />
                <Lightbulb className={`w-3.5 h-3.5 ${includeHints ? 'text-[#92400E]' : 'text-gray-400'}`} />
                <span>Gợi ý ({includeHints ? 'Đang hiện' : 'Đang ẩn'})</span>
              </label>

              <button
                type="button"
                onClick={handleCopyText}
                className="px-3 py-2 rounded-xl bg-[#FFF8DC] hover:bg-[#FDE68A] border border-[#D4AF37] text-[#4A2B0F] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Sao chép văn bản để gửi Zalo hoặc dán vào Word"
              >
                {copySuccess ? (
                  <Check className="w-4 h-4 text-[#D97706]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#92400E]" />
                )}
                <span>{copySuccess ? 'Đã chép' : 'Sao chép'}</span>
              </button>

              {/* Nút In A4 trực tiếp */}
              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-2 rounded-xl bg-[#FFF8DC] hover:bg-[#FDE68A] border border-[#D4AF37] text-[#4A2B0F] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                title="In trực tiếp ra máy in chuẩn khổ A4"
              >
                <Printer className="w-4 h-4 text-[#4A2B0F]" />
                <span>In A4</span>
              </button>

              {/* Nút Tải File Word BTVN / Đáp án */}
              <button
                type="button"
                onClick={handleDownloadWord}
                className="px-3.5 py-2 rounded-xl bg-[#FFF8DC] hover:bg-[#FDE68A] border border-[#D4AF37] text-[#4A2B0F] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                title="Tải file Word (.docx) để dễ dàng chỉnh sửa"
              >
                <FileText className="w-4 h-4 text-[#4A2B0F]" />
                <span>Tải Word (.docx)</span>
              </button>

              {/* Nút Tải File PDF BTVN / Đáp án */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExportingPdf}
                className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#991B1B] text-white text-xs font-black flex items-center gap-2 transition-all shadow-xs cursor-pointer hover:scale-102"
                title="Tải file PDF chuẩn A4 để gửi phụ huynh và học sinh"
              >
                {isExportingPdf ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{pdfStatus || 'Đang tạo PDF...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>
                      {activeSubTab === 'worksheet' ? 'Tải File PDF BTVN' : 'Tải File PDF Đáp Án'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Printable A4 Container - Styled for crisp A4 print and PDF */}
          <div
            ref={worksheetRef}
            className="bg-[#FFF8DC] rounded-3xl p-6 sm:px-[25mm] sm:py-[20mm] border border-[#D4AF37] shadow-md space-y-6 text-[#4A2B0F] font-sans"
            style={{ minHeight: '840px' }}
          >
            {/* 1. Official Header (School, Title, Student Info Box) */}
            <div className="border-b-2 border-[#4A2B0F] pb-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase text-[#D97706] tracking-wider">
                    {homework.schoolName || 'TRƯỜNG TIỂU HỌC & THCS'}
                  </p>
                  <p className="text-xs font-bold text-[#4A2B0F]">
                    CLB Toán học đồng hành cùng con
                  </p>
                </div>

                <div className="text-right text-[11px] text-[#6B3E11]">
                  <p className="font-black text-[#4A2B0F] text-xs">HỌC TOÁN CÙNG THẦY THẮNG</p>
                  <p className="font-bold text-[#DC2626]">Hotline/Zalo: 0977.603.603</p>
                </div>
              </div>

              {/* Title */}
              <div className="text-center space-y-1 py-1">
                <h1 className="text-xl sm:text-2xl font-black text-[#4A2B0F] tracking-tight uppercase">
                  {activeSubTab === 'worksheet'
                    ? homework.title
                    : 'ĐÁP ÁN & HƯỚNG DẪN CHẤM BÀI TẬP VỀ NHÀ'}
                </h1>
                <p className="text-xs font-bold text-[#D97706]">
                  Chủ đề / Dạng toán: {homework.topic} • {homework.gradeLevel}
                </p>
              </div>
            </div>
            {/* 2. Questions Section - SỬA 2: VĂN BẢN THÔNG THƯỜNG, TUYỆT ĐỐI KHÔNG LATEX */}
            {activeSubTab === 'worksheet' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-sm font-black uppercase text-[#4A2B0F] tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#D97706]" />
                    <span>Nội Dung Bài Tập Về Nhà ({homework.problems.length} Bài)</span>
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#6B3E11]">Tổng điểm: 10.0 điểm</span>
                    <button
                      type="button"
                      onClick={handleAddProblemManually}
                      className="no-print text-xs font-bold text-[#D97706] hover:text-[#92400E] bg-[#D97706]/10 hover:bg-[#D97706]/20 px-2.5 py-1 rounded-lg border border-[#D97706]/30 transition-all flex items-center gap-1 cursor-pointer"
                      title="Bấm để thêm 1 câu hỏi vào phiếu bài tập này"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm bài</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  {homework.problems.map((prob, index) => (
                    <div
                      key={prob.id || index}
                      className="border border-[#D4AF37] rounded-2xl p-4 sm:p-5 bg-[#FFF8DC] space-y-3.5 transition-all shadow-2xs break-inside-avoid"
                    >
                      {/* Problem Header */}
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-xl bg-[#4A2B0F] text-white text-xs font-black flex items-center justify-center shadow-2xs">
                            {index + 1}
                          </span>
                          <span className="font-extrabold text-sm text-[#4A2B0F]">
                            Bài {index + 1} ({prob.points} điểm):
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Difficulty Badge */}
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              prob.difficulty === 'Vận dụng cao'
                                ? 'bg-red-100 text-red-700'
                                : prob.difficulty === 'Vận dụng'
                                ? 'bg-amber-100 text-amber-800'
                                : prob.difficulty === 'Thông hiểu'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            Mức: {prob.difficulty}
                          </span>

                          {/* Nút Đổi bài này (Dễ hơn / Khó hơn / Cùng mức) */}
                          <div className="relative no-print inline-block">
                            <button
                              type="button"
                              onClick={() => setActiveReplaceMenuId(activeReplaceMenuId === prob.id ? null : prob.id)}
                              disabled={replacingProblemId === prob.id}
                              className={`text-[11px] px-2.5 py-1 rounded-lg border font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                                replacingProblemId === prob.id
                                  ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                                  : 'bg-white hover:bg-amber-50 text-[#4A2B0F] border-[#D4AF37] hover:border-[#B45309]'
                              }`}
                              title="Bấm để đổi bài này thành bài dễ hơn hoặc khó hơn (các bài khác giữ nguyên)"
                            >
                              <RefreshCw className={`w-3 h-3 text-[#D97706] ${replacingProblemId === prob.id ? 'animate-spin' : ''}`} />
                              <span>{replacingProblemId === prob.id ? 'Đang đổi...' : 'Đổi đề bài này'}</span>
                            </button>

                            {activeReplaceMenuId === prob.id && (
                              <div className="absolute right-0 top-full mt-1.5 z-40 w-56 bg-white rounded-xl shadow-2xl border-2 border-[#D4AF37] p-2 space-y-1.5 text-xs font-sans">
                                <div className="px-2 py-1 text-[10px] font-black text-[#4A2B0F] uppercase tracking-wider border-b border-amber-100 flex items-center justify-between">
                                  <span>Chọn mức độ bài mới:</span>
                                  <button
                                    type="button"
                                    onClick={() => setActiveReplaceMenuId(null)}
                                    className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleReplaceHomeworkProblem(prob, index, 'easier')}
                                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-emerald-50 text-emerald-800 font-bold flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <span>🟢</span> Dễ hơn
                                  </span>
                                  <span className="text-[10px] font-normal text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                    Giảm độ khó
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleReplaceHomeworkProblem(prob, index, 'same')}
                                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-blue-50 text-blue-800 font-bold flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <span>🔵</span> Đổi câu tương đương
                                  </span>
                                  <span className="text-[10px] font-normal text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                                    Cùng mức độ
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleReplaceHomeworkProblem(prob, index, 'harder')}
                                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-rose-50 text-rose-800 font-bold flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <span>🔴</span> Khó hơn
                                  </span>
                                  <span className="text-[10px] font-normal text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded">
                                    Tăng thử thách
                                  </span>
                                </button>

                                <div className="pt-1 border-t border-amber-100 px-1">
                                  <p className="text-[10px] text-slate-500 italic">
                                    * Chỉ thay thế Bài {index + 1}, các bài khác giữ nguyên.
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Tích chọn / Bật tắt Gợi ý cho riêng bài này */}
                          <button
                            type="button"
                            onClick={() => toggleProblemHint(prob.id)}
                            className={`no-print text-[11px] px-2.5 py-1 rounded-lg border font-bold transition-all flex items-center gap-1 cursor-pointer ${
                              prob.showHint !== false && includeHints
                                ? 'bg-[#FDE68A] text-[#92400E] border-[#F59E0B] hover:bg-[#dce1ba]'
                                : 'bg-gray-100 text-gray-400 border-gray-200 line-through hover:bg-gray-200'
                            }`}
                            title={
                              prob.showHint !== false && includeHints
                                ? 'Gợi ý bài này đang BẬT (sẽ in ra PDF). Bấm để Ẩn gợi ý bài này'
                                : 'Gợi ý bài này đang ẨN. Bấm để Bật lại'
                            }
                          >
                            <Lightbulb className="w-3 h-3" />
                            <span>{prob.showHint !== false && includeHints ? 'Hiện Gợi ý' : 'Ẩn Gợi ý'}</span>
                          </button>

                          {/* Nút Xem/Ẩn bài giải AI trên phiếu (nếu có lời giải) */}
                          {prob.solutionSteps && prob.solutionSteps.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleProblemAiSolution(prob.id)}
                              className={`no-print text-[11px] px-2.5 py-1 rounded-lg border font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                prob.showAiSolutionInWorksheet
                                  ? 'bg-[#DEF7EC] text-[#03543F] border-[#31C48D]'
                                  : 'bg-[#FFF8DC] text-[#4A2B0F] border-[#D4AF37] hover:bg-[#FDE68A]'
                              }`}
                              title={
                                prob.showAiSolutionInWorksheet
                                  ? 'Bấm để ẩn bài giải (chỉ để lại đề bài)'
                                  : 'Bấm để hiển thị bài giải AI vào phiếu'
                              }
                            >
                              <Sparkles className="w-3 h-3 text-[#D97706]" />
                              <span>{prob.showAiSolutionInWorksheet ? 'Ẩn giải' : 'Xem giải'}</span>
                            </button>
                          )}

                          {/* Nút Giải Trực Tiếp Với AI */}
                          <button
                            type="button"
                            onClick={() => handleSolveProblemWithAI(prob, index)}
                            disabled={solvingProblemId === prob.id}
                            className={`no-print text-[11px] px-3 py-1 rounded-lg font-black transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                              solvingProblemId === prob.id
                                ? 'bg-amber-500 text-white animate-pulse'
                                : prob.showAiSolutionInWorksheet && prob.solutionSteps && prob.solutionSteps.length > 0
                                ? 'bg-[#DC2626] hover:bg-[#991B1B] text-white hover:scale-102'
                                : 'bg-[#D97706] hover:bg-[#B45309] text-white hover:scale-102'
                            }`}
                            title="Bấm để AI giải ngay bài tập này"
                          >
                            {solvingProblemId === prob.id ? (
                              <>
                                <RefreshCw className="w-3 h-3 animate-spin" />
                                <span>AI Đang Giải...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3 h-3" />
                                <span>
                                  {prob.solutionSteps && prob.solutionSteps.length > 0
                                    ? 'Giải lại với AI'
                                    : 'Giải với AI'}
                                </span>
                              </>
                            )}
                          </button>

                          {/* Nút Xóa câu hỏi */}
                          {homework.problems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteProblem(index)}
                              className="no-print text-gray-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                              title={`Xóa Bài ${index + 1}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Replacing Question Loading Banner */}
                      {replacingProblemId === prob.id && (
                        <div className="mx-1 sm:mx-9 p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-center gap-2.5 animate-pulse shadow-xs">
                          <RefreshCw className="w-4 h-4 animate-spin text-amber-600 shrink-0" />
                          <span className="font-semibold">
                            AI đang tạo bài toán mới thay thế Bài {index + 1} theo độ khó yêu cầu (các bài khác được giữ nguyên 100%)...
                          </span>
                        </div>
                      )}

                      {/* Question Text in Plain Text (SỬA 2: Không dùng mã LaTeX) */}
                      <div className="text-sm text-[#4A2B0F] font-semibold leading-relaxed pl-1 sm:pl-9 whitespace-pre-line">
                        <LatexRenderer content={prob.question || (prob as any).problem || ''} />
                      </div>

                      {/* Diagram SVG if available for this problem */}
                      {(prob.svgDiagram || prob.diagramSvg) && (
                        <div className="pl-1 sm:pl-9 my-2">
                          <div
                            className="p-3 bg-white/95 rounded-xl border border-[#D4AF37]/50 shadow-2xs flex flex-col items-center overflow-x-auto"
                            dangerouslySetInnerHTML={{ __html: prob.svgDiagram || prob.diagramSvg || '' }}
                          />
                        </div>
                      )}

                      {/* Hint for Student in Plain Text (if enabled globally and for this problem) */}
                      {includeHints && prob.showHint !== false && prob.hint && (
                        <div className="pl-1 sm:pl-9">
                          <div className="p-2.5 bg-[#FDE68A]/70 rounded-xl border border-[#F59E0B] text-xs text-[#92400E] font-semibold flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              <Lightbulb className="w-3.5 h-3.5 text-[#92400E] shrink-0 mt-0.5" />
                              <div>
                                <strong className="font-bold">Gợi ý phương pháp: </strong>
                                <span><LatexRenderer content={prob.hint} /></span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleProblemHint(prob.id)}
                              className="no-print text-[10px] text-gray-500 hover:text-red-600 underline font-normal shrink-0 cursor-pointer"
                              title="Ẩn gợi ý bài này khi in và tải PDF"
                            >
                              Ẩn
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Lời giải AI sư phạm (Chỉ hiển thị khi giáo viên bấm "Xem giải", mặc định phiếu bài tập chỉ có đề bài) */}
                      {prob.showAiSolutionInWorksheet && prob.solutionSteps && prob.solutionSteps.length > 0 && (() => {
                        const syncedSol = cleanAndSyncHomeworkSolution(prob.solutionSteps, prob.finalAnswer);
                        return (
                          <div className="pl-1 sm:pl-9 pt-2 space-y-2.5">
                            <div className="bg-[#FFF8DC] border-2 border-[#D97706]/80 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-xs">
                              <div className="flex items-center justify-between border-b border-[#D4AF37] pb-2 text-xs font-black text-[#4A2B0F] flex-wrap gap-2">
                                <span className="flex items-center gap-1.5 text-[#92400E]">
                                  <Sparkles className="w-3.5 h-3.5 text-[#DC2626]" />
                                  Lời giải chi tiết chuẩn Sư phạm:
                                </span>
                                <div className="flex items-center gap-2">
                                  {prob.keyFormula && (
                                    <span className="text-[11px] px-2 py-0.5 bg-[#FDE68A] text-[#4A2B0F] rounded-md font-bold">
                                      Công thức: <LatexRenderer content={prob.keyFormula} inline />
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => toggleProblemAiSolution(prob.id)}
                                    className="no-print text-[10px] text-gray-500 hover:text-red-600 underline font-normal cursor-pointer"
                                  >
                                    Đóng
                                  </button>
                                </div>
                              </div>

                              {/* Các bước giải chi tiết bằng văn bản thuần túy */}
                              <div className="space-y-1.5 text-xs text-[#4A2B0F] pl-1 font-medium leading-relaxed">
                                {syncedSol.calculationSteps.map((step, sIdx) => {
                                  const hasSvg = step.includes('<svg');
                                  const svgMatch = hasSvg ? step.match(/<svg[\s\S]*<\/svg>/i)?.[0] : null;
                                  const textWithoutSvg = hasSvg ? step.replace(/<svg[\s\S]*<\/svg>/i, '').trim() : step;
                                  return (
                                    <div key={sIdx} className="space-y-1">
                                      <div className="flex items-start gap-2">
                                        <span className="w-4 h-4 rounded-full bg-[#D97706] text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                          {sIdx + 1}
                                        </span>
                                        <div className="font-semibold text-xs text-[#4A2B0F] flex-1">
                                          <LatexRenderer content={textWithoutSvg || 'Ta có sơ đồ:'} />
                                        </div>
                                      </div>
                                      {svgMatch && (
                                        <div
                                          className="my-1.5 p-2 bg-white/95 rounded-xl border border-[#D4AF37]/40 shadow-2xs flex flex-col items-center overflow-x-auto ml-6"
                                          dangerouslySetInnerHTML={{ __html: svgMatch }}
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Đáp số cuối cùng đã được đồng bộ chính xác */}
                              <div className="pt-2 border-t border-[#D4AF37] flex items-center justify-end text-xs font-black text-[#DC2626]">
                                <span>Đáp số: <LatexRenderer content={syncedSol.finalAnswer} /></span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  ))}
                </div>

                {/* Encouragement Quote at Bottom */}
                {homework.encouragementQuote && (
                  <div className="text-center py-4 border-t border-[#D4AF37] text-xs text-[#92400E] italic font-semibold">
                    {homework.encouragementQuote}
                  </div>
                )}
              </div>
            )}

            {/* 3. Teacher Answer Key & Detailed Solution Steps View - SỬA 2: VĂN BẢN THUẦN TÚY */}
            {activeSubTab === 'answerKey' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#D4AF37] pb-3">
                  <div className="flex items-center gap-2 text-sm font-black uppercase text-[#4A2B0F]">
                    <CheckCircle2 className="w-5 h-5 text-[#D97706]" />
                    <span>Bảng Đáp Số & Hướng Dẫn Chấm Chi Tiết (Dành Cho Giáo Viên & Phụ Huynh)</span>
                  </div>
                  <span className="text-xs bg-[#FDE68A] text-[#92400E] px-2.5 py-1 rounded-full font-bold">
                    Thang điểm 10.0
                  </span>
                </div>

                <div className="space-y-5">
                  {homework.problems.map((prob, index) => {
                    const syncedSol = cleanAndSyncHomeworkSolution(prob.solutionSteps, prob.finalAnswer);
                    return (
                      <div
                        key={prob.id || index}
                        className="border border-[#D4AF37] rounded-2xl p-5 bg-[#FFF8DC] space-y-3 break-inside-avoid"
                      >
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-extrabold text-sm text-[#4A2B0F]">
                            Bài {index + 1} ({prob.points} điểm) - Mức: {prob.difficulty}
                          </span>
                          <div className="px-3 py-1 bg-[#D97706] text-white text-xs font-black rounded-xl">
                            Đáp số: <LatexRenderer content={syncedSol.finalAnswer} />
                          </div>
                        </div>

                        {/* Đề bài tóm tắt */}
                        <div className="text-xs text-[#6B3E11] bg-[#FFF8DC] p-3 rounded-xl border border-[#D4AF37] font-medium leading-relaxed">
                          <strong>Đề bài: </strong>
                          <LatexRenderer content={prob.question || (prob as any).problem || ''} />
                        </div>

                        {/* Công thức then chốt bằng văn bản thường */}
                        {prob.keyFormula && (
                          <div className="text-xs text-[#92400E] font-semibold flex items-center gap-2 flex-wrap">
                            <span>Công thức áp dụng:</span>
                            <span className="px-2 py-0.5 bg-[#FDE68A] rounded-md font-bold text-xs text-[#4A2B0F]">
                              <LatexRenderer content={prob.keyFormula} inline />
                            </span>
                          </div>
                        )}

                        {/* Solution Steps in Plain Text */}
                        {syncedSol.calculationSteps && syncedSol.calculationSteps.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-[#D4AF37]">
                            <div className="text-xs font-extrabold text-[#4A2B0F]">
                              Các bước giải chi tiết:
                            </div>
                            <div className="space-y-1 text-xs text-[#6B3E11] pl-2 font-medium">
                              {syncedSol.calculationSteps.map((step, sIdx) => {
                                const hasSvg = step.includes('<svg');
                                const svgMatch = hasSvg ? step.match(/<svg[\s\S]*<\/svg>/i)?.[0] : null;
                                const textWithoutSvg = hasSvg ? step.replace(/<svg[\s\S]*<\/svg>/i, '').trim() : step;
                                return (
                                  <div key={sIdx} className="space-y-1">
                                    <div className="flex items-start gap-2">
                                      <span className="text-[#D97706] font-bold shrink-0">•</span>
                                      <div className="leading-relaxed font-semibold flex-1">
                                        <LatexRenderer content={textWithoutSvg || 'Ta có sơ đồ:'} />
                                      </div>
                                    </div>
                                    {svgMatch && (
                                      <div
                                        className="my-1.5 p-2 bg-white/95 rounded-xl border border-[#D4AF37]/40 shadow-2xs flex flex-col items-center overflow-x-auto ml-4"
                                        dangerouslySetInnerHTML={{ __html: svgMatch }}
                                      />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Footer of Worksheet */}
            <div className="pt-6 border-t border-[#D4AF37] flex items-center justify-between text-[10px] text-[#6B3E11]/80 font-medium">
              <span>HỌC TOÁN CÙNG THẦY THẮNG (0977.603.603) - CLB Toán học đồng hành cùng con</span>
              <span>Thời gian: {new Date().toLocaleDateString('vi-VN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
