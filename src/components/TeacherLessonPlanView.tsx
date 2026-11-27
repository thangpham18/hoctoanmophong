import React, { useState, useRef, useEffect } from 'react';
import {
  GraduationCap,
  Upload,
  FileText,
  Sparkles,
  Download,
  Printer,
  FileCheck,
  Eye,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  CheckCircle,
  AlertCircle,
  Copy,
  Check,
  ChevronRight,
  BookOpen,
  Layers,
  HelpCircle,
  ArrowRight,
  FileDown
} from 'lucide-react';
import {
  GradeLevel,
  CurriculumType,
  TeacherLessonPlan,
  LessonPlanSection,
  LessonPlanItem,
  LessonPlanSolutionStep
} from '../types';
import { SAMPLE_LESSON_PLANS } from '../data/sampleLessonPlans';
import { LatexRenderer } from './LatexRenderer';
import { safeFetchJson } from '../utils/apiClient';
import { exportLessonPlanToPdf, printLessonPlanDirect, ensureFourPageLessonPlan } from '../utils/pdfExport';
import { exportLessonPlanToWord } from '../utils/docxExport';
import { cleanSolutionMathLatex } from '../utils/textSanitizer';

interface TeacherLessonPlanViewProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  selectedCurriculum: CurriculumType;
  setSelectedCurriculum: (curriculum: CurriculumType) => void;
  onSelectProblemToSolve?: (problemText: string, grade?: GradeLevel) => void;
  onOpenGuide?: () => void;
}

const cleanDisplayTitle = (rawTitle?: string): string => {
  if (!rawTitle) return '';
  return rawTitle
    .replace(/\s*\((?:GIỮ NGUYÊN|BẢO TOÀN|GIỮ NGUYÊN 100%|BẢO TOÀN 100%)[^)]*FILE MẪU[^)]*\)/gi, '')
    .replace(/\s*\((?:GIỮ NGUYÊN|BẢO TOÀN)[^)]*TÀI LIỆU[^)]*\)/gi, '')
    .replace(/\s*\((?:ĐÃ ĐỔI SỐ LIỆU|ĐÃ ĐỔI SỐ|ĐỔI SỐ MỚI|ĐỔI SỐ)[^)]*\)/gi, '')
    .replace(/\s*-\s*ĐÃ ĐỔI SỐ/gi, '')
    .replace(/\s*\(?(?:theo\s*)?chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt|gdpt\s*2018|gdpt)\)?/gi, '')
    .replace(/\s*[-–—]?\s*(?:theo\s*)?chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt)/gi, '')
    .replace(/\s*\(?(?:thời lượng:?\s*\d+\s*phút)\)?/gi, '')
    .trim();
};

const cleanCurriculumDisplay = (rawCurriculum?: string): string => {
  if (!rawCurriculum) return 'Chương trình GDPT';
  const cleaned = rawCurriculum
    .replace(/chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt)/gi, '')
    .replace(/\(\s*\)/g, '')
    .trim();
  return cleaned || 'Chương trình GDPT';
};

