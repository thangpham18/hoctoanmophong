import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  User,
  CheckCheck,
  Sparkles,
  Paperclip,
  BookOpen,
  Award,
  GraduationCap,
  HelpCircle,
} from 'lucide-react';
import { TeacherExchange, StudentProfile } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { safeFetchJson } from '../utils/apiClient';

interface TeacherExchangeViewProps {
  knowledgeList?: any[];
  teachers: TeacherExchange[];
  setTeachers: React.Dispatch<React.SetStateAction<TeacherExchange[]>>;
  studentProfile: StudentProfile;
  onXpGain: (amount: number, reason?: string) => void;
  onOpenGuide?: () => void;
}

export const TeacherExchangeView: React.FC<TeacherExchangeViewProps> = ({
  knowledgeList,
  teachers,
  setTeachers,
  studentProfile,
  onXpGain,
  onOpenGuide,
}) => {
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(teachers[0]?.id || 't1');
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');

  const currentTeacher = teachers.find((t) => t.id === selectedTeacherId) || teachers[0];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;

    const studentMsg = {
      id: `m-stu-${Date.now()}`,
      sender: 'student' as const,
      text: inputMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Update local state immediately with student message
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === currentTeacher.id
          ? { ...t, messages: [...t.messages, studentMsg] }
          : t
      )
    );

    const promptText = inputMessage.trim();
    setInputMessage('');
    setIsSending(true);

    try {
      const data = await safeFetchJson('/api/gemini/teacher-respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentMessage: promptText,
          teacherName: currentTeacher.teacherName,
          subjectContext: `Học sinh ${studentProfile.name}, lớp ${studentProfile.grade}`,
          activeKnowledgeBase: knowledgeList ? knowledgeList.filter(d => d.isActive).map(d => ({ title: d.title, extractedText: d.extractedText, learnedSummary: d.learnedSummary, keyRules: d.keyRules, sampleProblemPatterns: d.sampleProblemPatterns })) : [],
        }),
      });

      if (data && data.success && data.reply) {
        const teacherMsg = {
          id: `m-tch-${Date.now()}`,
          sender: 'teacher' as const,
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setTeachers((prev) =>
          prev.map((t) =>
            t.id === currentTeacher.id
              ? { ...t, messages: [...t.messages, teacherMsg] }
              : t
          )
        );

        onXpGain(20, 'Trao đổi bài toán với Giáo viên');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#4A2B0F] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8DC]/10 text-[#FBBF24] text-xs font-semibold backdrop-blur-xs mb-3 border border-white/15">
              <GraduationCap className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Kênh Tương Tác Sư Phạm Trực Tiếp</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Góc Trao Đổi Giáo Viên - Học Sinh
            </h1>
                        <p className="text-sm sm:text-base text-[#FFF8DC]/85 mt-2 leading-relaxed opacity-90">
              Nơi học sinh trao đổi bài vở, gửi bài tập khó để nhận lời nhận xét, góp ý và định hướng tư duy trực tiếp từ các Thầy/Cô phụ trách môn Toán.
            </p>
            {knowledgeList && knowledgeList.filter(d => d.isActive).length > 0 && (
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFF8DC]/10 text-white text-xs border border-white/20">
                <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                <span>Đã nạp {knowledgeList.filter(d => d.isActive).length} tài liệu vào bộ não AI để hỗ trợ giải đáp</span>
              </div>
            )}
          </div>

          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="self-start md:self-center px-4 py-2.5 bg-[#FFF8DC]/15 hover:bg-[#FFF8DC]/25 text-[#FFF8DC] rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border border-white/20 shadow-xs cursor-pointer flex-shrink-0"
            >
              <HelpCircle className="w-4 h-4 text-[#D97706]" />
              <span>Hướng dẫn hỏi đáp</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Chat & Teacher Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Teacher List (4 cols on md) */}
        <div className="md:col-span-4 space-y-3">
          <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] p-4 shadow-xs">
            <h3 className="text-xs font-extrabold text-[#4A2B0F]/70 uppercase tracking-wider mb-3">
              Danh sách Thầy / Cô phụ trách:
            </h3>

            <div className="space-y-2">
              {teachers.map((teacher) => {
                const isSelected = teacher.id === currentTeacher.id;
                const lastMsg = teacher.messages[teacher.messages.length - 1];

                return (
                  <div
                    key={teacher.id}
                    onClick={() => setSelectedTeacherId(teacher.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#D97706]/15 border-[#D97706] shadow-xs'
                        : 'bg-[#FFF8DC] border-[#D4AF37] hover:bg-[#FDE68A]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF8DC] border border-[#D4AF37] flex items-center justify-center text-xl shadow-2xs shrink-0">
                        {teacher.teacherAvatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-[#4A2B0F] truncate">
                          {teacher.teacherName}
                        </h4>
                        <p className="text-[11px] text-[#4A2B0F]/65 truncate">{teacher.teacherTitle}</p>
                        {lastMsg && (
                          <p className="text-[10px] text-[#D97706] font-medium truncate mt-0.5">
                            {lastMsg.sender === 'teacher' ? 'Thầy/Cô:' : 'Em:'} {lastMsg.text}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Active Chat Room (8 cols on md) */}
        <div className="md:col-span-8">
          <div className="bg-[#FFF8DC] rounded-2xl border border-[#D4AF37] shadow-xs overflow-hidden flex flex-col h-[600px]">
            {/* Room Header */}
            <div className="p-4 bg-[#FFF8DC] border-b border-[#D4AF37] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FDE68A] text-[#92400E] border border-[#F59E0B] flex items-center justify-center text-xl">
                  {currentTeacher.teacherAvatar}
                </div>
                                <div>
                  {isEditingName ? (
                    <div className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={editNameValue} 
                        onChange={e => setEditNameValue(e.target.value)}
                        className="text-sm font-bold text-[#4A2B0F] border border-[#D4AF37] rounded px-2 py-0.5 bg-[#FFF8DC] w-40 outline-none focus:ring-1 focus:ring-[#D97706]"
                        autoFocus
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            setTeachers(prev => prev.map(t => t.id === currentTeacher.id ? {...t, teacherName: editNameValue} : t));
                            setIsEditingName(false);
                          }
                        }}
                      />
                      <button 
                        onClick={() => {
                          setTeachers(prev => prev.map(t => t.id === currentTeacher.id ? {...t, teacherName: editNameValue} : t));
                          setIsEditingName(false);
                        }}
                        className="text-[10px] bg-[#D97706] text-white px-2 py-1 rounded font-bold cursor-pointer hover:bg-[#B45309]"
                      >Lưu</button>
                    </div>
                  ) : (
                    <h3 className="font-bold text-sm text-[#4A2B0F] flex items-center gap-2 group">
                      {currentTeacher.teacherName}
                      <button 
                        onClick={() => { setIsEditingName(true); setEditNameValue(currentTeacher.teacherName); }} 
                        className="text-[#D97706] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Đổi tên Thầy/Cô"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                      </button>
                    </h3>
                  )}
                  <p className="text-xs text-[#4A2B0F]/60">{currentTeacher.teacherTitle}</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#D97706]/20 text-[#78350F] flex items-center gap-1 border border-[#D97706]/30">
                <span className="w-2 h-2 rounded-full bg-[#D97706] animate-pulse"></span>
                Sẵn sàng giải đáp
              </span>
            </div>

            {/* Messages Body */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FFF8DC]/50">
              {currentTeacher.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'teacher' && (
                    <div className="w-8 h-8 rounded-full bg-[#D97706] text-white flex items-center justify-center text-sm shrink-0">
                      {currentTeacher.teacherAvatar}
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm shadow-xs leading-relaxed ${
                      msg.sender === 'student'
                        ? 'bg-[#4A2B0F] text-[#FFF8DC] rounded-tr-none'
                        : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] rounded-tl-none'
                    }`}
                  >
                    <div className="text-[10px] font-semibold mb-1 opacity-75 flex items-center justify-between gap-4">
                      <span>{msg.sender === 'student' ? studentProfile.name : currentTeacher.teacherName}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <LatexRenderer
                      content={msg.text}
                      className={msg.sender === 'student' ? 'text-[#FFF8DC]' : 'text-[#4A2B0F]'}
                    />
                  </div>

                  {msg.sender === 'student' && (
                    <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-xs shrink-0">
                      {studentProfile.avatar}
                    </div>
                  )}
                </div>
              ))}

              {isSending && (
                <div className="flex gap-2 items-center text-[#4A2B0F]/60 text-xs">
                  <div className="w-2 h-2 bg-[#D97706] rounded-full animate-bounce" />
                  <span>Thầy/Cô đang gõ phản hồi...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 bg-[#FFF8DC] border-t border-[#D4AF37] flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={`Nhắn tin trao đổi bài vở với ${currentTeacher.teacherName}...`}
                className="flex-1 px-4 py-2.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-xs sm:text-sm text-[#4A2B0F] focus:bg-[#FFF8DC] focus:outline-none focus:ring-2 focus:ring-[#D97706]"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isSending}
                className="px-5 py-2.5 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Gửi</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
