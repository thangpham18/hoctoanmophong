import React, { useState } from 'react';
import {
  ArrowRightLeft,
  BookOpen,
  Brain,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface UnitRateVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type RateType = 'direct' | 'inverse';

export const UnitRateVisualizer: React.FC<UnitRateVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [rateType, setRateType] = useState<RateType>('direct');
  const [solutionMethod, setSolutionMethod] = useState<'unitRate' | 'findRatio'>('unitRate');

  // Direct proportion params (e.g. mua vở, số mét vải, năng suất)
  const [itemCount1, setItemCount1] = useState<number>(5);
  const [totalCost1, setTotalCost1] = useState<number>(40000);
  const [itemCount2, setItemCount2] = useState<number>(8);

  // Inverse proportion params (e.g. số người & số ngày làm xong công việc)
  const [workers1, setWorkers1] = useState<number>(12);
  const [days1, setDays1] = useState<number>(4);
  const [days2, setDays2] = useState<number>(3);

  // Calculations for Direct Proportion (Tỉ lệ thuận)
  // Cách 1: Rút về đơn vị (giá tiền 1 món)
  const unitPrice = itemCount1 > 0 ? totalCost1 / itemCount1 : 0;
  const totalCost2 = unitPrice * itemCount2;
  // Cách 2: Tìm tỉ số
  const directRatio = itemCount1 > 0 ? itemCount2 / itemCount1 : 0;

  // Calculations for Inverse Proportion (Tỉ lệ nghịch)
  // Cách 1: Rút về đơn vị (1 người làm cần bao nhiêu ngày = workers1 * days1)
  const totalWorkUnits = workers1 * days1;
  const workers2 = days2 > 0 ? totalWorkUnits / days2 : 0;
  // Cách 2: Tìm tỉ số
  const inverseRatio = days2 > 0 ? days1 / days2 : 0;

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề & Chọn dạng Tỉ lệ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-teal-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-xs font-black uppercase tracking-wider">
              Lớp 3, 4 & 5 - Rút về đơn vị & Tỉ lệ
            </span>
            <span className="text-xs text-slate-500 font-medium">Toán tỉ lệ chuẩn SGK</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <ArrowRightLeft className="w-6 h-6 text-teal-600" />
            Mô Hình Rút Về Đơn Vị & Tỉ Lệ Thuận / Nghịch
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setRateType('direct')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                rateType === 'direct'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Tỉ Lệ Thuận (Mua hàng / Quãng đường)
            </button>
            <button
              onClick={() => setRateType('inverse')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                rateType === 'inverse'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              Tỉ Lệ Nghịch (Thợ xây / Năng suất)
            </button>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSolutionMethod('unitRate')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                solutionMethod === 'unitRate'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700'
              }`}
            >
              Cách 1: Rút về đơn vị
            </button>
            <button
              onClick={() => setSolutionMethod('findRatio')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                solutionMethod === 'findRatio'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700'
              }`}
            >
              Cách 2: Tìm tỉ số
            </button>
          </div>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & CÔNG THỨC CẦN NHỚ */}
      <div className="bg-gradient-to-r from-teal-50/80 via-white to-emerald-50/80 rounded-2xl p-4.5 border-2 border-teal-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-teal-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-teal-600" />
          <span>
            KIẾN THỨC & QUY TẮC CẦN NHỚ ({rateType === 'direct' ? 'BÀI TOÁN TỈ LỆ THUẬN' : 'BÀI TOÁN TỈ LỆ NGHỊCH'})
          </span>
        </div>

        {rateType === 'direct' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <span className="font-bold text-teal-900 block">① Bản chất Tỉ Lệ Thuận:</span>
              <p className="text-slate-700">
                Khi đại lượng này <strong>gấp lên (hoặc giảm đi) bao nhiêu lần</strong> thì đại lượng kia cũng <strong>gấp lên (hoặc giảm đi) bấy nhiêu lần</strong>.
              </p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-900 block">② Hai phương pháp giải:</span>
              <p className="text-slate-700">
                - <strong>Cách 1 (Rút về đơn vị):</strong> Tìm giá trị của 1 đơn vị (thực hiện phép chia), rồi nhân với số lượng mới.<br />
                - <strong>Cách 2 (Tìm tỉ số):</strong> Tìm xem số lượng mới gấp số lượng cũ bao nhiêu lần (phép chia), rồi nhân giá tiền với tỉ số đó.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <span className="font-bold text-teal-900 block">① Bản chất Tỉ Lệ Nghịch:</span>
              <p className="text-slate-700">
                Khi đại lượng này <strong>gấp lên bao nhiêu lần</strong> thì đại lượng kia lại <strong>giảm đi bấy nhiêu lần</strong> (và ngược lại). Tích của hai đại lượng luôn không đổi.
              </p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-900 block">② Hai phương pháp giải:</span>
              <p className="text-slate-700">
                - <strong>Cách 1 (Rút về đơn vị):</strong> Tìm xem 1 đơn vị cần bao nhiêu thời gian/công sức (thực hiện phép nhân tích), rồi chia cho số đơn vị mới.<br />
                - <strong>Cách 2 (Tìm tỉ số):</strong> So sánh đại lượng này gấp mấy lần rồi chia tương ứng đại lượng kia.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP CÁC THÔNG SỐ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-teal-600" /> NHẬP / GÕ TRỰC TIẾP CÁC THÔNG SỐ TOÁN TỈ LỆ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Thay đổi số lượng để xem tự động tính toán
          </span>
        </div>

        {rateType === 'direct' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <label className="text-xs font-bold text-teal-950 flex justify-between">
                <span>Số lượng ban đầu (quyển vở):</span>
                <span className="font-mono text-teal-600 font-bold">{itemCount1}</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={itemCount1}
                onChange={(e) => setItemCount1(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-teal-900 bg-teal-50/50 border border-teal-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
              <label className="text-xs font-bold text-emerald-950 flex justify-between">
                <span>Tổng số tiền tương ứng (đồng):</span>
                <span className="font-mono text-emerald-600 font-bold">{totalCost1.toLocaleString('vi-VN')} đ</span>
              </label>
              <input
                type="number"
                min="1000"
                step="1000"
                value={totalCost1}
                onChange={(e) => setTotalCost1(Math.max(1000, Number(e.target.value) || 1000))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-emerald-900 bg-emerald-50/50 border border-emerald-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-950 flex justify-between">
                <span>Số lượng mới cần tính (quyển):</span>
                <span className="font-mono text-indigo-600 font-bold">{itemCount2}</span>
              </label>
              <input
                type="number"
                min="1"
                max="500"
                value={itemCount2}
                onChange={(e) => setItemCount2(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <label className="text-xs font-bold text-teal-950 flex justify-between">
                <span>Số người ban đầu (người thợ):</span>
                <span className="font-mono text-teal-600 font-bold">{workers1} người</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={workers1}
                onChange={(e) => setWorkers1(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-teal-900 bg-teal-50/50 border border-teal-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
              <label className="text-xs font-bold text-emerald-950 flex justify-between">
                <span>Thời gian hoàn thành ban đầu:</span>
                <span className="font-mono text-emerald-600 font-bold">{days1} ngày</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={days1}
                onChange={(e) => setDays1(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-emerald-900 bg-emerald-50/50 border border-emerald-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-950 flex justify-between">
                <span>Thời gian muốn xong việc:</span>
                <span className="font-mono text-indigo-600 font-bold">{days2} ngày</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={days2}
                onChange={(e) => setDays2(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. MÔ PHỎNG TRỰC QUAN: BẢNG TƯƠNG QUAN & TỈ SỐ */}
      <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            {rateType === 'direct' ? (
              <ShoppingBag className="w-5 h-5 text-teal-400" />
            ) : (
              <Users className="w-5 h-5 text-teal-400" />
            )}
            <span className="text-xs font-black uppercase tracking-wider text-teal-200">
              {rateType === 'direct' ? 'BẢNG TỈ LỆ THUẬN: SỐ LƯỢNG VÀ THÀNH TIỀN' : 'BẢNG TỈ LỆ NGHỊCH: SỐ NGƯỜI VÀ SỐ NGÀY'}
            </span>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-teal-500/30 text-teal-200 border border-teal-400/30">
            {rateType === 'direct' ? `1 món = ${unitPrice.toLocaleString('vi-VN')} đ` : `Tích công việc = ${totalWorkUnits} người.ngày`}
          </div>
        </div>

        {/* Dynamic Interactive Visual Table */}
        <div className="overflow-x-auto py-2">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-xs text-teal-300 font-black uppercase tracking-wider">
                <th className="p-3 text-left">Đại lượng</th>
                <th className="p-3 bg-white/5 rounded-t-xl">Trường hợp 1 (Ban đầu)</th>
                <th className="p-3 text-center text-amber-300">Quan hệ biến thiên</th>
                <th className="p-3 bg-teal-500/20 rounded-t-xl border border-teal-400/30">Trường hợp 2 (Cần tìm)</th>
              </tr>
            </thead>
            <tbody className="text-sm font-mono">
              {rateType === 'direct' ? (
                <>
                  <tr className="border-b border-white/10">
                    <td className="p-3 font-sans text-left text-slate-300 font-bold">Số lượng (quyển vở):</td>
                    <td className="p-3 bg-white/5 font-bold text-base text-teal-300">{itemCount1}</td>
                    <td className="p-3 font-sans text-xs text-amber-300">
                      Gấp lên {directRatio.toFixed(2).replace(/\.00$/, '')} lần
                    </td>
                    <td className="p-3 bg-teal-500/20 font-bold text-base text-yellow-300">{itemCount2}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-sans text-left text-slate-300 font-bold">Thành tiền (đồng):</td>
                    <td className="p-3 bg-white/5 font-bold text-base text-emerald-300">{totalCost1.toLocaleString('vi-VN')} đ</td>
                    <td className="p-3 font-sans text-xs text-amber-300">
                      Cũng gấp lên {directRatio.toFixed(2).replace(/\.00$/, '')} lần
                    </td>
                    <td className="p-3 bg-teal-500/20 font-black text-lg text-emerald-300 border-b border-teal-400/30">
                      {totalCost2.toLocaleString('vi-VN')} đ
                    </td>
                  </tr>
                </>
              ) : (
                <>
                  <tr className="border-b border-white/10">
                    <td className="p-3 font-sans text-left text-slate-300 font-bold">Thời gian hoàn thành (ngày):</td>
                    <td className="p-3 bg-white/5 font-bold text-base text-teal-300">{days1} ngày</td>
                    <td className="p-3 font-sans text-xs text-amber-300">
                      {days2 < days1 ? `Giảm ${inverseRatio.toFixed(2)} lần` : `Tăng ${(days2 / days1).toFixed(2)} lần`}
                    </td>
                    <td className="p-3 bg-teal-500/20 font-bold text-base text-yellow-300">{days2} ngày</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-sans text-left text-slate-300 font-bold">Số người làm (người):</td>
                    <td className="p-3 bg-white/5 font-bold text-base text-emerald-300">{workers1} người</td>
                    <td className="p-3 font-sans text-xs text-amber-300">
                      {days2 < days1 ? `Phải tăng ${inverseRatio.toFixed(2)} lần` : `Sẽ giảm ${(days2 / days1).toFixed(2)} lần`}
                    </td>
                    <td className="p-3 bg-teal-500/20 font-black text-lg text-emerald-300 border-b border-teal-400/30">
                      {workers2.toFixed(1).replace(/\.0$/, '')} người
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/70 rounded-2xl p-5 border-2 border-teal-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-teal-100">
          <div className="flex items-center gap-2 text-teal-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN ({solutionMethod === 'unitRate' ? 'CÁCH RÚT VỀ ĐƠN VỊ' : 'CÁCH TÌM TỈ SỐ'})</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-800">
            {rateType === 'direct' ? 'Lớp 3 - Lớp 5' : 'Lớp 5'}
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-teal-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-teal-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {rateType === 'direct' ? (
            <p>
              "Mua <strong>{itemCount1}</strong> quyển vở cùng loại hết <strong>{totalCost1.toLocaleString('vi-VN')} đồng</strong>.
              Hỏi mua <strong>{itemCount2}</strong> quyển vở như thế thì hết bao nhiêu tiền?"
            </p>
          ) : (
            <p>
              "Một đội công nhân gồm <strong>{workers1} người</strong> dự kiến hoàn thành một công việc trong <strong>{days1} ngày</strong>.
              Hỏi muốn hoàn thành công việc đó sớm hơn, chỉ trong <strong>{days2} ngày</strong> thì cần bao nhiêu người làm? (Mức làm của mỗi người như nhau)."
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-teal-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC ({solutionMethod === 'unitRate' ? 'PHƯƠNG PHÁP RÚT VỀ ĐƠN VỊ' : 'PHƯƠNG PHÁP TÌM TỈ SỐ'}):
          </div>

          {rateType === 'direct' ? (
            solutionMethod === 'unitRate' ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="font-bold text-slate-900">• Bước 1 (Rút về đơn vị): Giá tiền mua một quyển vở là:</p>
                  <p className="ml-4 font-mono font-bold text-teal-800 text-sm">
                    {totalCost1.toLocaleString('vi-VN')} : {itemCount1} = <strong>{unitPrice.toLocaleString('vi-VN')}</strong> (đồng)
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 2: Số tiền mua {itemCount2} quyển vở là:</p>
                  <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                    {unitPrice.toLocaleString('vi-VN')} × {itemCount2} = <strong>{totalCost2.toLocaleString('vi-VN')}</strong> (đồng)
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                  <span>
                    Đáp số: <strong>{totalCost2.toLocaleString('vi-VN')} đồng</strong>
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="font-bold text-slate-900">• Bước 1 (Tìm tỉ số): {itemCount2} quyển vở gấp {itemCount1} quyển vở số lần là:</p>
                  <p className="ml-4 font-mono font-bold text-teal-800 text-sm">
                    {itemCount2} : {itemCount1} = <strong>{directRatio.toFixed(2).replace(/\.00$/, '')}</strong> (lần)
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 2: Số tiền mua {itemCount2} quyển vở là:</p>
                  <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                    {totalCost1.toLocaleString('vi-VN')} × {directRatio.toFixed(2).replace(/\.00$/, '')} = <strong>{totalCost2.toLocaleString('vi-VN')}</strong> (đồng)
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                  <span>
                    Đáp số: <strong>{totalCost2.toLocaleString('vi-VN')} đồng</strong>
                  </span>
                </div>
              </div>
            )
          ) : (
            solutionMethod === 'unitRate' ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="font-bold text-slate-900">• Bước 1 (Rút về đơn vị): Muốn hoàn thành công việc trong 1 ngày thì cần số người là:</p>
                  <p className="ml-4 font-mono font-bold text-teal-800 text-sm">
                    {workers1} × {days1} = <strong>{totalWorkUnits}</strong> (người)
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 2: Muốn hoàn thành công việc trong {days2} ngày thì cần số người là:</p>
                  <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                    {totalWorkUnits} : {days2} = <strong>{workers2.toFixed(1).replace(/\.0$/, '')}</strong> (người)
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                  <span>
                    Đáp số: <strong>{workers2.toFixed(1).replace(/\.0$/, '')} người</strong>
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="font-bold text-slate-900">• Bước 1 (Tìm tỉ số): {days1} ngày gấp {days2} ngày số lần là:</p>
                  <p className="ml-4 font-mono font-bold text-teal-800 text-sm">
                    {days1} : {days2} = <strong>{inverseRatio.toFixed(2).replace(/\.00$/, '')}</strong> (lần)
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 2: Muốn hoàn thành công việc trong {days2} ngày thì cần số người là:</p>
                  <p className="ml-4 text-slate-700">Vì thời gian giảm đi bao nhiêu lần thì số người phải tăng lên bấy nhiêu lần:</p>
                  <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                    {workers1} × {inverseRatio.toFixed(2).replace(/\.00$/, '')} = <strong>{workers2.toFixed(1).replace(/\.0$/, '')}</strong> (người)
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                  <span>
                    Đáp số: <strong>{workers2.toFixed(1).replace(/\.0$/, '')} người</strong>
                  </span>
                </div>
              </div>
            )
          )}
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                rateType === 'direct'
                  ? `Mua ${itemCount1} quyển vở hết ${totalCost1} đồng. Hỏi mua ${itemCount2} quyển vở hết bao nhiêu tiền? Giải bằng 2 cách.`
                  : `Có ${workers1} người làm xong việc trong ${days1} ngày. Muốn xong trong ${days2} ngày cần bao nhiêu người?`,
                rateType === 'direct' ? 'Lớp 4' : 'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
