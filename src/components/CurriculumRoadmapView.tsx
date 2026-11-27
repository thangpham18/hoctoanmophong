import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  CheckCircle,
  ArrowRight,
  Layers,
  Award,
  Filter,
  Search,
  HelpCircle,
  MousePointer,
  Flame,
  ChevronDown,
  X,
  CheckCircle2,
} from 'lucide-react';
import { CURRICULUM_TOPICS } from '../data/curriculumData';
import { CurriculumTopic, GradeLevel, KnowledgeLevel } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { TopicPracticeModal } from './TopicPracticeModal';

interface CurriculumRoadmapViewProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  onSelectProblemToSolve: (text: string, grade: GradeLevel) => void;
  onOpenGuide?: () => void;
}

export const CurriculumRoadmapView: React.FC<CurriculumRoadmapViewProps> = ({
  selectedGrade,
  setSelectedGrade,
  onSelectProblemToSolve,
  onOpenGuide,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [selectedLevel, setSelectedLevel] = useState<KnowledgeLevel>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPointerSpotlight, setShowPointerSpotlight] = useState(true);
  const [selectedPracticeTopic, setSelectedPracticeTopic] = useState<CurriculumTopic | null>(null);

  const categories = [
    'Tất cả',
    'Số học & Phép tính',
    'Hình học & Đo lường',
    'Toán có lời văn',
    'Đại số',
  ];

  const levels: { id: KnowledgeLevel; label: string; icon: string; badgeClass: string }[] = [
    { id: 'Tất cả', label: 'Tất cả mức độ', icon: '📚', badgeClass: 'bg-[#FFF8DC] text-[#4A2B0F] border-[#D4AF37]' },
    { id: 'Nhận biết', label: 'Cơ bản (Nhận biết)', icon: '🟢', badgeClass: 'bg-[#FDE68A] text-[#92400E] border-[#F59E0B]' },
    { id: 'Thông hiểu', label: 'Trung bình (Thông hiểu)', icon: '🔵', badgeClass: 'bg-[#E0E7FF] text-[#3730A3] border-[#C7D2FE]' },
    { id: 'Vận dụng', label: 'Khá (Vận dụng)', icon: '🟡', badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B] ring-2 ring-[#F59E0B]/30' },
    { id: 'Vận dụng cao', label: 'Giỏi (Vận dụng cao)', icon: '🔴', badgeClass: 'bg-[#FEE2E2] text-[#991B1B] border-[#F87171]' },
  ];

  const filteredTopics = CURRICULUM_TOPICS.filter((topic) => {
    const matchGrade = selectedGrade === topic.grade;
    const matchCategory = selectedCategory === 'Tất cả' || topic.category === selectedCategory;
    const matchLevel = selectedLevel === 'Tất cả' || topic.level === selectedLevel;
    const matchSearch =
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.sampleProblem.toLowerCase().includes(searchQuery.toLowerCase());

    return matchGrade && matchCategory && matchLevel && matchSearch;
  });

  const allGrades: GradeLevel[] = [
    'Lớp 1',
    'Lớp 2',
    'Lớp 3',
    'Lớp 4',
    'Lớp 5',
    'Lớp 6',
    'Lớp 7',
    'Lớp 8',
    'Lớp 9',
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#4A2B0F] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8DC]/10 text-[#FBBF24] text-xs font-semibold backdrop-blur-xs mb-3 border border-white/15">
              <BookOpen className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Khung Chương Trình Chuẩn GDPT 2018</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Lộ Trình Ôn Luyện Chuyên Sâu Từng Cấp Lớp
            </h1>
            <p className="text-sm sm:text-base text-[#FFF8DC]/85 mt-2 leading-relaxed opacity-90">
              Hệ thống hóa toàn bộ kiến thức trọng tâm từ Cơ bản đến Khá, Giỏi. Phân cấp rõ ràng chuẩn 4 mức độ đánh giá năng lực GDPT 2018.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
            {/* Spotlight Pointer Helper Button */}
            <button
              onClick={() => setShowPointerSpotlight(!showPointerSpotlight)}
              className="px-4 py-2.5 bg-[#FBBF24] hover:bg-[#E5BE7A] text-[#4A2B0F] rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all shadow-md cursor-pointer flex-shrink-0 animate-bounce"
            >
              <MousePointer className="w-4 h-4 text-[#4A2B0F]" />
              <span>{showPointerSpotlight ? 'Ẩn Con Trỏ Chỉ Dẫn' : '🖱️ Bấm Vào Đâu Để Ôn Khá?'}</span>
            </button>

            {onOpenGuide && (
              <button
                onClick={onOpenGuide}
                className="px-4 py-2.5 bg-[#FFF8DC]/15 hover:bg-[#FFF8DC]/25 text-[#FFF8DC] rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border border-white/20 shadow-xs cursor-pointer flex-shrink-0"
              >
                <HelpCircle className="w-4 h-4 text-[#D97706]" />
                <span>Cẩm nang toàn diện</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SPOTLIGHT BANNER: CON TRỎ CHUỘT CHỈ DẪN TRỰC QUAN */}
      {/* ========================================================================= */}
      {showPointerSpotlight && (
        <div className="bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FEF3C7] rounded-3xl p-5 sm:p-6 border-2 border-[#F59E0B] shadow-lg relative animate-in slide-in-from-top-4 duration-300">
          <button
            onClick={() => setShowPointerSpotlight(false)}
            className="absolute top-4 right-4 w-7 h-7 rounded-full bg-[#FFF8DC]/80 hover:bg-[#FFF8DC] text-[#78350F] flex items-center justify-center cursor-pointer shadow-xs border border-[#F59E0B]/30"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-[#92400E] font-extrabold text-sm mb-3">
            <span className="w-3 h-3 rounded-full bg-[#D97706] animate-ping" />
            <span>🖱️ HƯỚNG DẪN CON TRỎ CHUỘT: THAO TÁC ÔN LUYỆN KIẾN THỨC KHÁ & CƠ BẢN</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1 */}
            <div className="bg-[#FFF8DC] p-4 rounded-2xl border border-[#F59E0B]/40 shadow-xs space-y-2 relative">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#4A2B0F] text-white text-xs font-bold flex items-center justify-center">1</span>
                <span className="text-xs font-bold text-[#4A2B0F]">Chọn Khối Lớp Cần Ôn</span>
              </div>
              <p className="text-[11px] text-[#6B3E11]">
                Bấm vào các nút <strong>Lớp 1, Lớp 2 ... Lớp 9</strong> ở thanh bên dưới.
              </p>
              <div className="p-2 bg-[#FFF8DC] rounded-xl border border-[#D4AF37] flex items-center gap-2 text-[11px] text-[#92400E] font-semibold">
                <MousePointer className="w-3.5 h-3.5 text-[#92400E]" />
                <span>👉 Con trỏ chuột chỉ vào thanh [Lớp 1 ... Lớp 9]</span>
              </div>
            </div>

            {/* Step 2: Spotlight */}
            <div className="bg-[#FEF9E7] p-4 rounded-2xl border-2 border-[#D97706] shadow-sm space-y-2 relative ring-2 ring-[#F59E0B]/30">
              <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-[#D97706] text-white text-[9px] font-extrabold">
                QUAN TRỌNG NHẤT
              </span>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">2</span>
                <span className="text-xs font-bold text-[#92400E]">Bấm Nút "🟡 Khá (Vận dụng)"</span>
              </div>
              <p className="text-[11px] text-[#78350F] leading-relaxed">
                👉 <strong>Muốn ôn kiến thức Khá:</strong> Bấm vào nút màu vàng <strong>"🟡 Khá (Vận dụng)"</strong> ở thanh lọc mức độ bên dưới. AI sẽ hiển thị ngay các bài toán tư duy, toán chuyển động, toán tỉ số 2-3 bước.
              </p>
              <div className="p-2 bg-[#FFF8DC] rounded-xl border border-[#F59E0B] flex items-center gap-2 text-[11px] text-[#B45309] font-bold">
                <MousePointer className="w-4 h-4 text-[#D97706] animate-pulse" />
                <span>Bấm nút [🟡 Khá (Vận dụng)] ngay dưới đây!</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#FFF8DC] p-4 rounded-2xl border border-[#F59E0B]/40 shadow-xs space-y-2 relative">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">3</span>
                <span className="text-xs font-bold text-[#4A2B0F]">Bấm "Luyện tập 32 bài"</span>
              </div>
              <p className="text-[11px] text-[#6B3E11]">
                Bấm nút màu cam <strong>[📚 Luyện tập 32 bài]</strong> hoặc nhãn số lượng bài trên thẻ để mở danh sách 32 bài có phân loại cấp độ, gợi ý và đáp số.
              </p>
              <div className="p-2 bg-[#FEF3C7] rounded-xl border border-[#F59E0B] flex items-center gap-2 text-[11px] text-[#B45309] font-bold">
                <MousePointer className="w-3.5 h-3.5 text-[#D97706]" />
                <span>👉 Bấm nút [📚 Luyện tập 32 bài] ở dưới thẻ!</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grade Selector Tabs */}
      <div className="bg-[#FFF8DC] p-4 rounded-3xl border border-[#D4AF37] shadow-xs space-y-4">
        {/* 1. Chọn Cấp Lớp */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#4A2B0F] uppercase tracking-wider pl-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#D97706]" />
              <span>1. Chọn Cấp Lớp Ôn Luyện:</span>
            </span>
            <span className="text-[11px] text-[#6B3E11] font-medium">Đang chọn: <strong>{selectedGrade}</strong></span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {allGrades.map((g) => {
              const isSelected = selectedGrade === g;
              const isCap1 = ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'].includes(g);
              return (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(g)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#D97706] text-white shadow-sm scale-102 ring-2 ring-[#92400E]'
                      : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] hover:bg-[#FDE68A]/40'
                  }`}
                >
                  {g} <span className="text-[10px] opacity-75 font-normal">({isCap1 ? 'C1' : 'C2'})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. CHỌN MỨC ĐỘ NĂNG LỰC (Cơ bản / Trung bình / KHÁ / Giỏi) */}
        <div className="pt-3 border-t border-[#D4AF37] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#4A2B0F] uppercase tracking-wider pl-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span>2. Lọc Theo 4 Mức Độ Kiến Thức:</span>
            </span>
            <span className="text-[11px] text-[#92400E] font-bold">
              👉 Muốn ôn luyện kiến thức Khá: Bấm nút "Khá (Vận dụng)"
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {levels.map((lvl) => {
              const isSelected = selectedLevel === lvl.id;
              const isKha = lvl.id === 'Vận dụng';
              return (
                <button
                  key={lvl.id}
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    isSelected
                      ? `${lvl.badgeClass} shadow-sm scale-105 ring-2 ring-[#4A2B0F]`
                      : isKha
                      ? 'bg-[#FEF9E7] text-[#B45309] border-[#F59E0B] hover:bg-[#FEF3C7]'
                      : 'bg-[#FFF8DC] text-[#4A2B0F] border-[#D4AF37] hover:bg-[#FFF8DC]'
                  }`}
                >
                  <span>{lvl.icon}</span>
                  <span>{lvl.label}</span>
                  {isKha && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#F59E0B] text-white font-extrabold ml-1">
                      Khuyên dùng
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Category Filter & Search */}
        <div className="pt-3 border-t border-[#D4AF37] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[11px] font-bold text-[#4A2B0F]/70 mr-1 whitespace-nowrap">Chuyên đề:</span>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === c
                    ? 'bg-[#4A2B0F] text-white'
                    : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] hover:bg-[#FDE68A]/40'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#4A2B0F]/50 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài toán hoặc công thức..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F]"
            />
          </div>
        </div>
      </div>

      {/* Topic Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredTopics.length > 0 ? (
          filteredTopics.map((topic) => {
            const isKhaTopic = topic.level === 'Vận dụng';
            const isGioiTopic = topic.level === 'Vận dụng cao';
            const isCoBanTopic = topic.level === 'Nhận biết';
            return (
              <div
                key={topic.id}
                className={`bg-[#FFF8DC] rounded-3xl border p-5 shadow-xs transition-all flex flex-col justify-between ${
                  isKhaTopic
                    ? 'border-[#F59E0B]/50 hover:border-[#F59E0B] hover:shadow-md ring-1 ring-[#F59E0B]/20'
                    : isGioiTopic
                    ? 'border-[#F87171]/50 hover:border-[#DC2626] hover:shadow-md'
                    : 'border-[#D4AF37] hover:border-[#D97706] hover:shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]">
                        {topic.category}
                      </span>

                      {/* Level Badge */}
                      {topic.level && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            isKhaTopic
                              ? 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]'
                              : isGioiTopic
                              ? 'bg-[#FEE2E2] text-[#991B1B] border-[#F87171]'
                              : isCoBanTopic
                              ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                              : 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]'
                          }`}
                        >
                          {topic.level === 'Nhận biết' && '🟢 Cơ bản'}
                          {topic.level === 'Thông hiểu' && '🔵 Trung bình'}
                          {topic.level === 'Vận dụng' && '🟡 Mức Khá'}
                          {topic.level === 'Vận dụng cao' && '🔴 Mức Giỏi'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedPracticeTopic(topic)}
                      className="px-2.5 py-1 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#B45309] font-black text-xs border border-[#F59E0B]/50 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer hover:scale-105"
                      title={`Bấm vào đây để mở danh sách ${topic.practiceCount} bài luyện tập dạng này`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>{topic.practiceCount} bài luyện tập</span>
                      <span className="text-[10px] bg-[#D97706] text-white px-1.5 py-0.2 rounded-full font-extrabold uppercase">
                        Mở
                      </span>
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-[#4A2B0F]">{topic.title}</h3>

                  <p className="text-xs text-[#4A2B0F]/80 leading-relaxed">{topic.description}</p>

                  {/* Key Formulas */}
                  <div className="p-3 bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] space-y-1.5">
                    <span className="text-[11px] font-bold text-[#92400E] uppercase tracking-wider block">
                      Công thức & Quy tắc cần nhớ:
                    </span>
                    <div className="space-y-1">
                      {topic.keyFormulas.map((f, idx) => (
                        <div key={idx} className="text-xs font-semibold text-[#4A2B0F]">
                          <LatexRenderer content={f} inline={true} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sample Problem */}
                  <div
                    className={`p-3 rounded-2xl border ${
                      isKhaTopic
                        ? 'bg-[#FFFBEB] border-[#FDE68A]'
                        : 'bg-[#FEF3C7] border-[#FBBF24]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-[#DC2626] block">
                        📖 Dạng bài toán điển hình ({topic.level || 'Tổng hợp'}):
                      </span>
                      {isKhaTopic && (
                        <span className="text-[10px] text-[#B45309] font-bold">
                          ★ Dạng toán Khá
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#4A2B0F]/90">
                      <LatexRenderer content={topic.sampleProblem} />
                    </div>
                  </div>
                </div>

                {/* Actions: 2 Clear Buttons (Luyện tập 32 bài vs Giải bài mẫu với AI) */}
                <div className="pt-4 mt-3 border-t border-[#D4AF37] flex items-center justify-between gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedPracticeTopic(topic)}
                    className="px-3.5 py-2 bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] border-2 border-[#F59E0B] rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:scale-102"
                    title={`Mở danh sách ${topic.practiceCount} bài luyện tập có lời giải, gợi ý và đáp số`}
                  >
                    <BookOpen className="w-4 h-4 text-[#D97706]" />
                    <span>Luyện tập {topic.practiceCount} bài</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectProblemToSolve(topic.sampleProblem, topic.grade)}
                    className="px-3.5 py-2 bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:scale-102"
                    title="Giải chi tiết từng bước bài toán mẫu với AI"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Giải bài mẫu với AI</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-2 bg-[#FFF8DC] rounded-3xl border border-[#D4AF37] p-8 text-center text-[#4A2B0F]/70 space-y-3">
            <Layers className="w-10 h-10 mx-auto text-[#4A2B0F]/30" />
            <p className="font-bold text-sm text-[#4A2B0F]">Không tìm thấy chủ đề nào với bộ lọc này</p>
            <p className="text-xs text-[#6B3E11]">
              Bạn đang lọc mức <strong>{selectedLevel}</strong> ở <strong>{selectedGrade}</strong>. Hãy thử bấm chọn <strong>"Tất cả mức độ"</strong> hoặc chuyển cấp lớp khác.
            </p>
            <button
              onClick={() => {
                setSelectedLevel('Tất cả');
                setSelectedCategory('Tất cả');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#4A2B0F] text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-[#2B2D42]"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        )}
      </div>

      {/* Topic 32 Practice Problems Modal */}
      <TopicPracticeModal
        isOpen={!!selectedPracticeTopic}
        onClose={() => setSelectedPracticeTopic(null)}
        topic={selectedPracticeTopic}
        onSelectProblemToSolve={onSelectProblemToSolve}
      />
    </div>
  );
};
