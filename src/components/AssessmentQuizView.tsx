import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  Award,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Clock,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Quiz, QuizQuestion, GradeLevel, QuizResult } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { printQuizDirect } from '../utils/pdfExport';
import { safeFetchJson } from '../utils/apiClient';

interface AssessmentQuizViewProps {
  knowledgeList?: any[];
  selectedGrade: GradeLevel;
  onSaveQuizResult: (result: QuizResult) => void;
  onXpGain: (amount: number, reason?: string) => void;
  onOpenGuide?: () => void;
}

export const AssessmentQuizView: React.FC<AssessmentQuizViewProps> = ({
  knowledgeList,
  selectedGrade,
  onSaveQuizResult,
  onXpGain,
  onOpenGuide,
}) => {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customTopic, setCustomTopic] = useState('Toán có lời văn & Phép tính');
  const [questionCount, setQuestionCount] = useState(4);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: number }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(600); // 10 mins
  const [quizScore, setQuizScore] = useState<number>(0);
  const [totalPossible, setTotalPossible] = useState<number>(100);
  const timerRef = useRef<any>(null);

  // Default initial demo quiz
  const defaultSampleQuiz: Quiz = {
    testTitle: `Bài kiểm tra đánh giá năng lực - ${selectedGrade}`,
    gradeLevel: selectedGrade,
    durationMinutes: 10,
    questions: [
      {
        id: 'q1',
        question: 'Tính giá trị của biểu thức sau: $A = \\frac{3}{5} + \\frac{2}{3} \\times \\frac{9}{10}$',
        options: ['A. $\\frac{6}{5}$', 'B. $\\frac{1}{2}$', 'C. $\\frac{7}{5}$', 'D. $\\frac{11}{10}$'],
        correctAnswerIndex: 0,
        explanation: 'Ta thực hiện phép nhân trước: $\\frac{2}{3} \\times \\frac{9}{10} = \\frac{18}{30} = \\frac{3}{5}$. Sau đó cộng: $\\frac{3}{5} + \\frac{3}{5} = \\frac{6}{5}$.',
        points: 25,
      },
      {
        id: 'q2',
        question: 'Một hình chữ nhật có chu vi $48\\text{ cm}$, chiều dài hơn chiều rộng $8\\text{ cm}$. Tính diện tích hình chữ nhật đó.',
        options: ['A. $128\\text{ cm}^2$', 'B. $140\\text{ cm}^2$', 'C. $96\\text{ cm}^2$', 'D. $160\\text{ cm}^2$'],
        correctAnswerIndex: 0,
        explanation: 'Nửa chu vi: $48 : 2 = 24\\text{ cm}$. Chiều dài: $(24 + 8) : 2 = 16\\text{ cm}$. Chiều rộng: $16 - 8 = 8\\text{ cm}$. Diện tích: $16 \\times 8 = 128\\text{ cm}^2$.',
        points: 25,
      },
      {
        id: 'q3',
        question: 'Một ô tô chạy quãng đường $120\\text{ km}$ hết $2\\text{ giờ } 30\\text{ phút}$. Vận tốc của ô tô là bao nhiêu?',
        options: ['A. $45\\text{ km/h}$', 'B. $48\\text{ km/h}$', 'C. $50\\text{ km/h}$', 'D. $52\\text{ km/h}$'],
        correctAnswerIndex: 1,
        explanation: 'Đổi $2\\text{ giờ } 30\\text{ phút} = 2.5\\text{ giờ}$. Vận tốc ô tô là: $v = \\frac{s}{t} = 120 : 2.5 = 48\\text{ (km/h)}$.',
        points: 25,
      },
      {
        id: 'q4',
        question: 'Tìm $x$ biết: $x \\times 4.5 + x \\times 5.5 = 120$',
        options: ['A. $x = 10$', 'B. $x = 12$', 'C. $x = 15$', 'D. $x = 20$'],
        correctAnswerIndex: 1,
        explanation: 'Áp dụng tính chất phân phối: $x \\times (4.5 + 5.5) = 120 \\implies x \\times 10 = 120 \\implies x = 12$.',
        points: 25,
      },
    ],
  };

  // Timer countdown
  useEffect(() => {
    if (activeQuiz && !isSubmitted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [activeQuiz, isSubmitted]);

  const handleStartDefaultQuiz = () => {
    setActiveQuiz(defaultSampleQuiz);
    setUserAnswers({});
    setIsSubmitted(false);
    setTimeLeft(600);
  };

  const handleGenerateAiQuiz = async () => {
    setIsGenerating(true);
    try {
      const data = await safeFetchJson('/api/gemini/generate-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeLevel: selectedGrade,
          topic: customTopic,
          questionCount: questionCount,
        }),
      });

      if (data && data.success && data.quiz) {
        setActiveQuiz(data.quiz);
        setUserAnswers({});
        setIsSubmitted(false);
        setTimeLeft((data.quiz.durationMinutes || 10) * 60);
      } else {
        throw new Error('Lỗi tạo bài kiểm tra');
      }
    } catch (err) {
      // Fallback to sample
      setActiveQuiz(defaultSampleQuiz);
      setUserAnswers({});
      setIsSubmitted(false);
      setTimeLeft(600);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAnswer = (qIndex: number, optIndex: number) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [qIndex]: optIndex,
    }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    clearInterval(timerRef.current);

    let earnedScore = 0;
    let totalScore = 0;

    activeQuiz.questions.forEach((q, idx) => {
      totalScore += q.points || 25;
      if (userAnswers[idx] === q.correctAnswerIndex) {
        earnedScore += q.points || 25;
      }
    });

    setQuizScore(earnedScore);
    setTotalPossible(totalScore);
    setIsSubmitted(true);

    const accuracy = Math.round((earnedScore / totalScore) * 100);

    const result: QuizResult = {
      id: `quiz-res-${Date.now()}`,
      quizTitle: activeQuiz.testTitle,
      gradeLevel: activeQuiz.gradeLevel,
      date: new Date().toISOString(),
      score: earnedScore,
      totalScore: totalScore,
      accuracy: accuracy,
      timeSpentSeconds: (activeQuiz.durationMinutes || 10) * 60 - timeLeft,
      userAnswers: Object.values(userAnswers),
    };

    onSaveQuizResult(result);
    onXpGain(earnedScore + 25, `Hoàn thành bài kiểm tra: ${earnedScore}/${totalScore} điểm`);

    if (accuracy >= 75) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-[#4A2B0F] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8DC]/10 text-[#FBBF24] text-xs font-semibold backdrop-blur-xs mb-3 border border-white/15">
              <Timer className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Đánh Giá Năng Lực Thời Gian Thực</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Kiểm Tra Năng Lực Toán Học & Đo Lường Tiến Bộ
            </h1>
            <p className="text-sm sm:text-base text-[#FFF8DC]/85 mt-2 leading-relaxed opacity-90">
              Hệ thống tự động chấm điểm tức thì, phân tích chi tiết từng phương án sai và tặng điểm kinh nghiệm XP khích lệ học sinh.
            </p>
          </div>

          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="self-start md:self-center px-4 py-2.5 bg-[#FFF8DC]/15 hover:bg-[#FFF8DC]/25 text-[#FFF8DC] rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border border-white/20 shadow-xs cursor-pointer flex-shrink-0"
            >
              <HelpCircle className="w-4 h-4 text-[#D97706]" />
              <span>Hướng dẫn làm bài</span>
            </button>
          )}
        </div>
      </div>

      {!activeQuiz ? (
        /* Quiz Launcher Screen */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option A: Quick Standard Quiz */}
          <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] text-[#92400E] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#4A2B0F]">
                Bài kiểm tra chuẩn định kỳ {selectedGrade}
              </h3>
              <p className="text-xs text-[#4A2B0F]/80 leading-relaxed">
                Gồm 4 câu hỏi tổng hợp kiến thức trọng tâm (Số học, Hình học, Toán có lời văn) với thời gian 10 phút.
              </p>
              <div className="flex items-center gap-4 text-xs text-[#4A2B0F]/70 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#D97706]" /> 10 phút
                </span>
                <span className="flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-[#DC2626]" /> 100 XP tối đa
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartDefaultQuiz}
              className="w-full py-3 bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Bắt đầu làm bài thi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Option B: AI-Generated Custom Quiz */}
          <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#DC2626] flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#4A2B0F]">
                Tạo đề kiểm tra tùy chỉnh bằng AI
              </h3>
                            <p className="text-xs text-[#4A2B0F]/80 leading-relaxed mb-3">
                Tạo nhanh bộ đề trắc nghiệm theo đúng chuyên đề em muốn rèn luyện (Ví dụ: Toán chuyển động, Phân số, Hằng đẳng thức...).
              </p>
              
              {knowledgeList && knowledgeList.filter(d => d.isActive).length > 0 && (
                <div className="mb-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#D97706]/15 text-[#78350F] text-[11px] font-medium border border-[#D97706]/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI sẽ ưu tiên bám sát {knowledgeList.filter(d => d.isActive).length} tài liệu giáo viên đã nạp</span>
                </div>
              )}

              
              <div>
                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">
                  Số lượng câu hỏi:
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F] mb-3"
                >
                  <option value={4}>4 câu (Kiểm tra nhanh)</option>
                  <option value={10}>10 câu (Kiểm tra 15 phút)</option>
                  <option value={20}>20 câu (Kiểm tra 1 tiết)</option>
                </select>

                <label className="block text-xs font-bold text-[#4A2B0F] mb-1">
                  Chủ đề chuyên đề kiểm tra (Nhập trực tiếp hoặc chọn nhanh):
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Ví dụ: Hình tròn và Chu vi, Toán tỉ số, Vi-ét..."
                  className="w-full px-3 py-2 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F] mb-2"
                />
                <div className="flex flex-wrap gap-1 mt-1">
                    <button type="button" onClick={() => setCustomTopic('Dãy số cách đều & Quy luật')} className="px-2 py-1 bg-[#FDE68A] rounded text-[10px] text-[#92400E] font-bold">Dãy số cách đều</button>
                    <button type="button" onClick={() => setCustomTopic('Toán chuyển động đều')} className="px-2 py-1 bg-[#FDE68A] rounded text-[10px] text-[#92400E] font-bold">Toán chuyển động</button>
                    <button type="button" onClick={() => setCustomTopic('Toán tỉ số phần trăm')} className="px-2 py-1 bg-[#FDE68A] rounded text-[10px] text-[#92400E] font-bold">Toán tỉ số %</button>
                    <button type="button" onClick={() => setCustomTopic('Toán tuổi tác')} className="px-2 py-1 bg-[#FDE68A] rounded text-[10px] text-[#92400E] font-bold">Toán tuổi tác</button>
                </div>
              </div>

            </div>

            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateAiQuiz}
              className="w-full py-3 bg-[#DC2626] hover:bg-[#D0694E] text-white rounded-xl text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>AI đang soạn đề thi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Tạo Đề Thi & Bắt Đầu Ngay</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Active Test Interface */
        <div className="space-y-6">
          {/* Sticky Test Header Bar */}
          <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 sticky top-20 z-20">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]">
                  {activeQuiz.gradeLevel}
                </span>
                <h3 className="font-extrabold text-base text-[#4A2B0F]">{activeQuiz.testTitle}</h3>
              </div>
              <p className="text-xs text-[#4A2B0F]/60 mt-0.5">
                {Object.keys(userAnswers).length} / {activeQuiz.questions.length} câu đã trả lời
              </p>
            </div>

            <div className="flex items-center gap-3">
              
              <button
                type="button"
                onClick={() => printQuizDirect({...activeQuiz, topic: customTopic})}
                className="px-3.5 py-1.5 bg-[#FFF8DC] hover:bg-[#FEF3C7] text-[#DC2626] border border-[#D4AF37] rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="In/Xuất đề kiểm tra (Bản chưa giải)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-printer"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
                <span className="hidden sm:inline">Xuất PDF Đề</span>
              </button>

              {/* Timer Pill */}
              <div
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold border ${
                  timeLeft < 120
                    ? 'bg-[#DC2626]/15 text-[#DC2626] border-[#DC2626]/40 animate-pulse'
                    : 'bg-[#FFF8DC] text-[#4A2B0F] border-[#D4AF37]'
                }`}
              >
                <Timer className="w-4 h-4 text-[#4A2B0F]/70" />
                <span>{formatTimer(timeLeft)}</span>
              </div>

              {!isSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Nộp Bài Thi</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  className="px-4 py-2 bg-[#4A2B0F] hover:bg-[#2F3146] text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Làm Bài Khác</span>
                </button>
              )}
            </div>
          </div>

          {/* Test Result Summary (if submitted) */}
          {isSubmitted && (
            <div className="bg-[#4A2B0F] text-white rounded-2xl p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs text-[#FBBF24] font-bold uppercase tracking-wider">
                  Kết quả đánh giá
                </span>
                <h4 className="text-2xl font-extrabold text-white">
                  Điểm số: {quizScore} / {totalPossible} điểm
                </h4>
                <p className="text-xs text-[#FFF8DC]/85">
                  Độ chính xác: {Math.round((quizScore / totalPossible) * 100)}% • Đã cộng +
                  {quizScore + 25} XP vào hồ sơ của em!
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs text-[#FFF8DC]/70 block">Đánh giá chung:</span>
                  <span className="font-bold text-sm text-[#FBBF24]">
                    {quizScore >= 80 ? 'Xuất sắc 🎉' : quizScore >= 50 ? 'Khá tốt 👍' : 'Cần ôn tập thêm 💡'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-4">
            {activeQuiz.questions.map((q, qIdx) => {
              const selectedOpt = userAnswers[qIdx];
              const isCorrect = isSubmitted && selectedOpt === q.correctAnswerIndex;
              const isWrong = isSubmitted && selectedOpt !== undefined && selectedOpt !== q.correctAnswerIndex;

              return (
                <div
                  key={q.id || qIdx}
                  className={`bg-[#FFF8DC] rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
                    isSubmitted
                      ? isCorrect
                        ? 'border-[#D97706] bg-[#D97706]/10'
                        : isWrong
                        ? 'border-[#DC2626] bg-[#DC2626]/10'
                        : 'border-[#D4AF37]'
                      : 'border-[#D4AF37]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-[#4A2B0F] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {qIdx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#4A2B0F]/70 uppercase tracking-wider">
                        Câu hỏi {qIdx + 1} ({q.points || 25} điểm)
                      </span>
                    </div>

                    {isSubmitted && (
                      <div>
                        {isCorrect ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#D97706]/20 text-[#78350F] flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" /> Đúng (+{q.points || 25}đ)
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#DC2626]/20 text-[#9E3E26] flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5 text-[#DC2626]" /> Chưa chính xác
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Question Text */}
                  <div className="text-sm sm:text-base font-semibold text-[#4A2B0F] mb-4 leading-relaxed">
                    <LatexRenderer content={q.question} />
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => {
                      const isOptionSelected = selectedOpt === optIdx;
                      const isThisCorrect = isSubmitted && optIdx === q.correctAnswerIndex;

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleSelectAnswer(qIdx, optIdx)}
                          className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
                            isOptionSelected
                              ? isSubmitted
                                ? isThisCorrect
                                  ? 'bg-[#D97706]/25 border-[#D97706] text-[#2C4A3E] font-bold'
                                  : 'bg-[#DC2626]/25 border-[#DC2626] text-[#6A2B1D] font-bold'
                                : 'bg-[#FDE68A] border-[#D97706] text-[#4A2B0F] font-bold shadow-xs'
                              : isThisCorrect
                              ? 'bg-[#D97706]/25 border-[#D97706] text-[#2C4A3E] font-bold'
                              : 'bg-[#FFF8DC] border-[#D4AF37] text-[#4A2B0F] hover:bg-[#FDE68A]/40'
                          }`}
                        >
                          <LatexRenderer content={opt} className="truncate" />
                          {isOptionSelected && !isSubmitted && (
                            <div className="w-3.5 h-3.5 rounded-full bg-[#D97706] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation after submit */}
                  {isSubmitted && (
                    <div className="mt-4 p-3.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] text-xs text-[#4A2B0F] space-y-1">
                      <span className="font-bold text-[#4A2B0F] flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-[#D97706]" />
                        Lời giải chi tiết:
                      </span>
                      <LatexRenderer content={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
