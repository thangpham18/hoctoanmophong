import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  X,
  Compass,
  BookOpen,
  GraduationCap,
  FileText,
  Library,
  FileCheck,
  Brain,
  Timer,
  ChevronRight,
  Calculator,
  ArrowRight,
  TrendingUp,
  Tag,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { GradeLevel } from '../types';
import { VisualMathTopicId } from './VisualMathLearningView';
import {
  GLOBAL_SEARCH_ITEMS,
  GlobalSearchResult,
  SearchCategory,
} from '../data/globalSearchData';
import { LatexRenderer } from './LatexRenderer';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (
    targetTab:
      | 'solver'
      | 'visual-math'
      | 'knowledge'
      | 'curriculum'
      | 'quiz'
      | 'report'
      | 'teacher'
      | 'history'
      | 'homework'
      | 'exam-gen'
      | 'lesson-plan',
    options?: {
      visualTopicId?: VisualMathTopicId;
      targetGrade?: GradeLevel;
      problemText?: string;
    }
  ) => void;
  initialQuery?: string;
}

// Utility: Normalize Vietnamese text for flexible search (diacritic-agnostic)
const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
};

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Sync initial query when opened
  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery || '');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    }
  }, [isOpen, initialQuery]);

  // Filter items based on query & category
  const filteredResults = useMemo(() => {
    const rawQuery = query.trim();
    const normQuery = normalizeText(rawQuery);

    return GLOBAL_SEARCH_ITEMS.filter((item) => {
      // Category filter
      if (activeCategory !== 'all') {
        if (activeCategory === 'visual-math' && item.category !== 'visual-math') return false;
        if (activeCategory === 'tool' && item.category !== 'tool') return false;
        if (activeCategory === 'formula' && item.category !== 'formula') return false;
        if (activeCategory === 'exam-lesson' && item.category !== 'exam-lesson') return false;
      }

      if (!normQuery) return true;

      // Search match in title, subtitle, description, tags, keywords
      const titleMatch = normalizeText(item.title).includes(normQuery);
      const subMatch = normalizeText(item.subtitle).includes(normQuery);
      const descMatch = normalizeText(item.description).includes(normQuery);
      const tagMatch = item.tags.some((t) => normalizeText(t).includes(normQuery));
      const keywordMatch = item.keywords.some((k) => normalizeText(k).includes(normQuery));
      const gradeMatch = item.grade && normalizeText(item.grade).includes(normQuery);

      return titleMatch || subMatch || descMatch || tagMatch || keywordMatch || gradeMatch;
    });
  }, [query, activeCategory]);

  // Reset selectedIndex when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1 < filteredResults.length ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredResults[selectedIndex]) {
          handleSelectResult(filteredResults[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex]);

  // Scroll selected item into view smoothly
  useEffect(() => {
    if (!resultsContainerRef.current) return;
    const selectedEl = resultsContainerRef.current.querySelector(
      `[data-result-index="${selectedIndex}"]`
    );
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const handleSelectResult = (item: GlobalSearchResult) => {
    onNavigate(item.targetTab, {
      visualTopicId: item.visualTopicId,
      targetGrade: item.targetGrade,
    });
    onClose();
  };

  const popularQueries = [
    { label: 'Phương pháp khử', query: 'khử' },
    { label: 'Toán chuyển động', query: 'chuyển động' },
    { label: 'Dấu hiệu chia hết', query: 'chia hết' },
    { label: 'Bài toán tính tuổi', query: 'tính tuổi' },
    { label: 'Trung bình cộng', query: 'trung bình cộng' },
    { label: 'Dãy phân số có quy luật', query: 'dãy phân số' },
    { label: 'Tạo đề thi vào 6', query: 'đề thi' },
    { label: 'Giáo án đổi số', query: 'giáo án' },
    { label: 'Hình học 3D', query: 'hình hộp' },
  ];

  const getCategoryIcon = (category: SearchCategory) => {
    switch (category) {
      case 'visual-math':
        return <Compass className="w-4 h-4 text-amber-500" />;
      case 'tool':
        return <Brain className="w-4 h-4 text-blue-500" />;
      case 'formula':
        return <Calculator className="w-4 h-4 text-emerald-500" />;
      case 'exam-lesson':
        return <GraduationCap className="w-4 h-4 text-rose-500" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 sm:pt-16 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Modal Container */}
      <div
        className="w-full max-w-3xl bg-[#FFFDF7] rounded-3xl border-2 border-[#D4AF37] shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Search Input Bar */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#4A2B0F] via-[#6B3E11] to-[#4A2B0F] text-[#FFF8DC] border-b border-[#D4AF37]/40 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D97706] flex items-center justify-center text-white shrink-0 shadow-md">
              <Search className="w-5 h-5 animate-pulse" />
            </div>

            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm kiếm mọi thứ: Toán khử, Chuyển động, Chia hết, Tính tuổi, Đề thi, Công thức..."
                className="w-full bg-white/10 hover:bg-white/15 focus:bg-white text-white focus:text-[#4A2B0F] placeholder-amber-200/70 focus:placeholder-slate-400 text-sm sm:text-base font-semibold px-4 py-2.5 rounded-xl border border-white/20 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/40 transition-all"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-1 rounded-full hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
              title="Đóng (ESC)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-3 scrollbar-none">
            {[
              { id: 'all', label: 'Tất Cả' },
              { id: 'visual-math', label: '🎯 Học Trực Quan (26 Dạng)' },
              { id: 'formula', label: '📐 Công Thức & Quy Tắc' },
              { id: 'exam-lesson', label: '📝 Đề Thi & Giáo Án' },
              { id: 'tool', label: '⚡ Công Cụ & Tính Năng' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as SearchCategory)}
                className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#FDE68A] text-[#4A2B0F] shadow-xs ring-1 ring-[#D97706]'
                    : 'bg-black/25 text-amber-100/90 hover:bg-white/15'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Suggestions (if no query or at start) */}
        {!query && (
          <div className="px-4 py-2.5 bg-[#FEF3C7]/60 border-b border-[#D4AF37]/30 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="font-extrabold text-[#92400E] shrink-0 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#D97706]" /> Gợi ý tìm nhanh:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
              {popularQueries.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setQuery(item.query)}
                  className="px-2.5 py-0.5 rounded-lg bg-white border border-[#D4AF37]/50 text-[#4A2B0F] hover:bg-[#FDE68A] font-semibold text-[11px] whitespace-nowrap shadow-2xs transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results List */}
        <div
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 divide-y divide-amber-100/80"
        >
          {filteredResults.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-[#92400E] mx-auto flex items-center justify-center">
                <Search className="w-7 h-7 text-[#D97706]" />
              </div>
              <p className="text-base font-bold text-[#4A2B0F]">
                Không tìm thấy kết quả phù hợp cho "{query}"
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Hãy thử tìm theo các từ khóa như: <strong>khử</strong>, <strong>chuyển động</strong>, <strong>chia hết</strong>, <strong>tính tuổi</strong>, <strong>phân số</strong>, <strong>đề thi</strong> hoặc bấm vào các thẻ danh mục ở trên.
              </p>
            </div>
          ) : (
            filteredResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  data-result-index={idx}
                  onClick={() => handleSelectResult(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`pt-2 first:pt-0 p-3 sm:p-3.5 rounded-2xl transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#FEF3C7] border-[#D97706] shadow-sm ring-1 ring-[#D97706]/50'
                      : 'bg-white border-slate-100 hover:border-amber-300 hover:bg-[#FFFDF7]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {/* Icon */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs mt-0.5 ${
                          item.category === 'visual-math'
                            ? 'bg-amber-500 text-white'
                            : item.category === 'formula'
                            ? 'bg-emerald-600 text-white'
                            : item.category === 'exam-lesson'
                            ? 'bg-rose-600 text-white'
                            : item.category === 'tool'
                            ? 'bg-blue-600 text-white'
                            : 'bg-purple-600 text-white'
                        }`}
                      >
                        {getCategoryIcon(item.category)}
                      </div>

                      {/* Info */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-[#4A2B0F] leading-tight">
                            {item.title}
                          </span>
                          {item.grade && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]/50">
                              {item.grade}
                            </span>
                          )}
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {item.categoryLabel}
                          </span>
                          {item.badge && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#DC2626] text-white">
                              {item.badge}
                            </span>
                          )}
                        </div>

                        <p className="text-xs font-semibold text-[#92400E] leading-snug">
                          {item.subtitle}
                        </p>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {item.description}
                        </p>

                        {/* LaTeX Formula preview if present */}
                        {item.formulaLatex && (
                          <div className="mt-1.5 p-2 rounded-xl bg-amber-50/80 border border-amber-200 text-xs inline-block">
                            <LatexRenderer latex={item.formulaLatex} />
                          </div>
                        )}

                        {/* Tags preview */}
                        {item.tags.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-1">
                            {item.tags.slice(0, 4).map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="text-[10px] font-medium text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200"
                              >
                                #{tag}
                              </span>
                            ))}
                            {item.tags.length > 4 && (
                              <span className="text-[10px] text-slate-400 font-medium">
                                +{item.tags.length - 4}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex items-center gap-1 shrink-0 self-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectResult(item);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer ${
                          isSelected
                            ? 'bg-[#D97706] text-white hover:bg-[#B45309]'
                            : 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
                        }`}
                      >
                        <span>{item.actionText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="px-4 py-2.5 bg-[#FFF8DC] border-t border-[#D4AF37]/40 flex items-center justify-between text-xs text-[#4A2B0F]/70">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 shadow-2xs text-[10px] font-bold">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 shadow-2xs text-[10px] font-bold">
                ↓
              </kbd>{' '}
              để chuyển
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 shadow-2xs text-[10px] font-bold">
                Enter
              </kbd>{' '}
              để mở
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 shadow-2xs text-[10px] font-bold">
                ESC
              </kbd>{' '}
              để đóng
            </span>
          </div>

          <div className="font-bold text-[#92400E] text-[11px]">
            Tìm thấy {filteredResults.length} kết quả
          </div>
        </div>
      </div>
    </div>
  );
};
