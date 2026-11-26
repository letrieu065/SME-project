/**
 * @file payroll.types.ts
 * @description Kiểu dữ liệu cho phân hệ Đối soát công, Chốt công và Tính lương
 * @module features/payroll/types
 */

export interface PayrollPeriodDto {
  thang: number;
  nam: number;
}

export interface AttendanceWarningItem {
  maNV: string;
  ten: string;
  ngay: string;
  loi: string;
  trangThai: string;
}

export interface AuditPreviewResponse {
  tongSoNhanVien: number;
  soBanGhiHopLe: number;
  soBanGhiLoi: number;
  danhSachCanhBao: AttendanceWarningItem[];
}

export interface PayrollCalculateSummaryResponse {
  tongNhanVien: number;
  tongQuyLuongGross: number;
  tongBaoHiem: number;
  tongThueTNCN: number;
  tongLuongThucChiNet: number;
}

export interface MyPayslipQueryDto {
  kiLuong: string; // YYYY-MM
}

export interface PayslipResponse {
  kiLuong: string;
  nhanVien: {
    maNV: string;
    ten: string;
    tenPB?: string;
    soNguoiPhuThuoc: number;
  };
  chiTietCong: {
    congChuan: number;
    congThucTe: number;
    gioOT: number;
  };
  thuNhap: {
    luongCoBan: number;
    phuCap: number;
    luongThoiGian: number;
    luongOT: number;
    tongThuNhapGross: number;
  };
  khoanKhauTru: {
    baoHiemBatBuoc: number;
    giamTruGiaCanh: number;
    thuNhapTinhThue: number;
    thueTNCN: number;
  };
  thucLinhNet: number;
}
