export type GradeLevel =
  | 'Lớp 1'
  | 'Lớp 2'
  | 'Lớp 3'
  | 'Lớp 4'
  | 'Lớp 5'
  | 'Lớp 6'
  | 'Lớp 7'
  | 'Lớp 8'
  | 'Lớp 9'
  | 'Lớp 10'
  | 'Lớp 11'
  | 'Lớp 12';

export type CurriculumType =
  | 'Chuẩn Bộ GD&ĐT'
  | 'Kết nối tri thức với cuộc sống';


export type StudentProficiencyLevel =
  | 'Cơ bản / Củng cố'
  | 'Trung bình'
  | 'Khá'
  | 'Giỏi / Nâng cao';

export interface HomeworkProblem {
  id: string;
  questionNumber: number;
  difficulty: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';
  question: string;
  hint: string;
  showHint?: boolean;
  keyFormula?: string;
  finalAnswer: string;
  solutionSteps?: string[];
  points: number;
  workingLines?: number;
  isAiSolved?: boolean;
  showAiSolutionInWorksheet?: boolean;
  svgDiagram?: string;
  diagramSvg?: string;
}

export interface ExamQuestion {
  id: string;
  questionNumber: number;
  section: string; // 'Trắc nghiệm' | 'Tự luận' | 'TRẠM 1: KHÁM PHÁ' | 'TRẠM 2: MỞ KHOÁ' | custom station/section name
  questionLabel?: string; // e.g. "Dạng 1. Tìm tỉ số", "Bài 1", "Bài 2", "Thử thách", "Câu 1"
  questionType: 'multiple_choice' | 'essay' | 'fill_in' | 'true_false';
  difficulty: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';
  topic: string;
  question: string;
  options?: string[]; // e.g. ["A. 15", "B. 20", "C. 25", "D. 30"]
  correctAnswer: string; // e.g. "B" or "20"
  points: number;
  solutionSteps: string[];
  explanation?: string;
  workingLines?: number;
  svgDiagram?: string; // HTML/SVG illustration diagram code
  isTheoryOrRule?: boolean;
}

export interface ExamMatrixItem {
  topic: string;
  recognitionPoints: number; // Điểm Nhận biết
  understandingPoints: number; // Điểm Thông hiểu
  applicationPoints: number; // Điểm Vận dụng
  advancedPoints: number; // Điểm Vận dụng cao
  totalPoints: number;
}

export interface ExamStructure {
  id: string;
  examTitle: string;
  examCode: string;
  schoolName: string;
  gradeLevel: GradeLevel;
  curriculum: CurriculumType;
  academicYear: string;
  durationMinutes: number;
  totalPoints: number;
  examType: '15_minutes' | 'mid_term' | 'final_term' | 'survey' | 'gifted_entrance' | 'custom';
  instructions: string[];
  matrix: ExamMatrixItem[];
  questions: ExamQuestion[];
  customSections?: {
    id: string;
    name: string;
    subtitle?: string;
    instructions?: string;
  }[];
  structureSummary?: {
    multipleChoiceCount: number;
    multipleChoicePoints: number;
    essayCount: number;
    essayPoints: number;
    totalQuestions: number;
    cognitiveRatio: string; // e.g. "40% - 30% - 20% - 10%"
  };
  originalSourceFileName?: string;
  createdAt: string;
  teacherNote?: string;
}

export interface SampleExamTemplate {
  id: string;
  title: string;
  gradeLevel: GradeLevel;
  durationMinutes: number;
  examType: '15_minutes' | 'mid_term' | 'final_term' | 'survey' | 'gifted_entrance' | 'custom';
  description: string;
  badge: string;
  questionsCount: number;
  content: string;
  sampleStructure?: Partial<ExamStructure>;
}

export interface PersonalizedHomework {
  id: string;
  title: string;
  studentName: string;
  className: string;
  schoolName: string;
  gradeLevel: GradeLevel;
  curriculum: CurriculumType;
  proficiencyLevel: StudentProficiencyLevel;
  topic: string;
  assignedDate: string;
  dueDate: string;
  totalPoints: number;
  teacherNote: string;
  encouragementQuote?: string;
  problems: HomeworkProblem[];
  includeLinedArea: boolean;
  includeAnswerKey: boolean;
  includeHints?: boolean;
  createdAt: string;
}

export interface MathStep {
  stepNumber: number;
  title: string;
  explanation: string;
  mathLatex: string;
  pedagogicalNote?: string;
  diagramSvg?: string;
}

export interface KeyConcept {
  term: string;
  description: string;
}

export interface SimilarProblem {
  title: string;
  problem: string;
  hint: string;
}

export interface AppliedKnowledgeRef {
  docId: string;
  title: string;
  fileName: string;
  matchedRule: string;
  formula?: string;
}

export interface KnowledgeSamplePattern {
  problem: string;
  method: string;
  formula: string;
  solutionSnippet: string;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  fileName: string;
  fileType: 'image' | 'pdf' | 'docx' | 'text' | 'manual';
  fileSize: string;
  uploadedAt: string;
  gradeLevel: GradeLevel;
  topic: string;
  extractedText: string;
  learnedSummary: string;
  keyRules: string[];
  sampleProblemPatterns: KnowledgeSamplePattern[];
  isActive: boolean;
  status: 'ready' | 'processing' | 'error';
  sourcePreview?: string;
  authorNote?: string;
}

