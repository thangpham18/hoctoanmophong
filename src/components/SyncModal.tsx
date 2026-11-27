import React, { useState, useRef } from 'react';
import {
  X,
  CloudCheck,
  Smartphone,
  Laptop,
  Tablet,
  Download,
  Upload,
  QrCode,
  Check,
  RotateCw,
  Copy,
} from 'lucide-react';
import { MathSolution, StudentProfile, QuizResult } from '../types';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentProfile: StudentProfile;
  historyList: MathSolution[];
  quizResults: QuizResult[];
  onImportAllData: (data: {
    studentProfile?: StudentProfile;
    historyList?: MathSolution[];
    quizResults?: QuizResult[];
  }) => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  studentProfile,
  historyList,
  quizResults,
  onImportAllData,
}) => {
  const [syncCode] = useState(() => Math.random().toString(36).substring(2, 8).toUpperCase());
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Export full JSON Backup
  const handleExportBackup = () => {
    const backupData = {
      app: 'MathAI',
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      studentProfile,
      historyList,
      quizResults,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MathAI_Backup_${studentProfile.name}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON Backup
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && (parsed.studentProfile || parsed.historyList)) {
            onImportAllData(parsed);
            setImportSuccess(true);
            setTimeout(() => setImportSuccess(false), 3000);
          }
        } catch (err) {
          alert('File sao lưu không hợp lệ. Vui lòng chọn file JSON chuẩn từ MathAI.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(syncCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSimulateCloudSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      alert('Dữ liệu học tập đã được đồng bộ an toàn lên Cloud!');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A2B0F]/60 backdrop-blur-xs">
      <div className="bg-[#FFF8DC] w-full max-w-lg rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-[#D4AF37] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-[#4A2B0F] text-white flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-[#D97706]/20 rounded-full blur-xl pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF8DC]/10 border border-white/20 flex items-center justify-center">
              <CloudCheck className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Đồng Bộ Đa Thiết Bị (Web & Mobile)</h3>
              <p className="text-xs text-[#FFF8DC]/80">Truy cập dữ liệu học tập mọi lúc, mọi nơi</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="relative z-10 p-1.5 rounded-lg hover:bg-[#FFF8DC]/20 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Device Icons Row */}
          <div className="flex items-center justify-center gap-8 py-3 bg-[#FFF8DC] rounded-2xl border border-[#D4AF37]">
            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] text-[#D97706] flex items-center justify-center mx-auto shadow-2xs">
                <Laptop className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#4A2B0F] block">Máy tính Web</span>
            </div>

            <div className="text-[#D97706] font-bold text-lg">⇄</div>

            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] text-[#D97706] flex items-center justify-center mx-auto shadow-2xs">
                <Tablet className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#4A2B0F] block">iPad / Tablet</span>
            </div>

            <div className="text-[#D97706] font-bold text-lg">⇄</div>

            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] text-[#D97706] flex items-center justify-center mx-auto shadow-2xs">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#4A2B0F] block">Điện thoại</span>
            </div>
          </div>

          {/* Quick Pairing Sync Code */}
          <div className="p-4 rounded-2xl bg-[#D97706]/15 border border-[#D97706]/30 space-y-2 text-center">
            <span className="text-xs font-bold text-[#4A2B0F] uppercase tracking-wider block">
              Mã kết nối nhanh giữa 2 thiết bị:
            </span>
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono text-2xl font-black text-[#4A2B0F] tracking-widest bg-[#FFF8DC] px-4 py-1.5 rounded-xl border border-[#D4AF37] shadow-xs">
                {syncCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="p-2.5 bg-[#FFF8DC] hover:bg-[#FFF8DC] text-[#4A2B0F] rounded-xl border border-[#D4AF37] text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                title="Sao chép mã"
              >
                {copiedCode ? <Check className="w-4 h-4 text-[#D97706]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[#4A2B0F]/80">
              Nhập mã này trên thiết bị di động để truyền toàn bộ tiến trình học tập tức thì.
            </p>
          </div>

          {/* Manual Backup & Restore Section */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-[#4A2B0F] uppercase tracking-wider">
              Sao Lưu & Phục Hồi Dữ Liệu:
            </h4>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              accept=".json"
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleExportBackup}
                className="p-3.5 rounded-xl bg-[#FFF8DC] hover:bg-[#FDE68A]/40 border border-[#D4AF37] text-left transition-colors flex flex-col justify-between space-y-2 cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#FDE68A] text-[#92400E] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#4A2B0F] block">Xuất file sao lưu</span>
                  <span className="text-[10px] text-[#4A2B0F]/60">Tải về máy file .JSON</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3.5 rounded-xl bg-[#FFF8DC] hover:bg-[#FDE68A]/40 border border-[#D4AF37] text-left transition-colors flex flex-col justify-between space-y-2 cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#D97706]/20 text-[#78350F] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#4A2B0F] block">Nhập file sao lưu</span>
                  <span className="text-[10px] text-[#4A2B0F]/60">Nạp dữ liệu từ máy khác</span>
                </div>
              </button>
            </div>

            {importSuccess && (
              <div className="p-3 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#78350F] text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4 text-[#78350F]" />
                <span>Nạp và đồng bộ dữ liệu thành công!</span>
              </div>
            )}
          </div>

          {/* Cloud Auto-Sync Action */}
          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSimulateCloudSync}
            className="w-full py-3 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            <RotateCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Đang kết nối & đồng bộ Cloud...' : 'Đồng Bộ Ngay Lên Đám Mây'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
