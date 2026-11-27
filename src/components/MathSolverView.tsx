import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  Copy,
  Printer,
  Bookmark,
  BookmarkCheck,
  Bot,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  Lightbulb,
  FileCode,
  Layers,
  Image as ImageIcon,
  Check,
  BookOpen,
  Brain,
  Download,
  Loader2,
  MousePointer,
  Mic,
  MicOff,
  Eye,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MathSolution, GradeLevel, CurriculumType, MathStep, KnowledgeDocument } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { MathSymbolsBar } from './MathSymbolsBar';
import { exportMathSolutionToPdf, printMathSolutionDirect } from '../utils/pdfExport';
import { exportMathSolutionToWord } from '../utils/docxExport';
import { safeFetchJson } from '../utils/apiClient';
import { compressImageFile } from '../utils/imageCompressor';
import {
  enrichSolutionWithPedagogicalDiagram,
  getPedagogicalDiagramSvg,
  cleanRatioTapeDiagramSvg,
} from '../utils/diagramDispatcher';

interface MathSolverViewProps {
  currentSolution: MathSolution | null;
  setCurrentSolution: (solution: MathSolution | null) => void;
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  selectedCurriculum: CurriculumType;
  setSelectedCurriculum: (curriculum: CurriculumType) => void;
  onOpenTutor: (step: MathStep | null) => void;
  onSaveToHistory: (solution: MathSolution) => void;
  onXpGain: (amount: number, reason?: string) => void;
  onOpenGuide?: () => void;
  initialProblemText?: string;
  onClearInitialProblem?: () => void;
  knowledgeList?: KnowledgeDocument[];
  onOpenKnowledgeHub?: () => void;
}

