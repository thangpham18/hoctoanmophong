import React, { useState } from 'react';
import {
  MousePointer,
  Sparkles,
  BookOpen,
  Brain,
  Timer,
  FileSpreadsheet,
  MessageSquare,
  History,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  Layers,
  ChevronRight,
  Info,
  Flame,
  Award,
  Download,
} from 'lucide-react';
import { GradeLevel, KnowledgeLevel } from '../types';

interface InteractivePointerGuideProps {
  initialTopic?: 'curriculum' | 'homework' | 'solver' | 'quiz' | 'report' | 'teacher' | 'history';
  onNavigateToTab?: (tab: 'solver' | 'curriculum' | 'homework' | 'quiz' | 'report' | 'teacher' | 'history') => void;
  onClose?: () => void;
}

export const InteractivePointerGuide: React.FC<InteractivePointerGuideProps> = ({
  initialTopic = 'curriculum',
  onNavigateToTab,
  onClose,
}) => {
  const [activeTopic, setActiveTopic] = useState<
    'curriculum' | 'homework' | 'solver' | 'quiz' | 'report' | 'teacher' | 'history'
  >(initialTopic);
  const [activeStep, setActiveStep] = useState<number>(2); // Default to Step 2 ("Ôn kiến thức Khá") if in curriculum
  const [simulatedGrade, setSimulatedGrade] = useState<string>('Lớp 5');
  const [simulatedLevel, setSimulatedLevel] = useState<string>('Vận dụng');

  const topicsList = [
    {
      id: 'homework' as const,
      name: 'Tạo BTVN & Xuất PDF A4',
      badge: 'Mới & HOT',
      icon: FileSpreadsheet,
      color: 'bg-[#DC2626]',
      textColor: 'text-[#DC2626]',
      description: 'Chỉ dẫn nhập tên học sinh, chọn trình độ (Giỏi/Khá/TB/Cơ bản) và bấm tải file PDF BTVN.',
    },
    {
      id: 'curriculum' as const,
      name: 'Lộ Trình Ôn Luyện (Khung GDPT 2018)',
      badge: 'Trọng tâm',
      icon: BookOpen,
      color: 'bg-[#2563EB]',
      textColor: 'text-[#1D4ED8]',
      description: 'Chỉ dẫn bấm chọn Lớp & bấm vào đâu để ôn luyện kiến thức Khá (Vận dụng) / Giỏi.',
    },
    {
      id: 'solver' as const,
      name: 'Giải Toán Đa Phương Thức',
      badge: 'AI Solver',
      icon: Brain,
      color: 'bg-[#1D4ED8]',
      textColor: 'text-[#1D4ED8]',
      description: 'Chỉ dẫn bấm chụp ảnh, chọn bộ sách, bấm giải toán, hỏi Gia sư & xuất PDF.',
    },
    {
      id: 'quiz' as const,
      name: 'Đánh Giá Năng Lực & Thi Thử',
      badge: 'Bấm giờ',
      icon: Timer,
      color: 'bg-[#DC2626]',
      textColor: 'text-[#DC2626]',
      description: 'Chỉ dẫn chọn đề thi 15p/45p, bấm chọn đáp án A/B/C/D và xem phân tích lỗi sai.',
    },
    {
      id: 'report' as const,
      name: 'Báo Cáo Phụ Huynh & In Ấn',
      badge: 'Báo cáo',
      icon: FileSpreadsheet,
      color: 'bg-[#0F172A]',
      textColor: 'text-[#0F172A]',
      description: 'Chỉ dẫn bấm tạo báo cáo năng lực AI và bấm nút xuất bản PDF in ấn A4.',
    },
    {
      id: 'teacher' as const,
      name: 'Góc Trao Đổi Giáo Viên',
      badge: 'Hỏi đáp',
      icon: MessageSquare,
      color: 'bg-[#F59E0B]',
      textColor: 'text-[#B8860B]',
      description: 'Chỉ dẫn bấm chọn Thầy/Cô, nhập câu hỏi khó và gửi nhận xét sư phạm.',
    },
    {
      id: 'history' as const,
      name: 'Lịch Sử Bài Học & Yêu Thích',
      badge: 'Tra cứu',
      icon: History,
      color: 'bg-[#334155]',
      textColor: 'text-[#334155]',
      description: 'Chỉ dẫn tìm kiếm đề bài đã giải, bấm ngôi sao ⭐ yêu thích và tải lại PDF.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0F172A] to-[#2B2D42] text-white rounded-3xl p-5 sm:p-7 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-[#2563EB]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8FAFC]/10 text-[#F59E0B] text-xs font-bold backdrop-blur-xs mb-2.5 border border-white/15">
              <MousePointer className="w-3.5 h-3.5 text-[#F59E0B] animate-bounce" />
              <span>Chỉ Dẫn Trực Quan • Hình Ảnh Con Trỏ Chuột Hướng Dẫn Thao Tác</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight">
              Bấm Vào Đâu Để Làm Gì? Hướng Dẫn Từng Thao Tác Trực Quan
            </h2>
            <p className="text-xs sm:text-sm text-[#F8FAFC]/85 mt-1.5 leading-relaxed">
              Mô phỏng hình ảnh con trỏ chuột <span className="inline-block animate-pulse">🖱️</span> chỉ chính xác nút bấm, vị trí bộ lọc cấp độ kiến thức (Cơ bản, Khá, Giỏi) và các bước thực hiện.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            {onNavigateToTab && (
              <button
                onClick={() => onNavigateToTab(activeTopic)}
                className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>Thực hành ngay trên ứng dụng</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feature Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {topicsList.map((t) => {
          const Icon = t.icon;
          const isSelected = activeTopic === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setActiveTopic(t.id);
                setActiveStep(t.id === 'curriculum' ? 2 : 1);
              }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2.5 transition-all whitespace-nowrap cursor-pointer border ${
                isSelected
                  ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-md scale-102'
                  : 'bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                  isSelected ? 'bg-[#2563EB] text-white' : `${t.color} text-white`
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span>{t.name}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 0. MÔ PHỎNG CON TRỎ CHUỘT: TẠO BTVN & XUẤT PDF A4 */}
      {/* ========================================================================= */}
      {activeTopic === 'homework' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-[#CBD5E1] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-ping" />
                Các bước thực hiện Tạo BTVN & Xuất PDF theo từng học sinh:
              </span>
              <span className="text-xs text-[#2563EB] font-bold">Bấm vào từng bước bên dưới để xem vị trí con trỏ chuột</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => setActiveStep(1)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 1
                    ? 'bg-[#DBEAFE] border-[#2563EB] ring-2 ring-[#2563EB]/40 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">Nhập Tên Học Sinh</div>
                  <div className="text-xs text-[#334155]">Gõ tên & lớp hoặc chọn mẫu</div>
                </div>
              </button>

              <button
                onClick={() => setActiveStep(2)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 2
                    ? 'bg-[#EFF6FF] border-[#F59E0B] ring-2 ring-[#F59E0B]/40 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 animate-pulse">
                  2
                </span>
                <div>
                  <div className="text-xs font-bold text-[#1D4ED8]">Chọn Trình Độ Học Lực</div>
                  <div className="text-xs text-[#0F172A]">Giỏi / Khá / TB / Cơ bản</div>
                </div>
              </button>

              <button
                onClick={() => setActiveStep(3)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 3
                    ? 'bg-[#DBEAFE]/60 border-[#2563EB] ring-2 ring-[#2563EB]/30 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  3
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">Tạo Đề Với AI</div>
                  <div className="text-xs text-[#334155]">Bấm nút xanh tạo BTVN</div>
                </div>
              </button>

              <button
                onClick={() => setActiveStep(4)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 4
                    ? 'bg-[#FDE8E8] border-[#F98080] ring-2 ring-[#F98080]/30 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#DC2626] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 animate-bounce">
                  4
                </span>
                <div>
                  <div className="text-xs font-bold text-[#DC2626]">Tải File PDF BTVN</div>
                  <div className="text-xs text-[#C81E1E]">Xuất PDF A4 gửi học sinh</div>
                </div>
              </button>
            </div>
          </div>

          {/* Interactive Screen Simulation with Mouse Pointer */}
          <div className="bg-[#F8FAFC] p-6 rounded-3xl border-2 border-[#2563EB] shadow-lg relative overflow-hidden space-y-4">
            {/* Pointer Floating Badge */}
            <div className="p-3 bg-[#0F172A] text-white rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <MousePointer className="w-4 h-4 text-[#F59E0B] animate-bounce" />
                <span className="font-bold">
                  {activeStep === 1 && '🖱️ Bước 1: Con trỏ chuột bấm vào ô "Họ và tên học sinh" để nhập tên'}
                  {activeStep === 2 && '🖱️ Bước 2: Con trỏ chuột bấm chọn thẻ "Trình độ: Giỏi / Khá / TB / Cơ bản"'}
                  {activeStep === 3 && '🖱️ Bước 3: Con trỏ chuột bấm nút xanh "Tạo Đề BTVN Với AI"'}
                  {activeStep === 4 && '🖱️ Bước 4: Con trỏ chuột bấm nút cam "Tải File PDF BTVN" để tải file A4'}
                </span>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-bold">
                Mô phỏng trực quan
              </span>
            </div>

            {/* Simulated UI Area */}
            <div className="bg-[#F8FAFC] p-4 sm:p-6 rounded-2xl border border-[#CBD5E1] space-y-4 relative">
              {/* Form Row 1 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Họ và tên học sinh:
                  </label>
                  <div
                    className={`p-2.5 rounded-xl border bg-[#F8FAFC] text-xs font-bold text-[#0F172A] flex items-center justify-between ${
                      activeStep === 1 ? 'border-2 border-[#DC2626] ring-4 ring-[#DC2626]/20' : 'border-[#CBD5E1]'
                    }`}
                  >
                    <span>Nguyễn Bảo An (hoặc tên học sinh của bạn)</span>
                    {activeStep === 1 && (
                      <span className="text-xs px-2 py-0.5 bg-[#DC2626] text-white rounded-md font-bold">
                        👈 Gõ tại đây
                      </span>
                    )}
                  </div>

                  {activeStep === 1 && (
                    <div className="absolute -bottom-8 right-6 z-20 flex items-center gap-1.5 bg-[#DC2626] text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg animate-bounce">
                      <MousePointer className="w-4 h-4 rotate-12" />
                      <span>BẤM VÀO ĐÂY ĐỂ NHẬP TÊN</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Lớp & Trường:</label>
                  <div className="p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#0F172A]">
                    Lớp 5A1 • Trường Tiểu học Chu Văn An
                  </div>
                </div>
              </div>

              {/* Form Row 2: Proficiency Level Cards */}
              <div className="space-y-2 relative">
                <label className="block text-xs font-extrabold text-[#0F172A]">
                  Trình độ học lực của học sinh (Bấm chọn mức độ):
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 bg-[#DEF7EC] border border-[#31C48D] rounded-xl text-center">
                    <div className="text-xs font-black text-[#03543F]">🟢 Cơ bản</div>
                    <div className="text-xs text-gray-600">Củng cố gốc</div>
                  </div>
                  <div className="p-2.5 bg-[#EBF5FF] border border-[#76A9FA] rounded-xl text-center">
                    <div className="text-xs font-black text-[#1E429F]">🔵 Trung bình</div>
                    <div className="text-xs text-gray-600">Chuẩn SGK</div>
                  </div>
                  <div className="p-2.5 bg-[#EFF6FF] border border-[#F59E0B] rounded-xl text-center">
                    <div className="text-xs font-black text-[#1D4ED8]">🟡 Khá</div>
                    <div className="text-xs text-gray-600">Vận dụng tốt</div>
                  </div>
                  <div
                    className={`p-2.5 bg-[#FDE8E8] rounded-xl text-center relative ${
                      activeStep === 2 ? 'border-2 border-[#C81E1E] ring-4 ring-red-300' : 'border border-[#F98080]'
                    }`}
                  >
                    <div className="text-xs font-black text-[#C81E1E]">🔴 Giỏi / Nâng cao</div>
                    <div className="text-xs text-gray-600">Thi HSG & Chuyên</div>

                    {activeStep === 2 && (
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap flex items-center gap-1 bg-[#C81E1E] text-white text-xs font-black px-2.5 py-1 rounded-xl shadow-lg animate-bounce">
                        <MousePointer className="w-3.5 h-3.5" />
                        <span>BẤM CHỌN MỨC ĐỘ NÀY</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#CBD5E1]">
                <div className="relative">
                  <div
                    className={`px-5 py-3 rounded-2xl text-white font-extrabold text-xs flex items-center gap-2 shadow-md ${
                      activeStep === 3
                        ? 'bg-[#2563EB] ring-4 ring-[#2563EB]/40 scale-102'
                        : 'bg-[#2563EB] opacity-90'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Tạo Đề BTVN Với AI</span>
                  </div>

                  {activeStep === 3 && (
                    <div className="absolute -top-9 left-4 z-20 flex items-center gap-1.5 bg-[#0F172A] text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg animate-bounce">
                      <MousePointer className="w-4 h-4 text-[#2563EB]" />
                      <span>BẤM VÀO ĐÂY ĐỂ AI TẠO ĐỀ</span>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <div
                    className={`px-5 py-3 rounded-2xl text-white font-black text-xs flex items-center gap-2 shadow-md ${
                      activeStep === 4
                        ? 'bg-[#DC2626] ring-4 ring-[#DC2626]/40 scale-105'
                        : 'bg-[#DC2626]'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải File PDF BTVN</span>
                  </div>

                  {activeStep === 4 && (
                    <div className="absolute -top-9 right-2 z-20 flex items-center gap-1.5 bg-[#C81E1E] text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg animate-bounce">
                      <MousePointer className="w-4 h-4 text-white" />
                      <span>BẤM VÀO ĐÂY ĐỂ TẢI FILE PDF GỬI HỌC SINH</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. MÔ PHỎNG CON TRỎ CHUỘT: LỘ TRÌNH ÔN LUYỆN (Khung GDPT 2018) */}
      {/* ========================================================================= */}
      {activeTopic === 'curriculum' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Action Step Bar */}
          <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-[#CBD5E1] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-ping" />
                Các bước thực hiện trong Lộ Trình Ôn Luyện:
              </span>
              <span className="text-xs text-[#2563EB] font-bold">Bấm vào từng bước để xem con trỏ chuột chỉ dẫn</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <button
                onClick={() => setActiveStep(1)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 1
                    ? 'bg-[#DBEAFE]/60 border-[#2563EB] ring-2 ring-[#2563EB]/30 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">Bấm Chọn Lớp</div>
                  <div className="text-xs text-[#334155]">Từ Lớp 1 đến Lớp 9</div>
                </div>
              </button>

              <button
                onClick={() => setActiveStep(2)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 2
                    ? 'bg-[#EFF6FF] border-[#F59E0B] ring-2 ring-[#F59E0B]/40 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 animate-pulse">
                  2
                </span>
                <div>
                  <div className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1">
                    <span>Ôn Kiến Thức Khá</span>
                    <span className="text-xs px-1.5 py-0.2 rounded-full bg-[#F59E0B] text-white font-bold">
                      Hỏi nhiều nhất
                    </span>
                  </div>
                  <div className="text-xs text-[#0F172A]">Bấm nút "🟡 Vận dụng (Khá)"</div>
                </div>
              </button>

              <button
                onClick={() => setActiveStep(3)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 3
                    ? 'bg-[#DBEAFE]/60 border-[#2563EB] ring-2 ring-[#2563EB]/30 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  3
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">Lọc Theo Chuyên Đề</div>
                  <div className="text-xs text-[#334155]">Số học, Hình học, Đại số</div>
                </div>
              </button>

              <button
                onClick={() => setActiveStep(4)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  activeStep === 4
                    ? 'bg-[#DBEAFE]/60 border-[#2563EB] ring-2 ring-[#2563EB]/30 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  4
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">Bấm "Giải ngay với AI"</div>
                  <div className="text-xs text-[#334155]">Xem lời giải từng bước</div>
                </div>
              </button>
            </div>
          </div>

          {/* Interactive Screen Simulation with Cursor Callouts */}
          <div className="bg-[#FAF9F0] p-4 sm:p-6 rounded-3xl border-2 border-[#2563EB]/40 shadow-lg space-y-6 relative overflow-hidden">
            {/* Mock Window Topbar */}
            <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#DC2626]" />
                  <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                  <div className="w-3 h-3 rounded-full bg-[#2563EB]" />
                </div>
                <span className="text-xs font-bold text-[#0F172A]/80 ml-2">
                  Mô phỏng Giao diện: Lộ Trình Ôn Luyện
                </span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-lg bg-[#2563EB]/15 text-[#1D4ED8] font-bold">
                🎯 Vùng tương tác mô phỏng
              </span>
            </div>

            {/* SIMULATED ELEMENT 1: DẢI CHỌN LỚP */}
            <div
              className={`p-3 rounded-2xl border transition-all relative ${
                activeStep === 1
                  ? 'bg-[#F8FAFC] border-[#2563EB] ring-4 ring-[#2563EB]/20 shadow-md'
                  : 'bg-[#F8FAFC]/70 border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-xs font-bold text-[#0F172A]/70 uppercase tracking-wider pl-1 whitespace-nowrap">
                  Chọn Lớp:
                </span>
                <div className="flex gap-1.5">
                  {['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'].map((g) => {
                    const isSelected = simulatedGrade === g;
                    return (
                      <button
                        key={g}
                        onClick={() => {
                          setSimulatedGrade(g);
                          setActiveStep(1);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer relative ${
                          isSelected
                            ? 'bg-[#2563EB] text-white shadow-xs scale-105 ring-2 ring-[#1D4ED8]'
                            : 'bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] hover:bg-[#DBEAFE]/50'
                        }`}
                      >
                        {g}
                        {g === 'Lớp 5' && activeStep === 1 && (
                          <span className="absolute -top-2 -right-2 flex h-4 w-4">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#DC2626] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-4 w-4 bg-[#DC2626] text-xs font-extrabold text-white items-center justify-center">
                              ✓
                            </span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CURSOR CALLOUT 1 */}
              {activeStep === 1 && (
                <div className="mt-3 p-3 bg-[#DBEAFE] rounded-xl border border-[#2563EB] flex items-center gap-3 animate-in slide-in-from-top-2 duration-200">
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#0F172A] text-white flex items-center justify-center shadow-md">
                      <MousePointer className="w-5 h-5 text-[#F59E0B] transform -rotate-45 animate-pulse" />
                    </div>
                  </div>
                  <div className="text-xs text-[#0F172A] space-y-0.5">
                    <div className="font-extrabold text-[#1D4ED8] flex items-center gap-1">
                      <span>👉 BƯỚC 1: BẤM VÀO THANH CHỌN LỚP (Lớp 1 - 9)</span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      Bấm vào khối lớp bạn muốn ôn luyện (Ví dụ: <strong>Lớp 5</strong>). Toàn bộ cây kiến thức, công thức chuẩn SGK mới và bài toán điển hình của lớp đó sẽ hiển thị ngay bên dưới.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* SIMULATED ELEMENT 2: BỘ LỌC MỨC ĐỘ NĂNG LỰC (KIẾN THỨC KHÁ / GIỎI) */}
            <div
              className={`p-4 rounded-2xl border transition-all relative ${
                activeStep === 2
                  ? 'bg-[#FEF9E7] border-[#F59E0B] ring-4 ring-[#F59E0B]/30 shadow-lg'
                  : 'bg-[#F8FAFC]/80 border-[#CBD5E1]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                    Lọc Theo Mức Độ Năng Lực Kiến Thức:
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#F59E0B] text-white font-bold">
                    Khung GDPT 2018
                  </span>
                </div>
              </div>

              {/* 4 Mức độ kiến thức: Nhận biết, Thông hiểu, Vận dụng (Khá), Vận dụng cao (Giỏi) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {/* 1. Nhận biết */}
                <button
                  onClick={() => {
                    setSimulatedLevel('Nhận biết');
                    setActiveStep(2);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    simulatedLevel === 'Nhận biết'
                      ? 'bg-[#F8FAFC] border-[#2563EB] ring-2 ring-[#2563EB] shadow-xs'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1">
                    <span>🟢 Nhận Biết</span>
                  </div>
                  <div className="text-xs text-[#334155]">Cơ bản, nhận dạng công thức</div>
                </button>

                {/* 2. Thông hiểu */}
                <button
                  onClick={() => {
                    setSimulatedLevel('Thông hiểu');
                    setActiveStep(2);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    simulatedLevel === 'Thông hiểu'
                      ? 'bg-[#F8FAFC] border-[#0F172A] ring-2 ring-[#0F172A] shadow-xs'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#0F172A] flex items-center gap-1">
                    <span>🔵 Thông Hiểu</span>
                  </div>
                  <div className="text-xs text-[#334155]">Trung bình, tính toán 1 bước</div>
                </button>

                {/* 3. VẬN DỤNG (KIẾN THỨC KHÁ) - SPOTLIGHT */}
                <button
                  onClick={() => {
                    setSimulatedLevel('Vận dụng');
                    setActiveStep(2);
                  }}
                  className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer relative ${
                    simulatedLevel === 'Vận dụng'
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-4 ring-[#F59E0B]/50 shadow-md scale-102'
                      : 'bg-[#FEF9E7] border-[#F59E0B] hover:bg-[#EFF6FF]'
                  }`}
                >
                  {/* Glowing Indicator */}
                  <span className="absolute -top-3 -right-2 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-xs font-extrabold shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F8FAFC] animate-ping" />
                    BẤM VÀO ĐÂY
                  </span>

                  <div className="text-xs font-extrabold text-[#1D4ED8] flex items-center gap-1">
                    <span>🟡 Vận Dụng (Khá)</span>
                  </div>
                  <div className="text-xs text-[#0F172A] font-semibold">
                    Toán tư duy, lời văn 2-3 bước
                  </div>
                </button>

                {/* 4. Vận dụng cao (Giỏi) */}
                <button
                  onClick={() => {
                    setSimulatedLevel('Vận dụng cao');
                    setActiveStep(2);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    simulatedLevel === 'Vận dụng cao'
                      ? 'bg-[#FEE2E2] border-[#DC2626] ring-2 ring-[#DC2626] shadow-xs'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#DC2626] flex items-center gap-1">
                    <span>🔴 Vận Dụng Cao (Giỏi)</span>
                  </div>
                  <div className="text-xs text-[#7F1D1D]">Nâng cao, cực trị, thi HSG</div>
                </button>
              </div>

              {/* CURSOR CALLOUT 2: CHI TIẾT ÔN KIẾN THỨC KHÁ */}
              <div className="mt-4 p-4 bg-gradient-to-r from-[#EFF6FF] to-[#FFFBEB] rounded-2xl border-2 border-[#F59E0B] shadow-md relative">
                <div className="flex items-start gap-3.5">
                  {/* Animated Mouse Cursor Icon */}
                  <div className="relative flex-shrink-0 pt-1">
                    <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-lg transform -rotate-12 animate-bounce">
                      <MousePointer className="w-6 h-6 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#DC2626] text-white text-xs font-extrabold flex items-center justify-center border-2 border-white">
                      2
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#0F172A]">
                    <div className="font-extrabold text-sm text-[#1D4ED8] flex items-center gap-2">
                      <span>🎯 MUỐN ÔN LUYỆN KIẾN THỨC KHÁ: BẤM VÀO NÚT "🟡 VẬN DỤNG (KHÁ)"</span>
                    </div>
                    <p className="leading-relaxed text-[#0F172A]">
                      Khi bạn bấm vào nút <strong>"🟡 Vận Dụng (Khá)"</strong>, hệ thống sẽ tự động lọc ra các chuyên đề trọng tâm dành cho học sinh mức Khá như:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div className="bg-[#F8FAFC]/80 p-2 rounded-lg border border-[#F59E0B]/40 text-xs font-medium text-[#1D4ED8]">
                        ✓ <strong>Toán chuyển động đều:</strong> 2 xe ngược chiều, cùng chiều, xuôi dòng.
                      </div>
                      <div className="bg-[#F8FAFC]/80 p-2 rounded-lg border border-[#F59E0B]/40 text-xs font-medium text-[#1D4ED8]">
                        ✓ <strong>Toán tìm 2 số:</strong> Tổng - Hiệu, Tổng - Tỉ số, Rút về đơn vị.
                      </div>
                      <div className="bg-[#F8FAFC]/80 p-2 rounded-lg border border-[#F59E0B]/40 text-xs font-medium text-[#1D4ED8]">
                        ✓ <strong>Hình học tư duy:</strong> Diện tích hình thang, hình tròn, thể tích hộp.
                      </div>
                      <div className="bg-[#F8FAFC]/80 p-2 rounded-lg border border-[#F59E0B]/40 text-xs font-medium text-[#1D4ED8]">
                        ✓ <strong>Đại số THCS:</strong> Tỉ lệ thức, 7 Hằng đẳng thức, Tam giác đồng dạng.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SIMULATED ELEMENT 3 & 4: THẺ BÀI TẬP VÀ NÚT "GIẢI NGAY VỚI AI" */}
            <div className="bg-[#F8FAFC] rounded-2xl border border-[#CBD5E1] p-4 sm:p-5 shadow-xs space-y-3 relative">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#DBEAFE]">
                    🟡 Mức độ: Vận dụng (Khá)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DBEAFE] text-[#1D4ED8]">
                    Toán có lời văn - Chuyển động đều
                  </span>
                </div>
                <span className="text-xs text-[#0F172A]/60 font-medium">32 bài luyện tập</span>
              </div>

              <h4 className="text-sm sm:text-base font-bold text-[#0F172A]">
                Toán Chuyển động đều (Vận tốc, Quãng đường, Thời gian)
              </h4>
              <p className="text-xs text-[#334155]">
                Hai xe chuyển động ngược chiều từ A và B, chuyển động xuôi dòng và ngược dòng của thuyền trên sông.
              </p>

              {/* Sample Problem Box */}
              <div className="p-3 bg-[#EFF6FF] rounded-xl border border-[#F59E0B] text-xs text-[#0F172A]">
                <strong className="text-[#DC2626] block mb-1">📖 Dạng bài toán điển hình mức Khá:</strong>
                "Một ô tô đi từ A lúc 7 giờ 30 phút và đến B lúc 10 giờ 15 phút với vận tốc 48 km/giờ. Dọc đường ô tô nghỉ 15 phút. Tính độ dài quãng đường AB."
              </div>

              {/* SIMULATED BUTTON: "GIẢI NGAY VỚI AI" */}
              <div className="pt-3 border-t border-[#CBD5E1] flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[#2563EB] text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Chuẩn GDPT 2018</span>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setActiveStep(4)}
                    className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-md transition-all cursor-pointer ring-4 ring-[#2563EB]/30"
                  >
                    <span>🚀 Giải ngay với AI</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Cursor pointing to this button */}
                  {activeStep === 4 && (
                    <div className="absolute -top-12 -left-8 bg-[#0F172A] text-white px-3 py-1 rounded-xl text-xs font-bold shadow-xl border border-white/20 flex items-center gap-1.5 whitespace-nowrap animate-bounce z-20">
                      <MousePointer className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>👉 BƯỚC 4: BẤM VÀO ĐÂY ĐỂ GIẢI BÀI</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. MÔ PHỎNG CON TRỎ CHUỘT: GIẢI TOÁN ĐA PHƯƠNG THỨC (Solver) */}
      {/* ========================================================================= */}
      {activeTopic === 'solver' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#F8FAFC] p-5 rounded-3xl border border-[#CBD5E1] shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <Brain className="w-5 h-5 text-[#2563EB]" />
              <span>Chỉ Dẫn Con Trỏ Chuột: 4 Vị Trí Thao Tác Trong Mục Giải Toán</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Chọn Chế Độ Nhập */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3 relative">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Bấm Chọn Chế Độ Nhập Đề Bài</h4>
                </div>
                <div className="flex gap-2">
                  <div className="p-2 rounded-xl bg-[#F8FAFC] border-2 border-[#2563EB] text-xs font-bold text-[#1D4ED8] flex-1 text-center shadow-xs">
                    📸 Chụp Ảnh Đề Toán
                  </div>
                  <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-medium text-[#334155] flex-1 text-center">
                    📄 Tải File Word/PDF
                  </div>
                  <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-medium text-[#334155] flex-1 text-center">
                    ⌨️ Gõ Đề Bài
                  </div>
                </div>
                <div className="p-2.5 bg-[#DBEAFE] rounded-xl border border-[#F59E0B] text-xs text-[#0F172A] flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-[#1D4ED8] flex-shrink-0 animate-pulse" />
                  <span><strong>Con trỏ chuột chỉ:</strong> Bấm vào tab <strong>Chụp ảnh</strong> để tải ảnh viết tay hoặc ảnh sách bài tập.</span>
                </div>
              </div>

              {/* Card 2: Chọn Bộ Sách & Khối Lớp */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Chọn Bộ Sách & Khối Lớp</h4>
                </div>
                <div className="flex gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#0F172A]">
                    Lớp: Lớp 5 ▼
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border-2 border-[#2563EB] text-xs font-bold text-[#1D4ED8]">
                    Sách: Kết nối tri thức ▼
                  </div>
                </div>
                <div className="p-2.5 bg-[#DBEAFE] rounded-xl border border-[#F59E0B] text-xs text-[#0F172A] flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-[#1D4ED8] flex-shrink-0 animate-pulse" />
                  <span><strong>Con trỏ chuột chỉ:</strong> Bấm menu thả xuống để AI áp dụng thuật ngữ đúng bộ SGK đang học.</span>
                </div>
              </div>

              {/* Card 3: Bấm Nút Giải Toán */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Bấm Nút "🚀 Giải Toán Ngay"</h4>
                </div>
                <div className="p-3 bg-[#2563EB] text-white rounded-xl text-center font-bold text-xs shadow-sm flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>🚀 Giải Toán Ngay (+50 XP)</span>
                </div>
                <div className="p-2.5 bg-[#DBEAFE] rounded-xl border border-[#F59E0B] text-xs text-[#0F172A] flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-[#1D4ED8] flex-shrink-0 animate-pulse" />
                  <span><strong>Con trỏ chuột chỉ:</strong> Bấm nút màu xanh to nhất này để AI bắt đầu nhận diện và giải từng bước.</span>
                </div>
              </div>

              {/* Card 4: Hỏi Gia Sư & Xuất PDF */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center">
                    4
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Bấm "Hỏi Gia Sư" hoặc "Xuất PDF"</h4>
                </div>
                <div className="flex gap-2">
                  <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#2563EB] text-xs font-bold text-[#1D4ED8] flex-1 text-center">
                    💬 Hỏi Gia Sư bước này
                  </div>
                  <div className="p-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold flex-1 text-center">
                    📥 Xuất PDF A4
                  </div>
                </div>
                <div className="p-2.5 bg-[#DBEAFE] rounded-xl border border-[#F59E0B] text-xs text-[#0F172A] flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-[#1D4ED8] flex-shrink-0 animate-pulse" />
                  <span><strong>Con trỏ chuột chỉ:</strong> Bấm hỏi gia sư nếu có bước chưa hiểu, hoặc bấm xuất PDF để lưu vào máy.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MÔ PHỎNG CON TRỎ CHUỘT: ĐÁNH GIÁ NĂNG LỰC & THI THỬ (Quiz) */}
      {/* ========================================================================= */}
      {activeTopic === 'quiz' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#F8FAFC] p-5 rounded-3xl border border-[#CBD5E1] shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <Timer className="w-5 h-5 text-[#DC2626]" />
              <span>Chỉ Dẫn Con Trỏ Chuột: Cách Làm Bài Thi & Nhận Điểm Tức Thì</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Bước 1 */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Chọn Đề Thi Theo Cấp Lớp</h4>
                </div>
                <p className="text-xs text-[#334155]">
                  Bấm chọn đề <strong>10 câu trắc nghiệm</strong> bấm giờ (15 phút) hoặc đề ôn tập giữa kỳ/cuối kỳ.
                </p>
                <div className="p-2 bg-[#FEE2E2] text-[#DC2626] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút "Tạo Đề Thi Mới"</span>
                </div>
              </div>

              {/* Bước 2 */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Bấm Chọn Đáp Án A, B, C, D</h4>
                </div>
                <p className="text-xs text-[#334155]">
                  Đọc kỹ đề bài, tính nháp và bấm trực tiếp vào ô tròn của phương án bạn cho là đúng.
                </p>
                <div className="p-2 bg-[#FEE2E2] text-[#DC2626] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm vào ô [A] [B] [C] [D]</span>
                </div>
              </div>

              {/* Bước 3 */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <h4 className="text-xs font-bold text-[#0F172A]">Bấm Nộp Bài & Xem Phân Tích</h4>
                </div>
                <p className="text-xs text-[#334155]">
                  Bấm nút <strong>"Nộp Bài Thi"</strong>. Hệ thống chấm điểm ngay và chỉ ra vì sao câu sai lại sai.
                </p>
                <div className="p-2 bg-[#FEE2E2] text-[#DC2626] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút đỏ "Nộp Bài"</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. MÔ PHỎNG CON TRỎ CHUỘT: BÁO CÁO PHỤ HUYNH (Report) */}
      {/* ========================================================================= */}
      {activeTopic === 'report' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#F8FAFC] p-5 rounded-3xl border border-[#CBD5E1] shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#0F172A]" />
              <span>Chỉ Dẫn Con Trỏ Chuột: Cách Tạo & Xuất Báo Cáo Phụ Huynh</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">1</span>
                  <span>Chọn Kỳ Đánh Giá</span>
                </div>
                <p className="text-xs text-[#334155]">Bấm chọn <em>Báo cáo tuần</em> hoặc <em>Báo cáo tháng</em> để tổng hợp dữ liệu học tập.</p>
                <div className="p-2 bg-[#DBEAFE] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm menu chọn thời gian</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">2</span>
                  <span>Bấm "Tạo Báo Cáo AI"</span>
                </div>
                <p className="text-xs text-[#334155]">AI sẽ đối chiếu kết quả các bài giải và bài thi với chuẩn GDPT 2018 để đưa ra nhận xét.</p>
                <div className="p-2 bg-[#DBEAFE] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút "Tạo Báo Cáo Mới"</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">3</span>
                  <span>Bấm "Xuất Báo Cáo PDF"</span>
                </div>
                <p className="text-xs text-[#334155]">Tải về file PDF định dạng chuẩn A4 có đóng dấu nhận xét để gửi cho gia đình hoặc giáo viên.</p>
                <div className="p-2 bg-[#DBEAFE] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút "In Báo Cáo / Xuất PDF"</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MÔ PHỎNG CON TRỎ CHUỘT: GÓC TRAO ĐỔI GIÁO VIÊN */}
      {/* ========================================================================= */}
      {activeTopic === 'teacher' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#F8FAFC] p-5 rounded-3xl border border-[#CBD5E1] shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#B8860B]" />
              <span>Chỉ Dẫn Con Trỏ Chuột: Cách Hỏi Bài & Nhận Hướng Dẫn Sư Phạm</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-[#B8860B] text-xs font-bold flex items-center justify-center">1</span>
                  <span>Chọn Thầy/Cô Phụ Trách</span>
                </div>
                <p className="text-xs text-[#334155]">Bấm vào danh sách thầy cô bên trái (Ví dụ: Thầy Nguyễn Minh, Cô Hoàng Lan).</p>
                <div className="p-2 bg-[#EFF6FF] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm chọn thẻ Giáo viên</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-[#B8860B] text-xs font-bold flex items-center justify-center">2</span>
                  <span>Nhập Đề Toán / Câu Hỏi</span>
                </div>
                <p className="text-xs text-[#334155]">Gõ nội dung bài toán khó hoặc bấm vào các câu hỏi gợi ý nhanh có sẵn.</p>
                <div className="p-2 bg-[#EFF6FF] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm vào khung chat & gõ nội dung</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-[#B8860B] text-xs font-bold flex items-center justify-center">3</span>
                  <span>Bấm Nút "Gửi Câu Hỏi"</span>
                </div>
                <p className="text-xs text-[#334155]">Bấm nút gửi để nhận phản hồi phân tích chi tiết, gợi ý phương pháp giải từ thầy cô.</p>
                <div className="p-2 bg-[#EFF6FF] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút Gửi tin nhắn</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. MÔ PHỎNG CON TRỎ CHUỘT: LỊCH SỬ BÀI HỌC (History) */}
      {/* ========================================================================= */}
      {activeTopic === 'history' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#F8FAFC] p-5 rounded-3xl border border-[#CBD5E1] shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <History className="w-5 h-5 text-[#334155]" />
              <span>Chỉ Dẫn Con Trỏ Chuột: Cách Tìm Bài Cũ & Lưu Đề Hay Để Ôn Thi</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#334155] text-white text-xs font-bold flex items-center justify-center">1</span>
                  <span>Gõ Ô Tìm Kiếm</span>
                </div>
                <p className="text-xs text-[#334155]">Gõ từ khóa như <em>"chuyển động"</em>, <em>"phân số"</em> hoặc <em>"hình thang"</em>.</p>
                <div className="p-2 bg-[#DBEAFE] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm vào thanh tìm kiếm</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#334155] text-white text-xs font-bold flex items-center justify-center">2</span>
                  <span>Bấm Ngôi Sao ⭐ Yêu Thích</span>
                </div>
                <p className="text-xs text-[#334155]">Đánh dấu bài toán hay để lọc riêng xem lại trước các kỳ thi học kỳ.</p>
                <div className="p-2 bg-[#EFF6FF] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút ngôi sao ⭐ trên thẻ bài</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#334155] text-white text-xs font-bold flex items-center justify-center">3</span>
                  <span>Bấm Nút Tải Nhanh PDF</span>
                </div>
                <p className="text-xs text-[#334155]">Tải lại file bài giải bất cứ lúc nào mà không cần nhập lại đề bài.</p>
                <div className="p-2 bg-[#DBEAFE] text-[#1D4ED8] rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Bấm nút biểu tượng Tải PDF</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
