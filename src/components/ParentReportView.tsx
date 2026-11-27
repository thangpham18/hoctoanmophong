import React, { useState, useRef } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Sparkles,
  Award,
  CheckCircle2,
  TrendingUp,
  Flame,
  Calendar,
  User,
  HeartHandshake,
  Lightbulb,
  Download,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import { StudentProfile, ParentReport, MathSolution, QuizResult } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { exportElementToPdf, sanitizeFileName } from '../utils/pdfExport';
import { safeFetchJson } from '../utils/apiClient';

interface ParentReportViewProps {
  studentProfile: StudentProfile;
  historyList: MathSolution[];
  quizResults: QuizResult[];
  onOpenGuide?: () => void;
}

export const ParentReportView: React.FC<ParentReportViewProps> = ({
  studentProfile,
  historyList,
  quizResults,
  onOpenGuide,
}) => {
  const [reportPeriod, setReportPeriod] = useState('Báo cáo tuần (Tháng 8)');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfStatus, setPdfStatus] = useState<string | null>(null);
  const [showPdfSuccess, setShowPdfSuccess] = useState(false);
  const reportCardRef = useRef<HTMLDivElement>(null);
  const [reportData, setReportData] = useState<ParentReport>({
    reportTitle: 'BÁO CÁO TIẾN ĐỘ HỌC TOÁN ĐỊNH KỲ - HỆ THỐNG MATHAI',
    studentName: studentProfile.name,
    period: 'Báo cáo Tuần 3 - Tháng 8/2026',
    overallEvaluation: `${studentProfile.name} thể hiện tinh thần tự giác rất cao trong việc tự luyện tập và giải các bài toán có lời văn và hình học. Khả năng tư duy logic và trình bày các bước giải toán theo phương pháp sư phạm tiến bộ rõ rệt.`,
    strengths: [
      'Nắm vững phương pháp biểu diễn sơ đồ đoạn thẳng trong các bài toán Tổng - Tỉ và Hiệu - Tỉ.',
      'Khả năng đọc hiểu đề bài và phân tích dữ kiện cho biết - cần tìm rất chặt chẽ.',
      'Tích cực tương tác và đặt câu hỏi cho Gia Sư AI khi gặp các bước giải mới.',
    ],
    areasForImprovement: [
      'Cần rèn luyện thêm kỹ năng đổi đơn vị đo đại lượng (km/h, m/s, dm², m³) để tránh sai sót nhỏ.',
      'Tăng cường tự làm lại các bài toán tương tự sau khi xem lời giải mẫu.',
    ],
    studyHabitScore: '9.4 / 10',
    moetCompetencyLevel: 'Mức Hoàn Thành Xuất Sắc (Khung Năng Lực Toán Học GDPT 2018)',
    recommendationsForParents: [
      'Khích lệ con duy trì chuỗi học tập 15-20 phút mỗi ngày vào khung giờ cố định.',
      'Khi con giải xong, bố mẹ có thể yêu cầu con thuyết trình lại miệng 1 bước giải để tăng cường phản xạ diễn đạt toán học.',
      'Dành lời khen ngợi cho sự kiên trì của con thay vì chỉ chú trọng vào điểm số cuối cùng.',
    ],
    customRoadmapNextMonth: [
      {
        week: 'Tuần 1',
        focusTopic: 'Ôn tập phân số và phép tính phân số nâng cao',
        goal: 'Đạt độ chính xác 90% các bài toán tìm phân số của một số',
      },
      {
        week: 'Tuần 2',
        focusTopic: 'Diện tích hình thang và chu vi diện tích hình tròn',
        goal: 'Thành thạo công thức và giải toán thực tế',
      },
      {
        week: 'Tuần 3',
        focusTopic: 'Toán chuyển động đều ngược chiều & cùng chiều',
        goal: 'Vận dụng linh hoạt công thức tổng và hiệu vận tốc',
      },
      {
        week: 'Tuần 4',
        focusTopic: 'Kiểm tra đánh giá tổng hợp tháng',
        goal: 'Hoàn thành bài test 15 phút với điểm số trên 85/100',
      },
    ],
    generatedAt: new Date().toLocaleDateString('vi-VN'),
  });

  const avgAccuracy = quizResults.length > 0
    ? Math.round(quizResults.reduce((acc, q) => acc + q.accuracy, 0) / quizResults.length)
    : 92;

  const handleGenerateAiReport = async () => {
    setIsGenerating(true);
    try {
      const data = await safeFetchJson('/api/gemini/generate-parent-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfile,
          stats: {
            totalXp: studentProfile.totalXp,
            streakDays: studentProfile.streakDays,
            problemsSolved: historyList.length,
            accuracy: avgAccuracy,
          },
          historySummary: historyList.map((h) => h.topic),
          period: reportPeriod,
        }),
      });

      if (data && data.success && data.report) {
        setReportData({
          ...data.report,
          generatedAt: new Date().toLocaleDateString('vi-VN'),
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPdf = async () => {
    if (!reportCardRef.current) return;
    setIsExportingPdf(true);
    setPdfStatus('Đang chuẩn bị trang in...');
    try {
      const fileName = `MathAI_BaoCaoPhuHuynh_${sanitizeFileName(studentProfile.name)}_${Date.now()}`;
      await exportElementToPdf(reportCardRef.current, fileName, (status) => setPdfStatus(status));
      setShowPdfSuccess(true);
      setTimeout(() => setShowPdfSuccess(false), 3000);
    } catch (err) {
      console.error('PDF export failed:', err);
      try {
        window.print();
      } catch (printErr) {
        console.error('Print fallback failed:', printErr);
      }
    } finally {
      setIsExportingPdf(false);
      setPdfStatus(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#4A2B0F] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden no-print">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8DC]/10 text-[#FBBF24] text-xs font-semibold backdrop-blur-xs mb-3 border border-white/15">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Kênh Thông Tin Phụ Huynh & Theo Dõi Tiến Bộ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Báo Cáo Kết Quả Học Tập Định Kỳ Cho Phụ Huynh
            </h1>
            <p className="text-sm sm:text-base text-[#FFF8DC]/85 mt-2 leading-relaxed opacity-90">
              Tổng hợp dữ liệu học tập trực quan, phân tích năng lực toán học theo chuẩn GDPT 2018 và đưa ra khuyến nghị đồng hành phù hợp nhất cho gia đình.
            </p>
          </div>

          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="self-start md:self-center px-4 py-2.5 bg-[#FFF8DC]/15 hover:bg-[#FFF8DC]/25 text-[#FFF8DC] rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border border-white/20 shadow-xs cursor-pointer flex-shrink-0"
            >
              <HelpCircle className="w-4 h-4 text-[#D97706]" />
              <span>Hướng dẫn báo cáo</span>
            </button>
          )}
        </div>
      </div>

      {/* Control Bar (No Print) */}
      <div className="bg-[#FFF8DC] p-4 rounded-2xl border border-[#D4AF37] shadow-xs flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-[#4A2B0F]">Kỳ báo cáo:</label>
          <select
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value)}
            className="px-3 py-1.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs font-semibold text-[#4A2B0F] focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          >
            <option value="Báo cáo Tuần 3 - Tháng 8/2026">Báo cáo Tuần 3 - Tháng 8/2026</option>
            <option value="Báo cáo Tháng 8/2026">Báo cáo Tháng 8/2026</option>
            <option value="Báo cáo Giữa Học Kỳ I">Báo cáo Giữa Học Kỳ I</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerateAiReport}
            className="px-4 py-2 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGenerating ? 'AI đang cập nhật...' : 'Cập nhật phân tích AI mới nhất'}</span>
          </button>

          <button
            type="button"
            disabled={isExportingPdf}
            onClick={handleExportPdf}
            className="px-4 py-2 bg-[#4A2B0F] hover:bg-[#2F3146] disabled:opacity-75 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{pdfStatus || 'Đang tạo PDF...'}</span>
              </>
            ) : showPdfSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Đã tải PDF!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Xuất File PDF (.pdf)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Printable Formal Parent Report Card */}
      <div
        ref={reportCardRef}
        className="bg-[#FFF8DC] rounded-3xl border border-[#D4AF37] p-6 sm:p-[20mm] shadow-sm space-y-8 print:border-none print:shadow-none print:p-0"
      >
        {/* Report Official Header */}
        <div className="border-b-2 border-[#D97706] pb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-extrabold text-2xl text-[#4A2B0F]">MATHAI VIỆT NAM</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]">
                EDUCATION REPORT
              </span>
            </div>
            <p className="text-xs text-[#4A2B0F]/60 font-medium">
              Hệ thống Giải toán Thông minh & Đánh giá Năng lực Phổ thông
            </p>
          </div>

          <div className="text-right text-xs text-[#4A2B0F]/70 space-y-0.5">
            <p className="font-bold text-[#4A2B0F]">Mã học sinh: #MATH-{studentProfile.id.toUpperCase()}</p>
            <p>Ngày lập: {reportData.generatedAt}</p>
            <p className="text-[#D97706] font-semibold">{reportData.period}</p>
          </div>
        </div>

        {/* Student Profile & Key Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[#FFF8DC] border border-[#D4AF37] break-inside-avoid">
            <span className="text-[11px] font-bold text-[#92400E] uppercase tracking-wider block mb-1">
              Học sinh
            </span>
            <span className="text-base font-extrabold text-[#4A2B0F] block">
              {studentProfile.name}
            </span>
            <span className="text-xs text-[#4A2B0F]/75 font-medium">
              {studentProfile.grade} • {studentProfile.school || 'Tiểu học'}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#D97706]/15 border border-[#D97706]/30">
            <span className="text-[11px] font-bold text-[#78350F] uppercase tracking-wider block mb-1">
              Độ chính xác bài kiểm tra
            </span>
            <span className="text-2xl font-extrabold text-[#2C4A3E] block">{avgAccuracy}%</span>
            <span className="text-xs text-[#78350F] font-medium">Đạt mức Rất tốt</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#FBBF24]/30 border border-[#FBBF24]">
            <span className="text-[11px] font-bold text-[#9C6D28] uppercase tracking-wider block mb-1">
              Chuỗi học tập liên tục
            </span>
            <span className="text-2xl font-extrabold text-[#7A521A] block">
              {studentProfile.streakDays} ngày
            </span>
            <span className="text-xs text-[#9C6D28] font-medium">Thói quen đều đặn</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#DC2626]/15 border border-[#DC2626]/30">
            <span className="text-[11px] font-bold text-[#9E3E26] uppercase tracking-wider block mb-1">
              Chỉ số chăm chỉ
            </span>
            <span className="text-2xl font-extrabold text-[#6A2B1D] block">
              {reportData.studyHabitScore}
            </span>
            <span className="text-xs text-[#9E3E26] font-medium">Điểm kinh nghiệm: {studentProfile.totalXp} XP</span>
          </div>
        </div>

        {/* MOET Competency Banner */}
        <div className="p-4 rounded-2xl bg-[#4A2B0F] text-white flex items-center gap-3">
          <Award className="w-7 h-7 text-[#FBBF24] shrink-0" />
          <div>
            <span className="text-xs text-[#FFF8DC]/70 uppercase tracking-wider font-bold block">
              Đánh giá chuẩn năng lực Toán học Bộ GD&ĐT:
            </span>
            <span className="text-sm font-bold text-white">{reportData.moetCompetencyLevel}</span>
          </div>
        </div>

        {/* Pedagogical Evaluation */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-[#4A2B0F] uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#D97706]" />
            <span>1. Nhận xét tổng quát của Hội đồng Cố vấn:</span>
          </h3>
          <div className="p-4 rounded-2xl bg-[#FFF8DC] border border-[#D4AF37] text-sm text-[#4A2B0F] leading-relaxed break-inside-avoid">
            {reportData.overallEvaluation}
          </div>
        </div>

        {/* Strengths & Areas to Improve Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-[#D97706]/10 border border-[#D97706]/40 space-y-2.5">
            <h4 className="text-xs font-extrabold text-[#78350F] uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
              <span>Điểm mạnh nổi bật của con:</span>
            </h4>
            <ul className="space-y-2 text-xs text-[#4A2B0F]/85">
              {reportData.strengths.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-1.5 shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#FEF3C7] border border-[#FBBF24] space-y-2.5">
            <h4 className="text-xs font-extrabold text-[#9C6D28] uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-[#DC2626]" />
              <span>Nội dung cần củng cố thêm:</span>
            </h4>
            <ul className="space-y-2 text-xs text-[#4A2B0F]/85">
              {reportData.areasForImprovement.map((a, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mt-1.5 shrink-0" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommendations for Parents */}
        <div className="p-5 rounded-2xl bg-[#FFF8DC] border border-[#D4AF37] space-y-2.5 break-inside-avoid">
          <h4 className="text-xs font-extrabold text-[#4A2B0F] uppercase tracking-wider flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-[#D97706]" />
            <span>Phương pháp phụ huynh cùng đồng hành tại nhà:</span>
          </h4>
          <ul className="space-y-2 text-xs text-[#4A2B0F]/85">
            {reportData.recommendationsForParents.map((r, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-[#D97706] font-bold">✓</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Custom 4-week Roadmap Next Month */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-[#4A2B0F] uppercase tracking-wider flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#D97706]" />
            <span>2. Lộ trình ôn luyện đề xuất cho tháng tiếp theo:</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {reportData.customRoadmapNextMonth.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-[#D4AF37] bg-[#FFF8DC] space-y-1.5 break-inside-avoid">
                <span className="px-2 py-0.5 rounded-full bg-[#FDE68A] text-[#92400E] text-[10px] font-bold border border-[#F59E0B]">
                  {item.week}
                </span>
                <h5 className="text-xs font-bold text-[#4A2B0F]">{item.focusTopic}</h5>
                <p className="text-[11px] text-[#4A2B0F]/65">{item.goal}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Official Signature Footer */}
        <div className="pt-8 border-t border-[#D4AF37] flex items-center justify-between text-xs text-[#4A2B0F]/60">
          <div>
            <p className="font-bold text-[#4A2B0F]">HỌC TOÁN CÙNG THẦY THẮNG (0977.603.603)</p>
            <p>CLB Toán học đồng hành cùng con • Chuẩn Sư phạm Toán học</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-[#4A2B0F]">Chữ ký số xác thực</p>
            <p className="font-mono text-[10px] text-[#D97706] font-bold">THAY-THANG-MATH-2026</p>
          </div>
        </div>
      </div>
    </div>
  );
};
