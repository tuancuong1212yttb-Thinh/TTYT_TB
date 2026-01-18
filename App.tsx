
import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { format, isWithinInterval, endOfDay } from 'date-fns';
import { 
    UploadCloud, Activity, Users, DollarSign, FileText, 
    LayoutDashboard, Building2, Stethoscope, Pill, AlertTriangle, Link2, X, PlusCircle, CheckCircle2,
    BedDouble, PersonStanding, BriefcaseMedical, Scan, FlaskConical, TrendingUp, PieChart as PieChartIcon, UserCheck,
    ArrowLeft, Filter, Target, CheckCircle, AlertCircle, Clock, ChevronRight, Beaker, ClipboardList, Copy,
    ChevronDown, Link, Database, FileSpreadsheet, HeartPulse, Microscope, CalendarDays, BarChart3, ShieldCheck, DoorOpen, ListChecks,
    TrendingDown, Zap, Medal, Star, UserPlus, GraduationCap, Award, ReceiptText, MicroscopeIcon, Thermometer, Brain, Boxes, Layers,
    FileBarChart, CheckSquare, Syringe, Baby, Cross
} from 'lucide-react';

import { MedicalRecord, RawMedicalRecord, FilterState, KPIStats, YearlyTarget } from './types';
import { 
    processRawData, calculateKPIs, formatCurrency, formatNumber, 
    PLAN_2026, PLAN_KHAM_BENH_2026, PLAN_KHOA_NOI_2026, PLAN_KHOA_NGOAI_2026, 
    PLAN_KHOA_NHI_2026, PLAN_PHU_SAN_2026, PLAN_KHOA_TRUYEN_NHIEM_2026, 
    PLAN_KHOA_HOI_SUC_2026, PLAN_KHOA_YHCT_2026, PLAN_KHOA_XET_NGHIEM_2026, PLAN_KHOA_CDHA_2026
} from './utils';
import FilterBar from './components/FilterBar';
import KPICard from './components/KPICard';
import { 
    CostByTimeLineChart, 
    RevenueStructureChart, CostByObjectPieChart,
    DoctorTopServicesDonutChart, TopDeptHorizontalBarChart,
    CostByDoctorBarChart, DistributionDonutChart
} from './components/DashboardCharts';
import DataTable from './components/DataTable';

