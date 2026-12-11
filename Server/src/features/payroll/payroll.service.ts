/**
 * @file payroll.service.ts
 * @description Tầng nghiệp vụ Đối soát công (Thuật toán 1), Đóng băng kỳ công và Tính lương lũy tiến theo Luật Thuế 2026 (Thuật toán 2)
 * @module features/payroll/service
 */

import prisma from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import {
  PayrollPeriodDto,
  AuditPreviewResponse,
  AttendanceWarningItem,
  PayrollCalculateSummaryResponse,
  PayslipResponse,
} from './payroll.types';

const GIAM_TRU_BAN_THAN = 15_500_000;
const GIAM_TRU_PHU_THUOC = 6_200_000;
const TY_LE_BAO_HIEM = 0.105;
const HE_SO_OT = 1.5;

const ERROR_ATTENDANCE_STATUSES = new Set(['CONG_LOI', 'SAI_VI_TRI', 'VANG_KHONG_PHEP']);

const getAttendanceErrorMessage = (status: string, note?: string | null): string => {
  if (note && note.trim().length > 0) {
    return note.trim();
  }
  switch (status) {
    case 'SAI_VI_TRI':
      return 'Chấm công ngoài phạm vi vị trí cho phép';
    case 'VANG_KHONG_PHEP':
      return 'Vắng mặt không có đơn phép hợp lệ';
    default:
      return 'Dữ liệu chấm công bị lỗi hoặc thiếu check-in/check-out';
  }
};

/**
 * Tính thuế TNCN theo biểu lũy tiến 5 bậc (Luật Thuế TNCN 2026)
 */
const calculateProgressiveTax2026 = (taxableIncome: number): number => {
  if (taxableIncome <= 0) return 0;

  const brackets = [
    { limit: 10_000_000, rate: 0.05 },
    { limit: 30_000_000, rate: 0.1 },
    { limit: 60_000_000, rate: 0.2 },
    { limit: 100_000_000, rate: 0.3 },
    { limit: Infinity, rate: 0.35 },
  ];

  let tax = 0;
  let prevLimit = 0;

  for (const bracket of brackets) {
    if (taxableIncome <= prevLimit) break;
    const taxableInBracket = Math.min(taxableIncome, bracket.limit) - prevLimit;
    tax += taxableInBracket * bracket.rate;
    prevLimit = bracket.limit;
  }

  return tax;
};

export const auditAttendancePreview = async (period: PayrollPeriodDto): Promise<AuditPreviewResponse> => {
  const kiCong = await prisma.kiCong.findUnique({
    where: {
      thang_nam: {
        thang: period.thang,
        nam: period.nam,
      },
    },
  });

  if (!kiCong) {
    throw new AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
  }

  const [records, approvedRequests] = await Promise.all([
    prisma.chamCong.findMany({
      where: { maKiCong: kiCong.maKiCong },
      include: {
        nhanVien: {
          select: { maNV: true, ten: true },
        },
      },
      orderBy: [{ maNV: 'asc' }, { ngayLamViec: 'asc' }],
    }),
    prisma.don.findMany({
      where: {
        trangThai: 'DA_DUYET',
        ngayBatDau: { lte: kiCong.ngayKetThuc },
        ngayKetThuc: { gte: kiCong.ngayBatDau },
      },
      select: {
        maNV: true,
        ngayBatDau: true,
        ngayKetThuc: true,
        maChamCong: true,
      },
    }),
  ]);

  const employeeSet = new Set<string>();
  const danhSachCanhBao: AttendanceWarningItem[] = [];
  let soBanGhiHopLe = 0;
  let soBanGhiLoi = 0;

  for (const record of records) {
    employeeSet.add(record.maNV);

    if (!ERROR_ATTENDANCE_STATUSES.has(record.trangThai)) {
      soBanGhiHopLe += 1;
      continue;
    }

    const recordTime = record.ngayLamViec.getTime();
    const hasApprovedRequest = approvedRequests.some(
      (don) =>
        don.maNV === record.maNV &&
        (don.maChamCong === record.maChamCong ||
          (don.ngayBatDau.getTime() <= recordTime && don.ngayKetThuc.getTime() >= recordTime))
    );

    if (hasApprovedRequest) {
      soBanGhiHopLe += 1;
      continue;
    }

    soBanGhiLoi += 1;
    danhSachCanhBao.push({
      maNV: record.maNV,
      ten: record.nhanVien.ten,
      ngay: record.ngayLamViec.toISOString().split('T')[0],
      loi: getAttendanceErrorMessage(record.trangThai, record.ghiChu),
      trangThai: record.trangThai,
    });
  }

  return {
    tongSoNhanVien: employeeSet.size,
    soBanGhiHopLe,
    soBanGhiLoi,
    danhSachCanhBao,
  };
};

