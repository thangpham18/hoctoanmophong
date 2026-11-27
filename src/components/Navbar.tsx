import React from 'react';
import {
  Compass,
  Search,
  Sparkles,
  HelpCircle,
  Star,
  Calculator,
  Car,
  Shapes,
  Percent,
} from 'lucide-react';
import { GradeLevel, StudentProfile } from '../types';

export type VisualCategory = 'all' | 'so-hoc' | 'loi-van' | 'hinh-hoc' | 'ti-so';

interface NavbarProps {
  selectedGrade: GradeLevel | 'ALL';
  setSelectedGrade: (grade: GradeLevel | 'ALL') => void;
  studentProfile: StudentProfile;
  onOpenGamification: () => void;
  onOpenGuide: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: VisualCategory;
  setActiveCategory: (cat: VisualCategory) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedGrade,
  setSelectedGrade,
  studentProfile,
  onOpenGamification,
  onOpenGuide,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
}) => {
  const elementaryGrades: { id: GradeLevel | 'ALL'; label: string }[] = [
    { id: 'ALL', label: 'Tất cả khối lớp' },
    { id: 'Lớp 1', label: 'Lớp 1' },
    { id: 'Lớp 2', label: 'Lớp 2' },
    { id: 'Lớp 3', label: 'Lớp 3' },
    { id: 'Lớp 4', label: 'Lớp 4' },
    { id: 'Lớp 5', label: 'Lớp 5' },
  ];

  const categories: { id: VisualCategory; label: string; icon: React.ComponentType<{ className?: string }>; count: number }[] = [
    { id: 'all', label: 'Tất Cả Chuyên Đề', icon: Sparkles, count: 27 },
    { id: 'so-hoc', label: 'Số Học & Phép Tính', icon: Calculator, count: 10 },
    { id: 'loi-van', label: 'Toán Có Lời Văn', icon: Car, count: 8 },
    { id: 'hinh-hoc', label: 'Hình Học & Đo Lường', icon: Shapes, count: 5 },
    { id: 'ti-so', label: 'Tỉ Số & Biểu Đồ', icon: Percent, count: 4 },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
        {/* Top Main Bar */}
        <div className="flex items-center justify-between gap-3">
          {/* Brand & Mascot */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <div className="relative group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0284C7] p-0.5 shadow-md flex items-center justify-center text-white ring-2 ring-blue-100">
                <Compass className="w-6 h-6 sm:w-7 sm:h-7 animate-spin-slow" />
              </div>
              <span className="absolute -bottom-1 -right-1 text-xs">⭐</span>
            </div>

            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-base sm:text-xl md:text-2xl font-black tracking-tight text-[#0F172A] flex items-center gap-1.5">
                  <span>TOÁN TRỰC QUAN</span>
                  <span className="text-[#2563EB]">TIỂU HỌC</span>
                </h1>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wide bg-blue-50 text-[#1D4ED8] border border-blue-200">
                  Lớp 1 - 5
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5 mt-0.5">
                <span>Thầy Thắng Math</span>
                <span className="text-slate-400">·</span>
                <span className="font-bold text-[#F97316]">Hotline: 0977.603.603</span>
              </p>
            </div>
          </div>

          {/* Quick Search on Desktop */}
          <div className="hidden md:flex flex-1 max-w-md relative mx-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm chuyên đề: Chuyển động, Phân số, Cây, Tuổi..."
              className="w-full bg-[#F8FAFC] text-[#0F172A] placeholder-slate-400 text-sm font-semibold px-3.5 py-2 pl-9 rounded-xl border border-slate-200 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 transition-all shadow-2xs"
            />
            <Search className="w-4 h-4 text-[#2563EB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Action Badges & Gamification Button */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Gamification / Star Progress Button (Warm Orange & Amber) */}
            <button
              onClick={onOpenGamification}
              className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-[#F59E0B]/60 text-[#0F172A] font-black text-xs sm:text-sm shadow-2xs flex items-center gap-2 transition-all cursor-pointer group hover:scale-[1.02]"
              title="Xem huy hiệu & phần thưởng sao của em"
            >
              <span className="text-lg sm:text-xl group-hover:rotate-12 transition-transform">
                {studentProfile.avatar || '🦁'}
              </span>
              <div className="flex flex-col text-left leading-tight">
                <span className="text-xs text-[#EA580C] font-bold">Cấp {studentProfile.level}</span>
                <span className="text-xs sm:text-sm font-black text-[#D97706] flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B] inline" />
                  {studentProfile.totalXp} Sao
                </span>
              </div>
            </button>

            {/* Guide Button for Kids & Parents */}
            <button
              onClick={onOpenGuide}
              className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[#0F172A] font-bold text-xs sm:text-sm shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Cẩm nang hướng dẫn học sinh & phụ huynh"
            >
              <HelpCircle className="w-4 h-4 text-[#2563EB]" />
              <span className="hidden sm:inline">Hướng dẫn</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Filters (< 768px): 2-column selector + search so sticky header stays super compact */}
        <div className="md:hidden mt-2 pt-2 border-t border-slate-100 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value as GradeLevel | 'ALL')}
                aria-label="Chọn khối lớp"
                className="w-full px-2.5 py-1.5 rounded-xl bg-blue-50/90 text-[#1D4ED8] border border-blue-200 font-black text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {elementaryGrades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.id === 'ALL' ? '🏫 Tất cả khối lớp (1-5)' : `🏫 Khối: ${g.label}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value as VisualCategory)}
                aria-label="Chọn danh mục chuyên đề"
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#0F172A] text-white border border-slate-800 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    📚 {cat.label} ({cat.count})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Filter Rows (>= 768px): Separate Grade Row & Category Row with flex-wrap so buttons never clip or overlap */}
        <div className="hidden md:block mt-2.5 pt-2.5 border-t border-slate-100 space-y-2">
          {/* Row 1: Grade selection pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-black uppercase text-[#1D4ED8] shrink-0 mr-1">
              Khối Lớp:
            </span>
            {elementaryGrades.map((g) => {
              const isSelected = selectedGrade === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGrade(g.id)}
                  className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white shadow-xs ring-2 ring-blue-300'
                      : 'bg-[#F8FAFC] hover:bg-blue-50 text-[#0F172A] border border-slate-200'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>

          {/* Row 2: Category Explorer Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-black uppercase text-slate-600 shrink-0 mr-1">
              Danh Mục:
            </span>
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-[#F8FAFC] hover:bg-blue-50 text-slate-700 border border-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#F59E0B]' : 'text-[#2563EB]'}`} />
                  <span>{cat.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-xs font-extrabold ${
                      isSelected ? 'bg-white/20 text-amber-300' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
