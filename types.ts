
export interface RawMedicalRecord {
  STT: string;
  TEN_DOI_TUONG: string;
  MA_LK: string;
  MA_BN: string;
  MA_BA: string;
  SO_VAO_VIEN: string;
  NGAY_VAO_VIEN: string;
  NGAY_VAO_KHOA: string;
  NGAY_RA_VIEN: string;
  NGAY_THAN_TOAN: string;
  SO_NGAY_DTRI: string;
  KET_QUA_DTRI: string;
  MA_BENH: string;
  MA_BENHKHAC: string;
  CHAN_DOAN: string;
  CHAN_DOAN_KHAC: string;
  MA_KHOA_CHI_DINH: string;
  MA_BAC_SY: string;
  BAC_SY: string;
  KHOA: string;
  TEN_NHOM: string;
  DICH_VU: string;
  SO_LUONG: string;
  THANH_TIEN: string;
  MA_LOAI_KCB: string;
  TINH_TRANG_RV: string;
}

export interface MedicalRecord {
  id: string;
  TEN_DOI_TUONG: string;
  MA_LK: string;
  MA_BN: string;
  NGAY_VAO_VIEN: Date | null;
  NGAY_VAO_KHOA: Date | null;
  NGAY_RA_VIEN: Date | null;
  NGAY_THAN_TOAN: Date | null;
  NGAY_THONG_KE: Date;
  SO_NGAY_DTRI: number;
  KET_QUA_DTRI: string;
  MA_BENH: string;
  CHAN_DOAN: string;
  BAC_SY: string;
  KHOA: string;
  TEN_NHOM: string;
  DICH_VU: string;
  SO_LUONG: number;
  THANH_TIEN: number;
  MA_LOAI_KCB: string;
  TINH_TRANG_RV: string;
  NAM: number;
  THANG: number;
  QUY: number;
}

export interface FilterState {
  startDate: string;
  endDate: string;
  KHOA: string;
  BAC_SY: string;
  TEN_NHOM: string;
  DICH_VU: string;
  TEN_DOI_TUONG: string;
  MA_LOAI_KCB: string;
  MA_BENH: string;
  KET_QUA_DTRI: string;
  TINH_TRANG_RV: string;
}

export type KPIStats = {
  totalVisits: number;
  totalPatients: number;
  totalCost: number;
  totalRows: number;
  activeDepts: number;
  activeDoctors: number;
  avgTreatmentDays: number;
  totalInpatientDays: number;
  topICD: string;
  topService: string;
  countKhamBenh: number;
  countDieuTriNgoaiTru: number;
  countNoiTru: number;
  countKhac: number;
  revenueKhamBenh: number;
  revenueDieuTriNgoaiTru: number;
  revenueNoiTru: number;
  revenueKhac: number;
  totalMedicineRevenue: number;
  totalCDHARevenue: number;
  totalLabRevenue: number;
  totalBedRevenue: number;
  // Counters for target tracking
  countTests: number;
  countXRay: number;
  countUltrasound: number;
  countECG: number;
  countSurgery: number;
  countProcedure: number;
  countEndoscopyENT: number;
  countEndoscopyGI: number;
  // Examination Dept specifics
  countKB_BHYT: number;
  countKB_DichVu: number;
  countKB_SucKhoe: number;
  countKB_TaiKham: number;
  // Managed visits by dept
  countKB_KhoaQuanLy: number;
  countKB_NhiQuanLy: number;
  countKB_PhuSanQuanLy: number;
  countKB_TruyenNhiemQuanLy: number;
  countKB_HoiSucQuanLy: number;
  countKB_YHCTQuanLy: number;
  countKB_XetNghiemQuanLy: number;
  countKB_CDHAQuanLy: number;
  // Cost breakdown by object
  costByObject: { name: string, value: number }[];
  // Outcome & Status distributions
  resultDistribution: { name: string, value: number }[];
  dischargeDistribution: { name: string, value: number }[];
  revenueDischargeDistribution: { name: string, value: number }[];
};

export interface YearlyTarget {
  year: number;
  revenue: number;
  visits: number;
  inpatient: number;
  outpatient: number;
  avgDays: number;
  totalInpatientDays?: number;
  bedCount: number;
  bedOccupancy: number;
  tests: number;
  xray: number;
  ultrasound: number;
  ecg: number;
  surgery: number;
  procedure: number;
  endoscopyENT: number;
  endoscopyGI: number;
  // Specifics for examination dept from Appendix 2
  kb_bhyt?: number;
  kb_service?: number;
  kb_health?: number;
  kb_followup?: number;
}

export interface AlertItem {
  type: 'warning' | 'info' | 'danger';
  message: string;
  detail: string;
}