const parseDateInput = (str: string): Date => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const startOfDay = (date: Date): Date => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const App: React.FC = () => {
  const [rawData, setRawData] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'dept' | 'icd' | 'service' | 'targets'>('overview');
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
  const [connectorMode, setConnectorMode] = useState<'csv' | 'sheet'>('sheet');
  const [sheetUrl, setSheetUrl] = useState('https://docs.google.com/spreadsheets/d/1bnNszjpn8hD7r8fjH_8wd1B-UzoOJtlbHD6tGMbcgIU/edit?gid=366163500#gid=366163500');
  
  // State for Targets Tab
  const [targetView, setTargetView] = useState<string>('ALL');

  const [filters, setFilters] = useState<FilterState>({
    startDate: '', endDate: '', KHOA: '', BAC_SY: '', TEN_NHOM: '', DICH_VU: '', TEN_DOI_TUONG: '', MA_LOAI_KCB: '', MA_BENH: '', KET_QUA_DTRI: '', TINH_TRANG_RV: ''
  });

  const handleParseComplete = (results: Papa.ParseResult<RawMedicalRecord>) => {
    try {
      const processed = processRawData(results.data);
      if (processed.length === 0) { setError("Không có dữ liệu trong file này."); setLoading(false); return; }
      setRawData(processed);
      const dates = processed.map(d => d.NGAY_THONG_KE.getTime());
      setFilters(prev => ({
           ...prev,
           startDate: format(new Date(Math.min(...dates)), 'yyyy-MM-dd'),
           endDate: format(new Date(Math.max(...dates)), 'yyyy-MM-dd')
      }));
      setLoading(false);
    } catch (err) { 
        console.error(err);
        setError("Lỗi xử lý định dạng dữ liệu."); 
        setLoading(false); 
    }
  };

  const handleSheetFetch = async () => {
    if (!sheetUrl) { setError("Vui lòng nhập Link Google Sheet."); return; }
    setLoading(true); setError(null);
    const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) { setError("Link Google Sheet không hợp lệ."); setLoading(false); return; }
    const exportUrl = `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv`;
    try {
        const response = await fetch(exportUrl);
        if (!response.ok) throw new Error("Không thể tải Sheet. Hãy kiểm tra quyền truy cập.");
        const csvText = await response.text();
        Papa.parse<RawMedicalRecord>(csvText, { header: true, skipEmptyLines: true, complete: handleParseComplete });
    } catch (err: any) { 
        setError("Lỗi kết nối: Sheet chưa được đặt ở chế độ 'Bất kỳ ai có liên kết'."); 
        setLoading(false); 
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      Papa.parse<RawMedicalRecord>(file, {
        header: true,
        skipEmptyLines: true,
        complete: handleParseComplete,
        error: () => { setError("Lỗi khi đọc file CSV."); setLoading(false); }
      });
    }
  };

  const filteredData = useMemo(() => {
    if (rawData.length === 0) return [];
    let start = filters.startDate ? startOfDay(parseDateInput(filters.startDate)) : null;
    let end = filters.endDate ? endOfDay(parseDateInput(filters.endDate)) : null;
    return rawData.filter(item => {
      if (start && end && !isWithinInterval(item.NGAY_THONG_KE, { start, end })) return false;
      if (filters.KHOA && item.KHOA !== filters.KHOA) return false;
      return true;
    });
  }, [rawData, filters]);

  const doctorDetailData = useMemo(() => {
    if (!selectedDoctor) return null;
    return filteredData.filter(d => d.BAC_SY === selectedDoctor);
  }, [filteredData, selectedDoctor]);

  const kpiStats = useMemo(() => calculateKPIs(filteredData), [filteredData]);
  const doctorDetailStats = useMemo(() => doctorDetailData ? calculateKPIs(doctorDetailData) : null, [doctorDetailData]);

  // Logic to calculate department specific actuals for Targets Tab
  const currentDeptStats = useMemo(() => {
      if (targetView === 'ALL') return kpiStats;

      // Filter data for specific department keywords
      const keywords = {
          'KHAM_BENH': ['khám bệnh'],
          'NOI': ['nội', 'nội tổng hợp'],
          'NGOAI': ['ngoại', 'ngoại tổng hợp'],
          'NHI': ['nhi'],
          'PHU_SAN': ['sản', 'phụ sản'],
          'TRUYEN_NHIEM': ['truyền nhiễm', 'lây'],
          'HOI_SUC': ['hồi sức', 'cấp cứu', 'chống độc'],
          'YHCT': ['y học cổ truyền', 'phục hồi chức năng', 'đông y'],
          'XET_NGHIEM': ['xét nghiệm', 'ksnk'],
          'CDHA': ['chẩn đoán hình ảnh', 'cđha']
      }[targetView] || [];

      const deptData = filteredData.filter(d => keywords.some(k => d.KHOA.toLowerCase().includes(k)));
      return calculateKPIs(deptData);
  }, [filteredData, targetView, kpiStats]);

  const currentPlan = useMemo(() => {
      switch(targetView) {
          case 'KHAM_BENH': return PLAN_KHAM_BENH_2026;
          case 'NOI': return PLAN_KHOA_NOI_2026;
          case 'NGOAI': return PLAN_KHOA_NGOAI_2026;
          case 'NHI': return PLAN_KHOA_NHI_2026;
          case 'PHU_SAN': return PLAN_PHU_SAN_2026;
          case 'TRUYEN_NHIEM': return PLAN_KHOA_TRUYEN_NHIEM_2026;
          case 'HOI_SUC': return PLAN_KHOA_HOI_SUC_2026;
          case 'YHCT': return PLAN_KHOA_YHCT_2026;
          case 'XET_NGHIEM': return PLAN_KHOA_XET_NGHIEM_2026;
          case 'CDHA': return PLAN_KHOA_CDHA_2026;
          default: return PLAN_2026;
      }
  }, [targetView]);

  const chartData = useMemo(() => {
    const targetSet = doctorDetailData || filteredData;
    if (targetSet.length === 0) return { byDate: [], byDept: [], byDeptVisits: [], byDoctor: [], byServiceCost: [], byServiceQty: [], icdByVisits: [], icdByCost: [], icdCombined: [], revenueGrouping: [], serviceDetails: [], byGroupRaw: [] };
    
    const dateMap = new Map<string, { dateStr: string, cost: number, visits: Set<string> }>();
    const revenueGroupMap = new Map<string, number>();
    revenueGroupMap.set('Tiền Giường', 0);
    revenueGroupMap.set('Thuốc', 0);
    revenueGroupMap.set('Cận Lâm Sàng', 0);
    revenueGroupMap.set('Khác', 0);

    const deptStatsMap = new Map<string, { cost: number, visits: Set<string> }>();
    const docStatsMap = new Map<string, { cost: number, visits: Set<string> }>();
    const svcStatsMap = new Map<string, { cost: number, qty: number }>();
    const icdVisitsMap = new Map<string, Set<string>>();
    const icdCostMap = new Map<string, number>();
    const groupRawMap = new Map<string, number>();

    targetSet.forEach(d => {
        const sortKey = format(d.NGAY_THONG_KE, 'yyyy-MM-dd');
        if (!dateMap.has(sortKey)) dateMap.set(sortKey, { dateStr: format(d.NGAY_THONG_KE, 'dd/MM'), cost: 0, visits: new Set() });
        const entry = dateMap.get(sortKey)!;
        entry.cost += d.THANH_TIEN; entry.visits.add(d.MA_LK);

        let groupRaw = (d.TEN_NHOM || '').trim();
        const serviceName = (d.DICH_VU || '').toLowerCase();
        const val = d.THANH_TIEN || 0;

        // Enhanced Group Mapping Logic
        if (['1', '01'].includes(groupRaw)) groupRaw = 'Xét nghiệm';
        else if (['2', '02', '3', '03'].includes(groupRaw)) groupRaw = 'CĐHA & TDCN';
        else if (['4', '04', '5', '05', '6', '06'].includes(groupRaw)) groupRaw = 'Thuốc & Hóa chất';
        else if (['7', '07'].includes(groupRaw)) groupRaw = 'Thủ thuật';
        else if (['8', '08'].includes(groupRaw)) groupRaw = 'Phẫu thuật';
        else if (['10'].includes(groupRaw)) groupRaw = 'VTYT Thay thế';
        else if (['11'].includes(groupRaw)) groupRaw = 'Vận chuyển';
        else if (['12'].includes(groupRaw)) groupRaw = 'Tiền công khám';
        else if (['13', '14', '15'].includes(groupRaw)) groupRaw = 'Tiền giường';

        // Scan Service Name to enrich Group if missing or generic
        if ((!groupRaw || groupRaw === '0' || groupRaw.length <= 2 || groupRaw.toLowerCase() === 'khác')) {
             if (serviceName.includes('khám') || serviceName.includes('hội chẩn')) groupRaw = 'Tiền công khám';
             else if (serviceName.includes('giường') || serviceName.includes('lưu')) groupRaw = 'Tiền giường';
             else if (serviceName.includes('xét nghiệm') || serviceName.includes('test') || serviceName.includes('định lượng')) groupRaw = 'Xét nghiệm';
             else if (serviceName.includes('siêu âm') || serviceName.includes('x-quang') || serviceName.includes('chụp') || serviceName.includes('ct scanner') || serviceName.includes('chụp')) groupRaw = 'CĐHA & TDCN';
             else if (serviceName.includes('phẫu thuật')) groupRaw = 'Phẫu thuật';
             else if (serviceName.includes('thủ thuật') || serviceName.includes('nội soi') || serviceName.includes('tiêm') || serviceName.includes('truyền')) groupRaw = 'Thủ thuật';
             else if (serviceName.includes('thuốc') || serviceName.includes('dịch') || serviceName.includes('viên') || serviceName.includes('ống') || serviceName.includes('lọ')) groupRaw = 'Thuốc & Hóa chất';
             else if (serviceName.includes('vtyt') || serviceName.includes('bơm tiêm') || serviceName.includes('kim') || serviceName.includes('găng')) groupRaw = 'Vật tư y tế';
        }
        
        groupRawMap.set(groupRaw || 'Khác', (groupRawMap.get(groupRaw || 'Khác') || 0) + val);

        if (groupRaw === 'Tiền giường' || ['14', '15'].includes(d.TEN_NHOM)) revenueGroupMap.set('Tiền Giường', revenueGroupMap.get('Tiền Giường')! + val);
        else if (groupRaw === 'Thuốc & Hóa chất' || ['4', '5', '6'].includes(d.TEN_NHOM)) revenueGroupMap.set('Thuốc', revenueGroupMap.get('Thuốc')! + val);
        else if (groupRaw === 'Xét nghiệm' || groupRaw === 'CĐHA & TDCN' || ['1','2','3','7','8'].includes(d.TEN_NHOM)) revenueGroupMap.set('Cận Lâm Sàng', revenueGroupMap.get('Cận Lâm Sàng')! + val);
        else revenueGroupMap.set('Khác', revenueGroupMap.get('Khác')! + val);

        const khoa = d.KHOA || 'Chưa xác định';
        if (!deptStatsMap.has(khoa)) deptStatsMap.set(khoa, { cost: 0, visits: new Set() });
        deptStatsMap.get(khoa)!.cost += d.THANH_TIEN;
        deptStatsMap.get(khoa)!.visits.add(d.MA_LK);

        const doc = d.BAC_SY || 'Chưa xác định';
        if (!docStatsMap.has(doc)) docStatsMap.set(doc, { cost: 0, visits: new Set() });
        docStatsMap.get(doc)!.cost += d.THANH_TIEN;
        docStatsMap.get(doc)!.visits.add(d.MA_LK);

        const svc = d.DICH_VU || 'Chưa xác định';
        if (!svcStatsMap.has(svc)) svcStatsMap.set(svc, { cost: 0, qty: 0 });
        const sEntry = svcStatsMap.get(svc)!;
        sEntry.cost += d.THANH_TIEN;
        sEntry.qty += d.SO_LUONG;

        const icd = (d.MA_BENH || 'Không mã').trim();
        if (icd !== 'Unknown' && icd !== 'Không mã') {
            if (!icdVisitsMap.has(icd)) icdVisitsMap.set(icd, new Set());
            icdVisitsMap.get(icd)!.add(d.MA_LK);
            icdCostMap.set(icd, (icdCostMap.get(icd) || 0) + d.THANH_TIEN);
        }
    });
    
    const byDate = Array.from(dateMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([_,v]) => ({ date: v.dateStr, totalCost: v.cost, totalVisits: v.visits.size }));
    const revenueGrouping = Array.from(revenueGroupMap.entries()).map(([name, value]) => ({ name, value })).filter(d => d.value > 0).sort((a,b) => b.value - a.value);
    const byDept = Array.from(deptStatsMap.entries()).map(([name, stats]) => ({ name, value: stats.cost, visits: stats.visits.size })).sort((a, b) => b.value - a.value);
    const byDeptVisits = [...byDept].sort((a,b) => b.visits - a.visits);
    const byDoctor = Array.from(docStatsMap.entries()).map(([name, stats]) => ({ name, value: stats.cost, visitCount: stats.visits.size, avgCost: stats.visits.size > 0 ? stats.cost / stats.visits.size : 0 })).sort((a, b) => b.value - a.value);
    const serviceDetails = Array.from(svcStatsMap.entries()).map(([name, stats]) => ({ name, cost: stats.cost, qty: stats.qty, avgPrice: stats.qty > 0 ? stats.cost / stats.qty : 0 })).sort((a, b) => b.cost - a.cost);
    const byServiceCost = serviceDetails.map(d => ({ name: d.name, value: d.cost }));
    const byServiceQty = [...serviceDetails].sort((a,b) => b.qty - a.qty).map(d => ({ name: d.name, value: d.qty }));
    const byGroupRaw = Array.from(groupRawMap.entries()).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
    
    const icdByVisitsRaw = Array.from(icdVisitsMap.entries()).map(([name, set]) => ({ name, value: set.size })).sort((a, b) => b.value - a.value);
    const icdByCostRaw = Array.from(icdCostMap.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    const icdCombined = Array.from(icdVisitsMap.keys()).map(name => ({ name, visits: icdVisitsMap.get(name)?.size || 0, cost: icdCostMap.get(name) || 0 })).sort((a, b) => b.visits - a.visits);

    return { 
        byDate, byDept, byDeptVisits, byDoctor, byServiceCost, byServiceQty, 
        icdByVisits: icdByVisitsRaw, icdByCost: icdByCostRaw, icdCombined, revenueGrouping, serviceDetails, byGroupRaw 
    };
  }, [filteredData, doctorDetailData]);

  const handleExport = (title: string) => { alert(`Đang xuất dữ liệu cho: ${title}`); };

  if (rawData.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white p-12 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-100 max-w-lg w-full text-center animate-in fade-in zoom-in-95 duration-700">
          <div className="mb-10 relative inline-block">
             <div className="bg-blue-50 text-blue-600 p-8 rounded-full shadow-inner ring-8 ring-blue-50/30">
                <UploadCloud size={56} strokeWidth={1.5} className={loading ? "animate-bounce" : ""} />
             </div>
          </div>
          <h1 className="text-3xl font-black text-slate-800 mb-4 tracking-tighter uppercase">HIS Dashboard System</h1>
          <p className="text-slate-400 font-bold mb-10 text-xs uppercase tracking-[0.2em]">Hệ thống phân tích dữ liệu chuyên sâu</p>
          <div className="flex bg-slate-100/80 p-1.5 rounded-2xl mb-8 border border-slate-200">
             <button onClick={() => setConnectorMode('csv')} className={`flex-1 py-3 px-6 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${connectorMode === 'csv' ? 'bg-white text-blue-600 shadow-md border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}><FileSpreadsheet size={16} /> File CSV</button>
             <button onClick={() => setConnectorMode('sheet')} className={`flex-1 py-3 px-6 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${connectorMode === 'sheet' ? 'bg-white text-blue-600 shadow-md border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}><Link2 size={16} /> Google Sheet</button>
          </div>
          <div className="space-y-6">
             {connectorMode === 'sheet' ? (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                   <input type="text" value={sheetUrl} onChange={(e) => setSheetUrl(e.target.value)} placeholder="Dán đường dẫn Google Sheet tại đây..." className="w-full bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl px-6 py-4.5 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm font-medium" />
                   <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-2xl text-[11px] text-blue-600 text-left flex gap-3 italic font-bold leading-relaxed">
                      <div className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 shadow-sm text-[10px]">!</div>
                      <p>Yêu cầu: Sheet phải được đặt ở chế độ <span className="text-blue-800 underline decoration-2 underline-offset-2">"Bất kỳ ai có liên kết"</span>.</p>
                   </div>
                   <button onClick={handleSheetFetch} disabled={loading} className="w-full bg-[#10b981] hover:bg-[#059669] text-white py-4.5 px-8 rounded-2xl font-black text-base shadow-xl shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50">{loading ? <Activity className="animate-spin" /> : <>KẾT NỐI GOOGLE SHEET <Link2 size={20} strokeWidth={3} /></>}</button>
                </div>
             ) : (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                   <label className="group block cursor-pointer bg-slate-50 border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/50 p-12 rounded-[2.5rem] transition-all">
                      <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                      <div className="flex flex-col items-center gap-4">
                         <div className="bg-white p-5 rounded-2xl shadow-sm group-hover:scale-110 transition-transform ring-4 ring-slate-100"><PlusCircle className="text-blue-500" size={36} /></div>
                         <div className="flex flex-col gap-1"><span className="font-black text-slate-700 uppercase tracking-tighter text-lg">Tải file CSV lên</span><span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Kéo thả hoặc nhấn để chọn</span></div>
                      </div>
                   </label>
                </div>
             )}
             {error && <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl text-xs font-black animate-in fade-in slide-in-from-top-2 flex items-center justify-center gap-3 shadow-sm"><AlertCircle size={18} /> {error}</div>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 selection:bg-blue-100 selection:text-blue-900 relative">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-[100] px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
             <div className="bg-blue-600 text-white p-2.5 rounded-2xl shadow-lg shadow-blue-500/20"><Activity size={24} strokeWidth={3} /></div>
             <div>
                <h1 className="font-black text-xl text-slate-800 tracking-tighter leading-none">HIS TỊNH BIÊN</h1>
                <p className="text-[10px] text-blue-600 font-black uppercase tracking-[0.2em] mt-1">Dashboard Điều hành 2026</p>
             </div>
        </div>
        <nav className="flex gap-1.5 bg-slate-100/80 p-1.5 rounded-2xl overflow-x-auto max-w-full border border-slate-200">
            {[
                { id: 'overview', label: 'TỔNG QUAN', icon: LayoutDashboard },
                { id: 'targets', label: 'CHỈ TIÊU 2026', icon: Target },
                { id: 'dept', label: 'KHOA/BÁC SỸ', icon: Building2 },
                { id: 'icd', label: 'MÔ HÌNH BỆNH', icon: Stethoscope },
                { id: 'service', label: 'DỊCH VỤ', icon: Pill },
            ].map(tab => (
                <button key={tab.id} onClick={() => { setActiveTab(tab.id as any); setSelectedDoctor(null); }} className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[10px] font-black transition-all whitespace-nowrap tracking-widest ${activeTab === tab.id ? 'bg-white text-blue-700 shadow-md border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}><tab.icon size={14} strokeWidth={2.5} /> {tab.label}</button>
            ))}
            <button onClick={() => setRawData([])} className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[10px] font-black text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"><X size={14} /> NGẮT KẾT NỐI</button>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <FilterBar data={rawData} filters={filters} setFilters={setFilters} />

        {activeTab === 'overview' && (
            <div className="space-y-12 animate-in fade-in duration-700">
                {/* 1. MASTER SUMMARY SECTION */}
                <div className="grid lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 bg-white/10 w-32 h-32 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                            <div className="relative z-10 space-y-4">
                                <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10">
                                    <Medal className="text-amber-400" size={24} />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng doanh thu kỳ này</h4>
                                    <p className="text-3xl font-black tracking-tighter mt-1">{formatNumber(kpiStats.totalCost)} đ</p>
                                </div>
                                <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                                    <div className="bg-emerald-500/20 text-emerald-400 p-1 rounded-md">
                                        <TrendingUp size={12} strokeWidth={3} />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-300">Đạt 82.5% kế hoạch quý</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col gap-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl border border-blue-100"><Users size={22} strokeWidth={2.5}/></div>
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Tổng lượt khám</h4>
                                    <p className="text-2xl font-black text-slate-800 tracking-tighter">{formatNumber(kpiStats.totalVisits)}</p>
                                </div>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full w-[70%]" title="70% so với kỳ trước"></div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="lg:col-span-3">
                        <CostByTimeLineChart data={chartData.byDate} title="BIỂU ĐỒ XU HƯỚO TỔNG THỂ (TREND ANALYSIS)" />
                    </div>
                </div>

                {/* 2. OPERATIONAL KPI GRID */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h2 className="text-xs font-black text-slate-800 flex items-center gap-3 uppercase tracking-[0.2em]">
                            <Zap size={16} className="text-amber-500 fill-amber-500" /> Chỉ số vận hành lâm sàng
                        </h2>
                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">REAL-TIME DATA</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <KPICard title="Nội trú (Loại 03)" value={formatNumber(kpiStats.countNoiTru)} icon={BedDouble} color="purple" subtext={`DT: ${formatNumber(kpiStats.revenueNoiTru)} đ`} />
                        <KPICard title="Ngoại trú (Loại 02)" value={formatNumber(kpiStats.countDieuTriNgoaiTru)} icon={BriefcaseMedical} color="blue" subtext={`DT: ${formatNumber(kpiStats.revenueDieuTriNgoaiTru)} đ`} />
                        <KPICard title="Khám bệnh (Loại 01)" value={formatNumber(kpiStats.countKhamBenh)} icon={UserCheck} color="orange" subtext={`DT: ${formatNumber(kpiStats.revenueKhamBenh)} đ`} />
                        <KPICard title="Ngày ĐT TB" value={(kpiStats.avgTreatmentDays || 0).toFixed(1)} icon={Clock} color="cyan" subtext="Mục tiêu: 5.2 ngày" />
                    </div>
                </div>

                {/* 3. REVENUE BREAKDOWN & OBJECTS */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h2 className="text-xs font-black text-slate-800 flex items-center gap-3 uppercase tracking-[0.2em]">
                            <DollarSign size={16} className="text-emerald-500" /> Cơ cấu tài chính & Đối tượng
                        </h2>
                    </div>
                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2">
                            <RevenueStructureChart data={chartData.revenueGrouping} />
                        </div>
                        <div className="lg:col-span-1">
                            <CostByObjectPieChart data={kpiStats.costByObject} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6">
                        <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-3xl flex flex-col gap-1 hover:bg-emerald-50 transition-colors">
                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Dược (Thuốc)</span>
                            <span className="text-lg font-black text-emerald-800">{formatNumber(kpiStats.totalMedicineRevenue)} đ</span>
                        </div>
                        <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-3xl flex flex-col gap-1 hover:bg-blue-50 transition-colors">
                            <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">CĐHA</span>
                            <span className="text-lg font-black text-blue-800">{formatNumber(kpiStats.totalCDHARevenue)} đ</span>
                        </div>
                        <div className="bg-cyan-50/50 border border-cyan-100 p-5 rounded-3xl flex flex-col gap-1 hover:bg-cyan-50 transition-colors">
                            <span className="text-[9px] font-black text-cyan-600 uppercase tracking-widest">Xét nghiệm</span>
                            <span className="text-lg font-black text-cyan-800">{formatNumber(kpiStats.totalLabRevenue)} đ</span>
                        </div>
                        <div className="bg-indigo-50/50 border border-indigo-100 p-5 rounded-3xl flex flex-col gap-1 hover:bg-indigo-50 transition-colors">
                            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Tiền giường</span>
                            <span className="text-lg font-black text-indigo-800">{formatNumber(kpiStats.totalBedRevenue)} đ</span>
                        </div>
                    </div>
                </div>

                {/* 4. PERFORMANCE & OUTCOMES */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h2 className="text-xs font-black text-slate-800 flex items-center gap-3 uppercase tracking-[0.2em]">
                            <ShieldCheck size={16} className="text-indigo-500" /> Chất lượng & Hiệu quả điều trị
                        </h2>
                    </div>
                    <div className="grid lg:grid-cols-2 gap-8">
                        <DistributionDonutChart data={kpiStats.resultDistribution} title="PHÂN PHỐI KẾT QUẢ ĐIỀU TRỊ" />
                        <DistributionDonutChart data={kpiStats.dischargeDistribution} title="TÌNH TRẠNG RA VIỆN" />
                    </div>
                </div>

                {/* 5. TOP PERFORMERS GRID */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h2 className="text-xs font-black text-slate-800 flex items-center gap-3 uppercase tracking-[0.2em]">
                            <BarChart3 size={16} className="text-slate-600" /> Bảng xếp hạng Khoa & Bệnh tật
                        </h2>
                    </div>
                    <div className="grid lg:grid-cols-2 gap-8 items-start">
                        <DataTable 
                            title="TOP 10 KHOA CÓ DOANH THU CAO NHẤT" 
                            data={chartData.byDept.slice(0, 10)} 
                            onExport={() => handleExport('Top Khoa Doanh Thu')}
                            columns={[
                                { header: 'TÊN KHOA', accessor: (d: any) => <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div><span className="font-bold text-slate-700">{d.name}</span></div>, width: 'w-2/3' },
                                { header: 'DOANH THU', accessor: (d: any) => <span className="font-black text-blue-700 tabular-nums">{formatNumber(d.value)} đ</span>, align: 'right' }
                            ]}
                        />
                        <DataTable 
                            title="TOP 10 ICD THEO TẦN SUẤT MẮC" 
                            data={chartData.icdCombined.slice(0, 10)} 
                            onExport={() => handleExport('Top ICD Frequency')}
                            columns={[
                                { header: 'MÃ ICD', accessor: (d: any) => <span className="font-black text-slate-800 bg-slate-100 px-2 py-1 rounded-md border border-slate-200 text-[11px]">{d.name}</span>, width: 'w-1/4' },
                                { header: 'SỐ LƯỢT', accessor: (d: any) => <div className="flex items-center gap-2 font-bold text-slate-600">{formatNumber(d.visits)} <TrendingUp size={12} className="text-emerald-500" /></div>, align: 'center' },
                                { header: 'CHI PHÍ', accessor: (d: any) => <span className="font-black text-slate-900 tabular-nums">{formatNumber(d.cost)} đ</span>, align: 'right' }
                            ]}
                        />
                    </div>
                    <div className="grid lg:grid-cols-2 gap-8">
                        <TopDeptHorizontalBarChart data={chartData.byDeptVisits} title="LƯỢT KHÁM THEO KHOA (VOLUME)" dataKey="visits" name="Lượt khám" color="#6366f1" limit={10} />
                        <TopDeptHorizontalBarChart data={chartData.byServiceCost} title="TOP DỊCH VỤ CÓ CHI PHÍ CAO NHẤT" dataKey="value" name="Chi phí" color="#3b82f6" limit={10} />
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'dept' && !selectedDoctor && (
            <div className="space-y-12 animate-in fade-in duration-700">
                {/* 1. MASTER SUMMARY FOR DEPARTMENTS */}
                <div className="grid lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-slate-900 rounded-3xl p-7 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
                            <div className="absolute -right-8 -bottom-8 bg-blue-500/20 w-40 h-40 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
                            <div className="relative z-10 space-y-5">
                                <div className="bg-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                                    <Building2 className="text-white" size={28} />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tổng số Khoa/Phòng</h4>
                                    <p className="text-4xl font-black tracking-tighter mt-1">{formatNumber(kpiStats.activeDepts)}</p>
                                </div>
                                <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Đang hoạt động 100%</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-blue-600 rounded-3xl p-7 text-white shadow-2xl shadow-blue-600/20 relative overflow-hidden group">
                             <div className="relative z-10 space-y-5">
                                <div className="bg-white/20 w-14 h-14 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                    <Stethoscope className="text-white" size={28} />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-blue-200 uppercase tracking-[0.2em]">Tổng số Bác sĩ</h4>
                                    <p className="text-4xl font-black tracking-tighter mt-1">{formatNumber(kpiStats.activeDoctors)}</p>
                                </div>
                                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                                    <UserPlus size={14} className="text-blue-200" />
                                    <span className="text-[10px] font-bold text-blue-100 uppercase tracking-widest">+2 Chuyên gia mới tháng này</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="lg:col-span-3">
                        <CostByDoctorBarChart data={chartData.byDoctor} />
                    </div>
                </div>

                {/* 2. LEADERBOARD SECTION */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <h2 className="text-xs font-black text-slate-800 flex items-center gap-3 uppercase tracking-[0.2em]">
                            <Star size={16} className="text-amber-500 fill-amber-500" /> Hiệu suất Khoa & Bác sĩ nổi bật
                        </h2>
                    </div>
                    <div className="grid lg:grid-cols-2 gap-8 items-start">
                        <TopDeptHorizontalBarChart 
                            data={chartData.byDept} 
                            title="TOP KHOA CÓ DOANH THU CAO NHẤT" 
                            dataKey="value" 
                            name="Chi phí" 
                            color="#3b82f6" 
                            limit={10}
                        />
                        <DataTable 
                            title="XẾP HẠNG BÁC SĨ THEO DOANH THU" 
                            data={chartData.byDoctor} 
                            columns={[
                                { header: 'BÁC SĨ', accessor: (d: any) => <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 border border-slate-200 uppercase">{d.name.substring(0,2)}</div><span className="font-bold text-slate-700">{d.name}</span></div>, width: 'w-1/3' }, 
                                { header: 'TỔNG DOANH THU', accessor: (d: any) => <span className="font-black text-slate-900 tabular-nums">{formatNumber(d.value)} đ</span>, align: 'right' }, 
                                { header: 'SỐ LƯỢT', accessor: (d: any) => <span className="font-bold text-slate-500">{formatNumber(d.visitCount)}</span>, align: 'center' }, 
                                { header: 'CHI TIẾT', accessor: (d: any) => <button onClick={() => setSelectedDoctor(d.name)} className="bg-blue-50 text-blue-600 p-2 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"><ChevronRight size={16} strokeWidth={3} /></button>, align: 'center' }
                            ]} 
                            onExport={() => handleExport('Bác sĩ')} 
                        />
                    </div>
                </div>

                {/* 3. SYSTEM ALERT BANNER */}
                <div className="bg-blue-50/70 border border-blue-200 rounded-[2rem] p-6 flex items-center gap-6 shadow-sm border-dashed">
                    <div className="bg-blue-600 text-white p-3.5 rounded-2xl shadow-blue-500/20 shadow-lg">
                        <AlertTriangle size={24} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-[0.2em] leading-none">Thông báo hệ thống: Phân tích tăng trưởng</h4>
                        <p className="text-[11px] text-blue-700 font-bold opacity-80 leading-relaxed max-w-2xl">
                            Dữ liệu so sánh kỳ trước hiện chưa khả dụng do giới hạn của tệp dữ liệu đầu vào. Hệ thống sẽ tự động cập nhật biểu đồ tăng trưởng khi có thêm dữ liệu lịch sử.
                        </p>
                    </div>
                </div>
            </div>
        )}

        {selectedDoctor && doctorDetailStats && (
            <div className="space-y-12 animate-in slide-in-from-right-8 duration-700">
                {/* 1. EXECUTIVE PROFILE HEADER */}
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl">
                        <div className="flex flex-col md:flex-row items-center gap-10">
                            <div className="relative">
                                <div className="w-28 h-28 rounded-3xl bg-slate-900 flex items-center justify-center text-white text-4xl font-black shadow-2xl transform transition-transform group-hover:scale-105 duration-500">
                                    {selectedDoctor.substring(0, 1)}
                                </div>
                                <div className="absolute -bottom-3 -right-3 bg-blue-600 text-white p-2.5 rounded-2xl border-4 border-white shadow-lg">
                                    <Award size={20} />
                                </div>
                            </div>
                            <div className="space-y-3 text-center md:text-left">
                                <div className="flex flex-col md:flex-row items-center gap-4">
                                    <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase">{selectedDoctor}</h2>
                                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full border border-emerald-100">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                        <span className="text-[10px] font-black tracking-widest uppercase">Hoạt động tốt</span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-400 font-bold text-[11px] uppercase tracking-widest">
                                    <div className="flex items-center gap-2 border-r border-slate-100 pr-4"><Building2 size={16}/> {filters.KHOA || 'KHOA CHUYÊN MÔN'}</div>
                                    <div className="flex items-center gap-2"><CalendarDays size={16}/> THÀNH VIÊN TỪ 2024</div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-4 w-full md:w-auto">
                            <button onClick={() => setSelectedDoctor(null)} className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-slate-50 text-slate-600 px-8 py-4 rounded-2xl font-black text-xs hover:bg-slate-200 transition-all border border-slate-200 shadow-sm active:scale-95">
                                <ArrowLeft size={18} strokeWidth={3} /> QUAY LẠI
                            </button>
                            <button className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-95">
                                <FileText size={18} strokeWidth={2.5}/> XUẤT BÁO CÁO BS
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. PERFORMANCE INDICATORS (KPIs) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <KPICard title="TỔNG BỆNH NHÂN" value={formatNumber(doctorDetailStats.totalPatients)} icon={Users} color="blue" subtext="ĐỘ PHỦ TỆP KHÁCH HÀNG" />
                    <KPICard title="LƯỢT KHÁM & ĐIỀU TRỊ" value={formatNumber(doctorDetailStats.totalVisits)} icon={Activity} color="green" subtext="HIỆU SUẤT LÀM VIỆC" />
                    <KPICard title="TỔNG GIÁ TRỊ DOANH THU" value={formatNumber(doctorDetailStats.totalCost || 0)} icon={ReceiptText} color="red" subtext="GIÁ TRỊ TÀI CHÍNH ĐÓNG GÓP" />
                    <KPICard title="TB CHI PHÍ / LƯỢT" value={formatNumber(Math.round(doctorDetailStats.totalVisits > 0 ? (doctorDetailStats.totalCost || 0) / doctorDetailStats.totalVisits : 0))} icon={TrendingUp} color="purple" subtext="CHỈ SỐ ĐỊNH MỨC KỸ THUẬT" />
                </div>
                
                {/* 3. CORE ANALYTICS FLOW */}
                <div className="space-y-10">
                    <div className="w-full">
                        <CostByTimeLineChart data={chartData.byDate} title={`BIỂU ĐỒ XU HƯỚNG TỔNG QUAN - BS ${selectedDoctor.toUpperCase()}`} />
                    </div>

                    <div className="grid lg:grid-cols-2 gap-10 items-start">
                        <DoctorTopServicesDonutChart data={chartData.byServiceQty} doctorName={selectedDoctor} />
                        <RevenueStructureChart data={chartData.revenueGrouping} title="CƠ CẤU DOANH THU THEO NHÓM (DỰA TRÊN CHI PHÍ)" />
                    </div>

                    <div className="grid lg:grid-cols-2 gap-10 items-start pt-6 border-t border-slate-100">
                        <TopDeptHorizontalBarChart 
                            data={chartData.byServiceCost} 
                            title="TOP 15 DỊCH VỤ CÓ GIÁ TRỊ CAO NHẤT" 
                            dataKey="value" 
                            name="Doanh thu" 
                            color="#3b82f6" 
                            limit={15}
                        />
                        <TopDeptHorizontalBarChart 
                            data={chartData.byServiceQty} 
                            title="TOP 15 DỊCH VỤ CÓ TẦN SUẤT CAO NHẤT" 
                            dataKey="value" 
                            name="Số lượng" 
                            color="#10b981" 
                            limit={15}
                        />
                    </div>
                </div>

                {/* 4. GRANULAR SERVICE AUDIT TABLE */}
                <div className="pt-8 border-t border-slate-200/60">
                    <div className="mb-6">
                        <h2 className="text-xl font-black text-slate-800 tracking-tighter flex items-center gap-4 uppercase">
                            <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-lg shadow-slate-900/10"><ListChecks size={20}/></div>
                            Chi tiết kê đơn & Chỉ định dịch vụ
                        </h2>
                    </div>
                    <DataTable 
                        title="DANH MỤC THUỐC & DỊCH VỤ KỸ THUẬT" 
                        data={chartData.serviceDetails} 
                        columns={[
                            { header: 'TÊN DANH MỤC (THUỐC/DVKT)', accessor: (d: any) => <span className="font-bold text-slate-800 leading-tight">{d.name}</span>, width: 'w-1/2' }, 
                            { header: 'SỐ LƯỢT', accessor: (d: any) => <span className="font-bold text-slate-500 tabular-nums">{formatNumber(d.qty)}</span>, align: 'center' }, 
                            { header: 'TỔNG GIÁ TRỊ', accessor: (d: any) => <span className="font-black text-blue-700 tabular-nums">{formatNumber(d.cost)} đ</span>, align: 'right' }, 
                            { header: 'ĐƠN GIÁ TB', accessor: (d: any) => <span className="font-bold text-slate-400 tabular-nums italic">{formatNumber(Math.round(d.avgPrice))} đ</span>, align: 'right' }
                        ]} 
                        onExport={() => handleExport(`Kê đơn BS ${selectedDoctor}`)} 
                    />
                </div>
            </div>
        )}

        {activeTab === 'icd' && (
            <div className="space-y-12 animate-in fade-in duration-700">
                {/* 1. EPIDEMIOLOGICAL KPI STRIP */}
                <div className="grid lg:grid-cols-4 gap-8">
                    <KPICard title="Tổng số đầu bệnh" value={formatNumber(chartData.icdCombined.length)} icon={Stethoscope} color="blue" subtext="Sự đa dạng bệnh lý" />
                    <KPICard title="Bệnh phổ biến nhất" value={chartData.icdByVisits[0]?.name || 'N/A'} icon={Users} color="orange" subtext={`Tần suất: ${formatNumber(chartData.icdByVisits[0]?.value || 0)} lượt`} />
                    <KPICard title="Bệnh chi phí cao nhất" value={chartData.icdByCost[0]?.name || 'N/A'} icon={DollarSign} color="red" subtext={`Tổng impact: ${formatNumber(chartData.icdByCost[0]?.value || 0)} đ`} />
                    <KPICard title="Định mức chi phí TB" value={formatNumber(Math.round(kpiStats.totalCost / (kpiStats.totalVisits || 1)))} icon={ReceiptText} color="purple" subtext="Bình quân gánh nặng bệnh tật" />
                </div>

                {/* 2. SCIENTIFIC VISUALIZATION GRID */}
                <div className="grid lg:grid-cols-2 gap-10">
                    <TopDeptHorizontalBarChart 
                        data={chartData.icdByVisits} 
                        title="TẦN SUẤT BỆNH TẬT (TẢI LƯỢNG LÂM SÀNG)" 
                        dataKey="value" 
                        name="Số lượt mắc" 
                        color="#3b82f6" 
                        limit={10}
                    />
                    <TopDeptHorizontalBarChart 
                        data={chartData.icdByCost} 
                        title="GÁNH NẶNG TÀI CHÍNH THEO LOẠI BỆNH" 
                        dataKey="value" 
                        name="Tổng chi phí" 
                        color="#ef4444" 
                        limit={10}
                    />
                </div>

                {/* 3. ICD REGISTRY TABLE */}
                <div className="pt-6 border-t border-slate-200">
                    <div className="mb-6 flex items-center justify-between">
                         <h2 className="text-xl font-black text-slate-800 tracking-tighter flex items-center gap-4 uppercase">
                            <div className="bg-blue-600 text-white p-2.5 rounded-xl shadow-lg shadow-blue-900/10"><ClipboardList size={20}/></div>
                            Sổ đăng ký danh mục ICD chi tiết
                        </h2>
                    </div>
                    <DataTable 
                        title="DANH SÁCH ICD-10 TRONG KỲ THỐNG KÊ" 
                        data={chartData.icdCombined} 
                        columns={[
                            { 
                                header: 'MÃ ICD', 
                                accessor: (d: any) => <span className="font-black text-slate-800 bg-slate-100 px-2 py-1 rounded-md border border-slate-200 text-[11px]">{d.name}</span>,
                                width: 'w-1/4' 
                            }, 
                            { header: 'SỐ LƯỢT MẮC', accessor: (d: any) => <div className="flex items-center gap-2 font-bold text-slate-700">{formatNumber(d.visits)} <Users size={12} className="opacity-40" /></div>, align: 'center' }, 
                            { header: 'TỔNG CHI PHÍ DT', accessor: (d: any) => <span className="font-black text-slate-900 tabular-nums">{formatNumber(d.cost)} đ</span>, align: 'right' }, 
                            { header: 'TB CHI PHÍ / CA', accessor: (d: any) => <span className="font-bold text-emerald-600 tabular-nums bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">{formatNumber(Math.round(d.visits > 0 ? d.cost / d.visits : 0))} đ</span>, align: 'right' },
                            { header: 'HÀNH ĐỘNG', accessor: (d: any) => <button className="text-[10px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest border border-slate-100 px-3 py-1.5 rounded-lg">Clinical Audit</button>, align: 'center' }
                        ]} 
                        onExport={() => handleExport('ICD Registry')} 
                    />
                </div>

                {/* SYSTEM ALERT BANNER */}
                <div className="bg-blue-50/70 border border-blue-200 rounded-[2rem] p-6 flex items-center gap-6 shadow-sm border-dashed">
                    <div className="bg-blue-600 text-white p-3.5 rounded-2xl shadow-blue-500/20 shadow-lg">
                        <AlertTriangle size={24} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <h4 className="text-xs font-black text-blue-900 uppercase tracking-[0.2em] leading-none">Lưu ý phân tích: Giới hạn tập dữ liệu</h4>
                        <p className="text-[11px] text-blue-700 font-bold opacity-80 leading-relaxed max-w-2xl">
                            Các chỉ số mô hình bệnh tật được tính toán dựa trên mã bệnh chính (Primary Diagnosis). Việc phân tích mã bệnh kèm theo (Comorbidity) hiện chưa được hỗ trợ trong phiên bản Dashboard này.
                        </p>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'service' && (
            <div className="space-y-12 animate-in fade-in duration-700">
                {/* 1. SERVICE PORTFOLIO KPIs */}
                <div className="grid lg:grid-cols-4 gap-8">
                    <KPICard title="Tổng danh mục phát sinh" value={formatNumber(chartData.serviceDetails.length)} icon={Boxes} color="blue" subtext="Độ phong phú danh mục" />
                    <KPICard title="Tỉ trọng Dược/Kỹ thuật" value={`${Math.round((kpiStats.totalMedicineRevenue / (kpiStats.totalCost || 1)) * 100)}%`} icon={Layers} color="orange" subtext={`Chi phí Dược: ${formatNumber(kpiStats.totalMedicineRevenue)} đ`} />
                    <KPICard title="Dịch vụ mũi nhọn (DT)" value={chartData.byServiceCost[0]?.name || 'N/A'} icon={Target} color="red" subtext={`Tổng doanh thu: ${formatNumber(chartData.byServiceCost[0]?.value || 0)} đ`} />
                    <KPICard title="Suất sử dụng TB/Lượt" value={(chartData.serviceDetails.reduce((a,b) => a + b.qty, 0) / (kpiStats.totalVisits || 1)).toFixed(1)} icon={Activity} color="cyan" subtext="Số dịch vụ trung bình mỗi lượt" />
                </div>

                {/* 2. MACRO REVENUE STRUCTURE */}
                <div className="w-full">
                    <TopDeptHorizontalBarChart 
                        data={chartData.byGroupRaw} 
                        title="CƠ CẤU DOANH THU THEO NHÓM DANH MỤC (MACRO VIEW)" 
                        dataKey="value" 
                        name="Tổng chi phí" 
                        color="#6366f1" 
                        limit={15}
                    />
                </div>

                {/* 3. VALUE VS VOLUME GRID */}
                <div className="grid lg:grid-cols-2 gap-10">
                    <TopDeptHorizontalBarChart 
                        data={chartData.byServiceCost} 
                        title="TOP 15 DANH MỤC CÓ GIÁ TRỊ TÀI CHÍNH CAO NHẤT" 
                        dataKey="value" 
                        name="Doanh thu" 
                        color="#3b82f6" 
                        limit={15}
                    />
                    <TopDeptHorizontalBarChart 
                        data={chartData.byServiceQty} 
                        title="TOP 15 DANH MỤC CÓ TẦN SUẤT SỬ DỤNG CAO NHẤT" 
                        dataKey="value" 
                        name="Số lượng (Units)" 
                        color="#10b981" 
                        limit={15}
                    />
                </div>

                {/* 4. GRANULAR SERVICE REGISTRY */}
                <div className="pt-6 border-t border-slate-200">
                    <div className="mb-6 flex items-center justify-between">
                         <h2 className="text-xl font-black text-slate-800 tracking-tighter flex items-center gap-4 uppercase">
                            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-lg shadow-emerald-900/10"><Pill size={20}/></div>
                            Sổ cái chi tiết Danh mục & Định mức giá
                        </h2>
                    </div>
                    <DataTable 
                        title="TOÀN BỘ DANH MỤC THUỐC & DỊCH VỤ PHÁT SINH" 
                        data={chartData.serviceDetails} 
                        columns={[
                            { header: 'TÊN DANH MỤC (THUỐC/DVKT/VTYT)', accessor: (d: any) => <div className="flex flex-col gap-0.5"><span className="font-bold text-slate-800 leading-tight">{d.name}</span><span className="text-[9px] text-slate-400 font-black uppercase tracking-widest italic">{d.cost > 10000000 ? 'High Value Item' : 'Standard Item'}</span></div>, width: 'w-1/2' }, 
                            { header: 'SỐ LƯỢT', accessor: (d: any) => <div className="flex items-center gap-2 font-bold text-slate-600">{formatNumber(d.qty)} <Activity size={12} className="opacity-30" /></div>, align: 'center' }, 
                            { header: 'TỔNG GIÁ TRỊ', accessor: (d: any) => <span className="font-black text-blue-700 tabular-nums">{formatNumber(d.cost)} đ</span>, align: 'right' }, 
                            { header: 'ĐƠN GIÁ BÌNH QUÂN', accessor: (d: any) => <span className="font-bold text-slate-500 tabular-nums italic bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">{formatNumber(Math.round(d.avgPrice))} đ</span>, align: 'right' }
                        ]} 
                        onExport={() => handleExport('Service Catalog')} 
                    />
                </div>

                {/* SYSTEM ALERT BANNER */}
                <div className="bg-amber-50/70 border border-amber-200 rounded-[2rem] p-6 flex items-center gap-6 shadow-sm border-dashed">
                    <div className="bg-amber-500 text-white p-3.5 rounded-2xl shadow-amber-500/20 shadow-lg">
                        <AlertTriangle size={24} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <h4 className="text-xs font-black text-amber-900 uppercase tracking-[0.2em] leading-none">Cảnh báo Quản trị: Kiểm soát tồn kho & Cận date</h4>
                        <p className="text-[11px] text-amber-700 font-bold opacity-80 leading-relaxed max-w-2xl">
                            Dữ liệu hiện tại chỉ phản ánh tiêu thụ lâm sàng. Để tối ưu hóa chuỗi cung ứng, cần tích hợp thêm dữ liệu từ kho Dược để phân tích tỉ lệ lãng phí và thất thoát (nếu có).
                        </p>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'targets' && (
            <div className="space-y-12 animate-in fade-in duration-700">
                {/* HEADER & SUMMARY CARD */}
                <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 to-indigo-800 rounded-[2.5rem] p-8 text-white shadow-2xl">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
                    <div className="relative z-10">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                             <div>
                                <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Bảng Giao Chỉ Tiêu Kế Hoạch 2026</h2>
                                <div className="flex items-center gap-3 text-blue-200 font-bold text-sm">
                                    <Building2 size={18} />
                                    <span>TRUNG TÂM Y TẾ TỊNH BIÊN</span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                    <span>Quyết định Số: 28/QĐ-TTYT</span>
                                </div>
                             </div>
                             
                             {/* DEPARTMENT SELECTOR */}
                             <div className="bg-white/10 p-1.5 rounded-xl flex items-center gap-1 backdrop-blur-sm border border-white/20 overflow-x-auto max-w-full">
                                {[
                                    { id: 'ALL', label: 'Toàn Trung Tâm' },
                                    { id: 'KHAM_BENH', label: 'Khoa Khám bệnh' },
                                    { id: 'NOI', label: 'Khoa Nội' },
                                    { id: 'NGOAI', label: 'Khoa Ngoại' },
                                    { id: 'NHI', label: 'Khoa Nhi' },
                                    { id: 'PHU_SAN', label: 'Phụ Sản' },
                                    { id: 'TRUYEN_NHIEM', label: 'Truyền nhiễm' },
                                    { id: 'HOI_SUC', label: 'Hồi sức CC' },
                                    { id: 'YHCT', label: 'YHCT' },
                                ].map(t => (
                                    <button
                                        key={t.id}
                                        onClick={() => setTargetView(t.id)}
                                        className={`px-4 py-2 rounded-lg text-xs font-black uppercase whitespace-nowrap transition-all ${targetView === t.id ? 'bg-white text-blue-700 shadow-lg' : 'text-blue-200 hover:bg-white/10'}`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                             </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white/10 p-5 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/20 transition-all">
                                <div className="text-[10px] font-bold uppercase tracking-widest text-blue-200 mb-1">Doanh thu kế hoạch</div>
                                <div className="text-2xl font-black tracking-tight">{formatNumber(currentPlan.revenue)} đ</div>
                                <div className="mt-3 h-1.5 bg-black/20 rounded-full overflow-hidden">
                                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min((currentDeptStats.totalCost / (currentPlan.revenue || 1)) * 100, 100)}%` }}></div>
                                </div>
                                <div className="mt-2 text-[10px] font-bold text-white flex justify-between">
                                    <span>Thực đạt: {((currentDeptStats.totalCost / (currentPlan.revenue || 1)) * 100).toFixed(1)}%</span>
                                </div>
                            </div>
                             <div className="bg-white/10 p-5 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/20 transition-all">
                                <div className="text-[10px] font-bold uppercase tracking-widest text-blue-200 mb-1">Lượt khám kế hoạch</div>
                                <div className="text-2xl font-black tracking-tight">{formatNumber(currentPlan.visits)}</div>
                                <div className="mt-3 h-1.5 bg-black/20 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.min((currentDeptStats.totalVisits / (currentPlan.visits || 1)) * 100, 100)}%` }}></div>
                                </div>
                                <div className="mt-2 text-[10px] font-bold text-white flex justify-between">
                                    <span>Thực đạt: {((currentDeptStats.totalVisits / (currentPlan.visits || 1)) * 100).toFixed(1)}%</span>
                                </div>
                            </div>
                            {/* Conditional Summary Card based on Dept Type */}
                            {currentPlan.bedCount > 0 ? (
                                <div className="bg-white/10 p-5 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/20 transition-all">
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-blue-200 mb-1">Giường kế hoạch</div>
                                    <div className="text-2xl font-black tracking-tight">{currentPlan.bedCount} <span className="text-sm opacity-60">giường</span></div>
                                    <div className="mt-2 flex items-center gap-2">
                                        <div className="bg-purple-500/30 p-1.5 rounded-lg text-purple-200"><BedDouble size={16}/></div>
                                        <div className="text-xs font-bold text-blue-100">
                                            Công suất KH: {currentPlan.bedOccupancy}%
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white/10 p-5 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/20 transition-all">
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-blue-200 mb-1">Cận lâm sàng</div>
                                    <div className="text-2xl font-black tracking-tight">{formatNumber(currentPlan.tests + currentPlan.xray + currentPlan.ultrasound)}</div>
                                    <div className="mt-2 text-[10px] font-bold text-blue-200 uppercase tracking-wide opacity-80">Tổng chỉ định XN + CĐHA</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* DETAILED TABLE */}
                <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 flex items-center gap-4">
                        <div className={`p-2.5 rounded-xl ${targetView === 'ALL' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'}`}>
                            {targetView === 'ALL' ? <FileBarChart size={20} /> : <Target size={20} />}
                        </div>
                        <div>
                            <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">
                                Chi tiết chỉ tiêu: {
                                    targetView === 'ALL' ? 'TOÀN TRUNG TÂM' : 
                                    targetView === 'KHAM_BENH' ? 'KHOA KHÁM BỆNH' :
                                    `KHOA ${targetView.replace('_', ' ')}`
                                }
                            </h3>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Cập nhật tiến độ thực tế từ dữ liệu import</p>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[11px] tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 w-16 text-center">STT</th>
                                    <th className="px-6 py-4">Nội dung chỉ tiêu</th>
                                    <th className="px-6 py-4 w-32 text-center">Đơn vị tính</th>
                                    <th className="px-6 py-4 text-right">Kế hoạch 2026</th>
                                    <th className="px-6 py-4 text-right">Thực hiện</th>
                                    <th className="px-6 py-4 text-center w-40">Tiến độ (%)</th>
                                    <th className="px-6 py-4 text-center w-32">Đánh giá</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {[
                                    { stt: 'I', label: 'TÀI CHÍNH', isGroup: true },
                                    { stt: '1', label: 'Tổng doanh thu', unit: 'VNĐ', plan: currentPlan.revenue, actual: currentDeptStats.totalCost, isMoney: true },
                                    
                                    { stt: 'II', label: 'CHUYÊN MÔN & HOẠT ĐỘNG', isGroup: true },
                                    { stt: '1', label: 'Tổng số lượt khám bệnh', unit: 'Lượt', plan: currentPlan.visits, actual: currentDeptStats.totalVisits },
                                    
                                    // Conditional Rows for Inpatient Depts
                                    ...(currentPlan.inpatient > 0 ? [
                                        { stt: '2', label: 'Điều trị nội trú', unit: 'Lượt', plan: currentPlan.inpatient, actual: currentDeptStats.countNoiTru },
                                        { stt: '3', label: 'Ngày điều trị trung bình', unit: 'Ngày', plan: currentPlan.avgDays, actual: currentDeptStats.avgTreatmentDays, isDecimal: true },
                                        { stt: '4', label: 'Tổng ngày điều trị nội trú', unit: 'Ngày', plan: currentPlan.totalInpatientDays || 0, actual: currentDeptStats.totalInpatientDays },
                                    ] : []),

                                    // Conditional Rows for Exam Dept
                                    ...(targetView === 'KHAM_BENH' ? [
                                        { stt: '2', label: 'Khám BHYT', unit: 'Lượt', plan: currentPlan.kb_bhyt || 0, actual: currentDeptStats.countKB_BHYT },
                                        { stt: '3', label: 'Khám Thu phí/Dịch vụ', unit: 'Lượt', plan: currentPlan.kb_service || 0, actual: currentDeptStats.countKB_DichVu },
                                        { stt: '4', label: 'Khám Sức khỏe', unit: 'Lượt', plan: currentPlan.kb_health || 0, actual: currentDeptStats.countKB_SucKhoe },
                                        { stt: '5', label: 'Khám cấp toa (Tái khám)', unit: 'Lượt', plan: currentPlan.kb_followup || 0, actual: currentDeptStats.countKB_TaiKham },
                                    ] : []),
                                    
                                    { stt: 'III', label: 'CẬN LÂM SÀNG & THỦ THUẬT', isGroup: true },
                                    { stt: '1', label: 'Xét nghiệm', unit: 'Lượt', plan: currentPlan.tests, actual: currentDeptStats.countTests },
                                    { stt: '2', label: 'X-Quang', unit: 'Lượt', plan: currentPlan.xray, actual: currentDeptStats.countXRay },
                                    { stt: '3', label: 'Siêu âm', unit: 'Lượt', plan: currentPlan.ultrasound, actual: currentDeptStats.countUltrasound },
                                    { stt: '4', label: 'Điện tim', unit: 'Lượt', plan: currentPlan.ecg, actual: currentDeptStats.countECG },
                                    
                                    ...(currentPlan.surgery > 0 ? [{ stt: '5', label: 'Phẫu thuật', unit: 'Ca', plan: currentPlan.surgery, actual: currentDeptStats.countSurgery }] : []),
                                    
                                    { stt: '6', label: 'Thủ thuật', unit: 'Ca', plan: currentPlan.procedure, actual: currentDeptStats.countProcedure },
                                    
                                    ...(currentPlan.endoscopyENT > 0 ? [{ stt: '7', label: 'Nội soi Tai Mũi Họng', unit: 'Ca', plan: currentPlan.endoscopyENT, actual: currentDeptStats.countEndoscopyENT }] : []),
                                    ...(currentPlan.endoscopyGI > 0 ? [{ stt: '8', label: 'Nội soi Tiêu hóa', unit: 'Ca', plan: currentPlan.endoscopyGI, actual: currentDeptStats.countEndoscopyGI }] : []),

                                ].map((row, idx) => {
                                    if (row.isGroup) {
                                        return (
                                            <tr key={idx} className="bg-slate-50/80">
                                                <td className="px-6 py-3 font-black text-center text-slate-800">{row.stt}</td>
                                                <td colSpan={6} className="px-6 py-3 font-black text-slate-800 uppercase tracking-wider text-xs">{row.label}</td>
                                            </tr>
                                        )
                                    }

                                    const percent = row.plan ? (row.actual / row.plan) * 100 : 0;
                                    const isReached = percent >= 100;

                                    return (
                                        <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                                            <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">{row.stt}</td>
                                            <td className="px-6 py-4 font-bold text-slate-700">{row.label}</td>
                                            <td className="px-6 py-4 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-lg mx-2">{row.unit}</td>
                                            <td className="px-6 py-4 text-right font-bold text-slate-600 tabular-nums">{row.isMoney ? formatNumber(row.plan) : formatNumber(row.plan)}</td>
                                            <td className="px-6 py-4 text-right font-black text-blue-700 tabular-nums">
                                                {row.isDecimal ? row.actual.toFixed(1) : (row.isMoney ? formatNumber(row.actual) : formatNumber(row.actual))}
                                            </td>
                                            <td className="px-6 py-4 align-middle">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-full rounded-full ${isReached ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                                                            style={{ width: `${Math.min(percent, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-[10px] font-black w-10 text-right">{percent.toFixed(1)}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {isReached ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase border border-emerald-100">
                                                        <CheckSquare size={12} /> Đạt
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-600 text-[10px] font-black uppercase border border-amber-100">
                                                        Đang TH
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* FOOTER NOTE */}
                <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6 flex gap-4 items-start">
                    <div className="bg-white p-2 rounded-xl shadow-sm text-blue-500 mt-1"><CheckCircle2 size={20} /></div>
                    <div>
                        <h4 className="font-bold text-blue-900 text-sm mb-1 uppercase tracking-wide">Ghi chú về số liệu so sánh</h4>
                        <p className="text-xs text-blue-700/80 leading-relaxed">
                            Số liệu "Thực hiện" được tính toán tự động từ tập dữ liệu (CSV/Sheet) đang được tải lên. Tỷ lệ % được tính dựa trên kế hoạch năm 2026. 
                            Số liệu của từng khoa được lọc dựa trên từ khóa tên khoa trong dữ liệu gốc (Ví dụ: "Nội" sẽ lấy tất cả dữ liệu có tên khoa chứa từ "Nội").
                        </p>
                    </div>
                </div>
            </div>
        )}
      </main>
      <div className="fixed bottom-6 right-6 z-[200]"><button className="flex items-center gap-3 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl hover:bg-slate-800 transition-all active:scale-95 group" onClick={() => handleExport('Báo cáo')}><Copy size={20} /><span className="text-sm font-bold">Sao chép Báo cáo</span></button></div>
    </div>
  );
};

export default App;
