import React, { useState, useEffect } from 'react';
import { Navbar, VisualCategory } from './components/Navbar';
import { VisualMathLearningView } from './components/VisualMathLearningView';
import { GamificationModal } from './components/GamificationModal';
import { UserGuideModal } from './components/UserGuideModal';

import {
  GradeLevel,
  StudentProfile,
  DailyQuest,
} from './types';

import {
  INITIAL_STUDENT_PROFILE,
  INITIAL_DAILY_QUESTS,
} from './data/curriculumData';

export default function App() {
  // 1. Grade Filter for Elementary Students (Lớp 1 to Lớp 5)
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | 'ALL'>('ALL');

  // 2. Visual Math Thematic Category (All, Số học, Lời văn, Hình học, Tỉ số)
  const [activeCategory, setActiveCategory] = useState<VisualCategory>('all');

  // 3. Search Keyword
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 4. Student State & Gamification Storage
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() => {
    const saved = localStorage.getItem('mathai_student_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_STUDENT_PROFILE;
  });

  const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>(() => {
    const saved = localStorage.getItem('mathai_daily_quests');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_DAILY_QUESTS;
  });

  // Modals
  const [isGamificationOpen, setIsGamificationOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Persist student profile
  useEffect(() => {
    localStorage.setItem('mathai_student_profile', JSON.stringify(studentProfile));
  }, [studentProfile]);

  useEffect(() => {
    localStorage.setItem('mathai_daily_quests', JSON.stringify(dailyQuests));
  }, [dailyQuests]);

  const handleXpGain = (amount: number) => {
    setStudentProfile((prev) => {
      const newXp = prev.totalXp + amount;
      const newLevel = Math.floor(newXp / 500) + 1;
      return {
        ...prev,
        totalXp: newXp,
        level: newLevel,
      };
    });
  };

  const handleClaimQuest = (questId: string, xpReward: number) => {
    handleXpGain(xpReward);
    setDailyQuests((prev) =>
      prev.map((q) => (q.id === questId ? { ...q, isClaimed: true } : q))
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans selection:bg-[#DBEAFE] selection:text-[#1D4ED8]">
      {/* Primary Elementary School Navigation Bar */}
      <Navbar
        selectedGrade={selectedGrade}
        setSelectedGrade={setSelectedGrade}
        studentProfile={studentProfile}
        onOpenGamification={() => setIsGamificationOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      {/* Main Single App View: Visual Math Learning for Elementary Students */}
      <main className="flex-1 pb-12">
        <VisualMathLearningView
          selectedGrade={selectedGrade}
          setSelectedGrade={setSelectedGrade}
          onOpenGuide={() => setIsGuideOpen(true)}
          onXpGain={handleXpGain}
          externalSearch={searchQuery}
          externalCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />
      </main>

      {/* Cheerful, High-Contrast Footer for Elementary Students & Parents */}
      <footer className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white border-t-2 border-blue-400/50 py-8 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1.5">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-xl">🧭</span>
              <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                TOÁN TRỰC QUAN TIỂU HỌC · THẦY THẮNG MATH
              </h3>
            </div>
            <p className="text-xs text-blue-100 max-w-xl">
              Chuyên bồi dưỡng Toán tư duy & rèn luyện trực quan sinh động dành riêng cho học sinh Tiểu học (Lớp 1 đến Lớp 5). Chuẩn chương trình GDPT 2018 và định hướng thi vào lớp 6 CLC.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <a
              href="tel:0977603603"
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white text-xs font-black shadow-md border border-orange-300 transition-all cursor-pointer flex items-center gap-2"
            >
              <span>📞 Hotline Thầy Thắng: 0977.603.603</span>
            </a>
            <button
              onClick={() => setIsGuideOpen(true)}
              className="px-3.5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-all cursor-pointer"
            >
              📖 Hướng Dẫn Học Sinh
            </button>
          </div>
        </div>
      </footer>

      {/* Gamification Modal: Star Rewards & Badges for Kids */}
      <GamificationModal
        isOpen={isGamificationOpen}
        onClose={() => setIsGamificationOpen(false)}
        studentProfile={studentProfile}
        setStudentProfile={setStudentProfile}
        dailyQuests={dailyQuests}
        onClaimQuest={handleClaimQuest}
      />

      {/* User Guide Modal for Kids & Parents */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        initialTab="visual-math"
      />
    </div>
  );
}
