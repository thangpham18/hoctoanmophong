import React, { useState, useRef } from 'react';
import {
  Folder,
  FolderOpen,
  FolderTree,
  FileText,
  Image as ImageIcon,
  FileCheck,
  Upload,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Sparkles,
  Search,
  Filter,
  CheckSquare,
  Square,
  Eye,
  ArrowRight,
  Brain,
  Layers,
  X,
  RefreshCw,
  HardDrive,
  FileSpreadsheet,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ScannedFileItem,
  ScannedFolderSummary,
  scanDropItemsRecursively,
  buildScannedFileList,
  formatBytes,
} from '../utils/folderScanner';
import { KnowledgeDocument, GradeLevel } from '../types';

interface FolderScannerSectionProps {
  onLearnDocument: (
    file: File,
    fileType: 'image' | 'pdf' | 'docx' | 'text',
    relativePath: string,
    gradeLevel: GradeLevel,
    customTopic: string
  ) => Promise<KnowledgeDocument | null>;
  onSendToSolver?: (problemText: string, fileData?: { file: File; fileType: string; previewUrl?: string }) => void;
  selectedGrade: GradeLevel;
  onXpGain: (amount: number, reason?: string) => void;
}

export const FolderScannerSection: React.FC<FolderScannerSectionProps> = ({
  onLearnDocument,
  onSendToSolver,
  selectedGrade,
  onXpGain,
}) => {
  const [scannedFiles, setScannedFiles] = useState<ScannedFileItem[]>([]);
  const [folderSummary, setFolderSummary] = useState<ScannedFolderSummary | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubfolder, setSelectedSubfolder] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());

  // Batch Learning Progress
  const [isBatchLearning, setIsBatchLearning] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, currentFileName: '', successCount: 0 });
  const [previewItem, setPreviewItem] = useState<ScannedFileItem | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);

  const folderInputRef = useRef<HTMLInputElement>(null);
  const multipleFilesInputRef = useRef<HTMLInputElement>(null);

  // Handle folder input change (standard webkitdirectory)

  const handleMultipleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsScanning(true);
    try {
      const fileArray = Array.from(files) as File[];
      const rawList = fileArray.map((f: File) => ({
        file: f,
        relativePath: f.name, // Just use name since it's not a folder
      }));

      const { items, summary } = buildScannedFileList(rawList);
      
      // Merge with existing files if they select more, or just replace? Let's replace for simplicity
      setScannedFiles(items);
      setFolderSummary(summary);
      setSelectedItemIds(new Set(items.map((i) => i.id)));
    } catch (err) {
      console.error('Error scanning files:', err);
    } finally {
      setIsScanning(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleFolderInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsScanning(true);
    try {
      const fileArray = Array.from(files) as File[];
      const rawList = fileArray.map((f: File) => ({
        file: f,
        relativePath: (f as any).webkitRelativePath || f.name,
      }));

      const { items, summary } = buildScannedFileList(rawList);
      setScannedFiles(items);
      setFolderSummary(summary);
      // Select all by default
      setSelectedItemIds(new Set(items.map((i) => i.id)));
    } catch (err) {
      console.error('Error scanning folder input:', err);
    } finally {
      setIsScanning(false);
      // Reset input value so same folder can be picked again
      if (e.target) e.target.value = '';
    }
  };

  // Handle Drag & Drop of folders/files
  const handleFolderDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    setIsScanning(true);

    try {
      const { filesWithPaths, rootName } = await scanDropItemsRecursively(e.dataTransfer);
      if (filesWithPaths.length === 0) {
        alert('Không tìm thấy tệp hợp lệ trong thư mục được kéo thả.');
        return;
      }

      const { items, summary } = buildScannedFileList(filesWithPaths, rootName);
      setScannedFiles(items);
      setFolderSummary(summary);
      setSelectedItemIds(new Set(items.map((i) => i.id)));
    } catch (err) {
      console.error('Error processing dropped folder:', err);
      alert('Đã xảy ra lỗi khi quét thư mục đệ quy.');
    } finally {
      setIsScanning(false);
    }
  };

  // Toggle single item selection
  const toggleSelectItem = (id: string) => {
    setSelectedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Select all or deselect all
  const toggleSelectAll = () => {
    if (selectedItemIds.size === filteredFiles.length && filteredFiles.length > 0) {
      setSelectedItemIds(new Set());
    } else {
      setSelectedItemIds(new Set(filteredFiles.map((i) => i.id)));
    }
  };

  // Filtered files list
  const filteredFiles = scannedFiles.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.relativePath.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = selectedSubfolder === 'all' || item.folderPath === selectedSubfolder;
    const matchesType = selectedType === 'all' || item.fileType === selectedType;
    return matchesSearch && matchesFolder && matchesType;
  });

  // Batch Learning Execution
  const handleStartBatchLearning = async () => {
    const itemsToLearn = scannedFiles.filter(
      (item) => selectedItemIds.has(item.id) && item.status !== 'completed'
    );

    if (itemsToLearn.length === 0) {
      alert('Vui lòng tích chọn ít nhất một tệp chưa nạp để học.');
      return;
    }

    setIsBatchLearning(true);
    let successCount = 0;

    setBatchProgress({
      current: 0,
      total: itemsToLearn.length,
      currentFileName: itemsToLearn[0].name,
      successCount: 0,
    });

    for (let i = 0; i < itemsToLearn.length; i++) {
      const item = itemsToLearn[i];

      // Update status to analyzing
      setScannedFiles((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: 'analyzing' } : f))
      );

      setBatchProgress({
        current: i + 1,
        total: itemsToLearn.length,
        currentFileName: `${item.folderPath !== 'Thư mục gốc' ? item.folderPath + '/' : ''}${item.name}`,
        successCount,
      });

      try {
        // Derive custom topic from folder path if available
        const derivedTopic =
          item.folderPath !== 'Thư mục gốc'
            ? item.folderPath.split('/').pop() || 'Toán học'
            : 'Tài liệu thư mục';

        const result = await onLearnDocument(
          item.file,
          item.fileType === 'other' ? 'text' : item.fileType,
          item.relativePath,
          selectedGrade,
          derivedTopic
        );

        if (result) {
          successCount++;
          setScannedFiles((prev) =>
            prev.map((f) => (f.id === item.id ? { ...f, status: 'completed' } : f))
          );
        } else {
          setScannedFiles((prev) =>
            prev.map((f) => (f.id === item.id ? { ...f, status: 'error', error: 'AI không trích xuất được nội dung' } : f))
          );
        }

        // Pacing delay to avoid rate limit spikes and prevent server overload
        if (i < itemsToLearn.length - 1) {
          await new Promise((r) => setTimeout(r, 1000));
        }
      } catch (err: any) {
        setScannedFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: 'error', error: err?.message || 'Không thể đọc tệp' } : f))
        );
      }
    }

    setIsBatchLearning(false);
    setBatchProgress((prev) => ({ ...prev, successCount }));

    if (successCount > 0) {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D97706', '#DC2626', '#FBBF24'],
      });
      onXpGain(successCount * 30, `Nạp thành công ${successCount} tệp từ thư mục vào Kho tri thức`);
    }
  };

  // Preview a file
  const handleOpenPreview = async (item: ScannedFileItem) => {
    setPreviewItem(item);
    if (item.fileType === 'image') {
      const reader = new FileReader();
      reader.onload = (e) => setPreviewContent(e.target?.result as string);
      reader.readAsDataURL(item.file);
    } else if (item.fileType === 'text') {
      const text = await item.file.text();
      setPreviewContent(text.slice(0, 3000));
    } else {
      setPreviewContent(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Folder Picker & Drop Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleFolderDrop}
        className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center transition-all ${
          dragOver
            ? 'border-[#D97706] bg-[#FDE68A]/50 scale-[1.01]'
            : 'border-[#D97706]/50 bg-[#FFF8DC] hover:border-[#D97706]'
        }`}
      >
        {/* Hidden input supporting folder picking */}
        <input
          ref={folderInputRef}
          type="file"
          multiple
          onChange={handleFolderInputChange}
          className="hidden"
          {...({ webkitdirectory: '', directory: '' } as any)}
        />
        {/* Hidden input supporting multiple files picking */}
        <input
          ref={multipleFilesInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.webp,.txt"
          onChange={handleMultipleFilesChange}
          className="hidden"
        />

        <div className="max-w-xl mx-auto space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-[#D97706]/20 text-[#92400E] mx-auto flex items-center justify-center shadow-inner">
            <FolderTree className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-black text-[#4A2B0F]">
              Nạp Hàng Loạt Nhiều Tệp & Thư Mục (Batch Scanner)
            </h3>
            <p className="text-xs text-[#6B3E11] leading-relaxed">
              Kéo thả <strong>nhiều tệp tin (PDF, Word, Ảnh...)</strong> hoặc <strong>nguyên một Thư mục</strong> vào đây, hoặc bấm nút dưới để chọn.
              Hệ thống sẽ <strong>tự động quét sâu vào từng thư mục con</strong>, gom tất cả tệp <strong>PDF, Word (.docx), Ảnh và Văn bản</strong>!
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => multipleFilesInputRef.current?.click()}
              disabled={isScanning}
              className="px-5 py-3 rounded-2xl bg-[#DC2626] hover:bg-[#D0694E] text-white text-xs font-black flex items-center gap-2 shadow-md hover:scale-102 transition-all cursor-pointer"
            >
              <Upload className="w-5 h-5" />
              <span>Chọn nhiều File cùng lúc</span>
            </button>
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              disabled={isScanning}
              className="px-5 py-3 rounded-2xl bg-[#4A2B0F] hover:bg-[#2C2E43] text-white text-xs font-black flex items-center gap-2 shadow-md hover:scale-102 transition-all cursor-pointer"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang quét cây thư mục...</span>
                </>
              ) : (
                <>
                  <FolderOpen className="w-4 h-4 text-[#FBBF24]" />
                  <span>Chọn Thư Mục Từ Máy Tính</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => multipleFilesInputRef.current?.click()}
              disabled={isScanning}
              className="px-5 py-3 rounded-2xl bg-[#FFF8DC] hover:bg-[#FDE68A]/50 text-[#4A2B0F] border border-[#D4AF37] text-xs font-black flex items-center gap-2 shadow-2xs hover:scale-102 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#D97706]" />
              <span>Chọn Nhiều Tệp Tin Cùng Lúc</span>
            </button>
          </div>

          <div className="text-[11px] text-[#92400E] font-semibold flex items-center justify-center gap-2 pt-1 flex-wrap">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
              Quét vô hạn cấp thư mục con
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
              Nhận diện PDF, Word (.docx, .doc), Ảnh (PNG, JPG), Text
            </span>
          </div>
        </div>
      </div>

      {/* Scanned Folder Results & Batch Action Panel */}
      {folderSummary && (
        <div className="bg-[#FFF8DC] rounded-3xl p-5 sm:p-6 shadow-sm border border-[#D4AF37] mb-8 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#D4AF37] pb-5 mb-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] flex items-center justify-center text-[#92400E] shrink-0 border border-[#F59E0B]">
                <FolderTree className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#92400E] font-black uppercase tracking-wider">
                  Thư mục gốc đã đọc
                </div>
                <div className="text-base font-black text-[#4A2B0F] truncate max-w-sm sm:max-w-md">
                  {folderSummary.rootFolderName}
                </div>
                <div className="text-[11px] text-[#6B3E11]">
                  Tổng {folderSummary.totalFiles} tệp trong {folderSummary.totalFolders + 1} thư mục • {folderSummary.totalSizeFormatted}
                </div>
              </div>
            </div>

            {/* Type Breakdown Badges */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              {folderSummary.countsByType.pdf > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  {folderSummary.countsByType.pdf} PDF
                </span>
              )}
              {folderSummary.countsByType.docx > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1">
                  <FileCheck className="w-3.5 h-3.5" />
                  {folderSummary.countsByType.docx} Word
                </span>
              )}
              {folderSummary.countsByType.image > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5" />
                  {folderSummary.countsByType.image} Ảnh
                </span>
              )}
              {folderSummary.countsByType.text > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  {folderSummary.countsByType.text} Text
                </span>
              )}
            </div>
          </div>

          {/* Batch Learning Progress Banner (when active) */}
          {isBatchLearning && (
            <div className="bg-[#4A2B0F] text-white p-4 rounded-2xl space-y-2.5 shadow-md animate-fade-in">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#FBBF24]" />
                  <span>
                    Đang nạp AI file {batchProgress.current} / {batchProgress.total} ({Math.round((batchProgress.current / (batchProgress.total || 1)) * 100)}%)
                  </span>
                </span>
                <span className="text-[#D97706] font-extrabold">
                  Thành công: {batchProgress.successCount}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-[#FFF8DC]/20 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#D97706] h-full transition-all duration-300 rounded-full"
                  style={{ width: `${(batchProgress.current / (batchProgress.total || 1)) * 100}%` }}
                />
              </div>

              <div className="text-[11px] text-gray-300 truncate font-mono">
                📄 {batchProgress.currentFileName}
              </div>
            </div>
          )}

          {/* Search, Filter & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
              {/* Search input */}
              <div className="relative flex-1 min-w-[160px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên tệp hoặc đường dẫn..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs text-[#4A2B0F] focus:ring-2 focus:ring-[#D97706] focus:outline-none font-medium"
                />
              </div>

              {/* Subfolder Filter */}
              {folderSummary.subfolderList.length > 0 && (
                <select
                  value={selectedSubfolder}
                  onChange={(e) => setSelectedSubfolder(e.target.value)}
                  className="text-xs py-1.5 px-2.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-[#4A2B0F] font-bold focus:ring-2 focus:ring-[#D97706] max-w-[180px] truncate"
                >
                  <option value="all">📂 Tất cả thư mục con ({folderSummary.subfolderList.length})</option>
                  {folderSummary.subfolderList.map((sf, idx) => (
                    <option key={idx} value={sf}>
                      📁 {sf}
                    </option>
                  ))}
                </select>
              )}

              {/* Type Filter */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="text-xs py-1.5 px-2.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-[#4A2B0F] font-bold focus:ring-2 focus:ring-[#D97706]"
              >
                <option value="all">Định dạng: Tất cả</option>
                <option value="pdf">PDF</option>
                <option value="docx">Word (.docx)</option>
                <option value="image">Hình ảnh</option>
                <option value="text">Văn bản</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="px-3 py-1.5 bg-[#FFF8DC] hover:bg-[#FDE68A] border border-[#D4AF37] text-[#4A2B0F] rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {selectedItemIds.size === filteredFiles.length && filteredFiles.length > 0 ? (
                  <CheckSquare className="w-3.5 h-3.5 text-[#D97706]" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-gray-400" />
                )}
                <span>
                  {selectedItemIds.size === filteredFiles.length && filteredFiles.length > 0
                    ? 'Bỏ chọn'
                    : `Chọn tất cả (${selectedItemIds.size}/${filteredFiles.length})`}
                </span>
              </button>

              {/* Batch Learn Button */}
              <button
                type="button"
                onClick={handleStartBatchLearning}
                disabled={isBatchLearning || selectedItemIds.size === 0}
                className={`px-4 py-2 rounded-xl text-white text-xs font-black flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
                  isBatchLearning || selectedItemIds.size === 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-[#D97706] hover:bg-[#B45309] hover:scale-102'
                }`}
              >
                {isBatchLearning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang nạp ({batchProgress.current}/{batchProgress.total})...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Nạp Hàng Loạt Vào Kho Tri Thức ({selectedItemIds.size} tệp)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Scanned Files Table / List */}
          <div className="border border-[#D4AF37] rounded-2xl overflow-hidden max-h-96 overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#FFF8DC] text-[#6B3E11] font-black uppercase text-[10px] tracking-wider border-b border-[#D4AF37] sticky top-0 z-10">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="cursor-pointer"
                    >
                      {selectedItemIds.size === filteredFiles.length && filteredFiles.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-[#D97706]" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </th>
                  <th className="p-3">Tên Tệp & Đường Dẫn Thư Mục</th>
                  <th className="p-3 hidden sm:table-cell">Định Dạng</th>
                  <th className="p-3 hidden md:table-cell">Kích Thước</th>
                  <th className="p-3 text-center">Trạng Thái AI</th>
                  <th className="p-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4AF37]">
                {filteredFiles.map((item) => {
                  const isChecked = selectedItemIds.has(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-[#FFF8DC]/60 transition-colors ${
                        isChecked ? 'bg-[#FDE68A]/20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelectItem(item.id)}
                          className="cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-[#D97706]" />
                          ) : (
                            <Square className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </td>

                      {/* File Name & Path */}
                      <td className="p-3">
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 shrink-0">
                            {item.fileType === 'pdf' ? (
                              <FileText className="w-4 h-4 text-red-500" />
                            ) : item.fileType === 'docx' ? (
                              <FileCheck className="w-4 h-4 text-blue-500" />
                            ) : item.fileType === 'image' ? (
                              <ImageIcon className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <FileSpreadsheet className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[#4A2B0F] truncate">{item.name}</div>
                            <div className="text-[10px] text-[#92400E] font-mono truncate">
                              📁 {item.relativePath}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Format */}
                      <td className="p-3 hidden sm:table-cell">
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-bold uppercase text-[10px]">
                          {item.extension || item.fileType}
                        </span>
                      </td>

                      {/* Size */}
                      <td className="p-3 hidden md:table-cell text-gray-500 font-medium">
                        {item.sizeFormatted}
                      </td>

                      {/* AI Status */}
                      <td className="p-3 text-center">
                        {item.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                            <Check className="w-3 h-3 text-emerald-600" />
                            Đã nạp
                          </span>
                        ) : item.status === 'analyzing' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px]">
                            <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
                            Đang học...
                          </span>
                        ) : item.status === 'error' ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 font-extrabold text-[10px]"
                            title={item.error}
                          >
                            <AlertCircle className="w-3 h-3 text-red-600" />
                            Lỗi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-semibold text-[10px]">
                            Chờ nạp
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenPreview(item)}
                            className="p-1.5 text-gray-500 hover:text-[#4A2B0F] hover:bg-[#FDE68A]/50 rounded-lg transition-colors cursor-pointer"
                            title="Xem trước tệp"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {onSendToSolver && (
                            <button
                              type="button"
                              onClick={() => {
                                onSendToSolver(item.name, {
                                  file: item.file,
                                  fileType: item.fileType,
                                });
                              }}
                              className="px-2 py-1 bg-[#FFF8DC] hover:bg-[#D97706] hover:text-white border border-[#D4AF37] rounded-lg text-[10px] font-bold text-[#4A2B0F] transition-colors cursor-pointer flex items-center gap-1"
                              title="Gửi sang tab Giải Toán AI"
                            >
                              <Brain className="w-3 h-3" />
                              <span className="hidden lg:inline">Giải Toán</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFF8DC] rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl border border-[#D4AF37]">
            <div className="flex items-start justify-between border-b border-[#D4AF37] pb-3">
              <div>
                <h4 className="text-base font-black text-[#4A2B0F]">{previewItem.name}</h4>
                <p className="text-xs text-[#92400E] font-mono">📁 {previewItem.relativePath}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-gray-500">
                Kích thước: <strong>{previewItem.sizeFormatted}</strong> • Định dạng: <strong>{previewItem.extension.toUpperCase()}</strong>
              </div>

              {previewItem.fileType === 'image' && previewContent && (
                <div className="border border-[#D4AF37] rounded-2xl overflow-hidden p-2 bg-[#FFF8DC]">
                  <img src={previewContent} alt="Preview" className="max-h-96 mx-auto object-contain rounded-xl" />
                </div>
              )}

              {previewItem.fileType === 'text' && previewContent && (
                <pre className="p-4 bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] text-xs font-mono whitespace-pre-wrap max-h-96 overflow-y-auto text-[#4A2B0F]">
                  {previewContent}
                </pre>
              )}

              {(previewItem.fileType === 'pdf' || previewItem.fileType === 'docx') && (
                <div className="p-8 text-center bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] space-y-2">
                  <FileText className="w-12 h-12 text-[#D97706] mx-auto" />
                  <p className="text-xs font-bold text-[#4A2B0F]">
                    Tài liệu {previewItem.extension.toUpperCase()} sẽ được AI đọc hiểu toàn bộ khi bạn bấm "Nạp Vào Kho Tri Thức".
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#D4AF37]">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      
    </div>
  );
};
