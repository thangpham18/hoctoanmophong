import React from 'react';
import {
  X,
  Flame,
  Award,
  Trophy,
  CheckCircle2,
  Lock,
  Zap,
} from 'lucide-react';
import { StudentProfile, DailyQuest } from '../types';

interface GamificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentProfile: StudentProfile;
  setStudentProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  dailyQuests: DailyQuest[];
  onClaimQuest: (questId: string, xpReward: number) => void;
}

export const GamificationModal: React.FC<GamificationModalProps> = ({
  isOpen,
  onClose,
  studentProfile,
  setStudentProfile,
  dailyQuests,
  onClaimQuest,
}) => {
  if (!isOpen) return null;

  const currentLevel = studentProfile.level;
  const xpInCurrentLevel = studentProfile.totalXp % 500;
  const xpNeeded = 500;
  const progressPercent = Math.min(100, Math.round((xpInCurrentLevel / xpNeeded) * 100));

  const avatars = ['🦁', '🦊', '🐼', '🦄', '🐯', '🚀', '🦉', '⭐'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs">
      <div className="bg-[#F8FAFC] w-full max-w-xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/15 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner">
              {studentProfile.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-white">{studentProfile.name}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#F97316] to-[#F59E0B] text-white shadow-xs">
                  Cấp {currentLevel}
                </span>
              </div>
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                {studentProfile.grade} • {studentProfile.curriculum}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="relative z-10 p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Level Progress Bar Card */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#0F172A] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#F97316] fill-[#F59E0B]" />
                Tiến độ thăng cấp:
              </span>
              <span className="text-[#1D4ED8]">
                {xpInCurrentLevel} / {xpNeeded} XP (Còn {xpNeeded - xpInCurrentLevel} XP để lên Cấp {currentLevel + 1})
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#F97316] via-[#F59E0B] to-[#FBBF24] rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Daily Streak & Weekly Days */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#F59E0B] text-white flex items-center justify-center shadow-xs">
                <Flame className="w-7 h-7 fill-white" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-[#0F172A]">
                  Chuỗi Học Tập: {studentProfile.streakDays} Ngày Liên Tục
                </h4>
                <p className="text-xs text-slate-600">
                  Học mỗi ngày để tích lũy huy hiệu Chăm Chỉ và nhận x2 XP!
                </p>
              </div>
            </div>
          </div>

          {/* Daily Quests */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#F97316]" />
              <span>Nhiệm Vụ Học Toán Hôm Nay:</span>
            </h4>

            <div className="space-y-2">
              {dailyQuests.map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-0.5">
                    <h5 className="font-bold text-xs text-[#0F172A]">{q.title}</h5>
                    <p className="text-xs text-slate-500">{q.description}</p>
                    <span className="text-xs font-bold text-[#F97316]">
                      +{q.rewardXp} XP thưởng
                    </span>
                  </div>

                  {q.isCompleted ? (
                    <span className="px-3 py-1 bg-blue-50 text-[#1D4ED8] border border-blue-200 rounded-full text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã nhận
                    </span>
                  ) : q.currentCount >= q.targetCount ? (
                    <button
                      type="button"
                      onClick={() => onClaimQuest(q.id, q.rewardXp)}
                      className="px-3 py-1 bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white rounded-full text-xs font-bold shadow-xs cursor-pointer animate-pulse"
                    >
                      Nhận thưởng
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-full text-xs font-semibold">
                      {q.currentCount}/{q.targetCount}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Badges Collection */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-[#1D4ED8]" />
              <span>Bộ Sưu Tập Huy Hiệu Năng Lực:</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              {studentProfile.badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                    b.isUnlocked
                      ? 'bg-blue-50/70 border-blue-200'
                      : 'bg-white border-slate-200 opacity-60'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shadow-2xs shrink-0">
                    {b.isUnlocked ? b.icon : <Lock className="w-4 h-4 text-slate-400" />}
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-bold text-xs text-[#0F172A] truncate">{b.name}</h5>
                    <p className="text-xs text-slate-500 line-clamp-2">{b.description}</p>
                    {b.isUnlocked && (
                      <span className="text-xs font-bold text-[#1D4ED8] block mt-0.5">
                        Đã mở khóa ✓
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Change Avatar */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <label className="text-xs font-bold text-[#0F172A] block">
              Chọn biểu tượng Avatar đại diện:
            </label>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {avatars.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setStudentProfile((prev) => ({ ...prev, avatar: av }))}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all cursor-pointer ${
                    studentProfile.avatar === av
                      ? 'bg-blue-50 border-[#2563EB] scale-110 shadow-xs'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