export const freezeAttendancePeriod = async (period: PayrollPeriodDto): Promise<{ message: string }> => {
  const kiCong = await prisma.kiCong.findUnique({
    where: {
      thang_nam: {
        thang: period.thang,
        nam: period.nam,
      },
    },
  });

  if (!kiCong) {
    throw new AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
  }

  if (kiCong.trangThai === 'DA_KHOA') {
    throw new AppError(409, `Kỳ công ${kiCong.maKiCong} đã được đóng băng trước đó`);
  }

  const pendingRequestsCount = await prisma.don.count({
    where: {
      trangThai: 'CHO_DUYET',
      ngayBatDau: { lte: kiCong.ngayKetThuc },
      ngayKetThuc: { gte: kiCong.ngayBatDau },
    },
  });

  if (pendingRequestsCount > 0) {
    throw new AppError(
      409,
      `Còn ${pendingRequestsCount} đơn từ đang chờ duyệt trong kỳ công, không thể đóng băng`
    );
  }

  await prisma.kiCong.update({
    where: { maKiCong: kiCong.maKiCong },
    data: {
      trangThai: 'DA_KHOA',
      thoiGianChot: new Date(),
    },
  });

  return {
    message: `Đã đóng băng kỳ công ${kiCong.maKiCong} thành công`,
  };
};