export interface MathSolution {
  id?: string;
  createdAt?: string;
  problemTitle: string;
  recognizedProblemText: string;
  gradeLevel: GradeLevel;
  curriculum: CurriculumType;
  topic: string;
  methodName: string;
  coreFormula: string;
  givenAndTarget: {
    given: string[];
    toFind: string;
  };
  steps: MathStep[];
  finalAnswer: string;
  verificationMethod: string;
  keyConcepts: KeyConcept[];
  similarProblems: SimilarProblem[];
  isFavorite?: boolean;
  appliedKnowledgeDocs?: AppliedKnowledgeRef[];
  knowledgeCitation?: string;
  diagramSvg?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  stepRef?: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  grade: GradeLevel;
  school?: string;
  curriculum: CurriculumType;
  avatar: string;
  totalXp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  isUnlocked: boolean;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  points: number;
}

export interface Quiz {
  id?: string;
  testTitle: string;
  gradeLevel: GradeLevel;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface QuizResult {
  id: string;
  quizTitle: string;
  gradeLevel: GradeLevel;
  date: string;
  score: number;
  totalScore: number;
  accuracy: number;
  timeSpentSeconds: number;
  userAnswers: number[];
}

export interface ParentReport {
  reportTitle: string;
  studentName: string;
  period: string;
  overallEvaluation: string;
  strengths: string[];
  areasForImprovement: string[];
  studyHabitScore: string;
  moetCompetencyLevel: string;
  recommendationsForParents: string[];
  customRoadmapNextMonth: {
    week: string;
    focusTopic: string;
    goal: string;
  }[];
  generatedAt: string;
}

export interface TeacherExchange {
  id: string;
  teacherName: string;
  teacherTitle: string;
  teacherAvatar: string;
  messages: {
    id: string;
    sender: 'student' | 'teacher';
    text: string;
    timestamp: string;
    mathSnippet?: string;
  }[];
}

export type KnowledgeLevel = 'Tất cả' | 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';

export interface PracticeProblem {
  id: string;
  topicId: string;
  grade: GradeLevel;
  level: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';
  question: string;
  hint: string;
  keyFormula: string;
  finalAnswer: string;
  stepGuide?: string[];
}

export interface CurriculumTopic {
  id: string;
  grade: GradeLevel;
  category: 'Số học & Phép tính' | 'Hình học & Đo lường' | 'Toán có lời văn' | 'Đại số' | 'Thống kê & Xác suất';
  title: string;
  description: string;
  keyFormulas: string[];
  sampleProblem: string;
  practiceCount: number;
  level?: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';
  practiceProblems?: PracticeProblem[];
}

export interface LessonPlanSolutionStep {
  stepNumber: number;
  explanation: string;
  mathLatex?: string;
}

export interface LessonPlanItem {
  id: string;
  itemNumber: number | string; // e.g. "Ví dụ 1", "Bài 1", "Câu 1"
  itemTitle?: string;
  problemType: string; // Tên dạng toán
  pedagogicalMethod: string; // Phương pháp sư phạm (sơ đồ đoạn thẳng, rút về đơn vị...)
  gradeAppropriateRules?: string; // Lưu ý sư phạm cấp lớp
  originalProblemSummary?: string; // Tóm tắt đề gốc (để đối chiếu số cũ)
  newProblemText: string; // Đề bài MỚI đã thay đổi số liệu hợp lý
  diagramSvg?: string; // Sơ đồ đoạn thẳng hoặc minh họa hình học SVG
  solutionSteps: LessonPlanSolutionStep[];
  finalAnswer: string;
  verification?: string; // Bước thử lại / kiểm tra nghiệm toán học
  workingLines?: number; // Số dòng kẻ cho học sinh làm bài
}

export interface LessonPlanPage {
  id?: string;
  pageNumber: number;
  totalPageCount?: number;
  stationTitle?: string; // e.g. "TRẠM 1: KHÁM PHÁ", "TRẠM 2: MỞ KHOÁ"
  stationColor?: string; // e.g. "blue", "orange", "purple", "green", "red"
  subHeader?: string;
  sections: LessonPlanSection[];
  footerNote?: string;
}

export interface LessonPlanSection {
  id: string;
  order: number;
  sectionType: 'objectives' | 'theory' | 'examples' | 'exercises' | 'advanced' | 'custom';
  title: string; // "I. MỤC TIÊU BÀI DẠY", "II. KIẾN THỨC TRỌNG TÂM (LÝ THUYẾT)", "Dạng 1: ...", "III. BÀI TẬP VẬN DỤNG"
  theoryContent?: string; // Nội dung lý thuyết GIỮ NGUYÊN 100% từ file mẫu (công thức, quy tắc, lưu ý)
  notes?: string;
  items: LessonPlanItem[];
}

export interface TeacherLessonPlan {
  id: string;
  title: string;
  subject: string;
  gradeLevel: GradeLevel;
  curriculum: CurriculumType;
  teacherName: string;
  schoolName: string;
  durationMinutes: number;
  createdAt: string;
  sourceFileName?: string;
  learningObjectives?: {
    knowledge: string[];
    skills: string[];
    attitudes: string[];
  };
  generalTheory?: string; // Toàn bộ lý thuyết trọng tâm giữ nguyên 100%
  sections: LessonPlanSection[];
  pages?: LessonPlanPage[]; // Bố cục phân trang 1:1 theo tài liệu mẫu gốc (ví dụ 4 trang đúng 4 trang)
  totalPageCount?: number;
  pedagogicalPhilosophy: string;
  branding?: {
    clubName: string; // "Câu lạc bộ toán đồng hành"
    hotline: string; // "0977.603.603"
    teacherContact: string; // "Thầy Đức Thắng - 0977.603.603"
    slogan?: string; // "Toán học diệu kỳ - Ngại gì tư duy"
  };
}

