import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  Printer,
  Copy,
  Check,
  RefreshCw,
  Edit3,
  Bookmark,
  Clock,
  Layers,
  Award,
  ChevronRight,
  AlertCircle,
  HelpCircle,
  FileCheck,
  Trash2,
  BookOpen,
  ArrowRight,
  Share2,
  GraduationCap,
  Download,
  FileDown,
  Image as ImageIcon,
  ListOrdered,
  Eye,
  EyeOff,
  CheckCircle2,
  Loader2,
  Search,
  X,
  Plus,
  Minus,
  SlidersHorizontal,
  Target,
  CheckSquare,
  Square,
  Zap,
  CheckCheck
} from 'lucide-react';
import {
  GradeLevel,
  CurriculumType,
  ExamStructure,
  ExamQuestion,
  KnowledgeDocument,
  SampleExamTemplate
} from '../types';
import { SAMPLE_EXAM_TEMPLATES } from '../data/sampleExamsData';
import {
  BUILT_IN_MATH_TOPICS,
  BUILT_IN_MATH_CATEGORIES,
  BuiltInMathTopic
} from '../data/builtInMathTopics';
import { LatexRenderer } from './LatexRenderer';
import { safeFetchJson } from '../utils/apiClient';
import { exportExamToWord } from '../utils/docxExport';
import { exportElementToPdf, exportExamToPdf, printExamDirect } from '../utils/pdfExport';
import {
  enrichExamWithDiagrams,
  enrichQuestionWithDiagram,
  generateMathDiagramSvg,
  isQuestionRequiringDiagram,
  normalizeComparisonOptions,
} from '../utils/mathDiagramGenerator';

interface ExamGeneratorViewProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  selectedCurriculum: CurriculumType;
  setSelectedCurriculum: (curriculum: CurriculumType) => void;
  knowledgeList?: KnowledgeDocument[];
  onSelectProblemToSolve?: (problemText: string, grade?: GradeLevel) => void;
  onOpenGuide?: () => void;
}

