import React, { useState } from 'react';
import {
  Compass,
  X,
  Sparkles,
  MousePointer,
  HelpCircle,
  Star,
  Trophy,
} from 'lucide-react';
import { InteractivePointerGuide } from './InteractivePointerGuide';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'visual-math',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialTab);

  if (!isOpen) return null;

  const categories = [
    {
      id: 'visual-math',
      title: 'Hướng Dẫn Học Toán Trực Quan (Lớp 1 - 5)',
      shortTitle: '🧭 Học Toán Trực Quan',
      icon: Compass,
      color: 'bg-[#2563EB]',
      description: 'Cách kéo thanh trượt, nhập số, xoay thước góc, quan sát chuyển động xe chạy.',
    },
    {
      id: 'pointerGuide',
      title: 'Chỉ Dẫn Con Trỏ Chuột Từng Thao Tác',
      shortTitle: '🖱️ Con Trỏ Chuột Chỉ Dẫn',
      icon: MousePointer,
      color: 'bg-[#0284C7]',
      description: 'Hình ảnh bàn tay & chuột mô phỏng chính xác vị trí cần bấm trên màn hình.',
    },
    {
      id: 'gamification_sync',
      title: 'Sao Thưởng, Tăng Cấp & Đổi Avatar Thú Cưng',
      shortTitle: '⭐ Sao Thưởng & Avatar',
      icon: Trophy,
      color: 'bg-[#F97316]',
      description: 'Khám phá các chuyên đề để nhận sao ⭐, mở khóa huy hiệu và đổi thú cưng.',
    },
    {
      id: 'teacher_thang',
      title: 'Lời Nhắn Nhủ Từ Thầy Thắng Math',
      shortTitle: '👨‍🏫 Thầy Thắng Math',
      icon: HelpCircle,
      color: 'bg-[#1D4ED8]',
      description: 'Phương pháp rèn luyện tư duy bản chất, thông tin lớp học & hotline liên hệ.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#F59E0B] flex items-center justify-center text-white shadow-md">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                CẨM NANG HỌC TOÁN TRỰC QUAN TIỂU HỌC
              </h3>
              <p className="text-xs text-blue-100 font-medium">
                Dành riêng cho Học sinh Lớp 1 - 5 và Phụ huynh · Thầy Thắng Math (0977.603.603)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            title="Đóng (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Split Layout */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Category Sidebar */}
          <div className="w-full md:w-64 bg-[#F8FAFC] border-b md:border-b-0 md:border-r border-slate-200 p-3 space-y-1.5 overflow-y-auto shrink-0">
            <div className="text-xs font-black uppercase text-[#1D4ED8] px-2 py-1">
              CHỦ ĐỀ HƯỚNG DẪN:
            </div>
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full p-2.5 rounded-2xl text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 border-2 border-[#2563EB] shadow-xs'
                      : 'bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A]'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-white shrink-0 mt-0.5 ${cat.color}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-[#0F172A] truncate">
                      {cat.shortTitle}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1">
                      {cat.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Main Guide Panel */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 text-[#0F172A]">
            {/* 1. Hướng Dẫn Học Toán Trực Quan */}
            {selectedCategory === 'visual-math' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🧭</span>
                    <h4 className="text-lg font-black text-[#0F172A]">
                      Phương Pháp Học Toán Trực Quan Hiệu Quả
                    </h4>
                  </div>
                  <p className="text-xs text-[#2563EB] mt-1 font-medium">
                    Học sinh tiểu học tiếp thu nhanh nhất qua hình ảnh, thực nghiệm và sơ đồ tương tác
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-black text-[#1D4ED8]">
                      <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-xs">1</span>
                      <span>Kéo Thanh Trượt & Thay Đổi Số Liệu</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Mỗi mô phỏng cho phép em kéo thanh trượt (slider) hoặc gõ số liệu trực tiếp. Hình ảnh, độ dài đoạn thẳng và xe chạy sẽ cập nhật tức thì theo thời gian thực!
                    </p>
                  </div>

                  <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-black text-[#EA580C]">
                      <span className="w-5 h-5 rounded-full bg-[#F97316] text-white flex items-center justify-center text-xs">2</span>
                      <span>Khung "Ghi Nhớ Trọng Tâm"</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Phía trên mỗi mô hình luôn có khung lý thuyết tóm tắt công thức cốt lõi. Hãy đọc kỹ phần này trước khi thử nghiệm số liệu mới.
                    </p>
                  </div>

                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-black text-emerald-900">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">3</span>
                      <span>Bấm "Xem Lời Giải Mẫu" Để Nhận Sao</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Trong mỗi chuyên đề có các ví dụ điển hình. Bấm vào nút xem bài giải để đọc cách lập luận chuẩn mực và nhận ngay <strong>+10 Sao ⭐</strong>!
                    </p>
                  </div>

                  <div className="p-3.5 bg-purple-50 rounded-2xl border border-purple-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-black text-purple-900">
                      <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs">4</span>
                      <span>Tải File PDF A4 Để In & Ôn Tập</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Bấm nút <strong>"Tải PDF A4"</strong> ở góc phải để tải toàn bộ bài giảng kèm sơ đồ màu về máy tính hoặc điện thoại để in ra giấy.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-[#F97316] shrink-0" />
                  <p className="text-xs text-[#0F172A] font-medium leading-relaxed">
                    <strong>Gợi ý học tập:</strong> Hãy chọn khối lớp của em ở thanh trên cùng (Lớp 1, 2, 3, 4 hoặc 5) để hệ thống lọc ra đúng các chuyên đề phù hợp với độ tuổi của em nhé!
                  </p>
                </div>
              </div>
            )}

            {/* 2. Chỉ Dẫn Con Trỏ Chuột */}
            {selectedCategory === 'pointerGuide' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <MousePointer className="w-5 h-5 text-[#2563EB]" />
                    <h4 className="text-lg font-black text-[#0F172A]">
                      Chỉ Dẫn Con Trỏ Chuột: Bấm Vào Đâu Để Làm Gì?
                    </h4>
                  </div>
                  <p className="text-xs text-[#2563EB] mt-1 font-medium">
                    Hình ảnh mô phỏng thao tác bấm chọn lớp, kéo thanh số liệu và in tài liệu
                  </p>
                </div>

                <InteractivePointerGuide />
              </div>
            )}

            {/* 3. Sao Thưởng & Gamification */}
            {selectedCategory === 'gamification_sync' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-[#F97316]" />
                    <h4 className="text-lg font-black text-[#0F172A]">
                      Hệ Thống Sao Thưởng ⭐ & Thú Cưng Avatar
                    </h4>
                  </div>
                  <p className="text-xs text-[#EA580C] mt-1 font-medium">
                    Tích lũy sao qua từng thử thách để lên cấp độ cao hơn
                  </p>
                </div>

                <div className="space-y-3 text-xs leading-relaxed">
                  <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 flex items-start gap-3">
                    <span className="text-2xl">🦁</span>
                    <div>
                      <h5 className="font-bold text-[#0F172A]">Đổi Thú Cưng Yêu Thích</h5>
                      <p className="text-slate-600 mt-0.5">
                        Em có thể chọn thú cưng đại diện cho mình: Sư tử dũng cảm 🦁, Cáo thông thái 🦊, Gấu trúc kiên trì 🐼, Kỳ lân ước mơ 🦄, Hổ mạnh mẽ 🐯, Tên lửa thám hiểm 🚀...
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3">
                    <Star className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B] shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-bold text-[#0F172A]">Làm Thế Nào Để Nhận Thêm Sao?</h5>
                      <p className="text-slate-600 mt-0.5">
                        Mỗi khi em tương tác với một chuyên đề mới hoặc bấm <strong>"Em đã hiểu bài"</strong> trong phần ví dụ mẫu, em sẽ nhận được ngay <strong>+10 Sao ⭐</strong> kèm pháo hoa chúc mừng!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Lời Nhắn Từ Thầy Thắng */}
            {selectedCategory === 'teacher_thang' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">👨‍🏫</span>
                    <h4 className="text-lg font-black text-[#0F172A]">
                      Thầy Thắng Math · Hotline: 0977.603.603
                    </h4>
                  </div>
                  <p className="text-xs text-[#2563EB] mt-1 font-medium">
                    Chuyên gia Bồi dưỡng Toán tư duy & Luyện thi vào lớp 6 CLC tại Hà Nội
                  </p>
                </div>

                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200 space-y-3 text-xs text-[#0F172A] leading-relaxed">
                  <p>
                    <strong>Chào các em học sinh thân mến và quý phụ huynh!</strong>
                  </p>
                  <p>
                    Toán học tiểu học không phải là học vẹt công thức. Khi các em nhìn thấy tận mắt chiếc xe chuyển động trên bờ hồ khép kín, nhìn thấy thanh phân số được chia cắt trực quan, hoặc chiếc cân thăng bằng trong phương pháp khử... các em sẽ hiểu sâu <strong>"Tại sao lại làm như vậy?"</strong>.
                  </p>
                  <p>
                    Đó chính là chìa khóa giúp các em tự tin giải các bài toán nâng cao, toán tư duy và đạt điểm cao trong các kỳ thi học sinh giỏi, thi vào các trường Chuyên & CLC.
                  </p>
                  <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                    <span className="font-bold text-[#F97316]">📞 Tư vấn lộ trình học tập: 0977.603.603</span>
                    <span className="text-[#1D4ED8] font-medium">Chúc các em học tập thật vui và say mê!</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 bg-[#F8FAFC] border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-600 font-medium hidden sm:inline">
            Ứng dụng Toán Trực Quan Tiểu Học · Chuẩn Bộ GD&ĐT
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white text-xs font-bold cursor-pointer shadow-xs ml-auto transition-all"
          >
            Đã hiểu, Bắt đầu học!
          </button>
        </div>
      </div>
    </div>
  );
};