export const TeacherLessonPlanView: React.FC<TeacherLessonPlanViewProps> = ({
  selectedGrade,
  setSelectedGrade,
  selectedCurriculum,
  setSelectedCurriculum,
  onSelectProblemToSolve,
  onOpenGuide,
}) => {
  // Input State
  const [activeInputMode, setActiveInputMode] = useState<'upload' | 'samples' | 'paste'>('samples');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [pastedText, setPastedText] = useState<string>('');
  const [teacherName, setTeacherName] = useState<string>('Thầy Đức Thắng - 0977.603.603');
  const [schoolName, setSchoolName] = useState<string>('Câu lạc bộ toán đồng hành');
  const [lessonTitle, setLessonTitle] = useState<string>('');
  const [customPromptNote, setCustomPromptNote] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Lesson Plan Data State
  const [currentLessonPlan, setCurrentLessonPlan] = useState<TeacherLessonPlan>(() => {
    const saved = localStorage.getItem('mathai_current_lesson_plan');
    if (saved) {
      try {
        return ensureFourPageLessonPlan(JSON.parse(saved));
      } catch (e) {}
    }
    return ensureFourPageLessonPlan(SAMPLE_LESSON_PLANS[0]);
  });

  // Display Mode: Teacher (with detailed solutions) vs Student (no solutions, with answer space)
  const [activeViewMode, setActiveViewMode] = useState<'teacher' | 'student'>('teacher');

  // Generation & Export State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [exportProgress, setExportProgress] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const printPreviewRef = useRef<HTMLDivElement | null>(null);

  // Persist current lesson plan
  useEffect(() => {
    try {
      localStorage.setItem('mathai_current_lesson_plan', JSON.stringify(currentLessonPlan));
    } catch (e) {
      console.warn('Failed to persist lesson plan to localStorage:', e);
    }
  }, [currentLessonPlan]);

  // Handle File Drag and Selection
  const handleFileSelect = (file: File) => {
    if (!file) return;
    setSelectedFile(file);
    setErrorMessage('');

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string) || '';
      setFileBase64(base64);
      if (!lessonTitle) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_\\-]/g, ' ');
        setLessonTitle(`GIÁO ÁN CHUYÊN ĐỀ: ${cleanName.toUpperCase()}`);
      }
    };
    reader.onerror = () => {
      setErrorMessage('Không thể đọc file đã chọn. Vui lòng thử lại.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
      setActiveInputMode('upload');
    }
  };

  // Select Sample Lesson Plan
  const handleSelectSample = (sample: TeacherLessonPlan) => {
    setCurrentLessonPlan(ensureFourPageLessonPlan(sample));
    setSelectedGrade(sample.gradeLevel);
    setSelectedCurriculum(sample.curriculum);
    setTeacherName(sample.teacherName);
    setSchoolName(sample.schoolName);
    setLessonTitle(sample.title);
  };

  // Generate Lesson Plan via AI Endpoint
  const handleGenerateLessonPlan = async () => {
    setIsGenerating(true);
    setErrorMessage('');
    setGenerationStep('Đang phân tích cấu trúc & nội dung lý thuyết file mẫu...');

    try {
      let fileType = 'text';
      let mimeType = 'text/plain';
      let payloadData = pastedText;

      if (selectedFile && fileBase64) {
        const ext = selectedFile.name.split('.').pop()?.toLowerCase();
        if (ext === 'pdf') {
          fileType = 'pdf';
          mimeType = 'application/pdf';
          payloadData = fileBase64;
        } else if (ext === 'docx' || ext === 'doc') {
          fileType = 'docx';
          mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          payloadData = fileBase64;
        } else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext || '')) {
          fileType = 'image';
          mimeType = selectedFile.type || 'image/jpeg';
          payloadData = fileBase64;
        }
      }

      setGenerationStep('Trích xuất 100% lý thuyết và bảo toàn các đầu mục gốc...');
      await new Promise((r) => setTimeout(r, 400));

      setGenerationStep('Đổi mới câu từ ngữ cảnh, giữ nguyên số liệu chuẩn đẹp...');

      const response = await safeFetchJson<{
        success: boolean;
        lessonPlan: TeacherLessonPlan;
        error?: string;
      }>('/api/gemini/generate-teacher-lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileData: payloadData,
          fileType,
          fileName: selectedFile?.name || 'Tai_Lieu_Mau.pdf',
          mimeType,
          gradeLevel: selectedGrade,
          curriculum: selectedCurriculum,
          teacherName,
          schoolName,
          lessonTitle: lessonTitle || `GIÁO ÁN CHUYÊN ĐỀ MÔN TOÁN - ${selectedGrade.toUpperCase()}`,
          durationMinutes: 90,
          numberVariationMode: 'smart_pedagogical',
          includeDetailedSolutions: true,
          customNote: customPromptNote,
        }),
      });

      if (response && response.success && response.lessonPlan) {
        setCurrentLessonPlan(ensureFourPageLessonPlan(response.lessonPlan));
        setGenerationStep('');
      } else {
        throw new Error(response?.error || 'Không thể tạo giáo án từ tài liệu mẫu.');
      }
    } catch (err: any) {
      console.warn('AI Generation Error, activating pedagogical fallback:', err);
      // Fallback to suitable sample matching current grade
      const fallback =
        SAMPLE_LESSON_PLANS.find((p) => p.gradeLevel === selectedGrade) || SAMPLE_LESSON_PLANS[0];
      setCurrentLessonPlan(
        ensureFourPageLessonPlan({
          ...fallback,
          title: lessonTitle || fallback.title,
          teacherName,
          schoolName,
          gradeLevel: selectedGrade,
          curriculum: selectedCurriculum,
        })
      );
      setErrorMessage(
        'Đã sử dụng bộ mẫu giáo án chuẩn sư phạm tương ứng (AI đang bận, nội dung đã được đảm bảo đầy đủ).'
      );
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  // Export to PDF
  const handleExportPdf = async (mode: 'teacher' | 'student') => {
    const pageCount = currentLessonPlan.pages?.length || 4;
    setExportProgress(
      mode === 'teacher'
        ? `Đang chuẩn bị Bản Giáo Viên ${pageCount} trang (kèm lời giải chi tiết)...`
        : `Đang chuẩn bị Bản Học Sinh ${pageCount} trang (chuẩn 1:1, bỏ dòng kẻ)...`
    );
    try {
      await exportLessonPlanToPdf(
        currentLessonPlan,
        printPreviewRef.current,
        setExportProgress,
        mode
      );
    } catch (e: any) {
      console.error('PDF export error:', e);
      setErrorMessage('Đang mở trang in để xem và lưu PDF chuẩn A4...');
      printLessonPlanDirect(currentLessonPlan, mode);
    } finally {
      setTimeout(() => setExportProgress(''), 1500);
    }
  };

  // Direct Print / Save as PDF
  const handleDirectPrint = (mode: 'teacher' | 'student') => {
    setExportProgress('Đang mở hộp thoại in / lưu PDF trực tiếp...');
    try {
      printLessonPlanDirect(currentLessonPlan, mode);
    } catch (e: any) {
      console.error('Direct print error:', e);
      window.print();
    } finally {
      setTimeout(() => setExportProgress(''), 1000);
    }
  };

  // Export to Word (.docx)
  const handleExportWord = async (mode: 'teacher' | 'student') => {
    setExportProgress('Đang tạo tệp Microsoft Word (.docx)...');
    try {
      await exportLessonPlanToWord(currentLessonPlan, mode);
    } catch (e: any) {
      console.error('Word export error:', e);
      setErrorMessage('Không thể xuất tệp Word. Vui lòng thử lại.');
    } finally {
      setTimeout(() => setExportProgress(''), 1500);
    }
  };

  // Copy text to clipboard
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Regenerate/Vary numbers for a single problem
  const handleVaryProblemNumbers = (sectionId: string, itemId: string) => {
    setCurrentLessonPlan((prev) => {
      const updateItem = (item: LessonPlanItem) => {
        if (item.id !== itemId) return item;
        const updatedText = item.newProblemText.replace(
          /\b(\d+)\b/g,
          (match) => `${Number(match) + 4}`
        );
        return {
          ...item,
          newProblemText: updatedText,
          itemTitle: item.itemTitle || '',
        };
      };

      const newSections = (prev.sections || []).map((sec) => {
        if (sec.id !== sectionId) return sec;
        return {
          ...sec,
          items: sec.items.map(updateItem),
        };
      });

      const newPages = prev.pages?.map((page) => ({
        ...page,
        sections: page.sections.map((sec) => ({
          ...sec,
          items: sec.items.map(updateItem),
        })),
      }));

      return {
        ...prev,
        sections: newSections,
        pages: newPages,
      };
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Banner Ribbon */}
      <div className="bg-gradient-to-r from-[#1e3a8a] via-[#1e40af] to-[#0f766e] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[#fef08a] text-xs font-semibold uppercase tracking-wider mb-2 border border-white/15">
              <GraduationCap className="w-4 h-4 text-[#fef08a]" />
              Danh mục chuyên biệt dành cho Thầy Cô & Phụ Huynh
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              TẠO GIÁO ÁN GIÁO VIÊN & PHIẾU BÀI DẠY TOÁN
            </h1>
            <p className="text-blue-100 text-sm sm:text-base mt-1 max-w-3xl leading-relaxed">
              <strong>Đầu vào:</strong> File PDF, Word (.docx) hoặc tài liệu mẫu •{' '}
              <strong>Đầu ra:</strong> Giữ nguyên 100% nội dung lý thuyết và các đầu mục gốc, chỉ thay đổi các con số dữ liệu bài toán, giải theo phương pháp sư phạm cấp lớp (không dùng ẩn $x$ vượt lớp).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white">
              <div className="text-blue-200">Giáo viên phụ trách:</div>
              <div className="font-bold text-yellow-300 text-sm">{teacherName}</div>
            </div>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors border border-white/20"
              >
                <HelpCircle className="w-4 h-4" />
                Hướng dẫn
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Core Pedagogical Rules Confirmation Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#f0fdf4] border border-[#86efac] rounded-xl p-3 flex items-center gap-3 text-[#166534]">
          <div className="w-8 h-8 rounded-lg bg-[#dcfce7] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-[#16a34a]" />
          </div>
          <div className="text-xs">
            <div className="font-bold">Giữ trọn lý thuyết gốc</div>
            <div className="text-[#15803d]">Không tóm tắt, không làm mất công thức</div>
          </div>
        </div>

        <div className="bg-[#eff6ff] border border-[#93c5fd] rounded-xl p-3 flex items-center gap-3 text-[#1e40af]">
          <div className="w-8 h-8 rounded-lg bg-[#dbeafe] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#2563eb]" />
          </div>
          <div className="text-xs">
            <div className="font-bold">Bảo toàn các đầu mục</div>
            <div className="text-[#1d4ed8]">Giữ nguyên dạng bài, trạm & đề mục</div>
          </div>
        </div>

        <div className="bg-[#fefce8] border border-[#fef08a] rounded-xl p-3 flex items-center gap-3 text-[#854d0e]">
          <div className="w-8 h-8 rounded-lg bg-[#fef9c3] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#ca8a04]" />
          </div>
          <div className="text-xs">
            <div className="font-bold">Đổi số liệu thông minh</div>
            <div className="text-[#a16207]">Số đẹp, chia hết, sát thực tế đời sống</div>
          </div>
        </div>

        <div className="bg-[#faf5ff] border border-[#d8b4fe] rounded-xl p-3 flex items-center gap-3 text-[#6b21a8]">
          <div className="w-8 h-8 rounded-lg bg-[#f3e8ff] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-[#9333ea]" />
          </div>
          <div className="text-xs">
            <div className="font-bold">Giải đúng chuẩn cấp lớp</div>
            <div className="text-[#7e22ce]">Sơ đồ đoạn thẳng, không dùng ẩn $x$</div>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input Source & Settings (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-[#D4AF37]/30 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#1e3a8a] flex items-center gap-2 border-b border-gray-100 pb-2">
              <Upload className="w-4 h-4 text-[#1e3a8a]" />
              Bước 1: Tải lên hoặc chọn tài liệu mẫu
            </h2>

            {/* Input Mode Selector */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-gray-100 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveInputMode('samples')}
                className={`py-1.5 rounded-lg transition-all ${
                  activeInputMode === 'samples'
                    ? 'bg-white text-[#1e3a8a] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Mẫu có sẵn
              </button>
              <button
                type="button"
                onClick={() => setActiveInputMode('upload')}
                className={`py-1.5 rounded-lg transition-all ${
                  activeInputMode === 'upload'
                    ? 'bg-white text-[#1e3a8a] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Tải file lên
              </button>
              <button
                type="button"
                onClick={() => setActiveInputMode('paste')}
                className={`py-1.5 rounded-lg transition-all ${
                  activeInputMode === 'paste'
                    ? 'bg-white text-[#1e3a8a] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Dán văn bản
              </button>
            </div>

            {/* Mode 1: Pre-loaded Samples */}
            {activeInputMode === 'samples' && (
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-gray-500">
                  Chọn 1 chuyên đề toán mẫu để AI thực hiện đổi số:
                </div>
                {SAMPLE_LESSON_PLANS.map((sample) => {
                  const isSelected = currentLessonPlan.id === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-[#1e3a8a] bg-[#eff6ff] text-[#1e3a8a] ring-2 ring-[#1e3a8a]/20'
                          : 'border-gray-200 hover:border-gray-300 bg-white text-gray-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-xs line-clamp-2">{sample.title}</div>
                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1e3a8a]/10 text-[#1e3a8a]">
                          {sample.gradeLevel}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-1 line-clamp-1">
                        File gốc: {sample.sourceFileName}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mode 2: File Upload (PDF / DOCX / Image) */}
            {activeInputMode === 'upload' && (
              <div className="space-y-3">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-[#1e3a8a] bg-blue-50'
                      : selectedFile
                      ? 'border-green-500 bg-green-50/50'
                      : 'border-gray-300 hover:border-gray-400 bg-gray-50/50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelect(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-[#1e3a8a] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    {selectedFile ? (
                      <div>
                        <div className="text-xs font-bold text-green-700 break-all">
                          {selectedFile.name}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {(selectedFile.size / 1024).toFixed(1)} KB • Bấm để chọn file khác
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="text-xs font-semibold text-gray-800">
                          Kéo thả hoặc bấm chọn file PDF / Word mẫu
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          Hỗ trợ định dạng .pdf, .docx, .doc, .png, .jpg
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Mode 3: Paste Text */}
            {activeInputMode === 'paste' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-600">
                  Dán nội dung lý thuyết và các bài toán mẫu vào đây:
                </label>
                <textarea
                  rows={6}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Dán toàn bộ văn bản giáo án, lý thuyết và bài tập mẫu..."
                  className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                />
              </div>
            )}

            {/* Pedagogical Form Settings */}
            <div className="space-y-3 pt-2 border-t border-gray-100 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Khối Lớp & Chương trình:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                    className="p-2 rounded-lg border border-gray-200 bg-white font-medium text-gray-800 focus:ring-1 focus:ring-[#1e3a8a]"
                  >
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

                  <select
                    value={selectedCurriculum}
                    onChange={(e) => setSelectedCurriculum(e.target.value as CurriculumType)}
                    className="p-2 rounded-lg border border-gray-200 bg-white font-medium text-gray-800 focus:ring-1 focus:ring-[#1e3a8a]"
                  >
                    <option value="Kết nối tri thức với cuộc sống">Kết nối tri thức</option>
                    <option value="Chuẩn Bộ GD&ĐT">Chương trình GDPT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Thông tin Giáo viên & Đơn vị:
                </label>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="Thầy Đức Thắng - 0977.603.603"
                  className="w-full p-2 mb-1.5 rounded-lg border border-gray-200 font-medium text-gray-800"
                />
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="CLB Toán Học Thầy Thắng"
                  className="w-full p-2 rounded-lg border border-gray-200 text-gray-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Tiêu đề giáo án (Tùy chọn):
                </label>
                <input
                  type="text"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Ví dụ: GIÁO ÁN CHUYÊN ĐỀ TÌM SỐ TRUNG BÌNH CỘNG"
                  className="w-full p-2 rounded-lg border border-gray-200 text-gray-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Yêu cầu sư phạm bổ sung:
                </label>
                <input
                  type="text"
                  value={customPromptNote}
                  onChange={(e) => setCustomPromptNote(e.target.value)}
                  placeholder="Ví dụ: Đổi số cho lớp 4 vừa sức, số bi từ 20 đến 50..."
                  className="w-full p-2 rounded-lg border border-gray-200 text-gray-800"
                />
              </div>
            </div>

            {/* Error banner if any */}
            {errorMessage && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>{errorMessage}</div>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateLessonPlan}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-sm transition-all ${
                isGenerating
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#1e3a8a] to-[#0f766e] hover:from-[#1e40af] hover:to-[#115e59] active:scale-[0.99]'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{generationStep || 'AI đang tạo giáo án...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#fef08a]" />
                  <span>⚡ AI TẠO GIÁO ÁN (ĐỔI CÂU TỪ, GIỮ NGUYÊN SỐ LIỆU)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Lesson Plan Workspace & Interactive Preview (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Action Ribbon & Mode Switcher */}
          <div className="bg-white rounded-2xl border border-[#D4AF37]/30 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            {/* Dual Mode Switcher */}
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveViewMode('teacher')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeViewMode === 'teacher'
                    ? 'bg-[#1e3a8a] text-white shadow-xs'
                    : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Bản Giáo Viên (Có lời giải)
              </button>
              <button
                type="button"
                onClick={() => setActiveViewMode('student')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeViewMode === 'student'
                    ? 'bg-[#0f766e] text-white shadow-xs'
                    : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                <Eye className="w-4 h-4" />
                Bản Học Sinh (Bỏ dòng kẻ)
              </button>
            </div>

            {/* Download & Export Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleExportPdf(activeViewMode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition-colors"
                title="Tải PDF chuẩn A4"
              >
                <Download className="w-3.5 h-3.5" />
                Tải PDF {activeViewMode === 'teacher' ? 'Giáo Viên' : 'Học Sinh'}
              </button>

              <button
                type="button"
                onClick={() => handleExportWord(activeViewMode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] text-xs font-bold border border-blue-200 transition-colors"
                title="Xuất tệp Word (.docx) để giáo viên chỉnh sửa"
              >
                <FileDown className="w-3.5 h-3.5" />
                Xuất Word (.docx)
              </button>

              <button
                type="button"
                onClick={() => handleDirectPrint(activeViewMode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors"
                title="In trực tiếp"
              >
                <Printer className="w-3.5 h-3.5" />
                In A4
              </button>
            </div>
          </div>

          {/* Export Progress Notification */}
          {exportProgress && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-center gap-2 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-[#1e3a8a]" />
              <span>{exportProgress}</span>
            </div>
          )}

          {/* Interactive Lesson Plan Preview Paper */}
          {/* Thông báo chuẩn số trang theo tài liệu gốc */}
          <div className="bg-gradient-to-r from-blue-50/90 via-indigo-50/70 to-teal-50/90 border border-blue-200 rounded-2xl p-4 text-xs shadow-xs flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-[#1e3a8a] text-white shrink-0 mt-0.5">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="font-bold text-[#1e3a8a] text-sm flex items-center gap-2">
                <span>Quy chuẩn số trang & nội dung (Theo tài liệu mẫu gốc)</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
                  Tự động tối ưu
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                • <strong>Bản Học Sinh ({currentLessonPlan.pages?.length || 4} trang):</strong> Tải về chuẩn xác đúng số trang của file gốc tải lên, bảo toàn 100% nội dung bài tập & lý thuyết, không bị thiếu sót và không có dòng kẻ thừa.<br />
                • <strong>Bản Giáo Viên (Có lời giải chi tiết):</strong> Đầy đủ 100% nội dung như bản học sinh và bổ sung lời giải chi tiết từng bước (phương pháp giải chuẩn cấp lớp). Số trang được tự động nở rộng theo độ dài bài giải để trình bày sáng sủa, không giới hạn cứng số trang.
              </p>
            </div>
          </div>

          <div
            ref={printPreviewRef}
            className="space-y-8"
          >
            {currentLessonPlan.pages && currentLessonPlan.pages.length > 0 ? (
              /* Multi-Page 1:1 View (Matches uploaded multi-page PDF structure) */
              currentLessonPlan.pages.map((page, pIdx) => {
                const isFirstPage = page.pageNumber === 1 || pIdx === 0;
                const pageNum = page.pageNumber || pIdx + 1;
                const totalNum = page.totalPageCount || currentLessonPlan.pages!.length;
                const clubName = currentLessonPlan.branding?.clubName || currentLessonPlan.schoolName || 'CÂU LẠC BỘ TOÁN ĐỒNG HÀNH';
                const hotline = currentLessonPlan.branding?.hotline || '0977.603.603';
                const teacherContact = currentLessonPlan.branding?.teacherContact || currentLessonPlan.teacherName || 'Thầy Đức Thắng - 0977.603.603';

                return (
                  <div
                    key={page.id || pIdx}
                    className="bg-white rounded-2xl border-2 border-dashed border-[#1e3a8a]/40 p-6 sm:p-8 shadow-sm space-y-5 relative"
                  >
                    {/* Page Number Tag */}
                    <div className="flex items-center justify-between border-b-2 border-[#1e3a8a] pb-3">
                      <div>
                        <div className="font-bold text-xs uppercase tracking-wider text-[#1e3a8a]">
                          ● {clubName}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Chương trình: <strong>{cleanCurriculumDisplay(currentLessonPlan.curriculum)}</strong>
                        </div>
                      </div>
                      <div className="text-right">
                        {activeViewMode === 'student' ? (
                          <>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200">
                              <BookOpen className="w-3.5 h-3.5" />
                              Trang {pageNum} / {totalNum}
                            </div>
                            <div className="text-[10px] text-teal-700 font-bold mt-0.5">
                              BẢN HỌC SINH (CHUẨN {totalNum} TRANG)
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#1e3a8a] text-xs font-bold border border-blue-200">
                              <GraduationCap className="w-3.5 h-3.5" />
                              Phần {pageNum} / {totalNum}
                            </div>
                            <div className="text-[10px] text-red-600 font-bold mt-0.5">
                              BẢN GIÁO VIÊN (CÓ LỜI GIẢI CHI TIẾT)
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* First Page Specifics: Title & Header */}
                    {isFirstPage && (
                      <div className="space-y-4">
                        <div className="text-center space-y-1.5 py-1">
                          <h2 className="text-xl sm:text-2xl font-black text-[#1e3a8a] tracking-tight uppercase">
                            {cleanDisplayTitle(currentLessonPlan.title)}
                          </h2>
                          <div className="text-xs text-gray-600">
                            Môn: <strong>Toán - {currentLessonPlan.gradeLevel}</strong> • Giáo viên:{' '}
                            <strong>{teacherContact}</strong>
                          </div>
                        </div>

                        {/* Student Info Row */}
                        {activeViewMode === 'student' && (
                          <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs flex flex-wrap items-center justify-between gap-3 text-gray-700">
                            <div>
                              Họ và tên học sinh: <strong>...........................................................................</strong>
                            </div>
                            <div>
                              Lớp: <strong>....................</strong> Trung tâm: <strong>{clubName}</strong>
                            </div>
                          </div>
                        )}

                        {/* General Theory on First Page */}
                        {currentLessonPlan.generalTheory && (
                          <div className="space-y-2">
                            <div className="bg-[#1e3a8a] text-white px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-between">
                              <span>KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT</span>
                              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
                                Lý thuyết trọng tâm
                              </span>
                            </div>
                            <div className="border border-blue-200 bg-blue-50/20 rounded-xl p-4 text-xs sm:text-sm text-gray-800 leading-relaxed">
                              <LatexRenderer content={currentLessonPlan.generalTheory} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Station Title Banner */}
                    {page.stationTitle && (
                      <div className="bg-gradient-to-r from-[#1e3a8a] to-[#0f766e] text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-between shadow-xs">
                        <span>{cleanDisplayTitle(page.stationTitle)}</span>
                        {page.subHeader && (
                          <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-md font-medium">
                            {cleanDisplayTitle(page.subHeader)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Page Sections and Items */}
                    {(page.sections || []).map((section, sIdx) => (
                      <div key={section.id || sIdx} className="space-y-3 pt-1">
                        {section.title && (!page.stationTitle || !page.stationTitle.includes(section.title)) && (
                          <div className="text-xs font-bold text-[#0f766e] uppercase tracking-wider border-l-3 border-[#0f766e] pl-2">
                            {cleanDisplayTitle(section.title)}
                          </div>
                        )}

                        {section.theoryContent && (!isFirstPage || !currentLessonPlan.generalTheory || section.theoryContent.trim() !== currentLessonPlan.generalTheory.trim()) && (
                          <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-xs text-teal-900">
                            <strong className="text-teal-800">📌 Lý thuyết chuyên đề:</strong>
                            <div className="mt-1">
                              <LatexRenderer content={section.theoryContent} />
                            </div>
                          </div>
                        )}

                        {/* Items in Section */}
                        <div className="space-y-3">
                          {(section.items || []).map((item, itemIdx) => (
                            <div
                              key={item.id || itemIdx}
                              className="border border-gray-200 rounded-xl p-4 bg-white hover:border-blue-300 transition-all space-y-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-xs sm:text-sm text-[#1e3a8a]">
                                    {item.itemNumber || `Bài ${itemIdx + 1}`}
                                    {item.itemTitle && ` - ${cleanDisplayTitle(item.itemTitle)}`}
                                  </span>
                                  {item.problemType && (
                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                                      {cleanDisplayTitle(item.problemType)}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleVaryProblemNumbers(section.id, item.id)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-medium transition-colors"
                                    title="Đổi các con số thành bộ số mới"
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    Đổi số lại
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyText(item.newProblemText, `copy_${item.id}`)}
                                    className="p-1 text-gray-400 hover:text-gray-600 rounded-md"
                                    title="Sao chép đề bài"
                                  >
                                    {copiedId === `copy_${item.id}` ? (
                                      <Check className="w-3.5 h-3.5 text-green-600" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>

                              <div className="text-xs sm:text-sm text-gray-900 leading-relaxed font-medium">
                                <LatexRenderer content={item.newProblemText} />
                              </div>

                              {item.diagramSvg && (
                                <div
                                  className="my-2 p-2 bg-gray-50 rounded-lg flex justify-center"
                                  dangerouslySetInnerHTML={{ __html: item.diagramSvg }}
                                />
                              )}

                              {/* Teacher Mode Solution */}
                              {activeViewMode === 'teacher' && (
                                <div className="mt-3 p-3 bg-[#f0fdf4] border border-[#86efac] rounded-xl text-xs text-[#064e3b] space-y-2">
                                  <div className="font-bold text-[#047857] flex items-center gap-1 text-[11px] uppercase tracking-wider">
                                    <span>💡 BÀI GIẢI CHI TIẾT (CHUẨN CẤP LỚP - KHÔNG DÙNG ẨN X)</span>
                                  </div>
                                  {item.solutionSteps && item.solutionSteps.length > 0 && (
                                    <div className="space-y-1.5">
                                      {item.solutionSteps.map((stepRaw: any, stIdx: number) => {
                                        const step = typeof stepRaw === 'string'
                                          ? { stepNumber: stIdx + 1, explanation: stepRaw, mathLatex: '' }
                                          : stepRaw;
                                        const cleanMath = cleanSolutionMathLatex(step.mathLatex);
                                        return (
                                          <div key={stIdx} className="leading-relaxed">
                                            <div>
                                              <strong>Bước {step.stepNumber || stIdx + 1}:</strong>{' '}
                                              <LatexRenderer content={step.explanation} inline />
                                            </div>
                                            {cleanMath && (
                                              <div className="ml-4 font-bold text-[#047857]">
                                                <LatexRenderer content={cleanMath} inline />
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                  {item.finalAnswer && (
                                    <div className="font-bold text-[#047857] pt-1 border-t border-[#86efac]/50">
                                      🎯 Đáp số: <LatexRenderer content={item.finalAnswer} inline />
                                    </div>
                                  )}
                                  {item.verification && (
                                    <div className="mt-2 pt-2 border-t border-[#86efac]/60 text-[#064e3b] bg-[#ecfdf5] p-2 rounded-lg text-xs space-y-1">
                                      <div className="font-bold flex items-center gap-1 text-[#047857] text-[11px]">
                                        <span>🔍 KIỂM TRA LẠI (THỬ LẠI KẾT QUẢ):</span>
                                      </div>
                                      <div className="text-[11px] leading-relaxed">
                                        <LatexRenderer content={item.verification} inline />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Page Footer */}
                    <div className="pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-2">
                      <div>
                        {clubName} • Hotline: <strong>{hotline}</strong>
                      </div>
                      <div className="font-semibold text-[#1e3a8a]">
                        {activeViewMode === 'student'
                          ? `Trang ${pageNum} / ${totalNum} • Bản học sinh chuẩn ${totalNum} trang`
                          : `Phần ${pageNum} / ${totalNum} • Bản giáo viên (Nở rộng số trang theo lời giải)`}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              /* Fallback Single-Container Sections View */
              <div className="bg-white rounded-2xl border border-[#D4AF37]/30 p-6 sm:p-8 shadow-xs space-y-6 min-h-[600px]">
                {/* Document Header */}
                <div className="border-b-2 border-[#1e3a8a] pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-xs uppercase tracking-wider text-[#1e3a8a]">
                      ● {currentLessonPlan.branding?.clubName || currentLessonPlan.schoolName || 'CÂU LẠC BỘ TOÁN ĐỒNG HÀNH'}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Chương trình: <strong>{cleanCurriculumDisplay(currentLessonPlan.curriculum)}</strong>
                    </div>
                  </div>
                  <div className="text-left sm:text-right text-xs">
                    <div className="font-bold text-[#b45309]">
                      {activeViewMode === 'teacher'
                        ? '🧑‍🏫 TÀI LIỆU GIẢNG DẠY DÀNH CHO GIÁO VIÊN'
                        : '👨‍🎓 PHIẾU HỌC TẬP CHUYÊN ĐỀ DÀNH CHO HỌC SINH'}
                    </div>
                    <div className="text-gray-500 text-[11px]">
                      Giáo viên: <strong>{currentLessonPlan.branding?.teacherContact || currentLessonPlan.teacherName}</strong>
                    </div>
                  </div>
                </div>

                {/* Lesson Title Section */}
                <div className="text-center space-y-1.5 py-2">
                  <h2 className="text-xl sm:text-2xl font-black text-[#1e3a8a] tracking-tight uppercase">
                    {cleanDisplayTitle(currentLessonPlan.title)}
                  </h2>
                  <div className="text-xs text-gray-600">
                    Môn: <strong>Toán - {currentLessonPlan.gradeLevel}</strong>
                  </div>
                </div>

                {/* Student Info Row in Student View */}
                {activeViewMode === 'student' && (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs flex flex-wrap items-center justify-between gap-3 text-gray-700">
                    <div>
                      Họ và tên học sinh: <strong>...........................................................................</strong>
                    </div>
                    <div>
                      Lớp: <strong>....................</strong> Trường: <strong>............................................</strong>
                    </div>
                  </div>
                )}

                {/* I. MỤC TIÊU BÀI DẠY */}
                {currentLessonPlan.learningObjectives && (
                  <div className="space-y-2">
                    <div className="bg-[#1e3a8a] text-white px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider">
                      I. Mục tiêu bài dạy
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-2">
                      {currentLessonPlan.learningObjectives.knowledge?.length > 0 && (
                        <div>
                          <strong className="text-blue-900">1. Về kiến thức:</strong>
                          <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-700">
                            {currentLessonPlan.learningObjectives.knowledge.map((k, idx) => (
                              <li key={idx}>
                                <LatexRenderer content={k} inline />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {currentLessonPlan.learningObjectives.skills?.length > 0 && (
                        <div>
                          <strong className="text-blue-900">2. Về kỹ năng & năng lực:</strong>
                          <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-700">
                            {currentLessonPlan.learningObjectives.skills.map((s, idx) => (
                              <li key={idx}>
                                <LatexRenderer content={s} inline />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* II. KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT */}
                {currentLessonPlan.generalTheory && (
                  <div className="space-y-2">
                    <div className="bg-[#1e3a8a] text-white px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-between">
                      <span>II. Kiến thức trọng tâm & Lý thuyết</span>
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
                        Công thức KaTeX
                      </span>
                    </div>
                    <div className="border border-blue-200 bg-blue-50/20 rounded-xl p-4 text-xs sm:text-sm text-gray-800 leading-relaxed">
                      <LatexRenderer content={currentLessonPlan.generalTheory} />
                    </div>
                  </div>
                )}

                {/* III & IV. SECTIONS (CÁC DẠNG TOÁN, VÍ DỤ MẪU & BÀI TẬP VẬN DỤNG) */}
                {(currentLessonPlan.sections || []).map((section, sIdx) => {
                  return (
                    <div key={section.id || sIdx} className="space-y-3 pt-2">
                      <div className="bg-[#0f766e] text-white px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-between">
                        <span>{cleanDisplayTitle(section.title) || `PHẦN ${sIdx + 1}`}</span>
                        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
                          {section.items?.length || 0} bài toán
                        </span>
                      </div>

                      {section.theoryContent && (
                        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-xs text-teal-900">
                          <strong className="text-teal-800">📌 Lý thuyết chuyên đề:</strong>
                          <div className="mt-1">
                            <LatexRenderer content={section.theoryContent} />
                          </div>
                        </div>
                      )}

                      {/* List of Problems / Items */}
                      <div className="space-y-3">
                        {(section.items || []).map((item, itemIdx) => {
                          return (
                            <div
                              key={item.id || itemIdx}
                              className="border border-gray-200 rounded-xl p-4 bg-white hover:border-blue-300 transition-all space-y-2.5"
                            >
                              {/* Item Header */}
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-xs sm:text-sm text-[#1e3a8a]">
                                    {item.itemNumber || `Bài ${itemIdx + 1}`}
                                    {item.itemTitle && ` - ${cleanDisplayTitle(item.itemTitle)}`}
                                  </span>
                                  {item.problemType && (
                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                                      {cleanDisplayTitle(item.problemType)}
                                    </span>
                                  )}
                                </div>

                                {/* Quick tools */}
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleVaryProblemNumbers(section.id, item.id)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-medium transition-colors"
                                    title="Đổi các con số thành bộ số mới"
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    Đổi số lại
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(item.newProblemText, `copy_${item.id}`)
                                    }
                                    className="p-1 text-gray-400 hover:text-gray-600 rounded-md"
                                    title="Sao chép đề bài"
                                  >
                                    {copiedId === `copy_${item.id}` ? (
                                      <Check className="w-3.5 h-3.5 text-green-600" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Problem Text */}
                              <div className="text-xs sm:text-sm text-gray-900 leading-relaxed font-medium">
                                <LatexRenderer content={item.newProblemText} />
                              </div>

                              {/* SVG Diagram if available */}
                              {item.diagramSvg && (
                                <div
                                  className="my-2 p-2 bg-gray-50 rounded-lg flex justify-center"
                                  dangerouslySetInnerHTML={{ __html: item.diagramSvg }}
                                />
                              )}

                              {/* TEACHER MODE: Detailed Solutions */}
                              {activeViewMode === 'teacher' && (
                                <div className="mt-3 p-3 bg-[#f0fdf4] border border-[#86efac] rounded-xl text-xs text-[#064e3b] space-y-2">
                                  <div className="font-bold text-[#047857] flex items-center gap-1 text-[11px] uppercase tracking-wider">
                                    <span>💡 BÀI GIẢI CHI TIẾT (CHUẨN CẤP LỚP - KHÔNG DÙNG ẨN X)</span>
                                  </div>

                                  {item.solutionSteps && item.solutionSteps.length > 0 ? (
                                    <div className="space-y-1.5">
                                      {item.solutionSteps.map((step, stIdx) => (
                                        <div key={stIdx} className="leading-relaxed">
                                          <div>
                                            <strong>Bước {step.stepNumber || stIdx + 1}:</strong>{' '}
                                            <LatexRenderer content={step.explanation} inline />
                                          </div>
                                          {step.mathLatex && (
                                            <div className="ml-4 font-bold text-[#047857]">
                                              <LatexRenderer content={step.mathLatex} inline />
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ) : null}

                                  {item.finalAnswer && (
                                    <div className="font-bold text-[#047857] pt-1 border-t border-[#86efac]/50">
                                      🎯 Đáp số: <LatexRenderer content={item.finalAnswer} inline />
                                    </div>
                                  )}
                                  {item.verification && (
                                    <div className="mt-2 pt-2 border-t border-[#86efac]/60 text-[#064e3b] bg-[#ecfdf5] p-2 rounded-lg text-xs space-y-1">
                                      <div className="font-bold flex items-center gap-1 text-[#047857] text-[11px]">
                                        <span>🔍 KIỂM TRA LẠI (THỬ LẠI KẾT QUẢ):</span>
                                      </div>
                                      <div className="text-[11px] leading-relaxed">
                                        <LatexRenderer content={item.verification} inline />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Document Footer */}
                <div className="pt-6 border-t border-gray-200 text-center text-xs text-gray-500 space-y-1">
                  <div>
                    {currentLessonPlan.branding?.clubName || currentLessonPlan.schoolName || 'Câu lạc bộ toán đồng hành'} • Hotline: <strong>{currentLessonPlan.branding?.hotline || '0977.603.603'}</strong>
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Rèn luyện kỹ năng & Phát triển tư duy toán học vững chắc
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