export const calculatePayroll = async (
  period: PayrollPeriodDto
): Promise<PayrollCalculateSummaryResponse> => {
  const kiCong = await prisma.kiCong.findUnique({
    where: {
      thang_nam: {
        thang: period.thang,
        nam: period.nam,
      },
    },
  });

  if (!kiCong) {
    throw new AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
  }

  if (kiCong.trangThai !== 'DA_KHOA') {
    throw new AppError(409, 'Kỳ công chưa được đóng băng (DA_KHOA). Vui lòng chốt công trước khi tính lương');
  }

  const congChuan = Number(kiCong.soCongChuan) > 0 ? Number(kiCong.soCongChuan) : 22;

  const employees = await prisma.nhanVien.findMany({
    where: {
      trangThai: 'DANG_LAM_VIEC',
      hopDongs: {
        some: { trangThai: 'HIEU_LUC' },
      },
    },
    include: {
      hopDongs: {
        where: { trangThai: 'HIEU_LUC' },
        take: 1,
      },
      chamCongs: {
        where: { maKiCong: kiCong.maKiCong },
      },
    },
  });

  let tongQuyLuongGross = 0;
  let tongBaoHiem = 0;
  let tongThueTNCN = 0;
  let tongLuongThucChiNet = 0;

  const payrollItems = employees
    .filter((emp) => emp.hopDongs.length > 0)
    .map((emp) => {
      const hopDong = emp.hopDongs[0];
      const tongSoCong = emp.chamCongs.reduce((sum, cc) => sum + Number(cc.soCong), 0);
      const tongGioOT = emp.chamCongs.reduce((sum, cc) => sum + Number(cc.ot), 0);

      const luongCoBan = Number(hopDong.luongCoBan);
      const phuCap = Number(hopDong.phuCap);

      const luongThoiGian = Math.round((luongCoBan / congChuan) * tongSoCong);
      const luongOT = Math.round((luongCoBan / (congChuan * 8)) * HE_SO_OT * tongGioOT);
      const tongThuNhapGross = luongThoiGian + phuCap + luongOT;

      const baoHiem = Math.round(luongCoBan * TY_LE_BAO_HIEM);
      const giamTruGiaCanh = GIAM_TRU_BAN_THAN + emp.soNguoiPhuThuoc * GIAM_TRU_PHU_THUOC;
      const thuNhapTinhThue = Math.max(0, tongThuNhapGross - baoHiem - giamTruGiaCanh);
      const thue = Math.round(calculateProgressiveTax2026(thuNhapTinhThue));
      const luongThucNhan = Math.max(0, tongThuNhapGross - baoHiem - thue);

      tongQuyLuongGross += tongThuNhapGross;
      tongBaoHiem += baoHiem;
      tongThueTNCN += thue;
      tongLuongThucChiNet += luongThucNhan;

      return {
        maNV: emp.maNV,
        kiLuong: kiCong.maKiCong,
        maHopDong: hopDong.maHopDong,
        congChuan,
        tongSoCong,
        tongGioOT,
        soNguoiPhuThuoc: emp.soNguoiPhuThuoc,
        luongCoBan,
        phuCap,
        luongThoiGian,
        luongOT,
        tongThuNhapGross,
        baoHiem,
        giamTruGiaCanh,
        thuNhapTinhThue,
        thue,
        luongThucNhan,
      };
    });

  await prisma.$transaction(
    payrollItems.map((item) =>
      prisma.luong.upsert({
        where: {
          maNV_kiLuong: {
            maNV: item.maNV,
            kiLuong: item.kiLuong,
          },
        },
        update: {
          maHopDong: item.maHopDong,
          congChuan: item.congChuan,
          tongSoCong: item.tongSoCong,
          tongGioOT: item.tongGioOT,
          soNguoiPhuThuoc: item.soNguoiPhuThuoc,
          luongCoBan: item.luongCoBan,
          phuCap: item.phuCap,
          luongThoiGian: item.luongThoiGian,
          luongOT: item.luongOT,
          tongThuNhapGross: item.tongThuNhapGross,
          baoHiem: item.baoHiem,
          giamTruGiaCanh: item.giamTruGiaCanh,
          thuNhapTinhThue: item.thuNhapTinhThue,
          thue: item.thue,
          luongThucNhan: item.luongThucNhan,
          ngayTinh: new Date(),
        },
        create: item,
      })
    )
  );

  return {
    tongNhanVien: payrollItems.length,
    tongQuyLuongGross,
    tongBaoHiem,
    tongThueTNCN,
    tongLuongThucChiNet,
  };
};

export const getMyPayslip = async (userId: string, kiLuong: string): Promise<PayslipResponse> => {
  const payslip = await prisma.luong.findUnique({
    where: {
      maNV_kiLuong: {
        maNV: userId,
        kiLuong,
      },
    },
    include: {
      nhanVien: {
        include: {
          phongBan: { select: { tenPB: true } },
        },
      },
    },
  });

  if (!payslip) {
    throw new AppError(404, `Không tìm thấy phiếu lương của bạn trong kỳ ${kiLuong}`);
  }

  return {
    kiLuong: payslip.kiLuong,
    nhanVien: {
      maNV: payslip.maNV,
      ten: payslip.nhanVien.ten,
      tenPB: payslip.nhanVien.phongBan?.tenPB,
      soNguoiPhuThuoc: payslip.soNguoiPhuThuoc,
    },
    chiTietCong: {
      congChuan: Number(payslip.congChuan),
      congThucTe: Number(payslip.tongSoCong),
      gioOT: Number(payslip.tongGioOT),
    },
    thuNhap: {
      luongCoBan: Number(payslip.luongCoBan),
      phuCap: Number(payslip.phuCap),
      luongThoiGian: Number(payslip.luongThoiGian),
      luongOT: Number(payslip.luongOT),
      tongThuNhapGross: Number(payslip.tongThuNhapGross),
    },
    khoanKhauTru: {
      baoHiemBatBuoc: Number(payslip.baoHiem),
      giamTruGiaCanh: Number(payslip.giamTruGiaCanh),
      thuNhapTinhThue: Number(payslip.thuNhapTinhThue),
      thueTNCN: Number(payslip.thue),
    },
    thucLinhNet: Number(payslip.luongThucNhan),
  };
};
