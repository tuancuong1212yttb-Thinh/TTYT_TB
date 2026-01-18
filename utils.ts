
import { MedicalRecord, RawMedicalRecord, KPIStats, AlertItem, YearlyTarget } from './types';
import { 
  getYear, 
  getMonth, 
  getQuarter, 
  format, 
  differenceInDays
} from 'date-fns';

// Phụ lục 1: Toàn Trung tâm
export const PLAN_2026: YearlyTarget = {
  year: 2026,
  revenue: 54941062444,
  visits: 136961,
  inpatient: 13906,
  outpatient: 774,
  avgDays: 5.2,
  bedCount: 160,
  bedOccupancy: 95,
  tests: 171780,
  xray: 37041,
  ultrasound: 22902,
  ecg: 18609,
  surgery: 403,
  procedure: 40355,
  endoscopyENT: 1834,
  endoscopyGI: 734
};

// Phụ lục 2: Khoa Khám bệnh
export const PLAN_KHAM_BENH_2026: YearlyTarget = {
  year: 2026,
  revenue: 20606498593,
  visits: 99728, 
  kb_bhyt: 96678,
  kb_service: 3049,
  kb_health: 2657,
  kb_followup: 79782,
  tests: 85803,
  xray: 19890,
  ultrasound: 11059,
  ecg: 8950,
  endoscopyGI: 416,
  endoscopyENT: 1834,
  procedure: 4976,
  inpatient: 0,
  outpatient: 0,
  avgDays: 0,
  bedCount: 0,
  bedOccupancy: 0,
  surgery: 0
};

// Phụ lục 3: Khoa Nội
export const PLAN_KHOA_NOI_2026: YearlyTarget = {
  year: 2026,
  revenue: 8480403457,
  inpatient: 4800,
  totalInpatientDays: 21900,
  avgDays: 4.56,
  bedCount: 60,
  bedOccupancy: 95,
  visits: 1772, 
  tests: 20667,
  xray: 3843,
  ultrasound: 3093,
  ecg: 3656,
  endoscopyGI: 108,
  procedure: 5969,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0
};