export const MathSolverView: React.FC<MathSolverViewProps> = ({
  currentSolution,
  setCurrentSolution,
  selectedGrade,
  setSelectedGrade,
  selectedCurriculum,
  setSelectedCurriculum,
  onOpenTutor,
  onSaveToHistory,
  onXpGain,
  onOpenGuide,
  initialProblemText,
  onClearInitialProblem,
  knowledgeList = [],
  onOpenKnowledgeHub,
}) => {
  const [activeInputTab, setActiveInputTab] = useState<'image' | 'doc' | 'text' | 'sample'>('image');
  const [problemText, setProblemText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [isSolving, setIsSolving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState('Phương pháp chuẩn Bộ GD&ĐT');
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [copiedExamText, setCopiedExamText] = useState(false);
  const [solutionViewTab, setSolutionViewTab] = useState<'exam' | 'pedagogy'>('exam');
  const [expandedSimilarIndex, setExpandedSimilarIndex] = useState<number | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfExportStatus, setPdfExportStatus] = useState<string | null>(null);
  const [showPdfSuccess, setShowPdfSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const solutionCardRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'vi-VN';

        recognition.onresult = (event: any) => {
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              const transcript = event.results[i][0].transcript;
              setProblemText((prev) => {
                const newText = prev + (prev.endsWith(' ') || prev.length === 0 ? '' : ' ') + transcript;
                return newText;
              });
            }
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsListening(false);
          if (event.error === 'not-allowed') {
            setErrorMsg('Vui lòng cấp quyền Micro trên trình duyệt để sử dụng tính năng đọc đề bài.');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setErrorMsg(null);
      setProblemText((prev) => prev + (prev.trim() && !prev.endsWith(' ') ? ' ' : ''));
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  React.useEffect(() => {
    if (initialProblemText) {
      setProblemText(initialProblemText);
      setActiveInputTab('text');
      setImagePreview(null);
      setSelectedFileName(null);
      onClearInitialProblem?.();
    }
  }, [initialProblemText, onClearInitialProblem]);

  const solvingMethods = [
    'Phương pháp Sư phạm chuẩn',
    'Phương pháp Sơ đồ đoạn thẳng',
    'Phương pháp Rút về đơn vị',
    'Phương pháp Giả thiết tạm',
    'Phương pháp Đại số / Lập phương trình',
    'Phương pháp Phân tích tỉ số',
    'Phương pháp Dùng hằng đẳng thức & Bất đẳng thức',
  ];

  function getCleanExamStatement(step: MathStep): string {
    let title = (step.title || '').trim().replace(/^bước\s*\d+\s*[:\-.]\s*/i, '');
    let exp = (step.explanation || '').trim().replace(/^bước\s*\d+\s*[:\-.]\s*/i, '');

    if (title.toLowerCase().includes('sơ đồ') || exp.toLowerCase().includes('sơ đồ') || step.diagramSvg) {
      return 'Ta có sơ đồ:';
    }

    if (title && exp) {
      const tLow = title.toLowerCase().replace(/[:.]$/, '').trim();
      const eLow = exp.toLowerCase().replace(/[:.]$/, '').trim();
      if (tLow === eLow) return title.endsWith(':') ? title : `${title}:`;
      if (eLow.startsWith(tLow)) return exp.endsWith(':') ? exp : `${exp}:`;
      if (tLow.startsWith(eLow)) return title.endsWith(':') ? title : `${title}:`;
    }

    const res = title || exp;
    if (res && !res.endsWith(':') && !res.endsWith('.') && step.mathLatex) {
      return `${res}:`;
    }
    return res;
  }

  const copyExamFormattedText = () => {
    if (!currentSolution) return;
    let text = `Đề bài: ${currentSolution.recognizedProblemText}\n\n`;
    text += `BÀI GIẢI\n\n`;
    currentSolution.steps.forEach((step) => {
      const stmt = getCleanExamStatement(step);
      if (stmt) {
        text += `${stmt}\n`;
      }
      if (step.mathLatex) {
        const cleanMath = step.mathLatex.replace(/\$/g, '').trim();
        text += `    ${cleanMath}\n\n`;
      } else {
        text += `\n`;
      }
    });
    text += `                                Đáp số: ${currentSolution.finalAnswer.replace(/\$/g, '').trim()}\n`;
    navigator.clipboard.writeText(text);
    setCopiedExamText(true);
    setTimeout(() => setCopiedExamText(false), 2200);
  };

  const sampleProblems = [
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Hiệu - Tỉ (Số viên bi của An và Bình)',
      text: 'An có nhiều hơn Bình 24 viên bi. Số bi của Bình bằng 2/5 số bi của An. Hỏi mỗi bạn có bao nhiêu viên bi?',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Tổng - Tỉ (Khối 4 chia hai tổ 80 học sinh)',
      text: 'Khối lớp 4 có tất cả 80 học sinh gồm Tổ 3 và Tổ 4. Biết số người của Tổ 3 bằng 3/5 số người của Tổ 4. Tính số người của mỗi tổ.',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Hiệu - Tỉ (Tuổi hai chị em hơn kém 6 tuổi)',
      text: 'Chị hơn em 6 tuổi. Biết rằng tuổi của em bằng 5/7 tuổi của chị. Tính tuổi của mỗi người hiện nay.',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 5' as GradeLevel,
      title: 'Toán Tỉ số dời dấu phẩy số thập phân (Hiệu 207,05)',
      text: 'Tìm số thập phân A, biết nếu dời dấu phẩy của số A sang phải hai chữ số ta được số B. Biết hiệu giữa số B và số A là 207,05.',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Trung bình cộng hơn (Vườn cây bác Phi)',
      text: 'Vườn nhà bác Phi trồng ba loại cây: cam, chanh, bưởi. Trong đó có 25 cây cam, 21 cây bưởi. Số cây chanh nhiều hơn trung bình cộng cả ba loại cây là 4 cây. Hỏi trong vườn có bao nhiêu cây chanh?',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Trung bình cộng ít hơn / kém (Số bánh 3 hộp)',
      text: 'Hộp thứ nhất có 24 cái bánh. Số bánh hộp thứ hai bằng 3/4 số bánh hộp thứ nhất. Hộp thứ ba có số bánh ít hơn trung bình cộng số bánh của 3 hộp là 2 cái. Hỏi hộp thứ ba có bao nhiêu cái bánh?',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Trung bình cộng bằng (Số hàng 3 xe)',
      text: 'Xe thứ nhất chở được 144 tạ hàng, xe thứ hai chở được nhiều hơn xe thứ nhất 24 tạ hàng. Xe thứ ba chở số hàng bằng trung bình cộng số hàng cả ba xe. Hỏi xe thứ ba chở bao nhiêu tạ hàng?',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Trung bình cộng kém 4 đối tượng (Số sách 4 lớp)',
      text: 'Thư viện lớp 4A có 210 quyển sách, lớp 4B có 190 quyển sách. Số sách trong thư viện lớp 4C bằng trung bình cộng số sách của lớp 4A và 4B. Số sách trong thư viện lớp 4D có ít hơn số sách trung bình của bốn lớp là 15 quyển. Hỏi lớp 4D có bao nhiêu quyển sách trong thư viện?',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 5' as GradeLevel,
      title: 'Toán Chuyển Động Ngược Chiều (Lớp 5)',
      text: 'Quãng đường AB dài 180 km. Một ô tô đi từ A đến B với vận tốc 54 km/h, cùng lúc đó một xe máy đi từ B về A với vận tốc 36 km/h. Hỏi sau bao lâu hai xe gặp nhau và chỗ gặp nhau cách A bao nhiêu km?',
      method: 'Phương pháp tính Vận tốc chuyển động ngược chiều',
    },
    {
      grade: 'Lớp 4' as GradeLevel,
      title: 'Toán Tìm Hai Số Khi Biết Tổng và Tỉ Số (Lớp 4)',
      text: 'Một thửa ruộng hình chữ nhật có chu vi 160m, chiều rộng bằng 3/5 chiều dài. Tính diện tích của thửa ruộng hình chữ nhật đó.',
      method: 'Phương pháp Sơ đồ đoạn thẳng',
    },
    {
      grade: 'Lớp 8' as GradeLevel,
      title: 'Giải Phương Trình Chứa Ẩn Ở Mẫu (Lớp 8)',
      text: 'Giải phương trình sau: (x + 2)/(x - 2) - 1/x = 2/[x(x - 2)]. Tìm điều kiện xác định và kết luận tập nghiệm.',
      method: 'Phương pháp Đại số / Lập phương trình',
    },
    {
      grade: 'Lớp 9' as GradeLevel,
      title: 'Phương Trình Bậc Hai và Định Lý Vi-ét (Lớp 9)',
      text: 'Cho phương trình bậc hai: x2 - 2(m - 1)x + m2 - 3 = 0. Tìm giá trị của m để phương trình có hai nghiệm phân biệt x1, x2 thỏa mãn: x1^2 + x2^2 = 14.',
      method: 'Phương pháp Đại số / Lập phương trình',
    },
  ];

  // Handle global paste for images
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        const text = e.clipboardData?.getData('text/plain');
        if (text) return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;
      
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            setActiveInputTab('image');
            setSelectedFileName(file.name || 'pasted-image.png');
            compressImageFile(file, 1600, 0.82)
              .then((compressed) => {
                setImagePreview(compressed.dataUrl);
                setErrorMsg(null);
              })
              .catch(() => {
                const reader = new FileReader();
                reader.onload = (event) => {
                  setImagePreview(event.target?.result as string);
                  setErrorMsg(null);
                };
                reader.readAsDataURL(file);
              });
            e.preventDefault();
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste as any);
    return () => window.removeEventListener('paste', handlePaste as any);
  }, []);

  // Handle Image Selection
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, JPEG, WEBP).');
        return;
      }
      setSelectedFileName(file.name);
      compressImageFile(file, 1600, 0.82)
        .then((compressed) => {
          setImagePreview(compressed.dataUrl);
          setErrorMsg(null);
        })
        .catch(() => {
          const reader = new FileReader();
          reader.onload = (event) => {
            setImagePreview(event.target?.result as string);
            setErrorMsg(null);
          };
          reader.readAsDataURL(file);
        });
    }
  };

  // Handle Document Upload (PDF, Word, TXT)
  

  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      setErrorMsg(null);

      // If text or markdown file, read directly
      if (file.name.endsWith('.txt') || file.name.endsWith('.md')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setProblemText(event.target?.result as string);
        };
        reader.readAsText(file);
      } else {
        // For PDF/Docx files, prompt or extract sample content
        setProblemText(`[Đã nạp file tài liệu: ${file.name}]. Hệ thống sẽ tự động trích xuất đề bài và dạng toán bên trong.`);
      }
    }
  };

  // Insert math symbol into text input at current cursor position
  const handleInsertSymbol = (symbol: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setProblemText((prev) => prev + symbol);
      return;
    }

    const start = textarea.selectionStart ?? problemText.length;
    const end = textarea.selectionEnd ?? problemText.length;
    const text = problemText;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const newText = before + symbol + after;
    setProblemText(newText);

    setTimeout(() => {
      textarea.focus();
      let targetCursor = start + symbol.length;
      if (symbol.includes('{a}')) {
        targetCursor = start + symbol.indexOf('{a}') + 1;
      } else if (symbol.includes('{x}')) {
        targetCursor = start + symbol.indexOf('{x}') + 1;
      } else if (symbol.includes('( )')) {
        targetCursor = start + symbol.indexOf('( )') + 2;
      } else if (symbol.includes('$  $')) {
        targetCursor = start + symbol.indexOf('$  $') + 2;
      }
      textarea.setSelectionRange(targetCursor, targetCursor);
    }, 10);
  };

  // Submit and solve
  const handleSolve = async () => {
    if (!problemText.trim() && !imagePreview) {
      setErrorMsg('Vui lòng nhập đề bài, tải ảnh hoặc tài liệu đề thi cần giải.');
      return;
    }

    setIsSolving(true);
    setErrorMsg(null);

    try {
      const payload: any = {
        gradeLevel: selectedGrade,
        curriculum: selectedCurriculum,
        customMethod: selectedMethod,
      };

      if (imagePreview) {
        payload.imageBase64 = imagePreview;
      }
      if (problemText.trim()) {
        payload.problemText = problemText.trim();
      }

      // Pass active knowledge base documents for intelligent RAG grounding
      const activeDocs = knowledgeList ? knowledgeList.filter((d) => d.isActive) : [];
      if (activeDocs.length > 0) {
        payload.activeKnowledgeBase = activeDocs.map((d) => ({
          title: d.title,
          fileName: d.fileName,
          gradeLevel: d.gradeLevel,
          topic: d.topic,
          learnedSummary: d.learnedSummary,
          keyRules: d.keyRules,
          sampleProblemPatterns: d.sampleProblemPatterns,
        }));
      }

      const data = await safeFetchJson('/api/gemini/solve-math', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!data || !data.success || !data.solution) {
        throw new Error(data?.error || 'Không thể giải bài toán. Vui lòng kiểm tra lại hình ảnh hoặc đề bài.');
      }

      const rawSolution: MathSolution = {
        ...data.solution,
        id: `sol-${Date.now()}`,
        createdAt: new Date().toISOString(),
        gradeLevel: selectedGrade,
        curriculum: selectedCurriculum,
        isFavorite: false,
      };

      const solution = enrichSolutionWithPedagogicalDiagram(
        rawSolution,
        rawSolution.recognizedProblemText || payload.problemText || ''
      );

      setCurrentSolution(solution);
      onSaveToHistory(solution);
      onXpGain(50, 'Giải thành công 1 bài toán mới');

      // Trigger celebratory confetti
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Có lỗi xảy ra khi phân tích và giải bài toán. Vui lòng thử lại.');
    } finally {
      setIsSolving(false);
    }
  };

  // Copy raw LaTeX
  const handleCopyLatex = () => {
    if (!currentSolution) return;
    const latexLines = [
      `\\section*{${currentSolution.problemTitle}}`,
      `\\textbf{Đề bài:} ${currentSolution.recognizedProblemText}`,
      `\\textbf{Phương pháp:} ${currentSolution.methodName}`,
      `**Công thức:** ` + currentSolution.coreFormula,
      `\\subsection*{Lời giải chi tiết:}`
    ];

    currentSolution.steps.forEach((s) => {
      latexLines.push(`\\paragraph{Bước ${s.stepNumber}: ${s.title}}`);
      latexLines.push(s.explanation);
      latexLines.push(`\\[ ${s.mathLatex.replace(/\$/g, '')} \\]`);
    });

    latexLines.push(`\\textbf{Đáp số:} ${currentSolution.finalAnswer}`);

    navigator.clipboard.writeText(latexLines.join('\n\n'));
    setCopiedLatex(true);
    setTimeout(() => setCopiedLatex(false), 2500);
  };

  // Export solution sheet to high-quality PDF
  const handleExportPdf = async () => {
    if (!currentSolution) return;
    setIsExportingPdf(true);
    setPdfExportStatus('Đang chuẩn bị trang in...');
    try {
      await exportMathSolutionToPdf(
        currentSolution,
        solutionCardRef.current,
        (status) => setPdfExportStatus(status)
      );
      setShowPdfSuccess(true);
      setTimeout(() => setShowPdfSuccess(false), 3000);
    } catch (err: any) {
      console.warn('PDF export encountered issue, falling back to print dialog:', err);
      // If canvas generation fails, attempt standard window.print() fallback
      try {
        window.print();
      } catch (printErr) {
        console.warn('Print fallback failed:', printErr);
      }
    } finally {
      setIsExportingPdf(false);
      setPdfExportStatus(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Hero Title */}
      <div className="bg-[#4A2B0F] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8DC]/10 text-[#FBBF24] text-xs font-semibold backdrop-blur-xs mb-3 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>AI Đa Phương Thức • Nhận diện Chữ viết tay, Ảnh, Word, PDF</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Giải Toán Thông Minh
            </h1>
            <p className="text-sm sm:text-base text-[#FFF8DC]/85 mt-2 leading-relaxed opacity-90">
              Hỗ trợ giải chi tiết từng bước, định dạng công thức LaTeX sắc nét, giải thích sư phạm trực quan và tương tác hỏi đáp trực tiếp với Gia Sư AI.
            </p>
          </div>

          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="self-start md:self-center px-4 py-2.5 bg-[#FFF8DC]/15 hover:bg-[#FFF8DC]/25 text-[#FFF8DC] rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border border-white/20 shadow-xs cursor-pointer flex-shrink-0"
              title="Xem hướng dẫn chi tiết cách giải toán, chụp ảnh, hỏi gia sư và xuất PDF"
            >
              <HelpCircle className="w-4 h-4 text-[#D97706]" />
              <span>Hướng dẫn sử dụng</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Input Card vs Solution Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Multimodal Input Panel (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] shadow-xs overflow-hidden">
            {/* Input Mode Tabs */}
            <div className="grid grid-cols-4 bg-[#FFF8DC] p-1.5 border-b border-[#D4AF37] text-xs font-bold gap-1">
              <button
                type="button"
                onClick={() => setActiveInputTab('image')}
                className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  activeInputTab === 'image'
                    ? 'bg-[#FDE68A] text-[#4A2B0F] border border-[#F59E0B] shadow-2xs'
                    : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F]'
                }`}
              >
                <Camera className="w-4 h-4 text-[#D97706]" />
                <span className="truncate">Ảnh đề bài</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveInputTab('doc')}
                className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  activeInputTab === 'doc'
                    ? 'bg-[#FDE68A] text-[#4A2B0F] border border-[#F59E0B] shadow-2xs'
                    : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F]'
                }`}
              >
                <FileText className="w-4 h-4 text-[#D97706]" />
                <span className="truncate">Tài liệu</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveInputTab('text')}
                className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  activeInputTab === 'text'
                    ? 'bg-[#FDE68A] text-[#4A2B0F] border border-[#F59E0B] shadow-2xs'
                    : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F]'
                }`}
              >
                <FileCode className="w-4 h-4 text-[#D97706]" />
                <span className="truncate">Nhập LaTeX</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveInputTab('sample')}
                className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  activeInputTab === 'sample'
                    ? 'bg-[#FDE68A] text-[#4A2B0F] border border-[#F59E0B] shadow-2xs'
                    : 'text-[#4A2B0F]/70 hover:text-[#4A2B0F]'
                }`}
              >
                <BookOpen className="w-4 h-4 text-[#D97706]" />
                <span className="truncate">Mẫu SGK</span>
              </button>
            </div>

            {/* Input Content Area */}
            <div className="p-5 space-y-4">
              {/* Option 1: Image Upload / Camera */}
              {activeInputTab === 'image' && (
                <div className="space-y-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  {imagePreview ? (
                    <div className="relative rounded-xl border border-[#D97706] overflow-hidden bg-[#FFF8DC] group">
                      <img
                        src={imagePreview}
                        alt="Đề bài chụp"
                        className="w-full max-h-60 object-contain mx-auto"
                      />
                      <div className="absolute inset-0 bg-[#4A2B0F]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 bg-[#FFF8DC] text-[#4A2B0F] rounded-lg text-xs font-bold shadow-md hover:bg-[#FFF8DC]"
                        >
                          Đổi ảnh khác
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview(null);
                            setSelectedFileName(null);
                          }}
                          className="px-3 py-1.5 bg-[#DC2626] text-white rounded-lg text-xs font-bold shadow-md hover:bg-[#991B1B]"
                        >
                          Xóa ảnh
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-[#D4AF37] hover:border-[#D97706] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[#FFF8DC] hover:bg-[#FDE68A]/20 group"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] text-[#92400E] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <Camera className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-[#4A2B0F]">
                        Chụp ảnh bài tập hoặc tải ảnh đề bài
                      </p>
                      <p className="text-xs text-[#4A2B0F]/70 mt-1">
                        Hỗ trợ ảnh chụp vở bài tập, sách giáo khoa, chữ viết tay hoặc đề thi (PNG, JPG)
                      </p>
                    </div>
                  )}

                  {/* Optional Supplementary Note */}
                  <div>
                    <label className="block text-xs font-semibold text-[#4A2B0F] mb-1">
                      Ghi chú thêm hoặc phần câu hỏi muốn giải (không bắt buộc):
                    </label>
                    <input
                      type="text"
                      value={problemText}
                      onChange={(e) => setProblemText(e.target.value)}
                      placeholder="Ví dụ: Chỉ giải câu b và câu c; hoặc giải theo cách rút về đơn vị..."
                      className="w-full px-3 py-2 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F]"
                    />
                  </div>
                </div>
              )}

              {/* Option 2: Document Upload */}
              {activeInputTab === 'doc' && (
                <div className="space-y-3">
                  <input
                    type="file"
                    ref={docInputRef}
                    onChange={handleDocFileChange}
                    accept=".pdf,.docx,.doc,.txt,.md"
                    className="hidden"
                  />

                  <div
                    onClick={() => docInputRef.current?.click()}
                    className="border-2 border-dashed border-[#D4AF37] hover:border-[#D97706] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[#FFF8DC] hover:bg-[#FDE68A]/20"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] text-[#92400E] flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-[#4A2B0F]">
                      Tải lên file đề bài (Word, PDF, TXT)
                    </p>
                    <p className="text-xs text-[#4A2B0F]/70 mt-1">
                      Hệ thống tự động trích xuất nội dung toán học và biểu thức
                    </p>
                    
                    

                    {selectedFileName && (
                      <span className="inline-block mt-3 px-3 py-1 bg-[#FDE68A] text-[#92400E] border border-[#F59E0B] rounded-full text-xs font-semibold">
                        Đã chọn: {selectedFileName}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A2B0F] mb-1">
                      Nội dung trích xuất / Đề bài:
                    </label>
                    <textarea
                      rows={3}
                      value={problemText}
                      onChange={(e) => setProblemText(e.target.value)}
                      placeholder="Nội dung bài toán từ file..."
                      className="w-full p-3 text-xs bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-[#4A2B0F]"
                    />
                  </div>
                </div>
              )}

              {/* Option 3: Direct Text & LaTeX Input */}
              {activeInputTab === 'text' && (
                <div className="space-y-3">
                  <div className="relative">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-[#4A2B0F]">
                        Nhập đề bài toán (hỗ trợ công thức LaTeX $...$):
                      </label>
                      {speechSupported && (
                        <button
                          type="button"
                          onClick={toggleListening}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isListening 
                              ? 'bg-red-100 text-red-600 animate-pulse border border-red-200' 
                              : 'bg-[#FDE68A] text-[#92400E] hover:bg-[#F59E0B] border border-[#F59E0B]'
                          }`}
                          title="Nhập bằng giọng nói"
                        >
                          {isListening ? (
                            <>
                              <MicOff className="w-3.5 h-3.5" />
                              <span>Đang nghe...</span>
                            </>
                          ) : (
                            <>
                              <Mic className="w-3.5 h-3.5" />
                              <span>Đọc đề bài</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <textarea
                      ref={textareaRef}
                      rows={4}
                      value={problemText}
                      onChange={(e) => setProblemText(e.target.value)}
                      placeholder="Ví dụ: Một mảnh đất hình chữ nhật có chu vi 120m, chiều dài hơn chiều rộng 20m. Tính diện tích mảnh đất đó..."
                      className="w-full p-3 text-sm bg-[#FFF8DC] border border-[#D4AF37] rounded-xl focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706] font-sans text-[#4A2B0F]"
                    />
                  </div>

                  {/* Math Symbols Bar */}
                  <MathSymbolsBar onInsert={handleInsertSymbol} />

                  {/* Live Formula Preview if problemText has content */}
                  {problemText.trim() && (
                    <div className="p-3 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl space-y-1.5 animate-in fade-in">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#92400E]">
                        <span className="flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-[#D97706]" />
                          Xem trước công thức & biểu thức hiển thị:
                        </span>
                        <span className="text-[10px] font-normal text-[#4A2B0F]/60">Tự động kết xuất LaTeX KaTeX</span>
                      </div>
                      <div className="text-xs text-[#4A2B0F] p-2.5 bg-white/70 rounded-lg border border-[#D4AF37]/50 min-h-[38px] flex items-center leading-relaxed">
                        <LatexRenderer content={problemText} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Option 4: Sample SGK Problems */}
              {activeInputTab === 'sample' && (
                <div className="space-y-2.5">
                  <p className="text-xs text-[#4A2B0F]/70">
                    Bấm vào một bài toán mẫu chuẩn SGK để thử nghiệm bộ giải ngay lập tức:
                  </p>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {sampleProblems.map((sp, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setProblemText(sp.text);
                          setSelectedGrade(sp.grade);
                          setSelectedMethod(sp.method);
                          setImagePreview(null);
                        }}
                        className="p-3 rounded-xl border border-[#D4AF37] bg-[#FFF8DC] hover:bg-[#FDE68A]/40 hover:border-[#D97706] transition-all cursor-pointer text-left group"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-[#4A2B0F] group-hover:text-[#92400E]">
                            {sp.title}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FDE68A] text-[#92400E] border border-[#F59E0B]">
                            {sp.grade}
                          </span>
                        </div>
                        <p className="text-xs text-[#4A2B0F]/80 line-clamp-2">{sp.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Grade & Pedagogical Preferences Customization */}
              <div className="pt-3 border-t border-[#D4AF37] space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#4A2B0F] mb-1">
                      Cấp Lớp:
                    </label>
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                      className="w-full px-2.5 py-1.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-lg text-xs font-semibold text-[#4A2B0F] focus:bg-[#FFF8DC] focus:outline-none focus:ring-1 focus:ring-[#D97706]"
                    >
                      <optgroup label="Tiểu Học (Cấp 1)">
                        <option value="Lớp 1">Lớp 1</option>
                        <option value="Lớp 2">Lớp 2</option>
                        <option value="Lớp 3">Lớp 3</option>
                        <option value="Lớp 4">Lớp 4</option>
                        <option value="Lớp 5">Lớp 5</option>
                      </optgroup>
                      <optgroup label="THCS (Cấp 2)">
                        <option value="Lớp 6">Lớp 6</option>
                        <option value="Lớp 7">Lớp 7</option>
                        <option value="Lớp 8">Lớp 8</option>
                        <option value="Lớp 9">Lớp 9</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#4A2B0F] mb-1">
                      Bộ Sách:
                    </label>
                    <select
                      value={selectedCurriculum}
                      onChange={(e) => setSelectedCurriculum(e.target.value as CurriculumType)}
                      className="w-full px-2.5 py-1.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-lg text-xs font-semibold text-[#4A2B0F] focus:bg-[#FFF8DC] focus:outline-none focus:ring-1 focus:ring-[#D97706] truncate"
                    >
                      <option value="Kết nối tri thức với cuộc sống">Kết nối tri thức</option>
                      <option value="Chuẩn Bộ GD&ĐT">Chương trình GDPT 2018</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4A2B0F] mb-1">
                    Phương pháp giải ưu tiên:
                  </label>
                  <select
                    value={selectedMethod}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-lg text-xs font-medium text-[#4A2B0F] focus:bg-[#FFF8DC] focus:outline-none focus:ring-1 focus:ring-[#D97706]"
                  >
                    {solvingMethods.map((m, idx) => (
                      <option key={idx} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Knowledge Base Grounding Status Badge */}
                {knowledgeList && knowledgeList.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-[#FDE68A]/70 border border-[#D97706] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-[#D97706] text-white flex items-center justify-center">
                        <Brain className="w-3 h-3" />
                      </div>
                      <div>
                        <span className="font-bold text-[#4A2B0F]">Kho Tri Thức: </span>
                        <span className="text-[#6B3E11]">
                          {knowledgeList.filter((d) => d.isActive).length} tài liệu đang kích hoạt
                        </span>
                      </div>
                    </div>
                    {onOpenKnowledgeHub && (
                      <button
                        type="button"
                        onClick={onOpenKnowledgeHub}
                        className="text-[11px] font-bold text-[#92400E] hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Quản lý</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Error Notification */}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#FCEEE9] border border-[#DC2626] text-[#DC2626] text-xs flex items-center gap-2">
                  <span className="font-bold">Lỗi:</span>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Solve Action Button */}
              <button
                type="button"
                disabled={isSolving || (!problemText.trim() && !imagePreview)}
                onClick={handleSolve}
                className="w-full py-3 px-4 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold rounded-xl text-sm shadow-xs flex items-center justify-center gap-2 transition-all transform active:scale-[0.99] cursor-pointer"
              >
                {isSolving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>AI đang phân tích & giải chi tiết...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                    <span>Giải Chi Tiết Từng Bước</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Solution Presentation Area (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-4">
          {currentSolution ? (
            <div
              ref={solutionCardRef}
              className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] shadow-xs overflow-hidden print:border-none print:shadow-none"
            >
              {/* Solution Header & Actions */}
              <div className="p-5 bg-[#4A2B0F] text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#D97706] text-white">
                      {currentSolution.gradeLevel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FDE68A] text-[#92400E]">
                      {currentSolution.topic}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#6B3E11] text-[#FFF8DC]">
                      {currentSolution.curriculum?.replace(/chuẩn\s*(bộ\s*gd&đt|bgd&đt)/gi, 'GDPT 2018')}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white">{currentSolution.problemTitle}</h2>
                </div>

                {/* Quick Action Tools */}
                <div className="flex flex-wrap items-center gap-2 no-print">
                  {/* View Mode Toggle: Standard Exam Paper vs Pedagogical Analysis */}
                  <div className="flex items-center gap-1 p-1 bg-[#4A2B0F]/30 rounded-xl mr-auto sm:mr-2">
                    <button
                      type="button"
                      onClick={() => setSolutionViewTab('exam')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        solutionViewTab === 'exam'
                          ? 'bg-[#DC2626] text-white shadow-xs'
                          : 'text-[#FFF8DC] hover:bg-[#FFF8DC]/10'
                      }`}
                      title="Hiển thị bài giải chuẩn như khi đi thi hoặc làm bài kiểm tra đạt điểm 10"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Chuẩn bài thi</span>
                      <span className="px-1.5 py-0.2 text-[9.5px] bg-white/20 rounded font-normal hidden md:inline">Điểm 10</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSolutionViewTab('pedagogy')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        solutionViewTab === 'pedagogy'
                          ? 'bg-[#1E3A8A] text-white shadow-xs'
                          : 'text-[#FFF8DC] hover:bg-[#FFF8DC]/10'
                      }`}
                      title="Xem phân tích sư phạm mở rộng, mẹo giải, cách thử lại và bài tập tương tự"
                    >
                      <Brain className="w-3.5 h-3.5" />
                      <span>Phân tích sư phạm</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={copyExamFormattedText}
                    className="p-2 px-2.5 rounded-xl bg-[#FFF8DC]/10 hover:bg-[#FFF8DC]/20 text-[#FFF8DC] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Sao chép bài giải chuẩn dạng văn bản thi/kiểm tra để dán vào Word, Zalo, tài liệu..."
                  >
                    {copiedExamText ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span className="hidden sm:inline">{copiedExamText ? 'Đã chép bài thi' : 'Chép bài thi'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isExportingPdf}
                    onClick={handleExportPdf}
                    className="p-2 px-3 rounded-xl bg-[#DC2626] hover:bg-[#991B1B] disabled:opacity-75 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    title="Tải file PDF bài giải về máy (chuẩn A4 lề rộng không tràn viền)"
                  >
                    {isExportingPdf ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>{pdfExportStatus || 'Đang tạo PDF...'}</span>
                      </>
                    ) : showPdfSuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#FFF8DC]" />
                        <span>Đã tải PDF!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Tải PDF</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => exportMathSolutionToWord(currentSolution)}
                    className="p-2 px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    title="Tải file Word (.docx) bài giải về máy để chỉnh sửa"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải Word (.docx)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => printMathSolutionDirect(currentSolution)}
                    className="p-2 px-3 rounded-xl bg-[#FFF8DC]/10 hover:bg-[#FFF8DC]/20 text-[#FFF8DC] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="In trực tiếp phiếu bài giải ra máy in"
                  >
                    <Printer className="w-4 h-4" />
                    <span className="hidden sm:inline">In Bài Giải</span>
                  </button>

                  <button
                    onClick={() => onOpenTutor(null)}
                    className="px-3 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    <Bot className="w-4 h-4" />
                    <span>Hỏi Gia Sư AI</span>
                  </button>
                </div>
              </div>

              {/* Solution Body */}
              <div className="p-4 sm:p-6 space-y-6">
                {(() => {
                  const resolvedDiagramSvg = getPedagogicalDiagramSvg(
                    (currentSolution.recognizedProblemText || '') + ' ' + (currentSolution.problemTitle || ''),
                    currentSolution.steps.map((s) => (s?.title || '') + ' ' + (s?.explanation || '')).join(' '),
                    currentSolution.diagramSvg || (currentSolution as any).svgDiagram || ''
                  );

                  const displaySteps = currentSolution.steps.filter((step, idx, arr) => {
                    const stmt = getCleanExamStatement(step);
                    if (stmt === 'Ta có sơ đồ:') {
                      if (idx > 0 && getCleanExamStatement(arr[idx - 1]) === 'Ta có sơ đồ:') {
                        return false;
                      }
                    }
                    return true;
                  });

                  return solutionViewTab === 'exam' ? (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      {/* Header banner explaining exam standard */}
                      <div className="flex flex-wrap items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 gap-2">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            <strong>Trình bày như khi thi hay kiểm tra:</strong> Tiêu đề BÀI GIẢI căn giữa, câu lời giải rõ ràng, phép tính thụt dòng kèm đơn vị, sơ đồ đoạn thẳng chuẩn sư phạm và đáp số căn phải.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={copyExamFormattedText}
                          className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline shrink-0 cursor-pointer"
                        >
                          {copiedExamText ? '✓ Đã sao chép bài làm' : '📋 Sao chép bài làm'}
                        </button>
                      </div>

                      {/* Paper Exam Container */}
                      <div className="bg-white border-2 border-slate-300 rounded-2xl p-5 sm:p-8 shadow-sm relative font-sans">
                        {/* Paper Top Header */}
                        <div className="border-b-2 border-slate-800 pb-3 mb-5 flex flex-wrap items-center justify-between text-xs text-slate-600 font-semibold uppercase tracking-wider gap-2">
                          <span>Lớp: {currentSolution.gradeLevel}</span>
                          <span>Môn: Toán học</span>
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Chuẩn mực thi & kiểm tra
                          </span>
                        </div>

                        {/* Problem Statement on Exam Paper */}
                        <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-slate-600" />
                            <span>Đề bài:</span>
                          </div>
                          <div className="text-[14.5px] sm:text-[15px] text-slate-900 font-medium leading-relaxed">
                            <LatexRenderer content={currentSolution.recognizedProblemText} />
                          </div>
                        </div>

                        {/* Centered BÀI GIẢI */}
                        <div className="text-center my-6">
                          <h2 className="text-lg sm:text-xl font-bold text-[#b91c1c] uppercase tracking-widest font-serif inline-block border-b-2 border-[#b91c1c] pb-1 px-5">
                            BÀI GIẢI
                          </h2>
                        </div>

                        {/* Solution Content */}
                        <div className="space-y-4 text-[15px] sm:text-[15.5px] text-slate-900 leading-relaxed">
                          {displaySteps.map((step, idx) => {
                            const statement = getCleanExamStatement(step);
                            const isDiagramStep = statement.toLowerCase().includes('sơ đồ') || !!step.diagramSvg;
                            const rawDiagramSvg = resolvedDiagramSvg || step.diagramSvg || null;
                            const diagramSvg = isDiagramStep && rawDiagramSvg ? cleanRatioTapeDiagramSvg(rawDiagramSvg, currentSolution.recognizedProblemText || '') : null;

                            return (
                              <div key={idx} className="space-y-2 break-inside-avoid">
                                {/* Câu lời giải */}
                                {statement && (
                                  <div className="font-semibold text-slate-900 text-[15px] sm:text-[15.5px]">
                                    <LatexRenderer content={statement} />
                                  </div>
                                )}

                                {/* Sơ đồ đoạn thẳng nếu có */}
                                {diagramSvg && (
                                  <div className="my-3 py-3 px-4 bg-slate-50/60 rounded-xl border border-slate-200 flex flex-col items-center justify-center overflow-x-auto shadow-2xs">
                                    <div dangerouslySetInnerHTML={{ __html: diagramSvg }} />
                                  </div>
                                )}

                                {/* Dòng phép tính thụt dòng như học sinh viết trong bài thi */}
                                {step.mathLatex && !isDiagramStep && (
                                  <div className="pl-6 sm:pl-12 font-bold text-slate-950 text-[15.5px] sm:text-[16.5px] my-1">
                                    <LatexRenderer content={step.mathLatex} />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Đáp số căn phải */}
                        <div className="mt-8 pt-4 border-t-2 border-slate-200 flex justify-end">
                          <div className="text-right text-base sm:text-lg font-bold text-[#b91c1c] space-y-1">
                            <div className="flex items-center justify-end gap-2">
                              <span>Đáp số:</span>
                              <LatexRenderer content={currentSolution.finalAnswer} className="text-[#b91c1c]" inline />
                            </div>
                          </div>
                        </div>

                        {/* Exam Footer Note */}
                        <div className="mt-8 pt-3 border-t border-dashed border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
                          <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Trình bày chuẩn mẫu Bộ GD&ĐT • Đầy đủ câu lời giải, phép tính và đáp số
                          </span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => printMathSolutionDirect(currentSolution)}
                              className="text-slate-700 hover:text-slate-900 font-bold underline cursor-pointer"
                            >
                              In bài thi
                            </button>
                            <span>•</span>
                            <button
                              type="button"
                              onClick={() => exportMathSolutionToWord(currentSolution)}
                              className="text-blue-700 hover:text-blue-900 font-bold underline cursor-pointer"
                            >
                              Tải Word (.docx)
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* MODE 2: PHÂN TÍCH SƯ PHẠM & HƯỚNG DẪN TỰ HỌC */
                    <div className="space-y-6 animate-in fade-in duration-200">
                      {/* 1. Recognized Problem Summary */}
                      <div className="p-4 rounded-xl bg-[#FFF8DC] border border-[#D4AF37]">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#92400E] uppercase tracking-wider mb-2">
                          <FileText className="w-4 h-4 text-[#D97706]" />
                          <span>Đề bài được nhận diện</span>
                        </div>
                        <div className="text-sm text-[#4A2B0F] font-medium leading-relaxed">
                          <LatexRenderer content={currentSolution.recognizedProblemText} />
                        </div>

                        {/* Given & Target */}
                        {currentSolution.givenAndTarget && (
                          <div className="mt-3 pt-3 border-t border-[#D4AF37] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="bg-[#FFF8DC] p-2.5 rounded-lg border border-[#D4AF37]">
                              <span className="font-bold text-[#4A2B0F] block mb-1">
                                📌 Cho biết (Giả thiết):
                              </span>
                              <ul className="list-disc list-inside text-[#4A2B0F]/80 space-y-1">
                                {currentSolution.givenAndTarget.given.map((g, i) => (
                                  <li key={i}>
                                    <LatexRenderer content={g} className="inline" />
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="bg-[#FFF8DC] p-2.5 rounded-lg border border-[#D4AF37]">
                              <span className="font-bold text-[#4A2B0F] block mb-1">
                                🎯 Cần tìm (Kết luận):
                              </span>
                              <div className="text-[#4A2B0F]/80">
                                <LatexRenderer content={currentSolution.givenAndTarget.toFind} />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Knowledge Grounding Citation Banner */}
                      {((currentSolution.appliedKnowledgeDocs && currentSolution.appliedKnowledgeDocs.length > 0) ||
                        currentSolution.knowledgeCitation) && (
                        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#DEF7EC] via-[#FDE68A] to-[#DEF7EC] border-2 border-[#31C48D] shadow-xs space-y-2.5 animate-in fade-in duration-300">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs font-black text-[#03543F] uppercase tracking-wide">
                              <Brain className="w-4 h-4 text-[#31C48D]" />
                              <span>Áp Dụng Tri Thức Từ Kho Tài Liệu Cá Nhân</span>
                            </div>
                            {onOpenKnowledgeHub && (
                              <button
                                type="button"
                                onClick={onOpenKnowledgeHub}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FFF8DC]/90 hover:bg-[#FFF8DC] text-[#03543F] border border-[#31C48D]/40 transition-all shadow-2xs cursor-pointer"
                              >
                                Mở Kho Tri Thức 📖
                              </button>
                            )}
                          </div>

                          {currentSolution.knowledgeCitation && (
                            <div className="text-xs font-bold text-[#03543F] leading-relaxed flex items-center gap-1.5">
                              <span className="shrink-0">📌</span>
                              <LatexRenderer content={currentSolution.knowledgeCitation} inline />
                            </div>
                          )}

                          {currentSolution.appliedKnowledgeDocs &&
                            currentSolution.appliedKnowledgeDocs.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                {currentSolution.appliedKnowledgeDocs.map((doc, dIdx) => (
                                  <div
                                    key={dIdx}
                                    className="bg-[#FFF8DC]/90 p-2.5 rounded-xl border border-[#31C48D]/40 text-xs space-y-1 shadow-2xs"
                                  >
                                    <div className="font-extrabold text-[#4A2B0F] truncate">
                                      📄 {doc.title}
                                    </div>
                                    <div className="text-[11px] text-[#6B3E11]">
                                      <strong>Quy tắc áp dụng:</strong>{' '}
                                      <LatexRenderer content={doc.matchedRule} inline />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                        </div>
                      )}

                      {/* 2. Solving Method & Core Formula */}
                      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FDE68A]/50 border border-[#F59E0B]">
                        <div>
                          <span className="text-[11px] font-bold text-[#92400E] uppercase tracking-wider block">
                            Phương pháp áp dụng:
                          </span>
                          <span className="text-sm font-extrabold text-[#4A2B0F]">
                            <LatexRenderer content={currentSolution.methodName} inline />
                          </span>
                        </div>
                        {currentSolution.coreFormula && (
                          <div className="text-right">
                            <span className="text-[11px] font-bold text-[#92400E] uppercase tracking-wider block">
                              Công thức then chốt:
                            </span>
                            <div className="text-sm font-bold text-[#4A2B0F]">
                              <LatexRenderer content={currentSolution.coreFormula} inline />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 3. Detailed Step-by-Step Breakdown */}
                      <div className="space-y-2 mt-6">
                        <div className="flex items-center justify-between border-b border-[#b91c1c] pb-2 mb-4">
                          <h3 className="text-base font-bold text-[#b91c1c] uppercase tracking-wider">
                            Bài giải chi tiết
                          </h3>
                        </div>

                        <div className="space-y-0 text-sm">
                          {displaySteps.map((step) => {
                            const cleanStmt = getCleanExamStatement(step);
                            const isDiagram = cleanStmt.toLowerCase().includes('sơ đồ') || !!step.diagramSvg;
                            const rawDiagramSvg = resolvedDiagramSvg || step.diagramSvg || null;
                            const diagramSvg = isDiagram && rawDiagramSvg ? cleanRatioTapeDiagramSvg(rawDiagramSvg, currentSolution.recognizedProblemText || '') : null;

                            return (
                              <div
                                key={step.stepNumber}
                                className="py-3 relative group break-inside-avoid border-b border-[#D4AF37]/20 last:border-0"
                              >
                                <div className="flex items-start justify-between gap-3 mb-1">
                                  <h4 className="text-sm font-bold text-[#1e3a8a]">
                                    <LatexRenderer content={cleanStmt} />
                                  </h4>

                                  <button
                                    type="button"
                                    onClick={() => onOpenTutor(step)}
                                    className="no-print opacity-0 group-hover:opacity-100 text-[11px] text-[#92400E] hover:text-[#4A2B0F] bg-[#FDE68A] hover:bg-[#F59E0B] px-2 py-0.5 rounded flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                                    title="Hỏi Gia sư AI giải thích thêm về bước này"
                                  >
                                    <Bot className="w-3 h-3" />
                                    <span>Hỏi</span>
                                  </button>
                                </div>

                                {/* Diagram SVG */}
                                {diagramSvg && (
                                  <div className="my-3 p-2.5 rounded-2xl bg-gradient-to-b from-[#FFFDF5] to-[#FFF8DC] border border-[#D4AF37]/40 shadow-xs flex flex-col items-center">
                                    <div dangerouslySetInnerHTML={{ __html: diagramSvg }} />
                                  </div>
                                )}

                                {/* Math Formula Card */}
                                {step.mathLatex && !isDiagram && (
                                  <div className="pl-4 sm:pl-8 my-1 text-[#0f172a] font-semibold text-[15px]">
                                    <LatexRenderer content={step.mathLatex} />
                                  </div>
                                )}

                                {/* Pedagogical Note */}
                                {step.pedagogicalNote && (
                                  <div className="mt-2 text-[13px] text-[#d97706] flex items-start gap-1.5 italic">
                                    <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <strong className="font-semibold not-italic">Lưu ý sư phạm: </strong>
                                      <LatexRenderer content={step.pedagogicalNote} inline />
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 4. Final Answer Box */}
                      <div className="mt-4 pt-4 border-t border-dashed border-[#cbd5e1]">
                        <div className="flex justify-end items-center gap-2 text-base font-bold text-[#b91c1c]">
                          <span>Đáp số:</span>
                          <LatexRenderer content={currentSolution.finalAnswer} className="text-[#b91c1c]" inline />
                        </div>
                      </div>

                      {/* 5. Verification Method */}
                      {currentSolution.verificationMethod && (
                        <div className="mt-4 text-[13px] text-[#4b5563] border-t border-[#e2e8f0] pt-3">
                          <span className="font-semibold block mb-1">
                            🔍 Cách thử lại và kiểm tra kết quả:
                          </span>
                          <LatexRenderer content={currentSolution.verificationMethod} />
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* 6. Key Concepts & Flashcards */}
                {currentSolution.keyConcepts && currentSolution.keyConcepts.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold text-[#4A2B0F] uppercase tracking-wider">
                      💡 Kiến thức cốt lõi cần nhớ:
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentSolution.keyConcepts.map((kc, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-[#FDE68A]/40 border border-[#F59E0B]">
                          <span className="font-bold text-xs text-[#92400E] block mb-1">
                            <LatexRenderer content={kc.term} inline />
                          </span>
                          <div className="text-xs text-[#4A2B0F]/80">
                            <LatexRenderer content={kc.description} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 7. Similar Problems for Self-drill */}
                {currentSolution.similarProblems && currentSolution.similarProblems.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-extrabold text-[#4A2B0F] uppercase tracking-wider">
                      🎯 Bài toán tương tự để tự luyện tập:
                    </h4>
                    <div className="space-y-2">
                      {currentSolution.similarProblems.map((sp, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl border border-[#D4AF37] bg-[#FFF8DC] hover:border-[#D97706] transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-bold text-xs text-[#4A2B0F]">{sp.title}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSimilarIndex(expandedSimilarIndex === idx ? null : idx)
                              }
                              className="text-[11px] font-semibold text-[#92400E] hover:text-[#4A2B0F] cursor-pointer"
                            >
                              {expandedSimilarIndex === idx ? 'Ẩn gợi ý' : 'Xem gợi ý giải'}
                            </button>
                          </div>
                          <div className="text-xs text-[#4A2B0F]/90 mb-2">
                            <LatexRenderer content={sp.problem || (sp as any).question || ''} />
                          </div>
                          {expandedSimilarIndex === idx && (
                            <div className="p-2.5 rounded-lg bg-[#FDE68A]/50 border border-[#F59E0B] text-xs text-[#4A2B0F] animate-in fade-in">
                              <span className="font-bold text-[#92400E]">Gợi ý: </span>
                              <LatexRenderer content={sp.hint} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Empty State / Welcome Guide */
            <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-8 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-[#FDE68A] text-[#92400E] flex items-center justify-center mx-auto shadow-inner">
                <Brain className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#4A2B0F]">
                  Chưa có bài toán nào đang được giải
                </h3>
                <p className="text-xs sm:text-sm text-[#4A2B0F]/70 mt-1 max-w-md mx-auto">
                  Hãy chụp ảnh đề bài, tải tài liệu hoặc chọn bài mẫu từ sách giáo khoa ở khung bên trái để bắt đầu.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-left max-w-xl mx-auto">
                <div className="p-3.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37]">
                  <span className="text-lg mb-1 block">📸</span>
                  <h4 className="text-xs font-bold text-[#4A2B0F]">Nhận diện ảnh quang học</h4>
                  <p className="text-[11px] text-[#4A2B0F]/70 mt-0.5">
                    Tự động đọc chữ viết tay, hình vẽ và công thức toán học.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37]">
                  <span className="text-lg mb-1 block">📐</span>
                  <h4 className="text-xs font-bold text-[#4A2B0F]">Chuẩn chương trình GDPT</h4>
                  <p className="text-[11px] text-[#4A2B0F]/70 mt-0.5">
                    Phương pháp giải chuẩn cho cả Tiểu học và THCS.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FFF8DC] border border-[#D4AF37]">
                  <span className="text-lg mb-1 block">🤖</span>
                  <h4 className="text-xs font-bold text-[#4A2B0F]">Gia sư AI tương tác</h4>
                  <p className="text-[11px] text-[#4A2B0F]/70 mt-0.5">
                    Đặt câu hỏi bất cứ khi nào em chưa hiểu rõ bước làm.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
