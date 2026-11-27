import React, { useState } from 'react';
import { Calculator, Pi, Hash, Compass } from 'lucide-react';

interface MathSymbolsBarProps {
  onInsert: (symbol: string) => void;
}

interface SymbolItem {
  label: string;
  value: string;
  display?: string;
  desc?: string;
}

export const MathSymbolsBar: React.FC<MathSymbolsBarProps> = ({ onInsert }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'basic' | 'fraction' | 'variables' | 'units'>('all');

  const categories: { id: 'all' | 'basic' | 'fraction' | 'variables' | 'units'; name: string; icon: React.ReactNode }[] = [
    { id: 'all', name: 'Tất cả', icon: <Calculator className="w-3 h-3" /> },
    { id: 'basic', name: 'Cơ bản', icon: <Hash className="w-3 h-3" /> },
    { id: 'fraction', name: 'Phân số & Mũ', icon: <Pi className="w-3 h-3" /> },
    { id: 'variables', name: 'Biến & Chỉ số', icon: <Calculator className="w-3 h-3" /> },
    { id: 'units', name: 'Đơn vị & Hình', icon: <Compass className="w-3 h-3" /> },
  ];

  const basicSymbols: SymbolItem[] = [
    { label: '+', value: ' + ', desc: 'Phép cộng' },
    { label: '−', value: ' - ', desc: 'Phép trừ' },
    { label: '×', value: ' \\times ', desc: 'Phép nhân LaTeX' },
    { label: ':', value: ' : ', desc: 'Phép chia' },
    { label: '=', value: ' = ', desc: 'Dấu bằng' },
    { label: '( )', value: ' ( ) ', desc: 'Dấu ngoặc đơn' },
    { label: '[ ]', value: ' [ ] ', desc: 'Dấu ngoặc vuông' },
    { label: '≤', value: ' \\le ', desc: 'Nhỏ hơn hoặc bằng' },
    { label: '≥', value: ' \\ge ', desc: 'Lớn hơn hoặc bằng' },
    { label: '≠', value: ' \\neq ', desc: 'Khác' },
    { label: '≈', value: ' \\approx ', desc: 'Xấp xỉ' },
    { label: '$ ... $', value: ' $  $ ', desc: 'Khung công thức LaTeX' },
  ];

  const fractionSymbols: SymbolItem[] = [
    { label: 'a/b', value: '\\frac{a}{b}', desc: 'Phân số LaTeX' },
    { label: 'x²', value: '^2', desc: 'Bình phương' },
    { label: 'x³', value: '^3', desc: 'Lập phương' },
    { label: 'xⁿ', value: '^{n}', desc: 'Lũy thừa n' },
    { label: '√x', value: '\\sqrt{x}', desc: 'Căn bậc hai' },
    { label: 'a b/c', value: 'a\\frac{b}{c}', desc: 'Hỗn số' },
    { label: 'ab', value: '\\overline{ab}', desc: 'Số có hai chữ số gạch đầu' },
    { label: 'abc', value: '\\overline{abc}', desc: 'Số có ba chữ số gạch đầu' },
  ];

  const variableSymbols: SymbolItem[] = [
    { label: 'v₁', value: 'v_1', desc: 'Vận tốc 1' },
    { label: 'v₂', value: 'v_2', desc: 'Vận tốc 2' },
    { label: 'vtổng', value: 'v_{\\text{tổng}}', desc: 'Vận tốc tổng' },
    { label: 'tgặp', value: 't_{\\text{gặp}}', desc: 'Thời gian gặp nhau' },
    { label: 'sAB', value: 's_{\\text{AB}}', desc: 'Quãng đường AB' },
    { label: 's', value: 's', desc: 'Quãng đường' },
    { label: 'v', value: 'v', desc: 'Vận tốc' },
    { label: 't', value: 't', desc: 'Thời gian' },
    { label: 'x', value: 'x', desc: 'Ẩn x' },
    { label: 'y', value: 'y', desc: 'Ẩn y' },
  ];

  const unitSymbols: SymbolItem[] = [
    { label: 'km/h', value: '\\text{ km/h}', desc: 'Vận tốc km/h' },
    { label: 'm/s', value: '\\text{ m/s}', desc: 'Vận tốc m/s' },
    { label: 'cm²', value: '\\text{ cm}^2', desc: 'Xăng-ti-mét vuông' },
    { label: 'm²', value: '\\text{ m}^2', desc: 'Mét vuông' },
    { label: 'm³', value: '\\text{ m}^3', desc: 'Mét khối' },
    { label: 'km', value: '\\text{ km}', desc: 'Ki-lô-mét' },
    { label: 'm', value: '\\text{ m}', desc: 'Mét' },
    { label: 'cm', value: '\\text{ cm}', desc: 'Xăng-ti-mét' },
    { label: 'Δ (tam giác)', value: '\\Delta ', desc: 'Ký hiệu tam giác' },
    { label: '∠ (góc)', value: '\\angle ', desc: 'Ký hiệu góc' },
    { label: '° (độ)', value: '^{\\circ}', desc: 'Độ' },
    { label: 'Sơ đồ', value: ' [Sơ đồ đoạn thẳng] ', desc: 'Ghi chú sơ đồ' },
  ];

  let displaySymbols: SymbolItem[] = [];
  if (activeTab === 'all') {
    displaySymbols = [...basicSymbols, ...fractionSymbols, ...variableSymbols, ...unitSymbols];
  } else if (activeTab === 'basic') {
    displaySymbols = basicSymbols;
  } else if (activeTab === 'fraction') {
    displaySymbols = fractionSymbols;
  } else if (activeTab === 'variables') {
    displaySymbols = variableSymbols;
  } else if (activeTab === 'units') {
    displaySymbols = unitSymbols;
  }

  return (
    <div className="bg-[#FFF8DC] border border-[#D4AF37] rounded-xl p-2 space-y-1.5 shadow-2xs">
      {/* Category selector */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 border-b border-[#D4AF37]/30">
        <div className="flex items-center gap-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveTab(cat.id)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === cat.id
                  ? 'bg-[#92400E] text-white font-semibold shadow-xs'
                  : 'text-[#4A2B0F]/70 hover:bg-[#FDE68A]/60 hover:text-[#4A2B0F]'
              }`}
            >
              {cat.icon}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
        <span className="text-[10px] text-[#4A2B0F]/50 hidden sm:inline whitespace-nowrap pr-1">
          Nhấn để chèn vào vị trí con trỏ
        </span>
      </div>

      {/* Symbol buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-thin">
        {displaySymbols.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onInsert(s.value)}
            className="px-2 py-1 bg-white/80 hover:bg-[#FDE68A] hover:text-[#92400E] hover:border-[#D97706] border border-[#D4AF37]/60 rounded-lg text-[#4A2B0F] font-mono text-xs font-semibold whitespace-nowrap transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
            title={`${s.desc || s.label} (${s.value.trim()})`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
};
