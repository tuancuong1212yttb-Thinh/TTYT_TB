
import React, { useState, useRef, useEffect } from 'react';
import { FilterState, MedicalRecord } from '../types';
import { Filter, ChevronDown, ChevronUp, Search, X, Calendar, Check } from 'lucide-react';
import { format } from 'date-fns';
import { 
  subDays, startOfMonth, endOfMonth, subMonths, startOfWeek, endOfWeek, 
  startOfQuarter, endOfQuarter, startOfYear, endOfYear 
} from '../utils';

interface FilterBarProps {
  data: MedicalRecord[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

const FilterBar: React.FC<FilterBarProps> = ({ data, filters, setFilters }) => {
  const [expanded, setExpanded] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Local state for the date picker popup
  const [tempStart, setTempStart] = useState(filters.startDate);
  const [tempEnd, setTempEnd] = useState(filters.endDate);
  const [activePreset, setActivePreset] = useState('custom');

  useEffect(() => {
    setTempStart(filters.startDate);
    setTempEnd(filters.endDate);
  }, [filters.startDate, filters.endDate, showDatePicker]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Helper to get unique options
  const getOptions = (field: keyof MedicalRecord): string[] => {
    const values: string[] = data.map(d => {
        const val = d[field];
        return val !== null && val !== undefined ? String(val) : '';
    });
    return Array.from(new Set(values)).sort();
  };

  const handleChange = (field: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyPreset = (preset: string) => {
    setActivePreset(preset);
    const today = new Date();
    let start = today;
    let end = today;

    // Vietnam starts week on Monday (1)
    const options = { weekStartsOn: 1 as 0 | 1 | 2 | 3 | 4 | 5 | 6 }; 

    switch (preset) {
      case 'today':
        break;
      case 'yesterday':
        start = subDays(today, 1);
        end = subDays(today, 1);
        break;
      case 'thisWeek':
        start = startOfWeek(today, options);
        end = endOfWeek(today, options);
        break;
      case 'lastWeek':
        const lastWeek = subDays(today, 7);
        start = startOfWeek(lastWeek, options);
        end = endOfWeek(lastWeek, options);
        break;
      case 'last7Days':
        start = subDays(today, 6);
        end = today;
        break;
      case 'last30Days':
        start = subDays(today, 29);
        end = today;
        break;
      case 'thisMonth':
        start = startOfMonth(today);
        end = endOfMonth(today);
        break;
      case 'lastMonth':
        const lastMonth = subMonths(today, 1);
        start = startOfMonth(lastMonth);
        end = endOfMonth(lastMonth);
        break;
      case 'thisQuarter':
        start = startOfQuarter(today);
        end = endOfQuarter(today);
        break;
      case 'thisYear':
        start = startOfYear(today);
        end = endOfYear(today);
        break;
      case 'lastYear':
        const lastYear = subMonths(today, 12);
        start = startOfYear(lastYear);
        end = endOfYear(lastYear);
        break;
      case 'custom':
      default:
        return;
    }

    setTempStart(format(start, 'yyyy-MM-dd'));
    setTempEnd(format(end, 'yyyy-MM-dd'));
  };

  const applyDateFilter = () => {
    setFilters(prev => ({
        ...prev,
        startDate: tempStart,
        endDate: tempEnd
    }));
    setShowDatePicker(false);
  };

  const clearFilters = () => {
      setFilters({
        startDate: filters.startDate, 
        endDate: filters.endDate,
        KHOA: '',
        BAC_SY: '',
        TEN_NHOM: '',
        DICH_VU: '',
        TEN_DOI_TUONG: '',
        MA_LOAI_KCB: '',
        MA_BENH: '',
        KET_QUA_DTRI: '',
        TINH_TRANG_RV: ''
      });
  };

  const formatDisplayDate = (dateStr: string) => {
      if (!dateStr) return '...';
      const [y, m, d] = dateStr.split('-');
      return `${d} thg ${m}, ${y}`;
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8">
      <div className="flex flex-col md:flex-row gap-6 items-end md:items-center justify-between">
        
        {/* Primary Filters */}
        <div className="flex flex-wrap gap-5 w-full items-end">
          
          <div className="flex flex-col gap-1.5 w-full md:w-auto relative" ref={datePickerRef}>
             <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Khoảng thời gian</label>
             <button 
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="flex items-center justify-between gap-3 border border-slate-200 rounded-xl px-4 py-2.5 text-sm hover:bg-slate-50 min-w-[260px] focus:ring-4 focus:ring-blue-500/10 transition-all bg-slate-50/50 text-slate-700 font-semibold"
             >
                <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-blue-500"/>
                    <span>
                        {filters.startDate ? formatDisplayDate(filters.startDate) : 'Từ ngày'} 
                        {' - '} 
                        {filters.endDate ? formatDisplayDate(filters.endDate) : 'Đến ngày'}
                    </span>
                </div>
                <ChevronDown size={14} className="text-slate-400" />
             </button>

             {/* POPOVER */}
             {showDatePicker && (
                <div className="absolute top-full left-0 mt-3 bg-white shadow-2xl rounded-2xl border border-slate-100 z-[110] flex flex-col md:flex-row overflow-hidden animate-in fade-in zoom-in-95 duration-200 min-w-[550px]">
                    <div className="w-52 bg-slate-50/50 border-r border-slate-100 flex flex-col p-3 gap-1 text-xs overflow-y-auto max-h-[420px]">
                        {[
                            { id: 'custom', label: 'Cố định' },
                            { id: 'today', label: 'Hôm nay' },
                            { id: 'yesterday', label: 'Hôm qua' },
                            { id: 'thisWeek', label: 'Tuần này (T2-CN)' },
                            { id: 'lastWeek', label: 'Tuần trước' },
                            { id: 'last7Days', label: '7 ngày qua' },
                            { id: 'last30Days', label: '30 ngày qua' },
                            { id: 'thisMonth', label: 'Tháng này' },
                            { id: 'lastMonth', label: 'Tháng trước' },
                            { id: 'thisQuarter', label: 'Quý này' },
                            { id: 'thisYear', label: 'Năm nay' },
                            { id: 'lastYear', label: 'Năm trước' },
                        ].map((p) => (
                            <button
                                key={p.id}
                                onClick={() => applyPreset(p.id)}
                                className={`text-left px-4 py-2.5 rounded-lg flex justify-between items-center transition-all ${
                                    activePreset === p.id 
                                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20' 
                                    : 'text-slate-500 hover:bg-slate-200/50'
                                }`}
                            >
                                {p.label}
                                {activePreset === p.id && <Check size={14} />}
                            </button>
                        ))}
                    </div>

                    <div className="p-6 flex-1 flex flex-col gap-6">
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">Ngày bắt đầu</label>
                                <input 
                                    type="date" 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium"
                                    value={tempStart}
                                    onChange={(e) => {
                                        setTempStart(e.target.value);
                                        setActivePreset('custom');
                                    }}
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">Ngày kết thúc</label>
                                <input 
                                    type="date" 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium"
                                    value={tempEnd}
                                    onChange={(e) => {
                                        setTempEnd(e.target.value);
                                        setActivePreset('custom');
                                    }}
                                />
                            </div>
                        </div>
                        
                        <div className="flex justify-end pt-5 border-t border-slate-50 gap-3 mt-auto">
                            <button 
                                onClick={() => setShowDatePicker(false)}
                                className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition-all"
                            >
                                Hủy
                            </button>
                            <button 
                                onClick={applyDateFilter}
                                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                            >
                                Áp dụng
                            </button>
                        </div>
                    </div>
                </div>
             )}
          </div>

           <div className="flex flex-col gap-1.5 flex-1 min-w-[240px]">
             <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Khoa</label>
             <select 
                className="bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm w-full focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-slate-700 appearance-none cursor-pointer"
                value={filters.KHOA}
                onChange={(e) => handleChange('KHOA', e.target.value)}
             >
                <option value="">Tất cả khoa</option>
                {getOptions('KHOA').map(opt => <option key={opt} value={opt}>{opt}</option>)}
             </select>
          </div>
        </div>
        
        <div className="flex gap-3 min-w-fit">
           <button 
            onClick={clearFilters}
            className="flex items-center gap-2 text-slate-500 hover:text-red-600 px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl hover:bg-red-50 hover:border-red-100 transition-all"
           >
             <X size={14} /> Xóa bộ lọc
           </button>
           <button 
            onClick={() => setExpanded(!expanded)}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs font-bold border rounded-xl transition-all ${expanded ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-50 border-slate-200'}`}
           >
             <Filter size={14} /> {expanded ? 'Thu gọn' : 'Lọc nâng cao'} {expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
           </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {expanded && (
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
            {[
                { label: 'Bác sĩ', key: 'BAC_SY' },
                { label: 'Nhóm Dịch vụ', key: 'TEN_NHOM' },
                { label: 'Đối tượng', key: 'TEN_DOI_TUONG' },
                { label: 'Loại KCB', key: 'MA_LOAI_KCB' },
                { label: 'Mã Bệnh (ICD)', key: 'MA_BENH' },
                { label: 'Kết quả ĐT', key: 'KET_QUA_DTRI' },
                { label: 'Tình trạng RV', key: 'TINH_TRANG_RV' },
            ].map((f) => (
                <div key={f.key} className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{f.label}</label>
                     <select 
                        className="bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm w-full focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-700 appearance-none cursor-pointer"
                        value={filters[f.key as keyof FilterState]}
                        onChange={(e) => handleChange(f.key as keyof FilterState, e.target.value)}
                    >
                        <option value="">Tất cả</option>
                        {getOptions(f.key as keyof MedicalRecord).map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
            ))}
            <div className="flex flex-col gap-1.5">
                 <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tên Dịch Vụ (Tìm kiếm)</label>
                 <div className="relative">
                    <input 
                        type="text"
                        placeholder="Nhập tên dịch vụ..."
                        className="bg-slate-50/50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm w-full focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium"
                        value={filters.DICH_VU}
                        onChange={(e) => handleChange('DICH_VU', e.target.value)}
                    />
                    <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
                 </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default FilterBar;
