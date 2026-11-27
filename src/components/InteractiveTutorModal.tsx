import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, X, HelpCircle, Lightbulb } from 'lucide-react';
import { ChatMessage, MathSolution, MathStep } from '../types';
import { LatexRenderer } from './LatexRenderer';
import { safeFetchJson } from '../utils/apiClient';

interface InteractiveTutorProps {
  isOpen: boolean;
  onClose: () => void;
  solution: MathSolution | null;
  activeStep: MathStep | null;
  onXpGain?: (amount: number) => void;
}

export const InteractiveTutorModal: React.FC<InteractiveTutorProps> = ({
  isOpen,
  onClose,
  solution,
  activeStep,
  onXpGain,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize tutor greeting when opened or active step changes
  useEffect(() => {
    if (isOpen) {
      const stepText = activeStep
        ? `về **Bước ${activeStep.stepNumber}: ${activeStep.title}**`
        : `về bài toán: "${solution?.problemTitle || 'bài toán này'}"`;

      setMessages([
        {
          id: 'welcome-msg',
          role: 'assistant',
          content: `Chào em! Thầy/Cô Gia sư Toán AI sẵn sàng giải thích chi tiết cho em ${stepText}. 

Em chưa hiểu chỗ nào, tại sao lại có phép tính đó, hoặc muốn giải thích theo cách trực quan hơn? Hãy đặt câu hỏi cho thầy/cô nhé! ✨`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [isOpen, activeStep, solution]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputQuestion.trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputQuestion('');
    setIsLoading(true);

    try {
      const data = await safeFetchJson('/api/gemini/interactive-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemContext: solution,
          stepContext: activeStep,
          chatHistory: newHistory.map((m) => ({ role: m.role, content: m.content })),
          userQuestion: textToSend,
          gradeLevel: solution?.gradeLevel || 'Lớp 5',
        }),
      });

      if (data && data.success && data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            content: data.answer,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        if (onXpGain) onXpGain(25);
      } else {
        throw new Error(data.error || 'Lỗi kết nối gia sư AI');
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: 'assistant',
          content: 'Em hãy thử hỏi lại nhé, thầy/cô đang sẵn sàng giúp em!',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickQuestions = [
    'Tại sao lại dùng công thức này ạ?',
    'Thầy cô có thể giải thích theo sơ đồ đoạn thẳng được không?',
    'Có cách giải nào ngắn hơn hoặc dễ hiểu hơn không ạ?',
    'Em chưa hiểu phép tính ở bước này, hãy làm mẫu ví dụ tương tự ạ!',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A2B0F]/60 backdrop-blur-xs">
      <div className="bg-[#FFF8DC] w-full max-w-2xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-[#D4AF37] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 bg-[#4A2B0F] text-white flex items-center justify-between shrink-0 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-[#D97706]/20 rounded-full blur-xl pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF8DC]/10 border border-white/20 flex items-center justify-center">
              <Bot className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">Gia Sư Toán AI Trực Tuyến</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#D97706]/20 text-[#D97706] border border-[#D97706]/30">
                  Online 24/7
                </span>
              </div>
              <p className="text-xs text-[#FFF8DC]/80 line-clamp-1">
                {activeStep
                  ? `Đang hỗ trợ: Bước ${activeStep.stepNumber} - ${activeStep.title}`
                  : `Hỏi đáp về bài toán: ${solution?.problemTitle || 'Toán học'}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="relative z-10 p-1.5 rounded-lg hover:bg-[#FFF8DC]/15 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Step Context Pill */}
        {activeStep && (
          <div className="bg-[#D97706]/15 border-b border-[#D97706]/30 px-4 py-2.5 flex items-center gap-2 text-xs text-[#4A2B0F] shrink-0">
            <Lightbulb className="w-4 h-4 text-[#DC2626] shrink-0" />
            <div className="truncate">
              <span className="font-bold">Đang xem Bước {activeStep.stepNumber}:</span>{' '}
              <span className="font-mono">{activeStep.mathLatex}</span>
            </div>
          </div>
        )}

        {/* Chat message body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#FFF8DC]/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                  msg.role === 'user'
                    ? 'bg-[#4A2B0F] text-[#FFF8DC] rounded-tr-none'
                    : 'bg-[#FFF8DC] text-[#4A2B0F] border border-[#D4AF37] rounded-tl-none'
                }`}
              >
                <div className="text-xs font-semibold mb-1 opacity-75 flex items-center justify-between gap-4">
                  <span>{msg.role === 'user' ? 'Em (Học sinh)' : 'Gia sư Toán AI'}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <LatexRenderer
                  content={msg.content}
                  className={msg.role === 'user' ? 'text-[#FFF8DC]' : 'text-[#4A2B0F]'}
                />
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 items-center text-[#4A2B0F]/60 text-xs">
              <div className="w-8 h-8 rounded-full bg-[#D97706] text-white flex items-center justify-center animate-pulse">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="bg-[#FFF8DC] border border-[#D4AF37] px-4 py-2.5 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-[#D97706] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[#D97706] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-[#D97706] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span>Thầy/cô đang soạn lời giảng chi tiết...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-[#FFF8DC] border-t border-[#D4AF37] flex items-center gap-2 overflow-x-auto shrink-0">
          <HelpCircle className="w-3.5 h-3.5 text-[#4A2B0F]/40 shrink-0" />
          <span className="text-[11px] text-[#4A2B0F]/50 font-medium whitespace-nowrap">Gợi ý hỏi:</span>
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => handleSend(q)}
              className="text-xs bg-[#FFF8DC] hover:bg-[#FDE68A]/50 hover:text-[#4A2B0F] text-[#4A2B0F]/80 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors border border-[#D4AF37] shrink-0 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat input box */}
        <div className="p-3 bg-[#FFF8DC] border-t border-[#D4AF37] shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder="Đặt câu hỏi về bước giải hoặc lý thuyết toán học..."
              className="flex-1 px-4 py-2.5 bg-[#FFF8DC] border border-[#D4AF37] rounded-xl text-sm text-[#4A2B0F] focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:bg-[#FFF8DC] transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputQuestion.trim() || isLoading}
              className="px-4 py-2.5 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white font-medium rounded-xl text-sm flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