// Phụ lục 4: Khoa Ngoại
export const PLAN_KHOA_NGOAI_2026: YearlyTarget = {
  year: 2026,
  revenue: 6236726840,
  inpatient: 1779,
  totalInpatientDays: 10152,
  avgDays: 5.7,
  bedCount: 30,
  bedOccupancy: 90,
  visits: 11210, 
  tests: 10351,
  xray: 4932,
  ultrasound: 2057,
  ecg: 714,
  procedure: 1727, 
  surgery: 403, 
  outpatient: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 5: Khoa Nhi
export const PLAN_KHOA_NHI_2026: YearlyTarget = {
  year: 2026,
  revenue: 4367344585,
  inpatient: 3125,
  totalInpatientDays: 16500,
  avgDays: 5.3,
  bedCount: 40,
  bedOccupancy: 95,
  visits: 2000, 
  tests: 9180,
  xray: 1161,
  ultrasound: 747,
  ecg: 13,
  procedure: 3592,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 6: Khoa Phụ Sản
export const PLAN_PHU_SAN_2026: YearlyTarget = {
  year: 2026,
  revenue: 7850400000,
  inpatient: 2600,
  totalInpatientDays: 13000,
  avgDays: 5.0,
  bedCount: 40,
  bedOccupancy: 95,
  visits: 4500, 
  tests: 18000,
  xray: 2500,
  ultrasound: 9000,
  ecg: 1200,
  procedure: 4800,
  outpatient: 0,
  surgery: 900,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 7: Khoa Truyền Nhiễm
export const PLAN_KHOA_TRUYEN_NHIEM_2026: YearlyTarget = {
  year: 2026,
  revenue: 3500000000,
  inpatient: 1800,
  totalInpatientDays: 9000,
  avgDays: 5.0,
  bedCount: 20,
  bedOccupancy: 90,
  visits: 1200, 
  tests: 12000,
  xray: 1500,
  ultrasound: 800,
  ecg: 500,
  procedure: 1000,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 8: Khoa Hồi cấp cứu - Hồi sức tích cực và Chống độc
export const PLAN_KHOA_HOI_SUC_2026: YearlyTarget = {
  year: 2026,
  revenue: 4200000000,
  inpatient: 1500,
  totalInpatientDays: 7500,
  avgDays: 5.0,
  bedCount: 20,
  bedOccupancy: 90,
  visits: 1000, 
  tests: 25000,
  xray: 3500,
  ultrasound: 2500,
  ecg: 4000,
  procedure: 5000,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 9: Khoa Y học cổ truyền và Phục hồi chức năng
export const PLAN_KHOA_YHCT_2026: YearlyTarget = {
  year: 2026,
  revenue: 3800000000,
  inpatient: 1200,
  totalInpatientDays: 10800,
  avgDays: 9.0,
  bedCount: 30,
  bedOccupancy: 95,
  visits: 3500, 
  tests: 5000,
  xray: 1200,
  ultrasound: 1500,
  ecg: 1800,
  procedure: 15000,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 10: Khoa Xét nghiệm - Kiểm soát nhiễm khuẩn
export const PLAN_KHOA_XET_NGHIEM_2026: YearlyTarget = {
  year: 2026,
  revenue: 2800000000,
  inpatient: 100,
  totalInpatientDays: 500,
  avgDays: 5.0,
  bedCount: 0,
  bedOccupancy: 0,
  visits: 25000, 
  tests: 150000,
  xray: 500,
  ultrasound: 500,
  ecg: 500,
  procedure: 5000,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

// Phụ lục 11: Khoa Chẩn đoán hình ảnh
export const PLAN_KHOA_CDHA_2026: YearlyTarget = {
  year: 2026,
  revenue: 3200000000,
  inpatient: 50,
  totalInpatientDays: 250,
  avgDays: 5.0,
  bedCount: 0,
  bedOccupancy: 0,
  visits: 20000, 
  tests: 1000,
  xray: 35000,
  ultrasound: 22000,
  ecg: 15000,
  procedure: 8000,
  outpatient: 0,
  surgery: 0,
  endoscopyENT: 0,
  endoscopyGI: 0
};

export const subDays = (date: Date | number, amount: number): Date => {
    const d = new Date(date);
    d.setDate(d.getDate() - amount);
    return d;
};

export const subWeeks = (date: Date | number, amount: number): Date => {
    return subDays(date, amount * 7);
};

export const subMonths = (date: Date | number, amount: number): Date => {
    const d = new Date(date);
    const day = d.getDate();
    d.setMonth(d.getMonth() - amount);
    if (d.getDate() !== day) {
        d.setDate(0);
    }
    return d;
};

export const subYears = (date: Date | number, amount: number): Date => {
    const d = new Date(date);
    const day = d.getDate();
    d.setFullYear(d.getFullYear() - amount);
    if (d.getDate() !== day) {
        d.setDate(0);
    }
    return d;
};

export const startOfWeek = (date: Date | number, options?: { weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 }): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const start = options?.weekStartsOn || 0;
    const diff = (day < start ? 7 : 0) + day - start;
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const endOfWeek = (date: Date | number, options?: { weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 }): Date => {
    const d = startOfWeek(date, options);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const startOfMonth = (date: Date | number): Date => {
    const d = new Date(date);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const endOfMonth = (date: Date | number): Date => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const startOfQuarter = (date: Date | number): Date => {
    const d = new Date(date);
    const q = Math.floor(d.getMonth() / 3);
    d.setMonth(q * 3, 1);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const endOfQuarter = (date: Date | number): Date => {
    const d = new Date(date);
    const q = Math.floor(d.getMonth() / 3);
    d.setMonth((q + 1) * 3, 0);
    d.setHours(23, 59, 59, 999);
    return d;
};

export const startOfYear = (date: Date | number): Date => {
    const d = new Date(date);
    d.setMonth(0, 1);
    d.setHours(0, 0, 0, 0);
    return d;
};

export const endOfYear = (date: Date | number): Date => {
    const d = new Date(date);
    d.setMonth(11, 31);
    d.setHours(23, 59, 59, 999);
    return d;
};

const parseDateString = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  const cleanStr = dateStr.trim();
  if (/^\d{14}$/.test(cleanStr)) {
    const y = parseInt(cleanStr.substring(0, 4), 10);
    const m = parseInt(cleanStr.substring(4, 6), 10);
    const d = parseInt(cleanStr.substring(6, 8), 10);
    const h = parseInt(cleanStr.substring(8, 10), 10);
    const min = parseInt(cleanStr.substring(10, 12), 10);
    const s = parseInt(cleanStr.substring(12, 14), 10);
    return new Date(y, m - 1, d, h, min, s);
  }
  if (/^\d{8}$/.test(cleanStr)) {
     const y = parseInt(cleanStr.substring(0, 4), 10);
     const m = parseInt(cleanStr.substring(4, 6), 10);
     const d = parseInt(cleanStr.substring(6, 8), 10);
     return new Date(y, m - 1, d);
  }
  const datePart = cleanStr.split(' ')[0];
  let match = datePart.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) return new Date(parseInt(match[3], 10), parseInt(match[2], 10) - 1, parseInt(match[1], 10));
  match = datePart.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) return new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, parseInt(match[3], 10));
  return null;
};

export const processRawData = (data: RawMedicalRecord[]): MedicalRecord[] => {
  return data.map((row, index) => {
    const ngayVaoVien = parseDateString(row.NGAY_VAO_VIEN);
    const ngayRaVien = parseDateString(row.NGAY_RA_VIEN);
    const ngayThanToan = parseDateString(row.NGAY_THAN_TOAN);
    let ngayThongKe = ngayThanToan || ngayRaVien || ngayVaoVien || new Date();
    
    // Ensure numeric fields are numbers, defaulting to 0 if NaN
    const soLuong = parseFloat(row.SO_LUONG?.replace(/,/g, '') || '0') || 0;
    const thanhTien = parseFloat(row.THANH_TIEN?.replace(/,/g, '') || '0') || 0;
    
    let soNgayDtri = parseInt(row.SO_NGAY_DTRI || '0', 10);
    if ((!soNgayDtri || isNaN(soNgayDtri)) && ngayRaVien && ngayVaoVien) {
        soNgayDtri = differenceInDays(ngayRaVien, ngayVaoVien) + 1;
    }
    return {
      id: `${index}-${row.MA_LK}`,
      TEN_DOI_TUONG: row.TEN_DOI_TUONG || 'Unknown',
      MA_LK: row.MA_LK,
      MA_BN: row.MA_BN,
      NGAY_VAO_VIEN: ngayVaoVien,
      NGAY_VAO_KHOA: parseDateString(row.NGAY_VAO_KHOA),
      NGAY_RA_VIEN: ngayRaVien,
      NGAY_THAN_TOAN: ngayThanToan,
      NGAY_THONG_KE: ngayThongKe,
      SO_NGAY_DTRI: isNaN(soNgayDtri) ? 0 : soNgayDtri,
      KET_QUA_DTRI: row.KET_QUA_DTRI || 'Unknown',
      MA_BENH: (row.MA_BENH || '').trim() || 'Unknown',
      CHAN_DOAN: row.CHAN_DOAN || '',
      BAC_SY: row.BAC_SY || 'Unknown',
      KHOA: row.KHOA || 'Unknown',
      TEN_NHOM: row.TEN_NHOM || 'Other',
      DICH_VU: row.DICH_VU || 'Unknown',
      SO_LUONG: soLuong,
      THANH_TIEN: thanhTien,
      MA_LOAI_KCB: row.MA_LOAI_KCB || '',
      TINH_TRANG_RV: row.TINH_TRANG_RV || '',
      NAM: getYear(ngayThongKe),
      THANG: getMonth(ngayThongKe) + 1,
      QUY: getQuarter(ngayThongKe)
    };
  });
};

export const calculateKPIs = (data: MedicalRecord[]): KPIStats => {
  const uniqueVisits = new Set(data.map(d => d.MA_LK));
  const uniquePatients = new Set(data.map(d => d.MA_BN));
  const uniqueDepts = new Set(data.map(d => d.KHOA).filter(k => k !== 'Unknown'));
  const uniqueDocs = new Set(data.map(d => d.BAC_SY).filter(d => d !== 'Unknown'));
  
  // Safe reduction for total cost
  const totalCost = data.reduce((sum, d) => sum + (d.THANH_TIEN || 0), 0);

  const normalize = (str: string) => str.normalize("NFC").toLowerCase();

  let revMedicine = 0, revCDHA = 0, revLab = 0, revBed = 0;
  let cntTests = 0, cntXRay = 0, cntUltrasound = 0, cntECG = 0, cntSurgery = 0, cntProcedure = 0;
  let cntENT = 0, cntGI = 0;

  const kbVisitsBHYT = new Set<string>();
  const kbVisitsDichVu = new Set<string>();
  const kbVisitsSucKhoe = new Set<string>();
  const kbVisitsTaiKham = new Set<string>();
  const managedVisits = new Set<string>();
  const nhiManagedVisits = new Set<string>();
  const phuSanManagedVisits = new Set<string>();
  const truyenNhiemManagedVisits = new Set<string>();
  const hoiSucManagedVisits = new Set<string>();
  const yhctManagedVisits = new Set<string>();
  const xetNghiemManagedVisits = new Set<string>();
  const cdhaManagedVisits = new Set<string>();

  const objectCosts: Record<string, number> = { 'BHYT': 0, 'Miễn phí': 0, 'Viện phí': 0 };
  
  const outcomes: Record<string, number> = { 'Khỏi': 0, 'Đỡ': 0, 'Không thay đổi': 0, 'Nặng hơn': 0 };
  const statuses: Record<string, number> = { 'Ra viện': 0, 'Chuyển viện': 0, 'Xin ra viện': 0, 'Trốn viện': 0 };
  const revenueStatuses: Record<string, number> = { 'Ra viện': 0, 'Chuyển viện': 0, 'Xin ra viện': 0, 'Trốn viện': 0 };
  
  const processedVisits = new Set<string>();

  data.forEach(d => {
    const groupRaw = (d.TEN_NHOM || '').trim();
    const group = normalize(groupRaw);
    const svc = normalize(d.DICH_VU);
    const dt = normalize(d.TEN_DOI_TUONG);
    const res = normalize(d.KET_QUA_DTRI);
    const khoa = normalize(d.KHOA);
    const status = normalize(d.TINH_TRANG_RV);
    const val = d.THANH_TIEN || 0;

    if (!processedVisits.has(d.MA_LK)) {
        if (res.includes('khỏi')) outcomes['Khỏi']++;
        else if (res.includes('đỡ')) outcomes['Đỡ']++;
        else if (res.includes('không thay đổi') || res.includes('k thay đổi')) outcomes['Không thay đổi']++;
        else if (res.includes('nặng hơn')) outcomes['Nặng hơn']++;

        if (status.includes('chuyển viện')) statuses['Chuyển viện']++;
        else if (status.includes('xin ra viện') || status.includes('xin về')) statuses['Xin ra viện']++;
        else if (status.includes('trốn viện')) statuses['Trốn viện']++;
        else if (status.includes('ra viện')) statuses['Ra viện']++;
        
        processedVisits.add(d.MA_LK);
    }

    if (status.includes('chuyển viện')) revenueStatuses['Chuyển viện'] += val;
    else if (status.includes('xin ra viện') || status.includes('xin về')) revenueStatuses['Xin ra viện'] += val;
    else if (status.includes('trốn viện')) revenueStatuses['Trốn viện'] += val;
    else if (status.includes('ra viện')) revenueStatuses['Ra viện'] += val;

    if (dt.includes('bhyt')) objectCosts['BHYT'] += val;
    else if (dt.includes('miễn phí')) objectCosts['Miễn phí'] += val;
    else objectCosts['Viện phí'] += val;

    if (groupRaw === '4' || groupRaw === '5' || groupRaw === '6' || group.includes('thuốc') || group.includes('dược')) revMedicine += val;
    if (groupRaw === '2' || groupRaw === '3' || group.includes('chẩn đoán hình ảnh') || group.includes('siêu âm') || group.includes('x-quang')) revCDHA += val;
    if (groupRaw === '1' || group.includes('xét nghiệm')) revLab += val;
    if (groupRaw === '14' || groupRaw === '15') revBed += val;

    const qty = d.SO_LUONG || 0;
    if (groupRaw === '1' || group.includes('xét nghiệm')) cntTests += qty;
    if (svc.includes('x-quang') || svc.includes('xquang')) cntXRay += qty;
    if (svc.includes('siêu âm')) cntUltrasound += qty;
    if (svc.includes('điện tâm đồ') || svc.includes('điện tim')) cntECG += qty;
    if (groupRaw === '8' || group.includes('phẫu thuật')) cntSurgery += qty;
    if (groupRaw === '7' || group.includes('thủ thuật')) cntProcedure += qty;
    if (svc.includes('nội soi tai mũi họng')) cntENT += qty;
    if (svc.includes('nội soi tiêu hóa') || svc.includes('nội soi dạ dày') || svc.includes('nội soi đại tràng')) cntGI += qty;

    if (khoa.includes('khám bệnh')) {
        if (dt.includes('bhyt')) kbVisitsBHYT.add(d.MA_LK);
        if (dt.includes('dịch vụ')) kbVisitsDichVu.add(d.MA_LK);
        if (svc.includes('khám sức khỏe') || dt.includes('sức khỏe')) kbVisitsSucKhoe.add(d.MA_LK);
        if (res.includes('hẹn') || res.includes('tái khám')) kbVisitsTaiKham.add(d.MA_LK);
    }
    
    if (khoa.includes('nội') || khoa.includes('ngoại')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) managedVisits.add(d.MA_LK);
    }

    if (khoa.includes('nhi')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) nhiManagedVisits.add(d.MA_LK);
    }

    if (khoa.includes('sản') || khoa.includes('phụ sản') || khoa.includes('sinh sản')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) phuSanManagedVisits.add(d.MA_LK);
    }

    if (khoa.includes('truyền nhiễm')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) truyenNhiemManagedVisits.add(d.MA_LK);
    }

    if (khoa.includes('hồi sức') || khoa.includes('cấp cứu') || khoa.includes('chống độc')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) hoiSucManagedVisits.add(d.MA_LK);
    }

    if (khoa.includes('y học cổ truyền') || khoa.includes('phục hồi chức năng')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) yhctManagedVisits.add(d.MA_LK);
    }

    if (khoa.includes('xét nghiệm') || khoa.includes('kiểm soát nhiễm khuẩn')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) xetNghiemManagedVisits.add(d.MA_LK);
    }

    if (khoa.includes('chẩn đoán hình ảnh')) {
        if (d.MA_LOAI_KCB === '01' || d.MA_LOAI_KCB === '1' || group.includes('khám')) cdhaManagedVisits.add(d.MA_LK);
    }
  });

  const visitDaysMap = new Map<string, number>();
  const visitTypeMap = new Map<string, string>();
  const visitCostMap = new Map<string, number>();

  data.forEach(d => {
    const val = d.THANH_TIEN || 0;
    visitCostMap.set(d.MA_LK, (visitCostMap.get(d.MA_LK) || 0) + val);
    const currentDays = visitDaysMap.get(d.MA_LK) || 0;
    if (d.SO_NGAY_DTRI > currentDays) visitDaysMap.set(d.MA_LK, d.SO_NGAY_DTRI);
    
    const newTypeRaw = String(d.MA_LOAI_KCB || '').trim();
    const isNoiTru = newTypeRaw === '03' || newTypeRaw === '3' || newTypeRaw.toLowerCase().includes('nội');

    const currentType = visitTypeMap.get(d.MA_LK);
    if (!currentType) visitTypeMap.set(d.MA_LK, newTypeRaw);
    else {
        const currentIsNoiTru = currentType === '03' || currentType === '3' || currentType.toLowerCase().includes('nội');
        if (isNoiTru && !currentIsNoiTru) visitTypeMap.set(d.MA_LK, newTypeRaw);
    }
  });

  let totalDays = 0;
  visitDaysMap.forEach((days) => totalDays += days);
  const avgDays = uniqueVisits.size > 0 ? totalDays / uniqueVisits.size : 0;

  let countKhamBenh = 0, countDieuTriNgoaiTru = 0, countNoiTru = 0, countKhac = 0;
  let revenueKhamBenh = 0, revenueDieuTriNgoaiTru = 0, revenueNoiTru = 0, revenueKhac = 0;

  visitTypeMap.forEach((type, maLk) => {
      const t = String(type).trim().toLowerCase();
      const cost = visitCostMap.get(maLk) || 0;
      if (t === '03' || t === '3' || t.includes('nội')) { countNoiTru++; revenueNoiTru += cost; }
      else if (t === '02' || t === '2' || t.includes('ngoại')) { countDieuTriNgoaiTru++; revenueDieuTriNgoaiTru += cost; }
      else if (t === '01' || t === '1' || t.includes('khám')) { countKhamBenh++; revenueKhamBenh += cost; }
      else { countKhac++; revenueKhac += cost; }
  });

  return {
    totalVisits: uniqueVisits.size, totalPatients: uniquePatients.size, totalCost, totalRows: data.length,
    activeDepts: uniqueDepts.size, activeDoctors: uniqueDocs.size, avgTreatmentDays: avgDays, 
    totalInpatientDays: totalDays, topICD: '', topService: '',
    countKhamBenh, countDieuTriNgoaiTru, countNoiTru, countKhac,
    revenueKhamBenh, revenueDieuTriNgoaiTru, revenueNoiTru, revenueKhac,
    totalMedicineRevenue: revMedicine, totalCDHARevenue: revCDHA, totalLabRevenue: revLab, totalBedRevenue: revBed,
    countTests: cntTests, countXRay: cntXRay, countUltrasound: cntUltrasound, countECG: cntECG,
    countSurgery: cntSurgery, countProcedure: cntProcedure, countEndoscopyENT: cntENT, countEndoscopyGI: cntGI,
    countKB_BHYT: kbVisitsBHYT.size,
    countKB_DichVu: kbVisitsDichVu.size,
    countKB_SucKhoe: kbVisitsSucKhoe.size,
    countKB_TaiKham: kbVisitsTaiKham.size,
    countKB_KhoaQuanLy: managedVisits.size,
    countKB_NhiQuanLy: nhiManagedVisits.size,
    countKB_PhuSanQuanLy: phuSanManagedVisits.size,
    countKB_TruyenNhiemQuanLy: truyenNhiemManagedVisits.size,
    countKB_HoiSucQuanLy: hoiSucManagedVisits.size,
    countKB_YHCTQuanLy: yhctManagedVisits.size,
    countKB_XetNghiemQuanLy: xetNghiemManagedVisits.size,
    countKB_CDHAQuanLy: cdhaManagedVisits.size,
    costByObject: Object.entries(objectCosts).map(([name, value]) => ({ name, value })),
    resultDistribution: Object.entries(outcomes).map(([name, value]) => ({ name, value })),
    dischargeDistribution: Object.entries(statuses).map(([name, value]) => ({ name, value })),
    revenueDischargeDistribution: Object.entries(revenueStatuses).map(([name, value]) => ({ name, value }))
  };
};

export const generateAlerts = (currentData: MedicalRecord[]): AlertItem[] => [];
export const formatCurrency = (val: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
export const formatNumber = (val: number) => new Intl.NumberFormat('vi-VN').format(val || 0);
