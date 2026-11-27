import React, { useState } from 'react';
import {
  History,
  Bookmark,
  BookmarkCheck,
  Search,
  Trash2,
  ExternalLink,
  BookOpen,
  Calendar,
  Layers,
  Sparkles,
  Download,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import { MathSolution, GradeLevel } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { exportMathSolutionToPdf } from '../utils/pdfExport';

interface HistoryViewProps {
  historyList: MathSolution[];
  onSelectSolution: (solution: MathSolution) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearAllHistory: () => void;
  onOpenGuide?: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  historyList,
  onSelectSolution,
  onToggleFavorite,
  onDeleteHistoryItem,
  onClearAllHistory,
  onOpenGuide,
}) => {
  const [filterGrade, setFilterGrade] = useState<string>('Tất cả');
  const [filterOnlyFavorites, setFilterOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleExportItemPdf = async (e: React.MouseEvent, item: MathSolution) => {
    e.stopPropagation();
    if (exportingId) return;
    setExportingId(item.id || 'current');
    try {
      await exportMathSolutionToPdf(item);
    } catch (err) {
      console.error('Export PDF error:', err);
    } finally {
      setExportingId(null);
    }
  };

  const filtered = historyList.filter((item) => {
    const matchGrade = filterGrade === 'Tất cả' || item.gradeLevel === filterGrade;
    const matchFav = !filterOnlyFavorites || item.isFavorite;
    const matchSearch =
      item.problemTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.recognizedProblemText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.topic.toLowerCase().includes(searchQuery.toLowerCase());

    return matchGrade && matchFav && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#4A2B0F] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8DC]/10 text-[#FBBF24] text-xs font-semibold backdrop-blur-xs mb-3 border border-white/15">
              <History className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Lưu Trữ Bài Học</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Lịch Sử Bài Toán Đã Giải & Mục Yêu Thích
            </h1>
            <p className="text-sm sm:text-base text-[#FFF8DC]/85 mt-2 leading-relaxed opacity-90">
              Dễ dàng tra cứu lại các dạng toán đã ôn luyện, lưu trữ đề bài hay để ôn tập trước kỳ thi định kỳ.
            </p>
          </div>

          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="self-start md:self-center px-4 py-2.5 bg-[#FFF8DC]/15 hover:bg-[#FFF8DC]/25 text-[#FFF8DC] rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border border-white/20 shadow-xs cursor-pointer flex-shrink-0"
            >
              <HelpCircle className="w-4 h-4 text-[#D97706]" />
              <span>Hướng dẫn tra cứu</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-[#FFF8DC] p-4 rounded-2xl border border-[#D4AF37] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#4A2B0F]/50 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm bài toán, chủ đề..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F]"
            />
          </div>

          {/* Grade filter */}
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="px-3 py-1.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-semibold text-[#4A2B0F] focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          >
            <option value="Tất cả">Tất cả các lớp</option>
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

          {/* Favorite filter toggle */}
          <button
            type="button"
            onClick={() => setFilterOnlyFavorites(!filterOnlyFavorites)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              filterOnlyFavorites
                ? 'bg-[#FBBF24]/30 text-[#8C6228] border border-[#FBBF24] font-bold'
                : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] hover:bg-[#FDE68A]/40'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${filterOnlyFavorites ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
            <span>Chỉ bài yêu thích ({historyList.filter((h) => h.isFavorite).length})</span>
          </button>
        </div>

        {historyList.length > 0 && (
          <button
            type="button"
            onClick={onClearAllHistory}
            className="text-xs text-[#DC2626] hover:text-[#B91C1C] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa toàn bộ lịch sử</span>
          </button>
        )}
      </div>

      {/* History Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-5 shadow-xs hover:border-[#D97706] hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]">
                      {item.gradeLevel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97706]/15 text-[#78350F] border border-[#D97706]/30">
                      {item.topic}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => item.id && onToggleFavorite(item.id)}
                      className="p-1.5 rounded-lg hover:bg-[#FFF8DC] text-[#4A2B0F]/40 hover:text-[#DC2626] transition-colors cursor-pointer"
                      title="Đánh dấu bài yêu thích"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          item.isFavorite ? 'fill-[#DC2626] text-[#DC2626]' : ''
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => item.id && onDeleteHistoryItem(item.id)}
                      className="p-1.5 rounded-lg hover:bg-[#FFF8DC] text-[#4A2B0F]/40 hover:text-[#DC2626] transition-colors cursor-pointer"
                      title="Xóa bài này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-sm text-[#4A2B0F] line-clamp-1">
                  {item.problemTitle}
                </h3>

                <div className="text-xs text-[#4A2B0F]/80 line-clamp-2 leading-relaxed">
                  <LatexRenderer content={item.recognizedProblemText} />
                </div>

                <div className="p-2.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] text-xs text-[#4A2B0F] font-medium">
                  <span className="font-bold text-[#D97706]">Phương pháp: </span>
                  <span>{item.methodName}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#D4AF37] flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#4A2B0F]/50">
                  {item.steps.length} bước giải chi tiết
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exportingId === item.id}
                    onClick={(e) => handleExportItemPdf(e, item)}
                    className="p-1.5 px-2 bg-[#FFF8DC] hover:bg-[#FDE68A] border border-[#D4AF37] text-[#4A2B0F] rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    title="Tải về file PDF"
                  >
                    {exportingId === item.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97706]" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-[#92400E]" />
                    )}
                    <span className="hidden sm:inline">PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectSolution(item)}
                    className="px-3 py-1.5 bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <span>Mở xem</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-8 text-center text-[#4A2B0F]/70">
            <History className="w-10 h-10 mx-auto text-[#4A2B0F]/30 mb-2" />
            <p className="font-semibold text-sm text-[#4A2B0F]">Chưa có bài giải nào trong lịch sử</p>
            <p className="text-xs mt-1">Khi em giải bài toán tại trang Giải Toán AI, bài sẽ tự động lưu vào đây.</p>
          </div>
        )}
      </div>
    </div>
  );
};
