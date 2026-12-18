/**
 * @file payroll.service.ts
 * @description Tầng nghiệp vụ Đối soát công (Thuật toán 1), Đóng băng kỳ công và Tính lương lũy tiến theo Luật Thuế 2026 (Thuật toán 2)
 * @module features/payroll/service
 */

import prisma from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import { getSystemConfigs } from '../system-config/systemConfig.service';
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

export const freezeAttendancePeriod = async (
  period: PayrollPeriodDto,
  nguoiChotMaNV?: string
): Promise<{ message: string }> => {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT ma_ki_cong FROM ki_cong WHERE thang = ${period.thang} AND nam = ${period.nam} FOR UPDATE`;

    const kiCong = await tx.kiCong.findUnique({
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

    const pendingRequestsCount = await tx.don.count({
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

    const freezeResult = await tx.kiCong.updateMany({
      where: {
        maKiCong: kiCong.maKiCong,
        trangThai: 'MO',
      },
      data: {
        trangThai: 'DA_KHOA',
        thoiGianChot: new Date(),
        nguoiChotMaNV: nguoiChotMaNV ?? null,
      },
    });

    if (freezeResult.count === 0) {
      throw new AppError(409, `Kỳ công ${kiCong.maKiCong} đã được đóng băng trước đó`);
    }

    return {
      message: `Đã đóng băng kỳ công ${kiCong.maKiCong} thành công`,
    };
  });
};

export const calculatePayroll = async (
  period: PayrollPeriodDto,
  nguoiTinhMaNV?: string
): Promise<PayrollCalculateSummaryResponse> => {
  return prisma.$transaction(async (tx) => {
    // Khóa dòng kỳ công để chống race condition khi tính lương đồng thời
    await tx.$queryRaw`SELECT ma_ki_cong FROM ki_cong WHERE thang = ${period.thang} AND nam = ${period.nam} FOR UPDATE`;

    const kiCong = await tx.kiCong.findUnique({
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

    const lockedPayroll = await tx.luong.findFirst({
      where: {
        kiLuong: kiCong.maKiCong,
        trangThai: {
          in: ['DA_DUYET', 'DA_CHI_TRA'],
        },
      },
    });

    if (lockedPayroll) {
      throw new AppError(409, 'Kỳ lương đã có bản ghi được duyệt hoặc chi trả, không thể tính lại');
    }

    const sysConfig = await getSystemConfigs();
    const congChuan = Number(kiCong.soCongChuan) > 0 ? Number(kiCong.soCongChuan) : 22;

    const employees = await tx.nhanVien.findMany({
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
      const luongOT = Math.round((luongCoBan / (congChuan * 8)) * Number(sysConfig.heSoLuongOT) * tongGioOT);
      const tongThuNhapGross = luongThoiGian + phuCap + luongOT;

      const baoHiem = Math.round(luongCoBan * Number(sysConfig.tyLeBaoHiemBatBuoc));
      const giamTruGiaCanh =
        Number(sysConfig.mucGiamTruBanThan) + emp.soNguoiPhuThuoc * Number(sysConfig.mucGiamTruPhuThuoc);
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
        nguoiTinhMaNV: nguoiTinhMaNV ?? null,
      };
    });

    for (const item of payrollItems) {
      await tx.luong.upsert({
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
          nguoiTinhMaNV: item.nguoiTinhMaNV,
          ngayTinh: new Date(),
        },
        create: item,
      });
    }

    return {
      tongNhanVien: payrollItems.length,
      tongQuyLuongGross,
      tongBaoHiem,
      tongThueTNCN,
      tongLuongThucChiNet,
    };
  });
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

const normalizeKiLuong = (periodKey: string): { kiLuong: string; thang: number; nam: number } => {
  const parts = periodKey.split('-');
  if (parts.length === 2 && parts[0].length === 4) {
    const nam = Number(parts[0]);
    const thang = Number(parts[1]);
    return { kiLuong: `${String(thang).padStart(2, '0')}-${nam}`, thang, nam };
  }
  const thang = Number(parts[0]) || new Date().getMonth() + 1;
  const nam = Number(parts[1]) || new Date().getFullYear();
  return { kiLuong: `${String(thang).padStart(2, '0')}-${nam}`, thang, nam };
};

export const getPayrollPeriod = async (
  periodKey: string,
  filters?: { search?: string; department?: string }
) => {
  const { kiLuong, thang, nam } = normalizeKiLuong(periodKey);
  const kiCong = await prisma.kiCong.findUnique({ where: { maKiCong: kiLuong } });
  const records = await prisma.luong.findMany({
    where: { kiLuong },
    include: {
      nhanVien: {
        include: { phongBan: true },
      },
    },
    orderBy: { maNV: 'asc' },
  });

  const searchLower = (filters?.search ?? '').trim().toLowerCase();
  const dept = filters?.department ?? 'all';

  const rows = records
    .filter((r) => {
      const deptName = r.nhanVien?.phongBan?.tenPB ?? '—';
      if (dept !== 'all' && deptName !== dept) return false;
      if (searchLower) {
        return (
          r.maNV.toLowerCase().includes(searchLower) ||
          (r.nhanVien?.ten ?? '').toLowerCase().includes(searchLower)
        );
      }
      return true;
    })
    .map((r) => ({
      employeeId: r.maNV,
      employeeCode: r.maNV,
      employeeName: r.nhanVien?.ten ?? r.maNV,
      department: r.nhanVien?.phongBan?.tenPB ?? '—',
      workDaysLabel: `${Number(r.tongSoCong)}/${Number(r.congChuan)}`,
      baseSalary: Number(r.luongCoBan),
      adjustmentTotal: 0,
      allowance: Number(r.phuCap),
      overtimePay: Number(r.luongOT),
      grossIncome: Number(r.tongThuNhapGross),
      insurance: Number(r.baoHiem),
      tax: Number(r.thue),
      netSalary: Number(r.luongThucNhan),
      adjustments: [],
    }));

  const hasPublished = records.some((r) => r.trangThai === 'DA_DUYET' || r.trangThai === 'DA_CHI_TRA');
  const status =
    records.length === 0
      ? 'uncalculated'
      : hasPublished
      ? 'published'
      : kiCong && kiCong.trangThai !== 'MO'
      ? 'locked'
      : 'pending_approval';

  const statusLabel =
    status === 'uncalculated'
      ? 'Chưa tính lương'
      : status === 'published'
      ? 'Đã công bố'
      : status === 'locked'
      ? 'Đã khóa công'
      : 'Chờ duyệt';

  return {
    periodKey,
    monthLabel: `Tháng ${thang}/${nam}`,
    year: nam,
    status,
    statusLabel,
    statusNote:
      records.length > 0
        ? `Đã tải ${records.length} bản ghi lương từ hệ thống.`
        : 'Chưa có dữ liệu tính lương cho kỳ này.',
    warningCount: 0,
    warningMessage: '',
    rows,
  };
};

export const publishPayrollPeriod = async (periodKey: string, nguoiDuyetMaNV: string) => {
  const { kiLuong } = normalizeKiLuong(periodKey);
  const count = await prisma.luong.count({ where: { kiLuong } });
  if (count === 0) {
    throw new AppError(400, 'Chưa có dữ liệu tính lương để công bố.');
  }

  await prisma.luong.updateMany({
    where: { kiLuong },
    data: {
      trangThai: 'DA_DUYET',
      nguoiDuyetMaNV,
      ngayDuyet: new Date(),
    },
  });

  return getPayrollPeriod(periodKey);
};
