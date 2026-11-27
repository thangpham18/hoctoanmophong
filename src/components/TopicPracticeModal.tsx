import React, { useState, useMemo } from 'react';
import {
  X,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Sparkles,
  ArrowRight,
  Filter,
  Search,
  Copy,
  Check,
  Award,
  ChevronDown,
  ChevronUp,
  Printer,
  Shuffle,
  Zap,
} from 'lucide-react';
import { CurriculumTopic, GradeLevel, PracticeProblem } from '../types';
import { getPracticeProblemsForTopic } from '../data/practiceQuestionsData';
import { LatexRenderer } from './LatexRenderer';

interface TopicPracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic: CurriculumTopic | null;
  onSelectProblemToSolve: (problemText: string, grade: GradeLevel) => void;
}

export const TopicPracticeModal: React.FC<TopicPracticeModalProps> = ({
  isOpen,
  onClose,
  topic,
  onSelectProblemToSolve,
}) => {
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<'Tất cả' | 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao'>('Tất cả');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});
  const [expandedAnswers, setExpandedAnswers] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  // Get practice problems for this topic (guaranteed 32 problems)
  const allProblems: PracticeProblem[] = useMemo(() => {
    if (!topic) return [];
    return getPracticeProblemsForTopic(
      topic.id,
      topic.title,
      topic.grade,
      topic.practiceCount || 32,
      topic.sampleProblem,
      topic.keyFormulas
    );
  }, [topic]);

  // Filter problems
  const filteredProblems = useMemo(() => {
    return allProblems.filter((prob) => {
      const matchLevel = selectedLevelFilter === 'Tất cả' || prob.level === selectedLevelFilter;
      const matchSearch =
        searchKeyword.trim() === '' ||
        prob.question.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        prob.finalAnswer.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchLevel && matchSearch;
    });
  }, [allProblems, selectedLevelFilter, searchKeyword]);

  // Level counts
  const levelCounts = useMemo(() => {
    return {
      all: allProblems.length,
      nhanBiet: allProblems.filter((p) => p.level === 'Nhận biết').length,
      thongHieu: allProblems.filter((p) => p.level === 'Thông hiểu').length,
      vanDung: allProblems.filter((p) => p.level === 'Vận dụng').length,
      vanDungCao: allProblems.filter((p) => p.level === 'Vận dụng cao').length,
    };
  }, [allProblems]);

  if (!isOpen || !topic) return null;

  const toggleHint = (id: string) => {
    setExpandedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAnswer = (id: string) => {
    setExpandedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyQuestion = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSelectToSolve = (questionText: string) => {
    onSelectProblemToSolve(questionText, topic.grade);
    onClose();
  };

  const handleRandomProblem = () => {
    if (allProblems.length === 0) return;
    const randomIndex = Math.floor(Math.random() * allProblems.length);
    const randomProb = allProblems[randomIndex];
    handleSelectToSolve(randomProb.question);
  };

  const handlePrintSheet = () => {
    window.print();
  };

  const completedCount = Object.values(completedIds).filter(Boolean).length;
  const progressPercent = allProblems.length > 0 ? Math.round((completedCount / allProblems.length) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#4A2B0F]/60 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#FFF8DC] rounded-3xl border border-[#D4AF37] shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden text-[#4A2B0F]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#FFF8DC] border-b border-[#D4AF37] flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]">
                {topic.grade} • {topic.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Bộ đề {allProblems.length} bài luyện tập</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#D97706]/15 text-[#92400E]">
                GDPT 2018
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-[#4A2B0F] tracking-tight">
              {topic.title}
            </h2>

            <p className="text-xs text-[#6B3E11] leading-relaxed line-clamp-2 sm:line-clamp-none">
              {topic.description}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-[#FFF8DC] border border-[#D4AF37] hover:bg-[#FDE68A] text-[#4A2B0F] transition-colors cursor-pointer shrink-0"
            title="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Practice Toolbar & Progress */}
        <div className="px-5 py-3.5 bg-[#FAF8ED] border-b border-[#D4AF37] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Progress bar */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A2B0F]">
              <Award className="w-4 h-4 text-[#F59E0B]" />
              <span>Tiến độ đã luyện:</span>
              <span className="text-[#D97706] font-extrabold">{completedCount}/{allProblems.length} bài</span>
            </div>
            <div className="flex-1 sm:w-32 bg-[#D4AF37] h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#D97706] h-full transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-[#6B3E11]">{progressPercent}%</span>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleRandomProblem}
              className="px-3 py-1.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] hover:bg-[#FEF3C7] text-xs font-bold text-[#B45309] flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              title="Chọn ngẫu nhiên 1 câu để AI giải và phân tích"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Luyện 1 câu ngẫu nhiên</span>
            </button>

            <button
              onClick={handlePrintSheet}
              className="px-3 py-1.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] hover:bg-[#FDE68A] text-xs font-bold text-[#92400E] flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              title="In phiếu bài tập 32 câu"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In phiếu bài</span>
            </button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="p-4 bg-[#FFF8DC] border-b border-[#D4AF37] space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Level Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              <button
                onClick={() => setSelectedLevelFilter('Tất cả')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedLevelFilter === 'Tất cả'
                    ? 'bg-[#4A2B0F] text-white shadow-xs'
                    : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] hover:bg-[#FDE68A]/50'
                }`}
              >
                Tất cả ({levelCounts.all})
              </button>

              <button
                onClick={() => setSelectedLevelFilter('Nhận biết')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedLevelFilter === 'Nhận biết'
                    ? 'bg-[#065F46] text-white shadow-xs'
                    : 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
                }`}
              >
                🟢 Cơ bản ({levelCounts.nhanBiet})
              </button>

              <button
                onClick={() => setSelectedLevelFilter('Thông hiểu')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedLevelFilter === 'Thông hiểu'
                    ? 'bg-[#1E40AF] text-white shadow-xs'
                    : 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] hover:bg-[#DBEAFE]'
                }`}
              >
                🔵 Trung bình ({levelCounts.thongHieu})
              </button>

              <button
                onClick={() => setSelectedLevelFilter('Vận dụng')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedLevelFilter === 'Vận dụng'
                    ? 'bg-[#B45309] text-white shadow-xs ring-2 ring-[#F59E0B]'
                    : 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] hover:bg-[#FDE68A]'
                }`}
              >
                🟡 Mức Khá ({levelCounts.vanDung})
              </button>

              <button
                onClick={() => setSelectedLevelFilter('Vận dụng cao')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedLevelFilter === 'Vận dụng cao'
                    ? 'bg-[#991B1B] text-white shadow-xs'
                    : 'bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5] hover:bg-[#FECACA]'
                }`}
              >
                🔴 Mức Giỏi ({levelCounts.vanDungCao})
              </button>
            </div>

            {/* Keyword Search */}
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-[#4A2B0F]/50 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Tìm nội dung câu hỏi..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F]"
              />
            </div>
          </div>
        </div>

        {/* Problem List Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {filteredProblems.length > 0 ? (
            filteredProblems.map((prob, index) => {
              const isHintOpen = !!expandedHints[prob.id];
              const isAnswerOpen = !!expandedAnswers[prob.id];
              const isDone = !!completedIds[prob.id];
              const isKha = prob.level === 'Vận dụng';
              const isGioi = prob.level === 'Vận dụng cao';
              const isCoBan = prob.level === 'Nhận biết';

              // Extract problem sequence number (1 to 32)
              const qMatch = prob.id.match(/-q(\d+)$/);
              const qIndex = qMatch ? parseInt(qMatch[1], 10) : index + 1;

              return (
                <div
                  key={prob.id}
                  className={`bg-[#FFF8DC] rounded-2xl border p-4 sm:p-5 transition-all space-y-3.5 shadow-2xs ${
                    isDone
                      ? 'border-[#D97706] bg-[#F4F9F6]'
                      : isKha
                      ? 'border-[#F59E0B]/40 hover:border-[#F59E0B]'
                      : isGioi
                      ? 'border-[#F87171]/40 hover:border-[#EF4444]'
                      : 'border-[#D4AF37] hover:border-[#D97706]'
                  }`}
                >
                  {/* Top line: index, level badge, checkboxes */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-[#4A2B0F] text-white text-xs font-black flex items-center justify-center shadow-xs">
                        #{qIndex}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          isCoBan
                            ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                            : prob.level === 'Thông hiểu'
                            ? 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]'
                            : isKha
                            ? 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]'
                            : 'bg-[#FEE2E2] text-[#991B1B] border-[#F87171]'
                        }`}
                      >
                        {isCoBan && '🟢 Mức Cơ bản'}
                        {prob.level === 'Thông hiểu' && '🔵 Mức Trung bình'}
                        {isKha && '🟡 Mức Khá (Vận dụng)'}
                        {isGioi && '🔴 Mức Giỏi (Nâng cao)'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toggleCompleted(prob.id)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isDone
                            ? 'bg-[#D97706] text-white border-[#92400E]'
                            : 'bg-[#FFF8DC] text-[#4A2B0F]/80 border-[#D4AF37] hover:bg-[#FDE68A]'
                        }`}
                        title="Đánh dấu đã hoàn thành câu này"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Đã làm xong' : 'Đánh dấu đã làm'}</span>
                      </button>

                      <button
                        onClick={() => handleCopyQuestion(prob.id, prob.question)}
                        className="p-1.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] text-[#4A2B0F]/70 hover:text-[#4A2B0F] hover:bg-[#FDE68A] transition-colors cursor-pointer"
                        title="Sao chép đề bài"
                      >
                        {copiedId === prob.id ? (
                          <Check className="w-3.5 h-3.5 text-[#D97706]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Question Body */}
                  <div className="text-sm font-medium text-[#4A2B0F] leading-relaxed bg-[#FAF9F5] p-3.5 rounded-xl border border-[#EBE7D8]">
                    <LatexRenderer content={prob.question} />
                  </div>

                  {/* Hint & Formula Accordion */}
                  {isHintOpen && (
                    <div className="p-3.5 bg-[#FFFBEB] rounded-xl border border-[#FDE68A] text-xs text-[#92400E] space-y-2 animate-fadeIn">
                      <div className="flex items-center gap-1.5 font-bold text-[#B45309]">
                        <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
                        <span>Gợi ý phương pháp & Công thức áp dụng:</span>
                      </div>
                      <p className="leading-relaxed">{prob.hint}</p>
                      {prob.keyFormula && (
                        <div className="p-2 bg-[#FFF8DC]/80 rounded-lg border border-[#FDE68A]/60 font-semibold text-[#4A2B0F]">
                          <span>Công thức then chốt: </span><LatexRenderer content={prob.keyFormula} inline />
                        </div>
                      )}
                      {prob.stepGuide && prob.stepGuide.length > 0 && (
                        <div className="space-y-1 pt-1">
                          <span className="font-bold text-[11px] text-[#B45309] block">
                            Các bước suy luận gợi ý:
                          </span>
                          {prob.stepGuide.map((step, sIdx) => (
                            <div key={sIdx} className="text-xs text-[#4A2B0F] pl-2">
                              • <LatexRenderer content={step} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick Answer Accordion */}
                  {isAnswerOpen && (
                    <div className="p-3 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] text-xs text-[#065F46] space-y-1.5 animate-fadeIn">
                      <div className="flex items-center gap-1.5 font-bold text-[#047857]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đáp số tra cứu nhanh:</span>
                      </div>
                      <div className="font-bold text-sm text-[#065F46] pl-1">
                        <LatexRenderer content={prob.finalAnswer} />
                      </div>
                    </div>
                  )}

                  {/* Bottom Action Row */}
                  <div className="pt-2 border-t border-[#D4AF37]/60 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleHint(prob.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                          isHintOpen
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
                        <span>{isHintOpen ? 'Ẩn gợi ý' : '💡 Xem gợi ý & công thức'}</span>
                        {isHintOpen ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
                      </button>

                      <button
                        onClick={() => toggleAnswer(prob.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                          isAnswerOpen
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] hover:bg-[#ECFDF5]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>{isAnswerOpen ? 'Ẩn đáp số' : '🎯 Xem đáp số nhanh'}</span>
                        {isAnswerOpen ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectToSolve(prob.question)}
                      className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:scale-102"
                      title="Chuyển câu hỏi này sang trang Giải Toán để AI phân tích chi tiết từng bước"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Giải chi tiết với AI</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-8 text-center text-[#4A2B0F]/70 space-y-3">
              <Filter className="w-8 h-8 mx-auto text-[#4A2B0F]/30" />
              <p className="font-bold text-sm text-[#4A2B0F]">Không tìm thấy bài tập nào</p>
              <p className="text-xs text-[#6B3E11]">
                Hãy thử chọn bộ lọc mức độ khác hoặc xóa từ khóa tìm kiếm.
              </p>
              <button
                onClick={() => {
                  setSelectedLevelFilter('Tất cả');
                  setSearchKeyword('');
                }}
                className="px-3.5 py-1.5 bg-[#4A2B0F] text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Hiển thị tất cả 32 bài
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-[#FFF8DC] border-t border-[#D4AF37] flex items-center justify-between text-xs text-[#6B3E11]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D97706]" />
            <span>Mỗi bài tập đều có đáp số chuẩn và hỗ trợ gia sư AI giải thích từng bước.</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#4A2B0F] hover:bg-[#2B2D42] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
};