export const ExamGeneratorView: React.FC<ExamGeneratorViewProps> = ({
  selectedGrade,
  setSelectedGrade,
  selectedCurriculum,
  setSelectedCurriculum,
  knowledgeList = [],
  onSelectProblemToSolve,
  onOpenGuide,
}) => {
  // Input & Upload States
  const [activeInputMode, setActiveInputMode] = useState<'topic_custom' | 'samples' | 'upload' | 'paste'>('topic_custom');
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(['motion_opposite', 'motion_lake_circle', 'sum_ratio']);
  const [customTopicText, setCustomTopicText] = useState<string>('');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questionFormat, setQuestionFormat] = useState<'mixed' | 'essay_only' | 'mc_only'>('mixed');
  const [topicCategoryFilter, setTopicCategoryFilter] = useState<string>('all');
  const [topicSearchTerm, setTopicSearchTerm] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [fileMimeType, setFileMimeType] = useState<string>('');
  const [fileType, setFileType] = useState<'pdf' | 'docx' | 'image' | 'text'>('pdf');
  const [pastedExamText, setPastedExamText] = useState<string>('');
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_EXAM_TEMPLATES[0].id);

  // Exam Configuration States
  const [examTitle, setExamTitle] = useState<string>('ĐỀ KIỂM TRA ĐỊNH KỲ GIỮA HỌC KỲ I - MÔN TOÁN');
  const [schoolName, setSchoolName] = useState<string>('TRƯỜNG TIỂU HỌC & THCS CLC');
  const [examCode, setExamCode] = useState<string>('Đề 01');
  const [durationMinutes, setDurationMinutes] = useState<number>(40);
  const [academicYear, setAcademicYear] = useState<string>('2025 - 2026');
  const [customTeacherNote, setCustomTeacherNote] = useState<string>('Bám sát cấu trúc đề mẫu, chỉ thay đổi câu từ ngữ cảnh, giữ nguyên 100% số liệu gốc.');
  const [includeLinedArea, setIncludeLinedArea] = useState<boolean>(true);

  // Analysis & Generated Exam States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [generatedExam, setGeneratedExam] = useState<ExamStructure | null>(null);
  const [activeTab, setActiveTab] = useState<'student_paper' | 'answer_rubric' | 'matrix' | 'saved_bank'>('student_paper');
  const [savedExams, setSavedExams] = useState<ExamStructure[]>([]);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);
  const [editingQuestion, setEditingQuestion] = useState<ExamQuestion | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [pdfExportStatus, setPdfExportStatus] = useState<string>('');
  const [showWordMenu, setShowWordMenu] = useState<boolean>(false);
  const [showPdfMenu, setShowPdfMenu] = useState<boolean>(false);
  const [showSolutions, setShowSolutions] = useState<boolean>(false);
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<Record<string, boolean>>({});
  const [solvingQuestionId, setSolvingQuestionId] = useState<string | null>(null);
  const [isSolvingAll, setIsSolvingAll] = useState<boolean>(false);
  const [selectedExamDifficulty, setSelectedExamDifficulty] = useState<'Toàn diện' | 'Cơ bản / Củng cố' | 'Trung bình' | 'Khá' | 'Giỏi / Nâng cao'>('Toàn diện');
  const [replacingQuestionId, setReplacingQuestionId] = useState<string | null>(null);
  const [activeReplaceMenuId, setActiveReplaceMenuId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 4500);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const examContentRef = useRef<HTMLDivElement>(null);

  // Quick suggestions for user custom math type input
  const QUICK_TOPIC_SUGGESTIONS = [
    { label: 'Bờ hồ (giữ nguyên phân số)', text: 'Chuyển động ngược chiều quanh bờ hồ hình tròn, giữ nguyên tỉ số dạng phân số tối giản (VD: 4:6 = 2/3), không làm tròn số thập phân' },
    { label: 'Đoàn tàu qua cầu/hầm', text: 'Toán chuyển động có chiều dài xe: Đoàn tàu chạy qua cây cầu hoặc đường hầm, tính vận tốc và thời gian đoàn tàu vượt qua' },
    { label: 'Tổng & Tỉ số (phân số tối giản)', text: 'Tìm hai số khi biết Tổng và Tỉ số của hai số đó, giải thích chi tiết và rút gọn phân số tối giản' },
    { label: 'Vòi nước cùng chảy', text: 'Toán công việc chung: Hai vòi nước cùng chảy vào một bể rỗng, tính thời gian bể đầy và phân số bể mỗi giờ' },
    { label: 'Chuyển động dòng sông', text: 'Toán chuyển động thuyền / ca-nô trên dòng sông: Vận tốc xuôi dòng, ngược dòng và vận tốc dòng nước' },
    { label: 'Toán tuổi hai thời điểm', text: 'Bài toán về tuổi: Hiệu số tuổi của hai người không đổi theo thời gian, tính tuổi mỗi người theo các mốc' },
  ];

  // Filter topics based on category filter and search term
  const filteredTopics = useMemo(() => {
    return BUILT_IN_MATH_TOPICS.filter((topic) => {
      const matchCat = topicCategoryFilter === 'all' || topic.category === topicCategoryFilter;
      const search = topicSearchTerm.trim().toLowerCase();
      const matchSearch =
        !search ||
        topic.name.toLowerCase().includes(search) ||
        topic.description.toLowerCase().includes(search) ||
        topic.categoryName.toLowerCase().includes(search) ||
        topic.tags.some((t) => t.toLowerCase().includes(search)) ||
        topic.gradeLevels.some((g) => g.toLowerCase().includes(search));
      return matchCat && matchSearch;
    });
  }, [topicCategoryFilter, topicSearchTerm]);

  const toggleTopicSelection = (topicId: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const selectAllTopicsInCategory = () => {
    const idsToAdd = filteredTopics.map((t) => t.id);
    setSelectedTopicIds((prev) => Array.from(new Set([...prev, ...idsToAdd])));
  };

  const clearSelectedTopics = () => {
    setSelectedTopicIds([]);
  };

  // Load saved exams from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('MATH_AI_SAVED_EXAMS');
      if (stored) {
        setSavedExams(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Error loading saved exams:', e);
    }
  }, []);

  // Auto-repair & enrich generatedExam if any question has a missing/defective diagram or raw \newline artifacts
  useEffect(() => {
    if (generatedExam && Array.isArray(generatedExam.questions)) {
      const enriched = enrichExamWithDiagrams(generatedExam);
      let hasChange = false;
      for (let i = 0; i < generatedExam.questions.length; i++) {
        if (
          generatedExam.questions[i]?.svgDiagram !== enriched.questions[i]?.svgDiagram ||
          generatedExam.questions[i]?.question !== enriched.questions[i]?.question
        ) {
          hasChange = true;
          break;
        }
      }
      if (hasChange) {
        setGeneratedExam(enriched);
      }
    }
  }, [generatedExam]);

  // Set default sample when selecting a preset
  const handleSelectSamplePreset = (template: SampleExamTemplate) => {
    setSelectedSampleId(template.id);
    setPastedExamText(template.content);
    setExamTitle(template.title);
    setSelectedGrade(template.gradeLevel);
    setDurationMinutes(template.durationMinutes);
    setSelectedFile(null);
    setFileBase64('');
  };

  // Handle file selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setErrorMessage('');

    let inferredType: 'pdf' | 'docx' | 'image' | 'text' = 'pdf';
    const name = file.name.toLowerCase();
    if (name.endsWith('.docx') || name.endsWith('.doc')) inferredType = 'docx';
    else if (name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.webp')) inferredType = 'image';
    else if (name.endsWith('.txt')) inferredType = 'text';

    setFileType(inferredType);
    setFileMimeType(file.type || (inferredType === 'pdf' ? 'application/pdf' : 'application/octet-stream'));

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setFileBase64(result);
    };
    reader.readAsDataURL(file);
  };

  // 1. Analyze Sample Exam
  const handleAnalyzeSample = async () => {
    setIsAnalyzing(true);
    setErrorMessage('');

    try {
      let payload: any = {
        gradeLevel: selectedGrade,
        curriculum: selectedCurriculum,
      };

      if (activeInputMode === 'upload' && fileBase64) {
        payload = {
          ...payload,
          fileName: selectedFile?.name || 'De_Thi_Mau.pdf',
          fileType: fileType,
          fileData: fileBase64,
          mimeType: fileMimeType,
        };
      } else {
        const textToAnalyze = activeInputMode === 'samples'
          ? (SAMPLE_EXAM_TEMPLATES.find(s => s.id === selectedSampleId)?.content || pastedExamText)
          : pastedExamText;

        if (!textToAnalyze.trim()) {
          throw new Error('Vui lòng nhập nội dung đề thi mẫu hoặc chọn một đề mẫu từ thư viện.');
        }

        payload = {
          ...payload,
          fileName: 'De_Thi_Mau.txt',
          fileType: 'text',
          fileData: textToAnalyze,
          mimeType: 'text/plain',
        };
      }

      const data = await safeFetchJson('/api/gemini/analyze-exam-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (data && data.success && data.analyzedExam) {
        setAnalysisResult(data.analyzedExam);
        if (data.analyzedExam?.examTitle) setExamTitle(data.analyzedExam.examTitle);
        if (data.analyzedExam?.schoolName) setSchoolName(data.analyzedExam.schoolName);
        if (data.analyzedExam?.durationMinutes) setDurationMinutes(data.analyzedExam.durationMinutes);
      } else {
        throw new Error(data?.error || 'Không thể phân tích đề thi mẫu.');
      }
    } catch (err: any) {
      console.warn('Analyze fallback activated:', err);
      // Create instant fallback analysis result
      const fallbackAnalysis = {
        examTitle: examTitle || 'ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN',
        schoolName: schoolName || 'TRƯỜNG TIỂU HỌC & THCS',
        durationMinutes: durationMinutes || 40,
        structureSummary: {
          multipleChoiceCount: 6,
          multipleChoicePoints: 3.0,
          essayCount: 4,
          essayPoints: 7.0,
          totalQuestions: 10,
        },
        matrix: [
          { topic: 'Số học & Phép tính', recognitionPoints: 1.0, understandingPoints: 2.0, applicationPoints: 1.0, advancedPoints: 1.0, totalPoints: 5.0 },
          { topic: 'Hình học & Đo lường', recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 0.5, advancedPoints: 0, totalPoints: 1.5 },
          { topic: 'Giải toán có lời văn', recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 2.5, advancedPoints: 0, totalPoints: 3.5 }
        ]
      };
      setAnalysisResult(fallbackAnalysis);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper to generate a complete client-side fallback exam
  const buildClientFallbackExam = (
    grade: GradeLevel,
    curr: CurriculumType,
    title: string,
    school: string,
    code: string,
    duration: number,
    year: string,
    targetCount: number = 10,
    selectedTopics: string[] = [],
    customPrompt: string = '',
    format: 'mixed' | 'essay_only' | 'mc_only' = 'mixed'
  ): ExamStructure => {
    const isGrade5 = grade === 'Lớp 5';
    const isGrade4 = grade === 'Lớp 4';
    const isGrade3 = grade === 'Lớp 3';

    let mcQuestions: ExamQuestion[] = [];
    let essayQuestions: ExamQuestion[] = [];

    if (isGrade5) {
      mcQuestions = [
        {
          id: `eq_1_${Date.now()}`,
          questionNumber: 1,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Nhận biết',
          topic: 'Số thập phân',
          question: 'Chữ số $8$ trong số thập phân $345{,}82$ thuộc hàng nào?',
          options: ['A. Hàng phần mười', 'B. Hàng phần trăm', 'C. Hàng đơn vị', 'D. Hàng chục'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['Chữ số $8$ đứng ngay sau dấu phẩy nên thuộc hàng phần mười (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_2_${Date.now()}`,
          questionNumber: 2,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Nhận biết',
          topic: 'Phân số thập phân',
          question: 'Phân số thập phân $\\dfrac{75}{100}$ viết dưới dạng số thập phân là:',
          options: ['A. 7,5', 'B. 0,75', 'C. 0,075', 'D. 75,0'],
          correctAnswer: 'B',
          points: 0.5,
          solutionSteps: ['$\\dfrac{75}{100} = 0{,}75$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_3_${Date.now()}`,
          questionNumber: 3,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Thông hiểu',
          topic: 'Đo lường',
          question: '$4\\text{ m } 8\\text{ dm} = \\dots\\dots\\text{ m}$. Số thích hợp điền vào chỗ chấm là:',
          options: ['A. 4,8', 'B. 4,08', 'C. 48', 'D. 0,48'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['$4\\text{ m } 8\\text{ dm} = 4\\text{ m} + 0{,}8\\text{ m} = 4{,}8\\text{ m}$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_4_${Date.now()}`,
          questionNumber: 4,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Thông hiểu',
          topic: 'Hình học',
          question: 'Một hình chữ nhật có chiều dài $18\\text{ cm}$, chiều rộng bằng $\\dfrac{2}{3}$ chiều dài. Diện tích hình chữ nhật là:',
          options: ['A. 216 cm²', 'B. 108 cm²', 'C. 60 cm²', 'D. 432 cm²'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: [
            'Chiều rộng là $18 \\times \\dfrac{2}{3} = 12\\text{ (cm)}$ (0.25đ)',
            'Diện tích là $18 \\times 12 = 216\\text{ (cm²)}$ (0.25đ)'
          ],
          workingLines: 0
        },
        {
          id: `eq_5_${Date.now()}`,
          questionNumber: 5,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Vận dụng',
          topic: 'Tỉ số phần trăm',
          question: 'Lớp 5A có $35$ học sinh, trong đó có $21$ học sinh nữ. Tỉ số phần trăm của số học sinh nữ so với cả lớp là:',
          options: ['A. 50%', 'B. 60%', 'C. 65%', 'D. 70%'],
          correctAnswer: 'B',
          points: 0.5,
          solutionSteps: ['Tỉ số phần trăm là: $(21 : 35) \\times 100\\% = 60\\%$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_6_${Date.now()}`,
          questionNumber: 6,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Vận dụng cao',
          topic: 'Dãy số quy luật',
          question: 'Số tiếp theo trong dãy số: $3, 8, 15, 24, 35, \\dots$ là:',
          options: ['A. 46', 'B. 48', 'C. 50', 'D. 52'],
          correctAnswer: 'B',
          points: 0.5,
          solutionSteps: ['Quy luật: $1\\times 3, 2\\times 4, 3\\times 5, 4\\times 6, 5\\times 7, 6\\times 8 = 48$ (0.5đ).'],
          workingLines: 0
        }
      ];

      essayQuestions = [
        {
          id: `eq_7_${Date.now()}`,
          questionNumber: 1,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Thông hiểu',
          topic: 'Số thập phân',
          question: 'Đặt tính rồi tính:\n a) $45{,}8 + 67{,}35$\n b) $82{,}4 - 38{,}76$\n c) $23{,}5 \\times 4{,}2$\n d) $91{,}2 : 4$',
          correctAnswer: 'a) 113,15; b) 43,64; c) 98,7; d) 22,8',
          points: 2.0,
          solutionSteps: [
            'a) $45{,}8 + 67{,}35 = 113{,}15$ (0.5đ)',
            'b) $82{,}4 - 38{,}76 = 43{,}64$ (0.5đ)',
            'c) $23{,}5 \\times 4{,}2 = 98{,}7$ (0.5đ)',
            'd) $91{,}2 : 4 = 22{,}8$ (0.5đ)'
          ],
          workingLines: 6
        },
        {
          id: `eq_8_${Date.now()}`,
          questionNumber: 2,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Thông hiểu',
          topic: 'Tìm thành phần chưa biết',
          question: 'Tìm $x$ biết:\n a) $x - 18{,}4 = 52{,}6$\n b) $x \\times 3{,}5 = 28$',
          correctAnswer: 'a) x = 71; b) x = 8',
          points: 1.5,
          solutionSteps: [
            'a) $x = 52{,}6 + 18{,}4 = 71$ (0.75đ)',
            'b) $x = 28 : 3{,}5 = 8$ (0.75đ)'
          ],
          workingLines: 5
        },
        {
          id: `eq_9_${Date.now()}`,
          questionNumber: 3,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Vận dụng',
          topic: 'Toán chuyển động',
          question: 'Một xe máy đi từ A lúc 8 giờ 15 phút và đến B lúc 10 giờ 45 phút. Dọc đường xe máy nghỉ 30 phút. Vận tốc của xe máy là $42\\text{ km/h}$.\n a) Tính thời gian thực đi của xe máy trên quãng đường AB.\n b) Tính độ dài quãng đường AB.',
          correctAnswer: 'a) 2 giờ; b) 84 km',
          points: 2.5,
          solutionSteps: [
            'a) Thời gian kể cả nghỉ: $10\\text{ giờ } 45\\text{ phút} - 8\\text{ giờ } 15\\text{ phút} = 2\\text{ giờ } 30\\text{ phút}$ (0.5đ)',
            'Thời gian thực đi: $2\\text{ giờ } 30\\text{ phút} - 30\\text{ phút} = 2\\text{ giờ}$ (0.5đ)',
            'b) Độ dài quãng đường AB là: $42 \\times 2 = 84\\text{ (km)}$ (1.0đ)',
            'Đáp số: a) $2\\text{ giờ}$; b) $84\\text{ km}$ (0.5đ)'
          ],
          workingLines: 7
        },
        {
          id: `eq_10_${Date.now()}`,
          questionNumber: 4,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Vận dụng cao',
          topic: 'Tính nhanh biểu thức',
          question: 'Tính bằng cách thuận tiện nhất:\n $A = 0{,}25 \\times 785 \\times 4 + 0{,}5 \\times 215 \\times 2$',
          correctAnswer: 'A = 1000',
          points: 1.0,
          solutionSteps: [
            'Biến đổi: $A = (0{,}25 \\times 4) \\times 785 + (0{,}5 \\times 2) \\times 215$ (0.25đ)',
            '$A = 1 \\times 785 + 1 \\times 215$ (0.25đ)',
            '$A = 785 + 215 = 1000$ (0.5đ)'
          ],
          workingLines: 4
        },
        {
          id: `eq_lake_${Date.now()}`,
          questionNumber: 5,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Vận dụng',
          topic: 'Toán chuyển động quanh bờ hồ',
          question: 'Hai bạn An và Bình cùng xuất phát tại điểm A trên một bờ hồ hình tròn chu vi $4\\text{ km}$, đi ngược chiều nhau. Vận tốc của An là $4\\text{ km/h}$, vận tốc của Bình là $6\\text{ km/h}$.\n a) Hỏi sau bao lâu kể từ lúc xuất phát thì hai bạn gặp nhau lần đầu tiên?\n b) Điểm gặp nhau cách điểm xuất phát A bao nhiêu ki-lô-mét theo chiều An đi?',
          correctAnswer: 'a) \\dfrac{2}{5} giờ (24 phút); b) \\dfrac{8}{5} km (1,6 km)',
          points: 2.5,
          solutionSteps: [
            'a) Tổng vận tốc của An và Bình là: $4 + 6 = 10\\text{ (km/h)}$ (0.5đ)',
            'Thời gian để hai bạn gặp nhau lần đầu tiên là: $4 : 10 = \\dfrac{4}{10} = \\dfrac{2}{5}\\text{ (giờ)}$ (0.75đ)',
            'Đổi: $\\dfrac{2}{5}\\text{ giờ} = 24\\text{ phút}$. (0.25đ)',
            'b) Khoảng cách từ điểm gặp nhau đến điểm xuất phát A theo chiều An đi là: $4 \\times \\dfrac{2}{5} = \\dfrac{8}{5}\\text{ (km)} = 1{,}6\\text{ (km)}$ (0.75đ)',
            'Đáp số: a) $\\dfrac{2}{5}\\text{ giờ}$ ($24\\text{ phút}$); b) $\\dfrac{8}{5}\\text{ km}$ ($1{,}6\\text{ km}$) (0.25đ)'
          ],
          workingLines: 7
        },
        {
          id: `eq_fraction_ratio_${Date.now()}`,
          questionNumber: 6,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Thông hiểu',
          topic: 'Toán tỉ số và phân số',
          question: 'Một cuộn dây ruy-băng dài $4\\text{ m}$ được cắt đều thành $6$ đoạn dây nhỏ bằng nhau. Hỏi mỗi đoạn dây nhỏ dài bao nhiêu mét? (Viết kết quả dưới dạng phân số tối giản).',
          correctAnswer: '\\dfrac{2}{3} m',
          points: 1.5,
          solutionSteps: [
            'Độ dài của mỗi đoạn dây nhỏ là:\n$4 : 6 = \\dfrac{4}{6} = \\dfrac{2}{3}\\text{ (m)}$ (1.0đ)',
            'Đáp số: $\\dfrac{2}{3}\\text{ m}$ (0.5đ)'
          ],
          workingLines: 4
        }
      ];
    } else {
      mcQuestions = [
        {
          id: `eq_1_${Date.now()}`,
          questionNumber: 1,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Nhận biết',
          topic: 'Số học',
          question: 'Giá trị của chữ số $6$ trong số $365\\,420$ là:',
          options: ['A. 60 000', 'B. 6 000', 'C. 600', 'D. 600 000'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['Chữ số $6$ ở hàng chục nghìn nên có giá trị là $60\\,000$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_2_${Date.now()}`,
          questionNumber: 2,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Nhận biết',
          topic: 'Hình học',
          question: 'Chu vi hình vuông có cạnh $9\\text{ cm}$ là:',
          options: ['A. 36 cm', 'B. 81 cm²', 'C. 18 cm', 'D. 27 cm'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['Chu vi là $9 \\times 4 = 36\\text{ (cm)}$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_3_${Date.now()}`,
          questionNumber: 3,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Thông hiểu',
          topic: 'Phép tính',
          question: 'Kết quả của phép nhân $125 \\times 8$ là:',
          options: ['A. 1000', 'B. 800', 'C. 1200', 'D. 900'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['$125 \\times 8 = 1000$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_4_${Date.now()}`,
          questionNumber: 4,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Thông hiểu',
          topic: 'Đo lường',
          question: '$3\\text{ tấn } 50\\text{ kg} = \\dots\\dots\\text{ kg}$. Số thích hợp điền vào chỗ chấm là:',
          options: ['A. 3050', 'B. 3500', 'C. 350', 'D. 3005'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['$3\\text{ tấn } = 3000\\text{ kg} \\Rightarrow 3000 + 50 = 3050\\text{ (kg)}$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_5_${Date.now()}`,
          questionNumber: 5,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Vận dụng',
          topic: 'Toán có lời văn',
          question: 'Một hình chữ nhật có nửa chu vi là $45\\text{ m}$, chiều rộng kém chiều dài $15\\text{ m}$. Chiều dài hình chữ nhật là:',
          options: ['A. 30 m', 'B. 15 m', 'C. 60 m', 'D. 25 m'],
          correctAnswer: 'A',
          points: 0.5,
          solutionSteps: ['Chiều dài là $(45 + 15) : 2 = 30\\text{ (m)}$ (0.5đ).'],
          workingLines: 0
        },
        {
          id: `eq_6_${Date.now()}`,
          questionNumber: 6,
          section: 'Trắc nghiệm',
          questionType: 'multiple_choice',
          difficulty: 'Vận dụng cao',
          topic: 'Toán tư duy',
          question: 'Số tiếp theo trong dãy số: $2, 6, 12, 20, 30, \\dots$ là:',
          options: ['A. 40', 'B. 42', 'C. 48', 'D. 50'],
          correctAnswer: 'B',
          points: 0.5,
          solutionSteps: ['Quy luật: $1\\times 2, 2\\times 3, 3\\times 4, 4\\times 5, 5\\times 6, 6\\times 7 = 42$ (0.5đ).'],
          workingLines: 0
        }
      ];

      essayQuestions = [
        {
          id: `eq_7_${Date.now()}`,
          questionNumber: 1,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Thông hiểu',
          topic: 'Thực hiện phép tính',
          question: 'Tính giá trị biểu thức:\n a) $456 + 289$\n b) $1000 - 468$\n c) $142 \\times 6$\n d) $848 : 4$',
          correctAnswer: 'a) 745; b) 532; c) 852; d) 212',
          points: 2.0,
          solutionSteps: [
            'a) $456 + 289 = 745$ (0.5đ)',
            'b) $1000 - 468 = 532$ (0.5đ)',
            'c) $142 \\times 6 = 852$ (0.5đ)',
            'd) $848 : 4 = 212$ (0.5đ)'
          ],
          workingLines: 6
        },
        {
          id: `eq_8_${Date.now()}`,
          questionNumber: 2,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Thông hiểu',
          topic: 'Tìm x',
          question: 'Tìm $x$ biết:\n a) $x - 340 = 260$\n b) $x : 7 = 35$',
          correctAnswer: 'a) x = 600; b) x = 245',
          points: 1.5,
          solutionSteps: [
            'a) $x = 260 + 340 = 600$ (0.75đ)',
            'b) $x = 35 \\times 7 = 245$ (0.75đ)'
          ],
          workingLines: 5
        },
        {
          id: `eq_9_${Date.now()}`,
          questionNumber: 3,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Vận dụng',
          topic: 'Toán có lời văn',
          question: 'Hai thùng chứa tất cả $180$ lít nước. Thùng thứ nhất có số lít nước bằng $\\dfrac{4}{5}$ thùng thứ hai. Hỏi mỗi thùng có bao nhiêu lít nước?',
          correctAnswer: 'Thùng 1: 80 l; Thùng 2: 100 l',
          points: 2.5,
          solutionSteps: [
            'Tổng số phần bằng nhau là: $4 + 5 = 9\\text{ (phần)}$ (0.5đ)',
            'Số nước ở thùng thứ nhất là: $180 : 9 \\times 4 = 80\\text{ (lít)}$ (0.75đ)',
            'Số nước ở thùng thứ hai là: $180 - 80 = 100\\text{ (lít)}$ (0.75đ)',
            'Đáp số: Thùng 1: $80\\text{ l}$; Thùng 2: $100\\text{ l}$ (0.5đ)'
          ],
          workingLines: 7
        },
        {
          id: `eq_10_${Date.now()}`,
          questionNumber: 4,
          section: 'Tự luận',
          questionType: 'essay',
          difficulty: 'Vận dụng cao',
          topic: 'Tính nhanh',
          question: 'Tính nhanh tổng sau:\n $S = 1 + 2 + 3 + 4 + \\dots + 99 + 100$',
          correctAnswer: 'S = 5050',
          points: 1.0,
          solutionSteps: [
            'Số số hạng: $(100 - 1) : 1 + 1 = 100\\text{ (số)}$ (0.5đ)',
            'Tổng: $(1 + 100) \\times 100 : 2 = 5050$ (0.5đ)'
          ],
          workingLines: 4
        }
      ];
    }

    // Format filtering
    let pool: ExamQuestion[] = [];
    if (format === 'essay_only') {
      pool = [...essayQuestions];
    } else if (format === 'mc_only') {
      pool = [...mcQuestions];
    } else {
      pool = [...mcQuestions, ...essayQuestions];
    }

    // Prioritize questions matching user's selected topics or custom prompt
    const userWantsLake = selectedTopics.some(t => t.includes('lake') || t.includes('bờ hồ')) ||
      customPrompt.toLowerCase().includes('bờ hồ') || customPrompt.toLowerCase().includes('vòng tròn');
    const userWantsMotion = userWantsLake || selectedTopics.some(t => t.includes('motion') || t.includes('chuyển động')) ||
      customPrompt.toLowerCase().includes('chuyển động');
    const userWantsRatioOrFraction = selectedTopics.some(t => t.includes('ratio') || t.includes('fraction') || t.includes('tỉ số') || t.includes('phân số')) ||
      customPrompt.toLowerCase().includes('tỉ số') || customPrompt.toLowerCase().includes('phân số');

    pool.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (userWantsLake) {
        if (a.topic.toLowerCase().includes('bờ hồ') || a.question.toLowerCase().includes('bờ hồ')) scoreA += 100;
        if (b.topic.toLowerCase().includes('bờ hồ') || b.question.toLowerCase().includes('bờ hồ')) scoreB += 100;
      }
      if (userWantsMotion) {
        if (a.topic.toLowerCase().includes('chuyển động') || a.question.toLowerCase().includes('chuyển động')) scoreA += 50;
        if (b.topic.toLowerCase().includes('chuyển động') || b.question.toLowerCase().includes('chuyển động')) scoreB += 50;
      }
      if (userWantsRatioOrFraction) {
        if (a.topic.toLowerCase().includes('phân số') || a.topic.toLowerCase().includes('tỉ số') || a.question.toLowerCase().includes('ruy-băng')) scoreA += 40;
        if (b.topic.toLowerCase().includes('phân số') || b.topic.toLowerCase().includes('tỉ số') || b.question.toLowerCase().includes('ruy-băng')) scoreB += 40;
      }
      return scoreB - scoreA;
    });

    // Slice or duplicate to reach exact targetCount
    let finalQuestions: ExamQuestion[] = [];
    const count = targetCount > 0 ? targetCount : 10;
    if (count <= pool.length) {
      finalQuestions = pool.slice(0, count);
    } else {
      finalQuestions = [...pool];
      while (finalQuestions.length < count) {
        const base = pool[finalQuestions.length % pool.length];
        finalQuestions.push({
          ...base,
          id: `eq_extra_${finalQuestions.length + 1}_${Date.now()}`,
          questionNumber: finalQuestions.length + 1,
          questionLabel: base.section === 'Trắc nghiệm' ? `Câu ${finalQuestions.length + 1}` : `Bài ${finalQuestions.length + 1}`,
        });
      }
    }

    let mcNum = 1;
    let esNum = 1;
    finalQuestions = finalQuestions.map((q) => {
      const isMc = q.section === 'Trắc nghiệm' || q.questionType === 'multiple_choice';
      const num = isMc ? mcNum++ : esNum++;
      return {
        ...q,
        questionNumber: num,
        questionLabel: isMc ? `Câu ${num}` : `Bài ${num}`,
      };
    });

    const finalMcCount = finalQuestions.filter(q => q.section === 'Trắc nghiệm' || q.questionType === 'multiple_choice').length;
    const finalEsCount = finalQuestions.length - finalMcCount;

    return enrichExamWithDiagrams({
      id: `exam_${Date.now()}`,
      examTitle: title,
      examCode: code,
      schoolName: school,
      gradeLevel: grade,
      curriculum: curr,
      academicYear: year,
      durationMinutes: duration,
      totalPoints: 10,
      examType: 'mid_term',
      instructions: [
        'Học sinh ghi rõ Họ và tên, Lớp vào phiếu bài làm.',
        'Làm bài cẩn thận, chữ viết rõ ràng. Với phần trắc nghiệm khoanh tròn chữ cái đứng trước đáp án đúng.'
      ],
      structureSummary: {
        multipleChoiceCount: finalMcCount,
        multipleChoicePoints: Number((finalMcCount * 0.5).toFixed(1)),
        essayCount: finalEsCount,
        essayPoints: Number((10 - finalMcCount * 0.5).toFixed(1)),
        totalQuestions: finalQuestions.length,
        cognitiveRatio: '40% - 30% - 20% - 10%'
      },
      matrix: [
        { topic: 'Số học & Phép tính', recognitionPoints: 1.0, understandingPoints: 2.0, applicationPoints: 1.0, advancedPoints: 1.0, totalPoints: 5.0 },
        { topic: 'Hình học & Đo lường', recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 0.5, advancedPoints: 0, totalPoints: 1.5 },
        { topic: 'Giải toán có lời văn', recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 2.5, advancedPoints: 0, totalPoints: 3.5 }
      ],
      questions: finalQuestions,
      createdAt: new Date().toISOString(),
      teacherNote: 'Đề thi được biên soạn bám sát cấu trúc dạng toán yêu cầu và phân hóa năng lực học sinh.'
    });
  };

  // 2. Generate Similar Exam
  const handleGenerateSimilarExam = async () => {
    setIsGenerating(true);
    setErrorMessage('');

    try {
      let payload: any = {
        gradeLevel: selectedGrade,
        curriculum: selectedCurriculum,
        examTitle,
        schoolName,
        examCode,
        durationMinutes,
        academicYear,
        customNote: customTeacherNote,
        activeKnowledgeBase: knowledgeList.filter(k => k.isActive),
        sampleExamAnalysis: analysisResult,
      };

      if (activeInputMode === 'topic_custom') {
        const selectedTopicObjects = selectedTopicIds.map(id => BUILT_IN_MATH_TOPICS.find(t => t.id === id)).filter(Boolean);
        const topicNames = selectedTopicObjects.map(t => `${t!.name} (${t!.categoryName})`);

        payload = {
          ...payload,
          generationMode: 'topic_custom',
          selectedTopics: topicNames,
          customTopicPrompt: customTopicText,
          targetQuestionCount: questionCount,
          questionFormat: questionFormat,
          sampleExamText: `Bộ đề thi môn Toán ${selectedGrade} gồm ${questionCount} câu hỏi. Các dạng toán đã chọn: ${topicNames.join(', ')}. Ghi chú / Yêu cầu riêng: ${customTopicText || 'Chuẩn GDPT 2018'}`
        };
      } else if (activeInputMode === 'upload' && fileBase64) {
        payload = {
          ...payload,
          fileName: selectedFile?.name || 'De_Thi_Mau.pdf',
          fileType: fileType,
          fileData: fileBase64,
          mimeType: fileMimeType,
        };
      } else {
        const textContent = activeInputMode === 'samples'
          ? (SAMPLE_EXAM_TEMPLATES.find(s => s.id === selectedSampleId)?.content || pastedExamText)
          : pastedExamText;

        payload = {
          ...payload,
          sampleExamText: textContent,
          fileType: 'text',
        };
      }

      let examResult: ExamStructure | null = null;

      try {
        const data = await safeFetchJson('/api/gemini/generate-similar-exam', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (data && data.success && data.exam) {
          examResult = data.exam;
        }
      } catch (fetchErr) {
        console.warn('Network call failed, activating seamless client-side exam generator:', fetchErr);
      }

      // If server returned valid exam or fallback client exam
      if (!examResult) {
        examResult = buildClientFallbackExam(
          selectedGrade,
          selectedCurriculum,
          examTitle || 'ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN',
          schoolName || 'TRƯỜNG TIỂU HỌC & THCS CLC',
          examCode || 'Đề 01',
          durationMinutes || 40,
          academicYear || '2025 - 2026',
          questionCount,
          selectedTopicIds,
          customTopicText,
          questionFormat
        );
      }

      examResult = enrichExamWithDiagrams(examResult);
      setGeneratedExam(examResult);
      setActiveTab('student_paper');

      // Auto save to local history
      const updated = [examResult, ...savedExams.slice(0, 19)];
      setSavedExams(updated);
      localStorage.setItem('MATH_AI_SAVED_EXAMS', JSON.stringify(updated));
    } catch (err: any) {
      console.error('Generation error:', err);
      // Even on unexpected error, render fallback
      const rescueExam = enrichExamWithDiagrams(buildClientFallbackExam(
        selectedGrade,
        selectedCurriculum,
        examTitle || 'ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN',
        schoolName || 'TRƯỜNG TIỂU HỌC & THCS CLC',
        examCode || 'Đề 01',
        durationMinutes || 40,
        academicYear || '2025 - 2026',
        questionCount,
        selectedTopicIds,
        customTopicText,
        questionFormat
      ));
      setGeneratedExam(rescueExam);
      setActiveTab('student_paper');
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate Parallel Code / Variant (e.g. Mã đề 02)
  const handleGenerateParallelCode = () => {
    const nextCode = examCode === 'Đề 01' ? 'Đề 02' : examCode === 'Đề A' ? 'Đề B' : `Mã ${Math.floor(Math.random() * 899 + 100)}`;
    setExamCode(nextCode);
    handleGenerateSimilarExam();
  };

  // Save current exam
  const handleSaveToBank = () => {
    if (!generatedExam) return;
    const exists = savedExams.some(e => e.id === generatedExam.id);
    let updated: ExamStructure[];
    if (exists) {
      updated = savedExams.map(e => (e.id === generatedExam.id ? generatedExam : e));
    } else {
      updated = [generatedExam, ...savedExams];
    }
    setSavedExams(updated);
    localStorage.setItem('MATH_AI_SAVED_EXAMS', JSON.stringify(updated));
    alert('Đã lưu đề thi vào Ngân hàng đề thành công!');
  };

  // Delete saved exam
  const handleDeleteSavedExam = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedExams.filter(item => item.id !== id);
    setSavedExams(updated);
    localStorage.setItem('MATH_AI_SAVED_EXAMS', JSON.stringify(updated));
  };

  // Copy exam text
  const handleCopyExamText = () => {
    if (!generatedExam) return;
    let fullText = `${generatedExam.schoolName.toUpperCase()}\n${generatedExam.examTitle.toUpperCase()} - MÃ ĐỀ: ${generatedExam.examCode}\nNăm học: ${generatedExam.academicYear} | Thời gian: ${generatedExam.durationMinutes} phút\n\n`;

    const mcQuestions = generatedExam.questions.filter(q => q.section === 'Trắc nghiệm');
    if (mcQuestions.length > 0) {
      fullText += `PHẦN I. TRẮC NGHIỆM\n`;
      mcQuestions.forEach(q => {
        const qText = (q.question || '').replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');
        fullText += `Câu ${q.questionNumber} (${q.points}đ): ${qText}\n`;
        if (q.options) {
          fullText += q.options.join('\n') + '\n';
        }
        fullText += '\n';
      });
    }

    const essayQuestions = generatedExam.questions.filter(q => q.section === 'Tự luận');
    if (essayQuestions.length > 0) {
      fullText += `PHẦN II. TỰ LUẬN\n`;
      essayQuestions.forEach(q => {
        const qText = (q.question || '').replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');
        fullText += `Bài ${q.questionNumber} (${q.points}đ): ${qText}\n\n`;
      });
    }

    navigator.clipboard.writeText(fullText);
    setCopiedStatus(true);
    setTimeout(() => setCopiedStatus(false), 2000);
  };

  // Download Microsoft Word (.doc/.docx) with crisp embedded diagram images
  const handleDownloadWord = async (
    mode?: 'student' | 'teacher' | 'both',
    customIncludeSolutions?: boolean
  ) => {
    if (!generatedExam || isExportingWord) return;
    setShowWordMenu(false);
    setIsExportingWord(true);
    try {
      const targetMode = mode !== undefined
        ? mode
        : activeTab === 'answer_rubric' || activeTab === 'matrix'
          ? 'teacher'
          : showSolutions
            ? 'both'
            : 'student';

      const shouldIncludeSolutions = customIncludeSolutions !== undefined
        ? customIncludeSolutions
        : (showSolutions || targetMode === 'both');

      await exportExamToWord(generatedExam, targetMode, {
        includeSolutionsInQuestions: shouldIncludeSolutions,
      });
    } catch (err) {
      console.error('Word export error:', err);
      setErrorMessage('Có lỗi xảy ra khi tạo file Word. Vui lòng thử lại.');
    } finally {
      setIsExportingWord(false);
    }
  };

  // Solution display toggles & helpers
  const handleToggleAllSolutions = (targetState?: boolean) => {
    const next = targetState !== undefined ? targetState : !showSolutions;
    setShowSolutions(next);
    setExpandedQuestionIds({});
  };

  const toggleQuestionSolution = (questionId: string) => {
    setExpandedQuestionIds((prev) => {
      const current = prev[questionId] !== undefined ? prev[questionId] : showSolutions;
      return {
        ...prev,
        [questionId]: !current,
      };
    });
  };

  const isQuestionSolutionVisible = (questionId: string) => {
    if (expandedQuestionIds[questionId] !== undefined) {
      return expandedQuestionIds[questionId];
    }
    return showSolutions;
  };

  const checkIsOptionCorrect = (opt: string, idx: number, correctAnswer?: string) => {
    if (!correctAnswer) return false;
    const cleanAns = correctAnswer.trim().toUpperCase();
    const letter = ['A', 'B', 'C', 'D'][idx];
    if (
      cleanAns === letter ||
      cleanAns.startsWith(letter + '.') ||
      cleanAns.startsWith(letter + ':') ||
      cleanAns.startsWith(letter + ' ') ||
      cleanAns.startsWith(letter + ')')
    ) {
      return true;
    }
    const cleanOpt = opt.trim().replace(/^[A-D][.\s:)]\s*/i, '').trim();
    if (cleanOpt && cleanOpt.toUpperCase() === cleanAns) {
      return true;
    }
    return false;
  };

  // Group questions by sections (Custom Stations e.g. TRẠM 1..5, or Traditional Part I/II)
  const examDisplaySections = useMemo(() => {
    if (!generatedExam || !Array.isArray(generatedExam.questions) || generatedExam.questions.length === 0) {
      return [];
    }

    const hasCustomStations = generatedExam.questions.some(
      (q) => q.section && q.section !== 'Trắc nghiệm' && q.section !== 'Tự luận'
    );

    if (!hasCustomStations) {
      const sections = [];
      const mc = generatedExam.questions.filter((q) => q.section === 'Trắc nghiệm');
      const es = generatedExam.questions.filter((q) => q.section === 'Tự luận');
      if (mc.length > 0) {
        sections.push({
          id: 'sec_mc',
          title: `PHẦN I. TRẮC NGHIỆM (${generatedExam.structureSummary?.multipleChoicePoints || (mc.length * 0.5)} điểm)`,
          subtitle: 'Khoanh tròn vào chữ cái đặt trước câu trả lời đúng',
          isStation: false,
          isMultipleChoice: true,
          questions: mc,
        });
      }
      if (es.length > 0) {
        sections.push({
          id: 'sec_es',
          title: `PHẦN II. TỰ LUẬN (${generatedExam.structureSummary?.essayPoints || (generatedExam.totalPoints - mc.length * 0.5)} điểm)`,
          subtitle: 'Trình bày chi tiết các bước giải',
          isStation: false,
          isMultipleChoice: false,
          questions: es,
        });
      }
      return sections;
    }

    // Custom Station format
    const stationMap = new Map<string, ExamQuestion[]>();
    const orderList: string[] = [];

    if (Array.isArray(generatedExam.customSections)) {
      generatedExam.customSections.forEach((cs) => {
        if (!orderList.includes(cs.name)) {
          orderList.push(cs.name);
          stationMap.set(cs.name, []);
        }
      });
    }

    generatedExam.questions.forEach((q) => {
      const secName = q.section || 'Nội dung bài tập';
      if (!stationMap.has(secName)) {
        orderList.push(secName);
        stationMap.set(secName, []);
      }
      stationMap.get(secName)!.push(q);
    });

    return orderList
      .filter((name) => (stationMap.get(name)?.length || 0) > 0)
      .map((name, idx) => {
        const qs = stationMap.get(name) || [];
        const customDef = generatedExam.customSections?.find(
          (cs) => cs.name.toLowerCase().trim() === name.toLowerCase().trim()
        );
        const sectionPoints = Math.round(qs.reduce((sum, item) => sum + (Number(item.points) || 0), 0) * 10) / 10;
        return {
          id: `station_${idx}_${name}`,
          title: name,
          subtitle: customDef?.subtitle || '',
          points: sectionPoints,
          isStation: true,
          isMultipleChoice: qs.every((item) => item.questionType === 'multiple_choice' || (item.options && item.options.length > 0)),
          questions: qs,
        };
      });
  }, [generatedExam]);

  // Download PDF file
  const handleDownloadPdf = async (
    mode?: 'student' | 'teacher' | 'both',
    customIncludeSolutions?: boolean
  ) => {
    if (!generatedExam) return;
    setShowPdfMenu(false);
    setIsExportingPdf(true);
    setPdfExportStatus('Đang chuẩn bị đề thi chuẩn A4...');
    try {
      const targetMode = mode !== undefined
        ? mode
        : activeTab === 'answer_rubric' || activeTab === 'matrix' 
          ? 'teacher' 
          : showSolutions 
            ? 'both' 
            : 'student';

      const shouldIncludeSolutions = customIncludeSolutions !== undefined
        ? customIncludeSolutions
        : (showSolutions || targetMode === 'both');

      await exportExamToPdf(
        generatedExam,
        examContentRef.current,
        (msg) => setPdfExportStatus(msg),
        targetMode,
        { includeSolutionsInQuestions: shouldIncludeSolutions }
      );
    } catch (err) {
      console.warn('PDF generation encountered issue, fallback to print:', err);
      const targetMode = mode !== undefined
        ? mode
        : activeTab === 'answer_rubric' || activeTab === 'matrix' 
          ? 'teacher' 
          : showSolutions 
            ? 'both' 
            : 'student';
      const shouldIncludeSolutions = customIncludeSolutions !== undefined
        ? customIncludeSolutions
        : (showSolutions || targetMode === 'both');

      printExamDirect(generatedExam, targetMode, { includeSolutionsInQuestions: shouldIncludeSolutions });
    } finally {
      setIsExportingPdf(false);
      setPdfExportStatus('');
    }
  };

  // Trigger Print
  const handlePrint = (
    mode?: 'student' | 'teacher' | 'both',
    customIncludeSolutions?: boolean
  ) => {
    if (!generatedExam) {
      window.print();
      return;
    }
    const targetMode = mode !== undefined
      ? mode
      : activeTab === 'answer_rubric' || activeTab === 'matrix' 
        ? 'teacher' 
        : showSolutions 
          ? 'both' 
          : 'student';
    const shouldIncludeSolutions = customIncludeSolutions !== undefined
      ? customIncludeSolutions
      : (showSolutions || targetMode === 'both');

    printExamDirect(generatedExam, targetMode, { includeSolutionsInQuestions: shouldIncludeSolutions });
  };

  // Edit question modal handler
  const handleSaveEditedQuestion = () => {
    if (!editingQuestion || !generatedExam) return;
    const norm = normalizeComparisonOptions(
      editingQuestion.question,
      editingQuestion.options,
      editingQuestion.correctAnswer
    );
    const sanitizedQuestion = {
      ...editingQuestion,
      options: norm.options || editingQuestion.options,
      correctAnswer: norm.correctAnswer || editingQuestion.correctAnswer,
    };
    const updatedQuestions = generatedExam.questions.map(q =>
      q.id === sanitizedQuestion.id ? sanitizedQuestion : q
    );
    setGeneratedExam({
      ...generatedExam,
      questions: updatedQuestions,
    });
    setEditingQuestion(null);
  };

  // AI on-demand step-by-step solver for individual question
  const handleSolveQuestion = async (targetQuestion: ExamQuestion) => {
    if (!generatedExam) return;
    setSolvingQuestionId(targetQuestion.id);
    try {
      const res = await safeFetchJson<{
        success: boolean;
        solutionSteps?: string[];
        correctAnswer?: string;
        explanation?: string;
      }>('/api/gemini/solve-exam-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: targetQuestion.question,
          options: targetQuestion.options || [],
          correctAnswer: targetQuestion.correctAnswer || '',
          gradeLevel: generatedExam.gradeLevel || selectedGrade,
          curriculum: generatedExam.curriculum || selectedCurriculum,
          difficulty: targetQuestion.difficulty || 'Thông hiểu',
          points: targetQuestion.points || 1.0,
          topic: targetQuestion.topic || '',
        }),
      });

      if (res && res.success && Array.isArray(res.solutionSteps) && res.solutionSteps.length > 0) {
        const updatedQuestions = generatedExam.questions.map((q) =>
          q.id === targetQuestion.id
            ? {
                ...q,
                solutionSteps: res.solutionSteps!,
                correctAnswer: res.correctAnswer || q.correctAnswer,
              }
            : q
        );
        setGeneratedExam({
          ...generatedExam,
          questions: updatedQuestions,
        });

        if (editingQuestion && editingQuestion.id === targetQuestion.id) {
          setEditingQuestion({
            ...editingQuestion,
            solutionSteps: res.solutionSteps!,
            correctAnswer: res.correctAnswer || editingQuestion.correctAnswer,
          });
        }
      }
    } catch (err) {
      console.error('Lỗi khi giải chi tiết câu hỏi:', err);
    } finally {
      setSolvingQuestionId(null);
    }
  };

  // AI batch solver to generate detailed step-by-step solutions for all questions
  const handleSolveAllQuestions = async () => {
    if (!generatedExam || !generatedExam.questions || generatedExam.questions.length === 0) return;
    setIsSolvingAll(true);
    try {
      let currentExam = { ...generatedExam };
      for (const q of currentExam.questions) {
        setSolvingQuestionId(q.id);
        try {
          const res = await safeFetchJson<{
            success: boolean;
            solutionSteps?: string[];
            correctAnswer?: string;
            explanation?: string;
          }>('/api/gemini/solve-exam-question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question: q.question,
              options: q.options || [],
              correctAnswer: q.correctAnswer || '',
              gradeLevel: currentExam.gradeLevel || selectedGrade,
              curriculum: currentExam.curriculum || selectedCurriculum,
              difficulty: q.difficulty || 'Thông hiểu',
              points: q.points || 1.0,
              topic: q.topic || '',
            }),
          });
          if (res && res.success && Array.isArray(res.solutionSteps) && res.solutionSteps.length > 0) {
            currentExam = {
              ...currentExam,
              questions: currentExam.questions.map((item) =>
                item.id === q.id
                  ? {
                      ...item,
                      solutionSteps: res.solutionSteps!,
                      correctAnswer: res.correctAnswer || item.correctAnswer,
                    }
                  : item
              ),
            };
            setGeneratedExam(currentExam);
          }
        } catch (itemErr) {
          console.warn(`Lỗi khi giải chi tiết câu ${q.questionNumber}:`, itemErr);
        }
      }
    } finally {
      setIsSolvingAll(false);
      setSolvingQuestionId(null);
    }
  };

  // Thay thế duy nhất một câu hỏi trong đề thi với độ khó điều chỉnh (Dễ hơn / Khó hơn / Tương đương), các câu khác giữ nguyên
  const handleReplaceSingleQuestion = async (
    targetQuestion: ExamQuestion,
    direction: 'easier' | 'harder' | 'same',
    customTargetDifficulty?: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao'
  ) => {
    setActiveReplaceMenuId(null);
    setReplacingQuestionId(targetQuestion.id);

    try {
      const diffLevels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
      let newDiff = customTargetDifficulty;
      if (!newDiff) {
        const currIdx = diffLevels.indexOf(targetQuestion.difficulty) !== -1 ? diffLevels.indexOf(targetQuestion.difficulty) : 1;
        if (direction === 'easier') newDiff = diffLevels[Math.max(0, currIdx - 1)] as any;
        else if (direction === 'harder') newDiff = diffLevels[Math.min(diffLevels.length - 1, currIdx + 1)] as any;
        else newDiff = targetQuestion.difficulty;
      }

      const payload = {
        context: 'exam',
        currentQuestion: targetQuestion.question,
        topic: targetQuestion.topic || 'Toán học',
        gradeLevel: generatedExam?.gradeLevel || selectedGrade,
        curriculum: generatedExam?.curriculum || selectedCurriculum,
        currentDifficulty: targetQuestion.difficulty,
        changeDirection: direction,
        targetDifficulty: newDiff,
        questionType: targetQuestion.questionType,
        points: targetQuestion.points,
      };

      let newQuestionData: any = null;
      try {
        const res = await safeFetchJson('/api/gemini/replace-single-question', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res && res.success && res.question) {
          newQuestionData = res.question;
        }
      } catch (apiErr) {
        console.warn('API replace question error, fallback local:', apiErr);
      }

      if (!newQuestionData) {
        const isMc = targetQuestion.questionType === 'multiple_choice';
        if (newDiff === 'Nhận biết') {
          newQuestionData = {
            question: `Cho hình chữ nhật $ABCD$ có chiều dài $16\\text{ cm}$ và chiều rộng $8\\text{ cm}$. Chu vi của hình chữ nhật đó là:`,
            options: isMc ? ['A. 48 cm', 'B. 24 cm', 'C. 128 cm²', 'D. 32 cm'] : undefined,
            correctAnswer: isMc ? 'A' : '48 cm',
            difficulty: 'Nhận biết',
            topic: targetQuestion.topic || 'Hình học',
            hint: 'Chu vi hình chữ nhật bằng (chiều dài + chiều rộng) nhân 2.',
            solutionSteps: [
              'Chu vi hình chữ nhật là:',
              '$(16 + 8) \\times 2 = 48\\text{ (cm)}$ (0.5đ)',
              'Đáp số: $48\\text{ cm}$'
            ],
            points: targetQuestion.points,
          };
        } else if (newDiff === 'Thông hiểu') {
          newQuestionData = {
            question: `Một mảnh đất hình chữ nhật có chiều dài $24\\text{ m}$, chiều rộng bằng $\\dfrac{2}{3}$ chiều dài. Diện tích của mảnh đất đó là:`,
            options: isMc ? ['A. 384 m²', 'B. 192 m²', 'C. 80 m²', 'D. 240 m²'] : undefined,
            correctAnswer: isMc ? 'A' : '384 m²',
            difficulty: 'Thông hiểu',
            topic: targetQuestion.topic || 'Hình học',
            hint: 'Tìm chiều rộng bằng cách lấy chiều dài nhân 2/3, sau đó tính diện tích.',
            solutionSteps: [
              'Chiều rộng mảnh đất là: $24 \\times \\dfrac{2}{3} = 16\\text{ (m)}$ (0.25đ)',
              'Diện tích mảnh đất là: $24 \\times 16 = 384\\text{ (m²)}$ (0.25đ)',
              'Đáp số: $384\\text{ m²}$'
            ],
            points: targetQuestion.points,
          };
        } else if (newDiff === 'Vận dụng') {
          newQuestionData = {
            question: `Một thửa ruộng hình chữ nhật có chu vi $140\\text{ m}$. Chiều dài hơn chiều rộng $10\\text{ m}$. Người ta trồng lúa trên thửa ruộng đó, cứ $100\\text{ m²}$ thu hoạch được $60\\text{ kg}$ thóc. Hỏi cả thửa ruộng thu hoạch được bao nhiêu tạ thóc?`,
            options: isMc ? ['A. 7.2 tạ', 'B. 720 tạ', 'C. 12 tạ', 'D. 72 tạ'] : undefined,
            correctAnswer: isMc ? 'A' : '7.2 tạ thóc (720 kg)',
            difficulty: 'Vận dụng',
            topic: targetQuestion.topic || 'Giải toán có lời văn',
            hint: 'Tính nửa chu vi (tổng), dùng dạng toán Tổng - Hiệu để tìm chiều dài và chiều rộng, tính diện tích rồi tính số thóc.',
            solutionSteps: [
              'Nửa chu vi thửa ruộng là: $140 : 2 = 70\\text{ (m)}$ (0.25đ)',
              'Chiều dài là: $(70 + 10) : 2 = 40\\text{ (m)}$; Chiều rộng là: $40 - 10 = 30\\text{ (m)}$ (0.25đ)',
              'Diện tích thửa ruộng là: $40 \\times 30 = 1200\\text{ (m²)}$ (0.25đ)',
              'Số thóc thu hoạch được là: $1200 : 100 \\times 60 = 720\\text{ (kg)} = 7,2\\text{ (tạ)}$ (0.25đ)',
              'Đáp số: $7,2\\text{ tạ}$'
            ],
            points: targetQuestion.points,
          };
        } else {
          newQuestionData = {
            question: `Một khu vườn hình chữ nhật có chu vi $180\\text{ m}$. Nếu tăng chiều dài thêm $5\\text{ m}$ và giảm chiều rộng đi $5\\text{ m}$ thì diện tích khu vườn giảm đi $175\\text{ m²}$. Tính diện tích ban đầu của khu vườn.`,
            options: isMc ? ['A. 2000 m²', 'B. 1800 m²', 'C. 1925 m²', 'D. 2025 m²'] : undefined,
            correctAnswer: isMc ? 'A' : '2000 m²',
            difficulty: 'Vận dụng cao',
            topic: targetQuestion.topic || 'Toán tư duy nâng cao',
            hint: 'Vẽ sơ đồ hình học biểu diễn sự thay đổi diện tích để tìm hiệu chiều dài và chiều rộng ban đầu.',
            solutionSteps: [
              'Nửa chu vi ban đầu là: $180 : 2 = 90\\text{ (m)}$ (0.25đ)',
              'Hiệu giữa chiều dài và chiều rộng ban đầu là: $175 : 5 + 5 = 40\\text{ (m)}$ (0.5đ)',
              'Chiều dài ban đầu là: $(90 + 40) : 2 = 65\\text{ (m)}$; Chiều rộng ban đầu là: $90 - 65 = 25\\text{ (m)}$ (0.5đ)',
              'Diện tích ban đầu là: $65 \\times 25 = 1625\\text{ (m²)}$ (0.25đ)',
              'Đáp số: $1625\\text{ m²}$'
            ],
            points: targetQuestion.points,
          };
        }
      }

      newQuestionData = enrichQuestionWithDiagram(newQuestionData);

      const finalReplacedQuestion: ExamQuestion = {
        ...newQuestionData,
        id: `eq_rep_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        questionNumber: targetQuestion.questionNumber,
        section: targetQuestion.section,
        questionLabel: targetQuestion.questionLabel,
        points: targetQuestion.points,
        workingLines: targetQuestion.workingLines,
      };

      setGeneratedExam((prev) => {
        if (!prev) return prev;
        const updated = prev.questions.map((q) =>
          q.id === targetQuestion.id ? finalReplacedQuestion : q
        );
        return {
          ...prev,
          questions: updated,
        };
      });

      const dirLabel = direction === 'easier' ? 'dễ hơn' : direction === 'harder' ? 'khó hơn' : 'tương đương';
      showToast(`Đã đổi ${targetQuestion.questionLabel || `Câu ${targetQuestion.questionNumber}`} thành đề bài ${dirLabel} (Mức: ${finalReplacedQuestion.difficulty}). Các câu khác giữ nguyên 100%!`);
    } catch (err: any) {
      showToast(`Lỗi khi đổi bài: ${err?.message || 'Vui lòng thử lại.'}`);
    } finally {
      setReplacingQuestionId(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0A1128] via-[#1E293B] to-[#0A1128] rounded-2xl p-6 border-2 border-[#D4AF37]/50 shadow-xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FBBF24] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Công nghệ Khảo thí & Ra đề thi AI (GDPT 2018)
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-[#FFF8DC] tracking-tight">
              Tạo Đề Kiểm Tra & Đề Thi Tương Tự
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Tải file đề mẫu bất kỳ (Word, PDF, Ảnh chụp, Văn bản) hoặc chọn đề mẫu có sẵn — AI tự động đọc cấu trúc, giải mã ma trận kiến thức và <span className="text-[#FBBF24] font-semibold">soạn bộ đề mới tương tự (chỉ đổi câu từ & ngữ cảnh, giữ nguyên 100% số liệu gốc chuẩn đẹp)</span>!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenGuide && (
              <button
                onClick={onOpenGuide}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              >
                <HelpCircle className="w-4 h-4 text-[#FBBF24]" />
                Hướng dẫn
              </button>
            )}
            <button
              onClick={() => setActiveTab('saved_bank')}
              className="px-4 py-2 rounded-xl bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#FFF8DC] border border-[#D4AF37]/60 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Bookmark className="w-4 h-4 text-[#FBBF24]" />
              Kho Đề Đã Lưu ({savedExams.length})
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="bg-red-950/80 border border-red-500/50 p-4 rounded-xl text-red-200 flex items-start gap-3 text-sm shadow-md">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-red-100">Thông báo lỗi:</p>
            <p>{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage('')}
            className="text-red-300 hover:text-white text-xs font-bold underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Input Source & Customization Controls (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6 no-print">
          {/* Card 1: Chọn Nguồn Đề & Dạng Toán */}
          <div className="bg-[#0D1B2A]/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/30 p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h2 className="text-base font-bold text-[#FFF8DC] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#D4AF37]" />
                1. Dạng Toán & Nguồn Đề
              </h2>
              <span className="text-xs text-[#FBBF24] font-medium hidden sm:inline">Dạng có sẵn • Tự gõ • Đề mẫu • Tải tệp</span>
            </div>

            {/* Responsive 4-Mode Input Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-900/90 rounded-xl border border-slate-700/60 text-xs">
              <button
                type="button"
                onClick={() => setActiveInputMode('topic_custom')}
                className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeInputMode === 'topic_custom'
                    ? 'bg-[#D4AF37] text-slate-950 shadow-md ring-1 ring-[#D4AF37]/60'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Target className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Dạng Toán & Tự Gõ</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveInputMode('samples')}
                className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeInputMode === 'samples'
                    ? 'bg-[#D4AF37] text-slate-950 shadow-md ring-1 ring-[#D4AF37]/60'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Đề Mẫu Có Sẵn</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveInputMode('upload')}
                className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeInputMode === 'upload'
                    ? 'bg-[#D4AF37] text-slate-950 shadow-md ring-1 ring-[#D4AF37]/60'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Tải File Lên</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveInputMode('paste')}
                className={`py-2 px-2 rounded-lg font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeInputMode === 'paste'
                    ? 'bg-[#D4AF37] text-slate-950 shadow-md ring-1 ring-[#D4AF37]/60'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Dán Văn Bản</span>
              </button>
            </div>

            {/* ================= MODE 0: DẠNG TOÁN CÓ SẴN & TỰ GÕ ================= */}
            {activeInputMode === 'topic_custom' && (
              <div className="space-y-4">
                {/* Section A: Chọn dạng toán tích hợp sẵn trong app */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#FFF8DC] flex items-center gap-1.5">
                      <CheckCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Chọn dạng toán tích hợp sẵn trong app:
                    </label>
                    <span className="px-2 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FBBF24] font-mono text-[11px] font-bold">
                      Đã chọn {selectedTopicIds.length} dạng
                    </span>
                  </div>

                  {/* Category Pills Filter */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                    {BUILT_IN_MATH_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setTopicCategoryFilter(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                          topicCategoryFilter === cat.id
                            ? 'bg-[#D4AF37] text-slate-950 shadow-sm'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  {/* Search Box & Quick Selection */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={topicSearchTerm}
                        onChange={(e) => setTopicSearchTerm(e.target.value)}
                        placeholder="Tìm dạng toán (chuyển động, tỉ số, chu vi...)"
                        className="w-full bg-slate-900 border border-slate-700/70 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
                      />
                      {topicSearchTerm && (
                        <button
                          type="button"
                          onClick={() => setTopicSearchTerm('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-[11px]">
                      <button
                        type="button"
                        onClick={selectAllTopicsInCategory}
                        className="text-[#D4AF37] hover:underline font-semibold cursor-pointer"
                      >
                        Chọn hết
                      </button>
                      <span className="text-slate-600">|</span>
                      <button
                        type="button"
                        onClick={clearSelectedTopics}
                        className="text-slate-400 hover:underline cursor-pointer"
                      >
                        Bỏ chọn
                      </button>
                    </div>
                  </div>

                  {/* Topic Cards List */}
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {filteredTopics.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 bg-slate-900/60 rounded-xl border border-slate-800">
                        Không tìm thấy dạng toán nào khớp với từ khóa "{topicSearchTerm}"
                      </div>
                    ) : (
                      filteredTopics.map((topic) => {
                        const isSelected = selectedTopicIds.includes(topic.id);
                        return (
                          <div
                            key={topic.id}
                            onClick={() => toggleTopicSelection(topic.id)}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer text-left space-y-1 ${
                              isSelected
                                ? 'bg-[#D4AF37]/15 border-[#D4AF37] shadow-sm ring-1 ring-[#D4AF37]/50'
                                : 'bg-slate-800/60 border-slate-700/70 hover:border-slate-500 hover:bg-slate-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-[#D4AF37] border-[#D4AF37] text-slate-950'
                                    : 'border-slate-500 bg-slate-900'
                                }`}>
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                </div>
                                <h4 className={`text-xs font-bold line-clamp-1 ${
                                  isSelected ? 'text-[#FFF8DC]' : 'text-slate-200'
                                }`}>
                                  {topic.name}
                                </h4>
                              </div>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#D4AF37]/20 text-[#FBBF24] border border-[#D4AF37]/30 whitespace-nowrap shrink-0">
                                {topic.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed pl-6">
                              {topic.description}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Section B: Hoặc người dùng tự gõ dạng toán vào để app tự sinh ra đề bài */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#FFF8DC] flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Hoặc người dùng tự gõ dạng toán theo yêu cầu:
                    </label>
                    <span className="text-[10px] text-slate-400">AI tự phân tích & sinh đề</span>
                  </div>
                  <textarea
                    value={customTopicText}
                    onChange={(e) => setCustomTopicText(e.target.value)}
                    placeholder="Ví dụ: Hai người đi xe đạp ngược chiều quanh bờ hồ hình tròn chu vi 3km; Giữ nguyên tỉ số dạng phân số tối giản (4:6 = 2/3) không làm tròn số thập phân; Vòi nước chảy cùng đầy bể..."
                    className="w-full h-24 bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37] placeholder-slate-500 leading-relaxed"
                  />

                  {/* Quick suggestion tags */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Gợi ý dạng toán hay gặp (bấm để thêm vào yêu cầu):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_TOPIC_SUGGESTIONS.map((sug, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setCustomTopicText((prev) =>
                              prev ? `${prev}; ${sug.text}` : sug.text
                            );
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-[#D4AF37]/20 border border-slate-700 hover:border-[#D4AF37]/50 text-slate-300 hover:text-[#FFF8DC] text-[10px] font-medium transition-all cursor-pointer"
                        >
                          + {sug.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section C: Số lượng câu hỏi & Cấu trúc đề thi */}
                <div className="bg-slate-900/90 rounded-xl p-3.5 border border-[#D4AF37]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#FFF8DC] flex items-center gap-1.5">
                      <ListOrdered className="w-4 h-4 text-[#D4AF37]" />
                      Số lượng câu hỏi cần tạo:
                    </label>
                    <span className="px-2 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FBBF24] font-mono text-xs font-bold">
                      {questionCount} câu hỏi
                    </span>
                  </div>

                  {/* Stepper & Direct number input */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl p-1 shadow-inner">
                      <button
                        type="button"
                        onClick={() => setQuestionCount((prev) => Math.max(1, prev - 1))}
                        disabled={questionCount <= 1}
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Giảm 1 câu"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={questionCount}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val) && val >= 1 && val <= 50) {
                            setQuestionCount(val);
                          } else if (e.target.value === '') {
                            setQuestionCount(1);
                          }
                        }}
                        className="w-14 text-center font-mono font-bold text-base text-[#FBBF24] bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQuestionCount((prev) => Math.min(50, prev + 1))}
                        disabled={questionCount >= 50}
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Tăng 1 câu"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick preset buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap flex-1">
                      {[3, 5, 8, 10, 15, 20].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setQuestionCount(num)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            questionCount === num
                              ? 'bg-[#D4AF37] text-slate-950 shadow-sm'
                              : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700/60'
                          }`}
                        >
                          {num} câu
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Question format selection */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                      Hình thức câu hỏi trong đề:
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setQuestionFormat('mixed')}
                        className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
                          questionFormat === 'mixed'
                            ? 'bg-[#D4AF37] text-slate-950 font-bold shadow'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        Trắc nghiệm + Tự luận
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestionFormat('essay_only')}
                        className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
                          questionFormat === 'essay_only'
                            ? 'bg-[#D4AF37] text-slate-950 font-bold shadow'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        Chỉ Tự luận
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestionFormat('mc_only')}
                        className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
                          questionFormat === 'mc_only'
                            ? 'bg-[#D4AF37] text-slate-950 font-bold shadow'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        Chỉ Trắc nghiệm
                      </button>
                    </div>
                  </div>

                  {/* Sư phạm: Giữ nguyên tỉ số dạng phân số / phép chia hết */}
                  <div className="flex items-start gap-2 p-2 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-lg text-[11px] text-[#FDE68A]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FBBF24] shrink-0 mt-0.5" />
                    <span>
                      <strong>Quy chuẩn kết quả:</strong> Giữ nguyên tỉ số dạng phân số tối giản (ví dụ 4 : 6 = 2/3, tuyệt đối không làm tròn thành 0.67), hoặc là phép chia hết.
                    </span>
                  </div>
                </div>

                {/* Instant Generate Action Button for Topic Mode */}
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={isGenerating || isAnalyzing}
                    onClick={handleGenerateSimilarExam}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D97706] hover:from-[#F59E0B] hover:to-[#B45309] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:shadow-[#D4AF37]/30 transform active:scale-[0.99] disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>AI đang soạn đề ({questionCount} câu)...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-slate-950" />
                        <span>TẠO BỘ ĐỀ THEO DẠNG TOÁN NÀY ({questionCount} CÂU)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* ================= MODE 1: ĐỀ MẪU CÓ SẴN ================= */}
            {activeInputMode === 'samples' && (
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Chọn bộ đề mẫu chuẩn Bộ GD&ĐT:</span>
                  <span className="text-[#FBBF24] font-mono text-[11px]">{SAMPLE_EXAM_TEMPLATES.length} đề có sẵn</span>
                </label>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {SAMPLE_EXAM_TEMPLATES.map((sample) => (
                    <div
                      key={sample.id}
                      onClick={() => handleSelectSamplePreset(sample)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer text-left space-y-1 ${
                        selectedSampleId === sample.id
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37] shadow-sm ring-1 ring-[#D4AF37]/50'
                          : 'bg-slate-800/60 border-slate-700/70 hover:border-slate-500 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-xs text-[#FFF8DC] line-clamp-1">{sample.title}</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D4AF37]/20 text-[#FBBF24] border border-[#D4AF37]/30 whitespace-nowrap ml-2">
                          {sample.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {sample.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================= MODE 2: TẢI FILE ĐỀ LÊN ================= */}
            {activeInputMode === 'upload' && (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.webp,.txt"
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    selectedFile
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                      : 'border-slate-600 hover:border-[#D4AF37]/60 bg-slate-800/40 hover:bg-slate-800/70'
                  }`}
                >
                  <Upload className={`w-8 h-8 mx-auto mb-2 ${selectedFile ? 'text-[#FBBF24]' : 'text-slate-400'}`} />
                  {selectedFile ? (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#FFF8DC] line-clamp-1">{selectedFile.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB • {fileType.toUpperCase()}
                      </p>
                      <span className="inline-block text-[10px] font-semibold text-[#D4AF37] hover:underline pt-1">
                        Bấm để đổi tệp khác
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-200">Kéo thả hoặc bấm để tải file đề mẫu</p>
                      <p className="text-[11px] text-slate-400">
                        Hỗ trợ PDF, Word (.docx), Ảnh (.jpg, .png) hoặc .txt
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================= MODE 3: DÁN VĂN BẢN ĐỀ THI ================= */}
            {activeInputMode === 'paste' && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Dán nội dung các câu hỏi hoặc toàn bộ đề kiểm tra vào đây:
                </label>
                <textarea
                  value={pastedExamText}
                  onChange={(e) => setPastedExamText(e.target.value)}
                  placeholder="Ví dụ:&#10;I. TRẮC NGHIỆM&#10;Câu 1: Phân số thập phân 3/10 viết là...&#10;II. TỰ LUẬN&#10;Bài 1: Đặt tính rồi tính..."
                  className="w-full h-44 bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37] placeholder-slate-500 font-mono"
                />
              </div>
            )}

            {/* Button: Read & Analyze (for sample, upload, paste modes) */}
            {activeInputMode !== 'topic_custom' && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={isAnalyzing || isGenerating}
                  onClick={handleAnalyzeSample}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#D4AF37]/50 text-[#FFF8DC] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:border-[#D4AF37]"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FBBF24]" />
                      <span>AI đang đọc & giải mã cấu trúc đề mẫu...</span>
                    </>
                  ) : (
                    <>
                      <FileCheck className="w-4 h-4 text-[#FBBF24]" />
                      <span>Đọc & Phân Tích Ma Trận Đề Mẫu</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Analysis Result Pill (for sample, upload, paste modes) */}
            {activeInputMode !== 'topic_custom' && analysisResult && (
              <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 text-xs text-emerald-200 space-y-1.5 animate-fadeIn">
                <div className="flex items-center justify-between font-bold text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Đã phân tích thành công!
                  </span>
                  <span className="text-[10px] bg-emerald-900/80 px-2 py-0.5 rounded border border-emerald-600">
                    {analysisResult.structureSummary?.totalQuestions || 0} câu hỏi
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
                  <div>• Trắc nghiệm: {analysisResult.structureSummary?.multipleChoiceCount || 0} câu ({analysisResult.structureSummary?.multipleChoicePoints || 0}đ)</div>
                  <div>• Tự luận: {analysisResult.structureSummary?.essayCount || 0} câu ({analysisResult.structureSummary?.essayPoints || 0}đ)</div>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Cấu Hình & Tinh Chỉnh Bộ Đề Mới */}
          <div className="bg-[#0D1B2A]/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/30 p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h2 className="text-base font-bold text-[#FFF8DC] flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#D4AF37]" />
                2. Thiết Lập Đề Thi Mới
              </h2>
              <span className="text-xs text-[#FBBF24] font-medium">Tự động hóa 100%</span>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Row 1: Grade & Curriculum */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Khối Lớp:</label>
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 font-bold focus:outline-none focus:border-[#D4AF37]"
                  >
                    {['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Chương trình:</label>
                  <select
                    value={selectedCurriculum}
                    onChange={(e) => setSelectedCurriculum(e.target.value as CurriculumType)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 font-bold focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Kết nối tri thức với cuộc sống">Kết nối tri thức</option>
                    <option value="Chuẩn Bộ GD&ĐT">Chương trình GDPT 2018</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Exam Title & School Name */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tiêu Đề Đề Thi:</label>
                <input
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 font-semibold focus:outline-none focus:border-[#D4AF37]"
                  placeholder="Ví dụ: ĐỀ KIỂM TRA ĐỊNH KỲ GIỮA HỌC KỲ I"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tên Trường / Đơn vị:</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 focus:outline-none focus:border-[#D4AF37]"
                    placeholder="Trường Tiểu học & THCS..."
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Mã Đề Thi:</label>
                  <input
                    type="text"
                    value={examCode}
                    onChange={(e) => setExamCode(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 font-bold focus:outline-none focus:border-[#D4AF37]"
                    placeholder="Đề 01, Mã 101..."
                  />
                </div>
              </div>

              {/* Row 3: Duration & Academic Year */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Thời gian làm bài:</label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 font-semibold focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value={15}>15 phút (Kiểm tra nhanh)</option>
                    <option value={35}>35 phút (Chuẩn Tiểu học)</option>
                    <option value={40}>40 phút (Chuẩn Tiểu học)</option>
                    <option value={45}>45 phút (1 tiết)</option>
                    <option value={60}>60 phút (Học kỳ THCS)</option>
                    <option value={90}>90 phút (Khảo sát chất lượng)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Năm học:</label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 focus:outline-none focus:border-[#D4AF37]"
                    placeholder="2025 - 2026"
                  />
                </div>
              </div>

              {/* Row: Exam Difficulty Selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5 flex items-center justify-between">
                  <span>Mức Độ Khó Tổng Thể Của Đề Thi:</span>
                  <span className="text-[#FBBF24] font-medium">{selectedExamDifficulty}</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'Toàn diện', label: 'Toàn diện', desc: 'Đủ 4 mức độ GDPT', badge: 'Chuẩn Bộ' },
                    { id: 'Cơ bản / Củng cố', label: 'Cơ bản', desc: 'Dễ - Củng cố', badge: 'Dễ' },
                    { id: 'Trung bình', label: 'Trung bình', desc: 'Chuẩn SGK vừa sức', badge: 'Vừa sức' },
                    { id: 'Giỏi / Nâng cao', label: 'Nâng cao', desc: 'Vận dụng cao - HSG', badge: 'Thử thách' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedExamDifficulty(d.id as any)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedExamDifficulty === d.id
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] ring-1 ring-[#D4AF37]/50 text-white'
                          : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{d.label}</span>
                        <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${
                          d.badge === 'Thử thách' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                          d.badge === 'Dễ' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}>
                          {d.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{d.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 4: Mode & Question Count Summary */}
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-slate-400 block">Quy cách bộ đề sẽ tạo:</span>
                  <div className="font-bold text-xs text-[#FFF8DC] flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-[#FBBF24] font-mono">{questionCount} câu</span>
                    <span className="text-slate-500">•</span>
                    <span>{questionFormat === 'mixed' ? 'Trắc nghiệm + Tự luận' : questionFormat === 'essay_only' ? 'Chỉ Tự luận' : 'Chỉ Trắc nghiệm'}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-amber-400">{selectedExamDifficulty}</span>
                    {activeInputMode === 'topic_custom' && (
                      <>
                        <span className="text-slate-500">•</span>
                        <span className="text-emerald-400">{selectedTopicIds.length} dạng toán</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center bg-slate-950 border border-slate-700 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setQuestionCount((prev) => Math.max(1, prev - 1))}
                    disabled={questionCount <= 1}
                    className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer transition-all disabled:opacity-30"
                    title="Giảm 1 câu"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono font-bold text-xs text-[#FBBF24]">
                    {questionCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuestionCount((prev) => Math.min(50, prev + 1))}
                    disabled={questionCount >= 50}
                    className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center cursor-pointer transition-all disabled:opacity-30"
                    title="Tăng 1 câu"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Teacher custom requirements */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Yêu cầu đặc biệt cho AI:</label>
                <input
                  type="text"
                  value={customTeacherNote}
                  onChange={(e) => setCustomTeacherNote(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-slate-200 text-xs focus:outline-none focus:border-[#D4AF37]"
                  placeholder="Ví dụ: Đổi mới câu từ và ngữ cảnh đời sống, giữ nguyên 100% số liệu gốc..."
                />
              </div>

              {/* Options */}
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={includeLinedArea}
                    onChange={(e) => setIncludeLinedArea(e.target.checked)}
                    className="rounded text-[#D4AF37] focus:ring-0"
                  />
                  <span>Tạo dòng kẻ ô ly / dòng kẻ chấm cho phần Tự luận</span>
                </label>
              </div>
            </div>

            {/* ACTION BUTTON: TẠO ĐỀ */}
            <div className="pt-2">
              <button
                type="button"
                disabled={isGenerating || isAnalyzing}
                onClick={handleGenerateSimilarExam}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D97706] hover:from-[#F59E0B] hover:to-[#B45309] text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg hover:shadow-[#D4AF37]/30 transform active:scale-[0.99] disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-slate-950" />
                    <span>AI đang soạn bộ đề ({questionCount} câu)...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-slate-950" />
                    <span>
                      {activeInputMode === 'topic_custom'
                        ? `TẠO BỘ ĐỀ THEO DẠNG TOÁN (${questionCount} CÂU) BẰNG AI`
                        : 'TẠO ĐỀ THI TƯƠNG TỰ BẰNG AI NGAY'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Exam Workspace & Result Studio (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Studio Navigation & Action Bar */}
          <div className="bg-[#0D1B2A]/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/30 p-3 shadow-lg flex flex-wrap items-center justify-between gap-3 no-print">
            {/* View Tabs */}
            <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-700/60 text-xs">
              <button
                onClick={() => setActiveTab('student_paper')}
                className={`py-1.5 px-3 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'student_paper'
                    ? 'bg-[#D4AF37] text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Đề Thi Học Sinh
              </button>
              <button
                onClick={() => setActiveTab('answer_rubric')}
                className={`py-1.5 px-3 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'answer_rubric'
                    ? 'bg-[#D4AF37] text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                Đáp Án & Hướng Dẫn Chấm
              </button>
              <button
                onClick={() => setActiveTab('matrix')}
                className={`py-1.5 px-3 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'matrix'
                    ? 'bg-[#D4AF37] text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Ma Trận Đề
              </button>
            </div>

            {/* Quick Action Buttons */}
            {generatedExam && (
              <div className="flex items-center gap-2 flex-wrap">
                {/* NÚT BẬT/TẮT ẨN/HIỆN LỜI GIẢI CỦA ĐỀ THI */}
                <button
                  type="button"
                  onClick={() => handleToggleAllSolutions()}
                  title={showSolutions ? "Đang hiện lời giải chi tiết. Bấm để ẩn lời giải" : "Bấm để hiện ngay đáp án và lời giải chi tiết cho toàn bộ đề thi"}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                    showSolutions
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-400/40 shadow-emerald-900/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/40 hover:border-amber-400 hover:text-white'
                  }`}
                >
                  {showSolutions ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-emerald-200" />
                      <span>Ẩn Lời Giải</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[#FBBF24]" />
                      <span>Hiện Lời Giải</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleGenerateParallelCode}
                  title="Tạo thêm 1 mã đề hoán vị tương đương khác số liệu"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span className="hidden sm:inline">Mã Đề Mới</span>
                </button>

                <button
                  onClick={handleCopyExamText}
                  title="Sao chép toàn bộ văn bản đề thi"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copiedStatus ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span className="hidden sm:inline">Sao chép</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleSaveToBank}
                  title="Lưu vào ngân hàng đề thi cá nhân"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span className="hidden sm:inline">Lưu</span>
                </button>

                {/* NÚT TẢI FILE WORD (.DOCX / .DOC) */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowWordMenu(!showWordMenu);
                      setShowPdfMenu(false);
                    }}
                    disabled={isExportingWord}
                    title="Tải đề thi hoặc đáp án định dạng Microsoft Word để chỉnh sửa"
                    className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:scale-102 disabled:opacity-50"
                  >
                    {isExportingWord ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-200" />
                    ) : (
                      <FileDown className="w-3.5 h-3.5 text-blue-200" />
                    )}
                    <span>{isExportingWord ? 'Đang tạo Word...' : showSolutions ? 'Tải Word (Kèm Lời Giải)' : 'Tải Word'}</span>
                    <ChevronRight className={`w-3 h-3 transition-transform ${showWordMenu ? 'rotate-90' : ''}`} />
                  </button>

                  {showWordMenu && (
                    <div className="absolute right-0 top-full mt-1.5 w-72 bg-slate-900 border-2 border-blue-500/50 rounded-xl shadow-2xl p-1.5 z-50 space-y-1 text-xs animate-fadeIn">
                      <button
                        onClick={() => handleDownloadWord('student', false)}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-blue-800 hover:text-white flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                        <div>
                          <div className="font-bold text-white">Tải Đề Thi Học Sinh (.docx)</div>
                          <div className="text-[10px] text-slate-400">Chỉ có đề bài, khung điểm, dòng kẻ làm bài</div>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownloadWord('student', true)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-blue-950/70 border border-blue-500/30 text-slate-200 hover:bg-blue-800 hover:text-white flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold text-emerald-300">Tải Đề Thi Kèm Lời Giải (.docx)</div>
                          <div className="text-[10px] text-emerald-200/80">Có đầy đủ đề bài và lời giải chi tiết từng câu</div>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownloadWord('teacher', false)}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-emerald-800 hover:text-white flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold text-white">Tải Đáp Án & Hướng Dẫn Chấm (.docx)</div>
                          <div className="text-[10px] text-slate-400">Bảng đáp án trắc nghiệm + Thang điểm</div>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownloadWord('both', true)}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-amber-800 hover:text-white flex items-center gap-2 cursor-pointer font-medium border-t border-slate-700/60 pt-2"
                      >
                        <Layers className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[#FBBF24]">Tải Trọn Bộ Đề & Đáp Án (.docx)</div>
                          <div className="text-[10px] text-slate-400">Đầy đủ đề bài kèm lời giải + Bảng đáp án</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                {/* NÚT TẢI FILE PDF */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowPdfMenu(!showPdfMenu);
                      setShowWordMenu(false);
                    }}
                    disabled={isExportingPdf}
                    title="Tải trực tiếp file PDF chuẩn in ấn A4"
                    className="px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:scale-102 disabled:opacity-50"
                  >
                    {isExportingPdf ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{isExportingPdf ? (pdfExportStatus || 'Đang tạo PDF...') : showSolutions ? 'Tải PDF (Kèm Lời Giải)' : 'Tải PDF'}</span>
                    <ChevronRight className={`w-3 h-3 transition-transform ${showPdfMenu ? 'rotate-90' : ''}`} />
                  </button>

                  {showPdfMenu && (
                    <div className="absolute right-0 top-full mt-1.5 w-72 bg-slate-900 border-2 border-red-500/50 rounded-xl shadow-2xl p-1.5 z-50 space-y-1 text-xs animate-fadeIn">
                      <button
                        onClick={() => handleDownloadPdf('student', false)}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-red-900/80 hover:text-white flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <FileText className="w-4 h-4 text-red-400 shrink-0" />
                        <div>
                          <div className="font-bold text-white">Tải Đề Thi Học Sinh (.pdf)</div>
                          <div className="text-[10px] text-slate-400">Chỉ có đề bài, khung điểm, dòng kẻ làm bài</div>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownloadPdf('student', true)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-red-950/70 border border-red-500/30 text-slate-200 hover:bg-red-900 hover:text-white flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold text-emerald-300">Tải Đề Thi Kèm Lời Giải (.pdf)</div>
                          <div className="text-[10px] text-emerald-200/80">Có đầy đủ đề bài và lời giải chi tiết từng câu</div>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownloadPdf('teacher', false)}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-emerald-800 hover:text-white flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold text-white">Tải Đáp Án & Hướng Dẫn Chấm (.pdf)</div>
                          <div className="text-[10px] text-slate-400">Bảng đáp án trắc nghiệm + Thang điểm</div>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownloadPdf('both', true)}
                        className="w-full text-left px-3 py-2 rounded-lg text-slate-200 hover:bg-amber-800 hover:text-white flex items-center gap-2 cursor-pointer font-medium border-t border-slate-700/60 pt-2"
                      >
                        <Layers className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <div className="font-bold text-[#FBBF24]">Tải Trọn Bộ Đề & Đáp Án (.pdf)</div>
                          <div className="text-[10px] text-slate-400">Đầy đủ đề bài kèm lời giải + Bảng đáp án</div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                {/* NÚT IN A4 */}
                <button
                  onClick={() => handlePrint()}
                  title="Mở hộp thoại In / Lưu PDF của trình duyệt"
                  className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#F59E0B] text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">In A4</span>
                </button>
              </div>
            )}
          </div>

          {/* Tab 1: Đề Thi Học Sinh (Printable A4 Format) */}
          {activeTab === 'student_paper' && (
            <div
              ref={examContentRef}
              className="bg-[#FFF8DC] text-[#4A2B0F] rounded-2xl p-6 md:p-10 border-2 border-[#D4AF37] shadow-2xl printable-area font-sans leading-relaxed"
            >
              {generatedExam ? (
                <div className="space-y-6">
                  {/* Quick Solution Display Toolbar (no-print) */}
                  <div className="no-print -mt-2 mb-4 p-3 rounded-xl bg-[#4A2B0F]/10 border border-[#4A2B0F]/25 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-[#4A2B0F] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-700" />
                        Chế độ hiển thị đề thi:
                      </span>
                      <div className="flex items-center bg-white/95 rounded-lg p-1 border border-[#4A2B0F]/20 shadow-xs">
                        <button
                          type="button"
                          onClick={() => handleToggleAllSolutions(false)}
                          className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            !showSolutions
                              ? 'bg-[#4A2B0F] text-[#FFF8DC] shadow-xs'
                              : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F]'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Đề bài (Làm bài)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleAllSolutions(true)}
                          className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            showSolutions
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F]'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-300" />
                          Đề bài + Lời giải chi tiết
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      {showSolutions ? (
                        <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-900 font-bold text-[11.5px] border border-emerald-300 flex items-center gap-1.5 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Đang hiện toàn bộ đáp án & lời giải
                        </span>
                      ) : (
                        <span className="text-[#4A2B0F]/75 italic text-[11px] flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-amber-700 inline" />
                          Bấm "Hiện Lời Giải" hoặc biểu tượng mắt ở từng câu để xem đáp án
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Standard MoET Official Exam Header */}
                  <div className="border-b-2 border-[#4A2B0F] pb-4">
                    <div className="grid grid-cols-12 gap-4 items-start">
                      {/* Left Header */}
                      <div className="col-span-7 text-center space-y-1">
                        <p className="font-bold text-xs uppercase tracking-wide text-[#4A2B0F]">
                          {generatedExam.schoolName || 'TRƯỜNG TIỂU HỌC & THCS'}
                        </p>
                        <p className="font-black text-sm uppercase text-[#4A2B0F]">
                          {generatedExam.examTitle}
                        </p>
                        <p className="text-xs font-semibold text-[#4A2B0F]/80">
                          Năm học: {generatedExam.academicYear} • Môn: TOÁN - {generatedExam.gradeLevel}
                        </p>
                        <p className="text-xs italic text-[#4A2B0F]/70">
                          Thời gian làm bài: {generatedExam.durationMinutes} phút (Không kể thời gian phát đề)
                        </p>
                      </div>

                      {/* Right Header: Student Info & Exam Code */}
                      <div className="col-span-5 border-l-2 border-[#4A2B0F]/30 pl-4 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center pb-1 border-b border-dashed border-[#4A2B0F]/40">
                          <span className="font-bold">MÃ ĐỀ:</span>
                          <span className="font-black text-sm px-2 py-0.5 bg-[#4A2B0F]/10 rounded border border-[#4A2B0F]/30">
                            {generatedExam.examCode || 'Đề 01'}
                          </span>
                        </div>
                        <p className="pt-0.5">
                          <span className="font-semibold">Họ và tên:</span> ............................................
                        </p>
                        <p>
                          <span className="font-semibold">Lớp:</span> ................ <span className="font-semibold ml-2">SBD:</span> .........................
                        </p>
                      </div>
                    </div>

                    {/* Official Scoring & Teacher Feedback Box */}
                    <div className="grid grid-cols-12 border-2 border-[#4A2B0F] mt-4 text-center text-xs">
                      <div className="col-span-4 border-r-2 border-[#4A2B0F] p-2 space-y-3">
                        <p className="font-bold uppercase">ĐIỂM SỐ</p>
                        <div className="h-10 flex items-center justify-center font-bold text-lg text-slate-400">
                          / 10
                        </div>
                      </div>
                      <div className="col-span-8 p-2 text-left space-y-1">
                        <p className="font-bold uppercase text-center">NHẬN XÉT CỦA THẦY/CÔ GIÁO</p>
                        <div className="h-10 text-xs italic text-[#4A2B0F]/60 pt-1">
                          ...........................................................................................................
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Exam Instructions */}
                  {generatedExam.instructions && generatedExam.instructions.length > 0 && (
                    <div className="text-xs italic text-[#4A2B0F]/80 bg-[#4A2B0F]/5 p-2.5 rounded border border-[#4A2B0F]/20">
                      <strong>Lưu ý:</strong> {generatedExam.instructions.join(' ')}
                    </div>
                  )}

                  {/* Dynamic Exam Sections Rendering (Stations or Traditional Part I / II) */}
                  {examDisplaySections.map((sec, sIdx) => (
                    <div key={sec.id || sIdx} className="space-y-4 pt-2">
                      <div className="border-b-2 border-[#4A2B0F]/40 pb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {sec.isStation ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#4A2B0F] text-[#FFF8DC] font-black text-xs uppercase tracking-wider shadow-xs">
                              {sec.title}
                            </span>
                          ) : (
                            <h3 className="font-bold text-sm uppercase text-[#4A2B0F]">
                              {sec.title}
                            </h3>
                          )}
                          {sec.subtitle && (
                            <span className="text-xs italic text-[#4A2B0F]/80 font-medium">
                              — {sec.subtitle}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-[#4A2B0F]/70 flex items-center gap-2">
                          {sec.points !== undefined && (
                            <span className="px-2 py-0.5 rounded bg-[#4A2B0F]/10 font-bold text-[#4A2B0F]">
                              {sec.points} điểm
                            </span>
                          )}
                          {sec.isMultipleChoice && (
                            <span className="italic text-[11px] hidden sm:inline">Khoanh tròn chữ cái đứng trước đáp án đúng</span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        {sec.questions.map((q) => {
                          const isSolVis = isQuestionSolutionVisible(q.id);
                          const hasOptions = Array.isArray(q.options) && q.options.length > 0;
                          const isMc = hasOptions || q.questionType === 'multiple_choice' || q.section === 'Trắc nghiệm';
                          const label = q.questionLabel || (isMc ? `Câu ${q.questionNumber}` : `Bài ${q.questionNumber}`);

                          return (
                            <div key={q.id} className="space-y-2 text-xs group relative">
                              <div className="flex items-start justify-between gap-2">
                                <div className="font-bold text-sm text-[#4A2B0F] flex-1">
                                  <span>{label} ({q.points} điểm): </span>
                                  {q.isTheoryOrRule && (
                                    <span className="inline-block mr-1.5 px-2 py-0.2 rounded-md bg-blue-100 text-blue-800 border border-blue-300 text-[10px] font-bold uppercase tracking-wider align-middle">
                                      Lý thuyết / Quy tắc
                                    </span>
                                  )}
                                  <span className="font-normal">
                                    <LatexRenderer content={q.question} inline={true} />
                                  </span>
                                </div>
                                <div className="no-print flex items-center gap-1.5 shrink-0 flex-wrap">
                                  {/* Difficulty Badge */}
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      q.difficulty === 'Vận dụng cao'
                                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                        : q.difficulty === 'Vận dụng'
                                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                        : q.difficulty === 'Thông hiểu'
                                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    }`}
                                  >
                                    {q.difficulty}
                                  </span>

                                  {/* Nút Đổi đề câu này (Dễ hơn / Khó hơn / Cùng mức) */}
                                  <div className="relative inline-block">
                                    <button
                                      type="button"
                                      onClick={() => setActiveReplaceMenuId(activeReplaceMenuId === q.id ? null : q.id)}
                                      disabled={replacingQuestionId === q.id}
                                      className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer border shadow-2xs ${
                                        replacingQuestionId === q.id
                                          ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                                          : 'bg-amber-50/80 hover:bg-amber-100 text-[#4A2B0F] border-[#D4AF37]/60 hover:border-[#D4AF37]'
                                      }`}
                                      title="Bấm để đổi bài toán khác cho câu này (các câu khác giữ nguyên 100%)"
                                    >
                                      <RefreshCw className={`w-3 h-3 text-[#D97706] ${replacingQuestionId === q.id ? 'animate-spin' : ''}`} />
                                      <span>{replacingQuestionId === q.id ? 'Đang đổi...' : 'Đổi đề câu này'}</span>
                                    </button>

                                    {activeReplaceMenuId === q.id && (
                                      <div className="absolute right-0 top-full mt-1.5 z-40 w-56 bg-white rounded-xl shadow-2xl border-2 border-[#D4AF37] p-2 space-y-1.5 text-xs font-sans text-slate-800 text-left">
                                        <div className="px-2 py-1 text-[10px] font-black text-[#4A2B0F] uppercase tracking-wider border-b border-amber-100 flex items-center justify-between">
                                          <span>Đổi {label}:</span>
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
                                          onClick={() => handleReplaceSingleQuestion(q, 'easier')}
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
                                          onClick={() => handleReplaceSingleQuestion(q, 'same')}
                                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-blue-50 text-blue-800 font-bold flex items-center justify-between transition-colors cursor-pointer"
                                        >
                                          <span className="flex items-center gap-1.5">
                                            <span>🔵</span> Đổi câu tương đương
                                          </span>
                                          <span className="text-[10px] font-normal text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                                            Cùng mức
                                          </span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleReplaceSingleQuestion(q, 'harder')}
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
                                            * Giữ nguyên vị trí {label} và tất cả các câu hỏi khác trong đề thi.
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => toggleQuestionSolution(q.id)}
                                    className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                                      isSolVis
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs'
                                        : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F] hover:bg-[#4A2B0F]/10 opacity-80 sm:opacity-70 group-hover:opacity-100'
                                    }`}
                                    title={isSolVis ? "Ẩn lời giải câu này" : "Xem lời giải câu này"}
                                  >
                                    {isSolVis ? (
                                      <>
                                        <EyeOff className="w-3 h-3 text-emerald-700" />
                                        <span className="hidden sm:inline">Ẩn giải</span>
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3 h-3 text-[#D97706]" />
                                        <span className="hidden sm:inline">Xem giải</span>
                                      </>
                                    )}
                                  </button>
                                  {onSelectProblemToSolve && !isMc && (
                                    <button
                                      type="button"
                                      onClick={() => onSelectProblemToSolve(q.question, generatedExam.gradeLevel)}
                                      className="opacity-0 group-hover:opacity-100 p-1 text-blue-700 hover:bg-blue-100 rounded text-[11px] font-sans flex items-center gap-1 cursor-pointer"
                                      title="Giải bài này trên Gia sư AI"
                                    >
                                      <Sparkles className="w-3 h-3" /> Giải AI
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setEditingQuestion(q)}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-[#D97706] hover:bg-[#D4AF37]/20 rounded transition-all cursor-pointer"
                                    title="Chỉnh sửa câu hỏi này"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Replacing Question Loading Banner */}
                              {replacingQuestionId === q.id && (
                                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 flex items-center gap-2.5 animate-pulse my-2 shadow-xs">
                                  <RefreshCw className="w-4 h-4 animate-spin text-amber-600 shrink-0" />
                                  <span className="font-semibold">
                                    AI đang tạo đề bài mới thay thế cho {label} theo độ khó yêu cầu (các câu khác trong đề giữ nguyên 100%)...
                                  </span>
                                </div>
                              )}

                              {/* SVG Diagram if present */}
                              {q.svgDiagram && (
                                <div
                                  className="my-3 flex justify-center items-center p-2.5 bg-white/85 rounded-xl border border-[#D4AF37]/30 shadow-xs max-w-sm mx-auto overflow-hidden print:border-none print:shadow-none print:p-0 print:my-1"
                                  dangerouslySetInnerHTML={{ __html: q.svgDiagram }}
                                />
                              )}

                              {/* Multiple Choice Options Grid */}
                              {hasOptions && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pl-4 text-xs font-sans">
                                  {q.options!.map((opt, idx) => {
                                    const isCorrect = isSolVis && checkIsOptionCorrect(opt, idx, q.correctAnswer);
                                    return (
                                      <div
                                        key={idx}
                                        className={`flex items-start gap-1 p-1.5 rounded-lg transition-all ${
                                          isCorrect
                                            ? 'border-2 border-emerald-500 bg-emerald-100/80 text-emerald-950 font-bold shadow-xs'
                                            : isSolVis
                                            ? 'opacity-80 hover:bg-[#4A2B0F]/5'
                                            : 'hover:bg-[#4A2B0F]/5'
                                        }`}
                                      >
                                        <div className="flex-1">
                                          <LatexRenderer content={opt} inline={true} />
                                        </div>
                                        {isCorrect && (
                                          <span className="no-print shrink-0 px-1 py-0.2 bg-emerald-600 text-white rounded text-[10px] font-bold">
                                            ✓ Đúng
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* In-place Solution Panel */}
                              {isSolVis && (
                                <div className="mt-2.5 p-3.5 rounded-xl bg-emerald-50/95 border border-emerald-300/90 text-emerald-950 text-xs space-y-2 shadow-2xs print:bg-white print:border-emerald-800">
                                  <div className="flex items-center justify-between font-bold text-emerald-900">
                                    <div className="flex items-center gap-1.5">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                      <span>Đáp án & Kết quả: <span className="font-extrabold underline text-emerald-800">{q.correctAnswer}</span></span>
                                    </div>
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-900 font-sans uppercase">
                                      Thang điểm: {q.points}đ
                                    </span>
                                  </div>
                                  {q.solutionSteps && q.solutionSteps.filter((s) => s && s.trim().length > 0).length > 0 ? (
                                    <div className="text-[11.5px] space-y-1.5 pl-3 border-l-2 border-emerald-400 mt-1.5 text-slate-800">
                                      <span className="font-semibold text-emerald-900 block text-[11px] uppercase tracking-wider">
                                        💡 Lời giải & Các bước chi tiết:
                                      </span>
                                      {q.solutionSteps
                                        .filter((s) => s && s.trim().length > 0)
                                        .map((step, sIdx) => {
                                          const hasSvg = step.includes('<svg');
                                          const svgMatch = hasSvg ? step.match(/<svg[\s\S]*<\/svg>/i)?.[0] : null;
                                          const textWithoutSvg = hasSvg ? step.replace(/<svg[\s\S]*<\/svg>/i, '').trim() : step;
                                          return (
                                            <div key={sIdx} className="leading-relaxed flex flex-col gap-1.5">
                                              <div className="flex items-start gap-1.5">
                                                <span className="font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded text-[10px] shrink-0">
                                                  Bước {sIdx + 1}
                                                </span>
                                                <div className="flex-1">
                                                  <LatexRenderer content={textWithoutSvg || 'Ta có sơ đồ:'} inline={true} />
                                                </div>
                                              </div>
                                              {svgMatch && (
                                                <div
                                                  className="my-1 p-2 bg-white/95 rounded-lg border border-emerald-200/70 shadow-2xs flex flex-col items-center overflow-x-auto ml-5"
                                                  dangerouslySetInnerHTML={{ __html: svgMatch }}
                                                />
                                              )}
                                            </div>
                                          );
                                        })}
                                    </div>
                                  ) : (
                                    <div className="no-print pt-1 flex items-center justify-between text-[11px] text-amber-900 bg-amber-100/60 p-2 rounded-lg border border-amber-200">
                                      <span>Chưa có các bước giải chi tiết.</span>
                                      <button
                                        type="button"
                                        onClick={() => handleSolveQuestion(q)}
                                        disabled={solvingQuestionId === q.id || isSolvingAll}
                                        className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10.5px] flex items-center gap-1 cursor-pointer transition-colors"
                                      >
                                        {solvingQuestionId === q.id ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Sparkles className="w-3 h-3" />
                                        )}
                                        <span>AI Giải chi tiết ngay</span>
                                      </button>
                                    </div>
                                  )}
                                  {q.correctAnswer && !hasOptions && (
                                    <div className="pt-1.5 border-t border-emerald-200/80 font-bold text-emerald-950 flex items-center gap-1.5">
                                      <span>🎯 Đáp số chính xác:</span>
                                      <LatexRenderer content={q.correctAnswer} inline={true} />
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Lined writing space for students (only if solution hidden) */}
                              {includeLinedArea && !isSolVis && !isMc && (
                                <div className="pl-4 pt-1 space-y-4">
                                  <p className="text-[11px] italic text-[#4A2B0F]/60">Bài làm:</p>
                                  <div className="space-y-3.5 opacity-40">
                                    {Array.from({ length: q.workingLines || 6 }).map((_, i) => (
                                      <div key={i} className="border-b border-dashed border-[#4A2B0F]/50 h-3"></div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Bottom Footer */}
                  <div className="border-t border-[#4A2B0F]/40 pt-4 text-center text-xs text-[#4A2B0F]/70">
                    <p className="font-bold">--- HẾT ---</p>
                    <p className="text-[11px] italic mt-0.5">Cán bộ coi thi không giải thích gì thêm.</p>
                  </div>
                </div>
              ) : (
                /* Empty Placeholder State */
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h3 className="font-bold text-base text-[#4A2B0F]">Chưa có đề thi nào được tạo</h3>
                    <p className="text-xs text-[#4A2B0F]/70">
                      Hãy chọn một đề mẫu có sẵn ở cột bên trái hoặc tải file đề của bạn lên, sau đó bấm <span className="font-bold text-[#D97706]">"Tạo Đề Thi Tương Tự Bằng AI"</span> để bắt đầu.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Đáp Án & Hướng Dẫn Chấm (Teacher Answer Key & Scoring Rubric) */}
          {activeTab === 'answer_rubric' && (
            <div
              ref={examContentRef}
              className="bg-[#FFF8DC] text-[#4A2B0F] rounded-2xl p-6 md:p-8 border-2 border-[#D4AF37] shadow-xl font-sans space-y-6"
            >
              {generatedExam ? (
                <div className="space-y-6">
                  {/* Header & Subtitle */}
                  <div className="text-center border-b-2 border-[#4A2B0F] pb-3 space-y-1">
                    <p className="font-black text-base uppercase text-[#4A2B0F] tracking-wide">
                      ĐÁP ÁN & HƯỚNG DẪN CHẤM ĐỀ THI
                    </p>
                    <p className="text-xs font-semibold text-[#4A2B0F]/80">
                      {generatedExam.examTitle} • MÃ ĐỀ: {generatedExam.examCode} • Thang điểm: {generatedExam.totalPoints || 10}
                    </p>
                    <p className="text-[11px] italic text-[#4A2B0F]/70">
                      Chuẩn hóa sư phạm • Trình bày đầy đủ câu lời giải + phép tính + đơn vị + biểu điểm từng bước
                    </p>
                  </div>

                  {/* Top Pedagogical Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#4A2B0F]/10 border border-[#4A2B0F]/20">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#4A2B0F]">
                      <span className="px-2.5 py-1 rounded-lg bg-[#4A2B0F] text-[#FFF8DC] font-black text-[11px]">
                        {generatedExam.questions.length} CÂU HỎI
                      </span>
                      <span>Tổng: {generatedExam.totalPoints || 10} điểm</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleSolveAllQuestions}
                      disabled={isSolvingAll}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                      title="AI tự động phân tích và bổ sung lời giải chi tiết từng bước cho toàn bộ câu hỏi trong đề"
                    >
                      {isSolvingAll ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isSolvingAll ? 'AI đang giải chi tiết từng bước...' : '✨ AI Giải chi tiết tất cả câu hỏi'}
                      </span>
                    </button>
                  </div>

                  {/* Dynamic Sections in Rubric */}
                  {examDisplaySections.map((sec, sIdx) => {
                    const hasMcOnly = !sec.isStation && sec.questions.every(
                      (q) => q.section === 'Trắc nghiệm' || (q.options && q.options.length > 0)
                    );

                    return (
                      <div key={sec.id || sIdx} className="space-y-4 pt-1">
                        <div className="flex items-center justify-between border-b-2 border-[#4A2B0F]/30 pb-1.5">
                          <h4 className="font-bold text-xs uppercase text-[#4A2B0F] flex items-center gap-2">
                            {sec.isStation ? (
                              <span className="px-2 py-0.5 rounded bg-[#4A2B0F] text-[#FFF8DC] font-black text-[11px]">
                                {sec.title}
                              </span>
                            ) : (
                              <>
                                <Award className="w-4 h-4 text-[#D97706]" />
                                <span>{sec.title}</span>
                              </>
                            )}
                            {sec.subtitle && (
                              <span className="text-xs italic normal-case text-[#4A2B0F]/70 font-medium">
                                — {sec.subtitle}
                              </span>
                            )}
                          </h4>
                          {sec.points !== undefined && (
                            <span className="text-xs font-bold text-[#4A2B0F]/80">
                              Tổng: {sec.points}đ
                            </span>
                          )}
                        </div>

                        {/* If multiple choice section: render quick answer table */}
                        {hasMcOnly && (
                          <div className="overflow-x-auto mb-3">
                            <table className="w-full text-xs border-collapse border border-[#4A2B0F] text-center font-sans">
                              <thead>
                                <tr className="bg-[#4A2B0F]/10">
                                  <th className="border border-[#4A2B0F] p-2 font-bold w-20">Câu</th>
                                  {sec.questions.map((q) => (
                                    <th key={q.id} className="border border-[#4A2B0F] p-2 font-bold">
                                      {q.questionNumber}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="font-bold text-emerald-800">
                                  <td className="border border-[#4A2B0F] p-2 bg-[#4A2B0F]/5">Đáp án</td>
                                  {sec.questions.map((q) => (
                                    <td key={q.id} className="border border-[#4A2B0F] p-2 text-sm font-black text-emerald-900 bg-emerald-100/60">
                                      {q.correctAnswer}
                                    </td>
                                  ))}
                                </tr>
                                <tr className="text-[#4A2B0F]/80 text-[11px]">
                                  <td className="border border-[#4A2B0F] p-2 bg-[#4A2B0F]/5">Điểm</td>
                                  {sec.questions.map((q) => (
                                    <td key={q.id} className="border border-[#4A2B0F] p-2">
                                      {q.points}đ
                                    </td>
                                  ))}
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Detailed question solution cards for all questions */}
                        <div className="space-y-4">
                          {sec.questions.map((q) => {
                            const isMc = Array.isArray(q.options) && q.options.length > 0;
                            const label = q.questionLabel || (isMc ? `Câu ${q.questionNumber}` : `Bài ${q.questionNumber}`);
                            const validSteps = (q.solutionSteps || []).filter((s) => s && s.trim().length > 0);
                            const isSolvingCurrent = solvingQuestionId === q.id;

                            return (
                              <div
                                key={q.id}
                                className="border border-[#4A2B0F]/30 rounded-2xl p-4 bg-white/70 space-y-3 text-xs shadow-sm hover:shadow-md transition-shadow"
                              >
                                {/* Card Header */}
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A2B0F]/15 pb-2">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-black text-sm text-[#4A2B0F]">
                                      {label}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[11px]">
                                      {q.points} điểm
                                    </span>
                                    {q.topic && (
                                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#4A2B0F]/10 text-[#4A2B0F] font-medium">
                                        Dạng: {q.topic}
                                      </span>
                                    )}
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                                      {q.difficulty}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {/* Nút Đổi câu hỏi này trong biểu điểm */}
                                    <div className="relative inline-block">
                                      <button
                                        type="button"
                                        onClick={() => setActiveReplaceMenuId(activeReplaceMenuId === `rubric_${q.id}` ? null : `rubric_${q.id}`)}
                                        disabled={replacingQuestionId === q.id}
                                        className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors border shadow-2xs ${
                                          replacingQuestionId === q.id
                                            ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                                            : 'bg-amber-50 hover:bg-amber-100 text-[#4A2B0F] border-[#D4AF37]'
                                        }`}
                                        title="Đổi bài toán khác cho câu này (các câu khác giữ nguyên)"
                                      >
                                        <RefreshCw className={`w-3 h-3 text-[#D97706] ${replacingQuestionId === q.id ? 'animate-spin' : ''}`} />
                                        <span>{replacingQuestionId === q.id ? 'Đang đổi...' : 'Đổi đề câu này'}</span>
                                      </button>

                                      {activeReplaceMenuId === `rubric_${q.id}` && (
                                        <div className="absolute right-0 top-full mt-1.5 z-40 w-56 bg-white rounded-xl shadow-2xl border-2 border-[#D4AF37] p-2 space-y-1.5 text-xs font-sans text-slate-800 text-left">
                                          <div className="px-2 py-1 text-[10px] font-black text-[#4A2B0F] uppercase tracking-wider border-b border-amber-100 flex items-center justify-between">
                                            <span>Đổi {label}:</span>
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
                                            onClick={() => handleReplaceSingleQuestion(q, 'easier')}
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
                                            onClick={() => handleReplaceSingleQuestion(q, 'same')}
                                            className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-blue-50 text-blue-800 font-bold flex items-center justify-between transition-colors cursor-pointer"
                                          >
                                            <span className="flex items-center gap-1.5">
                                              <span>🔵</span> Đổi câu tương đương
                                            </span>
                                            <span className="text-[10px] font-normal text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                                              Cùng mức
                                            </span>
                                          </button>

                                          <button
                                            type="button"
                                            onClick={() => handleReplaceSingleQuestion(q, 'harder')}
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
                                              * Giữ nguyên vị trí {label} và tất cả các câu hỏi khác trong đề thi.
                                            </p>
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => handleSolveQuestion(q)}
                                      disabled={isSolvingCurrent || isSolvingAll}
                                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                                      title="AI giải chi tiết từng bước câu hỏi này"
                                    >
                                      {isSolvingCurrent ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="w-3 h-3 text-amber-700" />
                                      )}
                                      <span>{isSolvingCurrent ? 'Đang giải...' : '✨ AI Giải chi tiết'}</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => setEditingQuestion(q)}
                                      className="px-2.5 py-1 rounded-lg bg-[#4A2B0F]/10 hover:bg-[#4A2B0F]/20 text-[#4A2B0F] font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                      title="Chỉnh sửa câu hỏi, đáp án hoặc các bước giải"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                      <span>Sửa</span>
                                    </button>
                                  </div>
                                </div>

                                {/* Question Statement Box */}
                                <div className="p-3 bg-[#4A2B0F]/5 rounded-xl border border-[#4A2B0F]/10 space-y-2">
                                  <div className="font-bold text-[#4A2B0F]/80 text-[11px] uppercase tracking-wide">
                                    Đề bài:
                                  </div>
                                  <div className="leading-relaxed text-[#4A2B0F]">
                                    <LatexRenderer content={q.question} />
                                  </div>

                                  {/* Multiple choice options preview with highlighted correct answer */}
                                  {isMc && q.options && q.options.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                      {q.options.map((opt, optIdx) => {
                                        const optLetter = String.fromCharCode(65 + optIdx);
                                        const isCorrect = (q.correctAnswer || '').trim().toUpperCase().startsWith(optLetter);
                                        return (
                                          <div
                                            key={optIdx}
                                            className={`p-2 rounded-lg text-xs flex items-center gap-2 border ${
                                              isCorrect
                                                ? 'bg-emerald-100/90 text-emerald-950 border-emerald-400 font-bold shadow-xs'
                                                : 'bg-white/70 text-[#4A2B0F]/90 border-[#4A2B0F]/15'
                                            }`}
                                          >
                                            <span
                                              className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${
                                                isCorrect
                                                  ? 'bg-emerald-700 text-white'
                                                  : 'bg-[#4A2B0F]/15 text-[#4A2B0F]'
                                              }`}
                                            >
                                              {optLetter}
                                            </span>
                                            <div className="flex-1">
                                              <LatexRenderer content={opt.replace(/^[A-D]\s*[\.:\)]\s*/i, '')} inline={true} />
                                            </div>
                                            {isCorrect && (
                                              <span className="text-[10px] text-emerald-800 font-black uppercase">
                                                (Đúng)
                                              </span>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}

                                  {/* Diagram SVG if available */}
                                  {q.svgDiagram && (
                                    <div
                                      className="my-2 flex justify-center items-center p-2 bg-white rounded-lg border border-[#D4AF37]/30 max-w-xs mx-auto overflow-hidden"
                                      dangerouslySetInnerHTML={{ __html: q.svgDiagram }}
                                    />
                                  )}
                                </div>

                                {/* Step-by-Step Pedagogical Solution Box */}
                                <div className="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-300 space-y-2.5">
                                  <div className="flex items-center justify-between font-bold text-emerald-900 border-b border-emerald-200/80 pb-1.5">
                                    <div className="flex items-center gap-1.5">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                      <span>💡 Lời giải & Các bước chi tiết (Chuẩn sư phạm MathExpress):</span>
                                    </div>
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-900 font-semibold uppercase">
                                      Biểu điểm: {q.points}đ
                                    </span>
                                  </div>

                                  {validSteps.length > 0 ? (
                                    <div className="space-y-2 pt-1">
                                      {validSteps.map((step, idx) => {
                                        const hasSvg = step.includes('<svg');
                                        const svgMatch = hasSvg ? step.match(/<svg[\s\S]*<\/svg>/i)?.[0] : null;
                                        const textWithoutSvg = hasSvg ? step.replace(/<svg[\s\S]*<\/svg>/i, '').trim() : step;
                                        return (
                                          <div
                                            key={idx}
                                            className="flex flex-col gap-2 p-2.5 rounded-lg bg-white/80 border border-emerald-200/80 shadow-2xs leading-relaxed"
                                          >
                                            <div className="flex items-start gap-2.5">
                                              <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded text-[10.5px] shrink-0">
                                                Bước {idx + 1}
                                              </span>
                                              <div className="flex-1 text-[#4A2B0F] font-medium leading-relaxed">
                                                <LatexRenderer content={textWithoutSvg || 'Ta có sơ đồ:'} inline={false} />
                                              </div>
                                            </div>
                                            {svgMatch && (
                                              <div
                                                className="my-1 p-2 bg-white rounded-lg border border-emerald-200/70 shadow-2xs flex flex-col items-center overflow-x-auto"
                                                dangerouslySetInnerHTML={{ __html: svgMatch }}
                                              />
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5">
                                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                                        <span>Câu này hiện chưa có các bước giải chi tiết.</span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleSolveQuestion(q)}
                                        disabled={isSolvingCurrent || isSolvingAll}
                                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                      >
                                        {isSolvingCurrent ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Sparkles className="w-3 h-3" />
                                        )}
                                        <span>Giải chi tiết ngay</span>
                                      </button>
                                    </div>
                                  )}

                                  {/* Final Answer Banner */}
                                  {q.correctAnswer && (
                                    <div className="mt-2 pt-2 border-t border-emerald-200/90 flex items-center justify-between font-bold text-emerald-950">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-emerald-900">🎯 Đáp số chính xác:</span>
                                        <div className="px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-950 font-black text-sm">
                                          <LatexRenderer content={q.correctAnswer} inline={true} />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* General Grading Principles */}
                  <div className="bg-[#4A2B0F]/10 p-3.5 rounded-xl border border-[#4A2B0F]/20 text-xs space-y-1.5 font-sans text-[#4A2B0F]">
                    <p className="font-bold flex items-center gap-1.5">
                      <span>📌 Quy tắc chấm điểm sư phạm & Hướng dẫn giám khảo:</span>
                    </p>
                    <p>• Học sinh làm theo cách khác đúng và lập luận chặt chẽ vẫn cho điểm tối đa của từng phần tương ứng.</p>
                    <p>• Điểm toàn bài là tổng điểm các câu thành phần, không làm tròn số.</p>
                    <p>• Với bài toán có lời văn, học sinh thiếu đơn vị hoặc ghi sai câu lời giải trừ 0,25đ mỗi lỗi.</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-[#4A2B0F]/70">
                  Chưa có dữ liệu đáp án. Hãy tạo đề thi trước.
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Ma Trận Đề Thi Chuẩn Bộ GD&ĐT (MoET Matrix) */}
          {activeTab === 'matrix' && (
            <div
              ref={examContentRef}
              className="bg-[#FFF8DC] text-[#4A2B0F] rounded-2xl p-6 md:p-8 border-2 border-[#D4AF37] shadow-xl font-sans space-y-6"
            >
              {generatedExam ? (
                <div className="space-y-4">
                  <div className="text-center border-b-2 border-[#4A2B0F] pb-3 space-y-1">
                    <p className="font-black text-base uppercase text-[#4A2B0F]">
                      MA TRẬN ĐỀ KIỂM TRA MÔN TOÁN
                    </p>
                    <p className="text-xs font-semibold text-[#4A2B0F]/80">
                      {generatedExam.examTitle} • Khối {generatedExam.gradeLevel}
                    </p>
                  </div>

                  {/* Matrix Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse border border-[#4A2B0F] text-center font-sans">
                      <thead>
                        <tr className="bg-[#4A2B0F]/15 font-bold">
                          <th className="border border-[#4A2B0F] p-2.5 text-left">Chủ đề / Mạch kiến thức</th>
                          <th className="border border-[#4A2B0F] p-2 bg-blue-100/50">Mức 1 (Nhận biết)</th>
                          <th className="border border-[#4A2B0F] p-2 bg-emerald-100/50">Mức 2 (Thông hiểu)</th>
                          <th className="border border-[#4A2B0F] p-2 bg-amber-100/50">Mức 3 (Vận dụng)</th>
                          <th className="border border-[#4A2B0F] p-2 bg-rose-100/50">Mức 4 (Vận dụng cao)</th>
                          <th className="border border-[#4A2B0F] p-2 font-black bg-[#4A2B0F]/20">Tổng điểm</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generatedExam.matrix && generatedExam.matrix.length > 0 ? (
                          generatedExam.matrix.map((item, idx) => (
                            <tr key={idx} className="hover:bg-[#4A2B0F]/5">
                              <td className="border border-[#4A2B0F] p-2 text-left font-bold text-[#4A2B0F]">
                                {item.topic}
                              </td>
                              <td className="border border-[#4A2B0F] p-2">{item.recognitionPoints || 0}đ</td>
                              <td className="border border-[#4A2B0F] p-2">{item.understandingPoints || 0}đ</td>
                              <td className="border border-[#4A2B0F] p-2">{item.applicationPoints || 0}đ</td>
                              <td className="border border-[#4A2B0F] p-2">{item.advancedPoints || 0}đ</td>
                              <td className="border border-[#4A2B0F] p-2 font-bold bg-[#4A2B0F]/10">
                                {item.totalPoints || 0}đ
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="border border-[#4A2B0F] p-4 italic text-slate-500">
                              Ma trận tự động phân bổ theo 4 mức độ nhận thức của Bộ Giáo dục.
                            </td>
                          </tr>
                        )}
                      </tbody>
                      <tfoot>
                        <tr className="bg-[#4A2B0F]/15 font-black text-xs">
                          <td className="border border-[#4A2B0F] p-2 text-left">TỔNG CỘNG</td>
                          <td className="border border-[#4A2B0F] p-2 text-blue-900">
                            {generatedExam.matrix?.reduce((acc, m) => acc + (m.recognitionPoints || 0), 0) || 4}đ (40%)
                          </td>
                          <td className="border border-[#4A2B0F] p-2 text-emerald-900">
                            {generatedExam.matrix?.reduce((acc, m) => acc + (m.understandingPoints || 0), 0) || 3}đ (30%)
                          </td>
                          <td className="border border-[#4A2B0F] p-2 text-amber-900">
                            {generatedExam.matrix?.reduce((acc, m) => acc + (m.applicationPoints || 0), 0) || 2}đ (20%)
                          </td>
                          <td className="border border-[#4A2B0F] p-2 text-rose-900">
                            {generatedExam.matrix?.reduce((acc, m) => acc + (m.advancedPoints || 0), 0) || 1}đ (10%)
                          </td>
                          <td className="border border-[#4A2B0F] p-2 text-sm bg-[#4A2B0F]/25 text-[#4A2B0F]">
                            10,0 điểm (100%)
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="text-[11px] text-[#4A2B0F]/80 space-y-1 font-sans pt-2">
                    <p>• <strong>Mức 1 (Nhận biết):</strong> Học sinh nhận ra các khái niệm, quy tắc, công thức cơ bản.</p>
                    <p>• <strong>Mức 2 (Thông hiểu):</strong> Học sinh giải thích, đặt tính và áp dụng trực tiếp 1-2 bước tính.</p>
                    <p>• <strong>Mức 3 (Vận dụng):</strong> Học sinh giải toán có lời văn, kết hợp nhiều phép tính và chuyển đổi đơn vị.</p>
                    <p>• <strong>Mức 4 (Vận dụng cao):</strong> Học sinh tư duy logic, tính nhanh, giải toán hình học tổng hợp hoặc phân loại học sinh giỏi.</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-[#4A2B0F]/70">
                  Chưa có dữ liệu ma trận. Hãy tạo đề thi trước.
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Ngân Hàng Đề Thi Đã Lưu (Saved Bank) */}
          {activeTab === 'saved_bank' && (
            <div className="bg-[#0D1B2A]/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/30 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
                <h3 className="font-bold text-base text-[#FFF8DC] flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-[#D4AF37]" />
                  Kho Đề Thi Đã Soạn ({savedExams.length})
                </h3>
                <span className="text-xs text-slate-400">Lưu trữ trên thiết bị</span>
              </div>

              {savedExams.length > 0 ? (
                <div className="space-y-3">
                  {savedExams.map((exam) => (
                    <div
                      key={exam.id}
                      onClick={() => {
                        setGeneratedExam(enrichExamWithDiagrams(exam));
                        setActiveTab('student_paper');
                      }}
                      className="p-4 rounded-xl bg-slate-800/70 border border-slate-700 hover:border-[#D4AF37] transition-all cursor-pointer flex items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-[#FFF8DC] group-hover:text-[#FBBF24]">
                            {exam.examTitle}
                          </h4>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D4AF37]/20 text-[#FBBF24] border border-[#D4AF37]/40">
                            {exam.examCode}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {exam.gradeLevel} • {exam.durationMinutes} phút • {exam.questions?.length || 0} câu hỏi • Tạo ngày: {new Date(exam.createdAt).toLocaleDateString('vi-VN')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSavedExam(exam.id, e)}
                          className="p-2 text-red-400 hover:bg-red-950/60 rounded-lg transition-all cursor-pointer"
                          title="Xóa đề này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#FBBF24]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                  <Bookmark className="w-8 h-8 mx-auto text-slate-600" />
                  <p>Bạn chưa lưu đề thi nào vào kho.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Question Edit Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-[#D4AF37] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-white animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="font-bold text-base text-[#FFF8DC]">
                Chỉnh Sửa Câu {editingQuestion.questionNumber} ({editingQuestion.section})
              </h3>
              <button
                onClick={() => setEditingQuestion(null)}
                className="text-slate-400 hover:text-white font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nội dung câu hỏi:</label>
                <textarea
                  value={editingQuestion.question}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                  className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Điểm số:</label>
                  <input
                    type="number"
                    step="0.25"
                    value={editingQuestion.points}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, points: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Đáp án đúng:</label>
                  <input
                    type="text"
                    value={editingQuestion.correctAnswer}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2 text-white"
                  />
                </div>
              </div>

              {/* Multiple Choice Options Editor */}
              {editingQuestion.options && editingQuestion.options.length > 0 && (
                <div className="border border-slate-700/80 rounded-xl p-3 bg-slate-800/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                      <ListOrdered className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Các phương án trắc nghiệm:
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const norm = normalizeComparisonOptions(
                          editingQuestion.question,
                          editingQuestion.options,
                          editingQuestion.correctAnswer
                        );
                        setEditingQuestion({
                          ...editingQuestion,
                          options: norm.options || editingQuestion.options,
                          correctAnswer: norm.correctAnswer || editingQuestion.correctAnswer,
                        });
                      }}
                      className="px-2.5 py-1 rounded bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                      title="Nếu là câu hỏi so sánh/điền dấu, tự động chuẩn hóa đáp án thành >, <, =, Không thể so sánh"
                    >
                      <Sparkles className="w-3 h-3" /> Chuẩn hóa dấu &gt;, &lt;, =
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {editingQuestion.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="text-[#D4AF37] font-bold text-xs w-5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <input
                          type="text"
                          value={opt.replace(/^[A-D]\s*[\.:\)]\s*/i, '')}
                          onChange={(e) => {
                            const newOpts = [...(editingQuestion.options || [])];
                            const prefix = `${String.fromCharCode(65 + optIdx)}. `;
                            newOpts[optIdx] = `${prefix}${e.target.value}`;
                            setEditingQuestion({
                              ...editingQuestion,
                              options: newOpts,
                            });
                          }}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                          placeholder={`Nội dung phương án ${String.fromCharCode(65 + optIdx)}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Solution Steps Editor */}
              <div className="border border-slate-700/80 rounded-xl p-3 bg-slate-800/60 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Lời giải chi tiết từng bước & Biểu điểm:
                  </label>
                  <button
                    type="button"
                    onClick={() => handleSolveQuestion(editingQuestion)}
                    disabled={solvingQuestionId === editingQuestion.id}
                    className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                    title="Dùng AI tự động giải chi tiết từng bước theo chuẩn sư phạm"
                  >
                    {solvingQuestionId === editingQuestion.id ? (
                      <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-amber-400" />
                    )}
                    <span>{solvingQuestionId === editingQuestion.id ? 'Đang giải...' : '✨ AI Tự động giải chi tiết'}</span>
                  </button>
                </div>
                <textarea
                  value={
                    Array.isArray(editingQuestion.solutionSteps)
                      ? editingQuestion.solutionSteps.join('\n')
                      : ''
                  }
                  onChange={(e) => {
                    const steps = e.target.value
                      .split('\n')
                      .filter((line) => line.trim().length > 0);
                    setEditingQuestion({
                      ...editingQuestion,
                      solutionSteps: steps,
                    });
                  }}
                  rows={4}
                  placeholder="Mỗi dòng là một bước giải chi tiết (kèm câu lời giải, phép tính và điểm số trong ngoặc đơn)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37] font-mono leading-relaxed"
                />
              </div>

              {/* SVG Diagram Editor & Preview */}
              <div className="border border-slate-700/80 rounded-xl p-3 bg-slate-800/60 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Hình vẽ minh họa (SVG):
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const generatedSvg = generateMathDiagramSvg(editingQuestion);
                        if (generatedSvg) {
                          setEditingQuestion({ ...editingQuestion, svgDiagram: generatedSvg });
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                      title="Tự động vẽ hình học chuẩn sư phạm phù hợp với đề bài"
                    >
                      <Sparkles className="w-3 h-3" /> Tạo hình tự động
                    </button>
                    {editingQuestion.svgDiagram && (
                      <button
                        type="button"
                        onClick={() => setEditingQuestion({ ...editingQuestion, svgDiagram: undefined })}
                        className="px-2 py-1 rounded bg-red-900/30 hover:bg-red-800/50 text-red-300 font-semibold text-[11px] cursor-pointer transition-colors"
                      >
                        Xóa hình
                      </button>
                    )}
                  </div>
                </div>

                {editingQuestion.svgDiagram ? (
                  <div className="space-y-2">
                    <div
                      className="p-2 bg-white rounded-lg border border-[#D4AF37]/40 flex justify-center items-center max-h-40 overflow-hidden"
                      dangerouslySetInnerHTML={{ __html: editingQuestion.svgDiagram }}
                    />
                    <textarea
                      value={editingQuestion.svgDiagram}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, svgDiagram: e.target.value })}
                      placeholder="Mã thẻ <svg>...</svg>"
                      rows={2}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 font-mono text-[10px] text-slate-300 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 italic bg-slate-900/50 p-2.5 rounded-lg border border-dashed border-slate-700 flex items-center justify-between">
                    <span>Câu hỏi này hiện chưa có hình minh họa.</span>
                    <span className="text-[#D4AF37]/80">Bấm "Tạo hình tự động" để vẽ SVG</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleSaveEditedQuestion}
                className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F59E0B] text-slate-950 text-xs font-black cursor-pointer shadow-md"
              >
                Lưu Thay Đổi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-[#0D1B2A] text-white border-2 border-[#D4AF37] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 transition-all">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xs font-semibold leading-relaxed flex-1">{toastMessage}</p>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
