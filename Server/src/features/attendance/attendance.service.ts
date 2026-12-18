/**
 * @file attendance.service.ts
 * @description Tầng nghiệp vụ Chấm công GPS, Thuật toán Haversine và Quy đổi ngày công chuẩn
 * @module features/attendance/service
 */

import {
  CheckInDto,
  CheckOutDto,
  AttendanceRecordResponse,
  AttendanceTodayResponse,
  TimesheetQueryDto,
  MonthlyTimesheetSummaryResponse,
} from './attendance.types';
import { AttendanceStatus } from '../../types';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import { getSystemConfigs } from '../system-config/systemConfig.service';
import crypto from 'crypto';

const EARTH_RADIUS_METERS = 6_371_000;
const MAX_GPS_ACCURACY_METERS = 50;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // Múi giờ Việt Nam UTC+7

const generateMaChamCong = (): string => {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CC${timePart}${randomPart}`;
};

const getOfficeConfig = async () => {
  const sysConfig = await getSystemConfigs();
  const dbLat = Number(sysConfig.viDoCongTy);
  const dbLng = Number(sysConfig.kinhDoCongTy);

  const rawLat = process.env.OFFICE_LAT?.trim();
  const rawLng = process.env.OFFICE_LNG?.trim();
  const lat = Number.isFinite(dbLat) ? dbLat : Number(rawLat);
  const lng = Number.isFinite(dbLng) ? dbLng : Number(rawLng);
  const radius = Number(process.env.OFFICE_RADIUS_METERS) || 100;
  const tolerance = Number(process.env.OFFICE_TOLERANCE_METERS) || 20;

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new AppError(500, 'Hệ thống chưa cấu hình tọa độ trụ sở (OFFICE_LAT, OFFICE_LNG).');
  }

  return { lat, lng, allowedRadius: radius + tolerance };
};

const getVnDateParts = (date: Date = new Date()) => {
  const vnTime = new Date(date.getTime() + VN_OFFSET_MS);
  const dateStr = vnTime.toISOString().split('T')[0]; // 'YYYY-MM-DD'
  const [year, month] = dateStr.split('-').map(Number);
  return { dateStr, thang: month, nam: year };
};

const createVnDateTime = (dateStr: string, timeStr: string): Date => {
  return new Date(`${dateStr}T${timeStr}+07:00`);
};

const toAttendanceResponse = (record: any): AttendanceRecordResponse => {
  const ngayStr =
    record.ngayLamViec instanceof Date
      ? record.ngayLamViec.toISOString().split('T')[0]
      : String(record.ngayLamViec);

  // Hỗ trợ linh hoạt cả 2 kiểu đặt tên camelCase trong schema.prisma (checkoutTime hoặc checkOutTime)
  const rawCheckOutTime = record.checkoutTime ?? record.checkOutTime ?? null;
  const rawKhoangCachIn = record.khoangCachCheckin ?? record.khoangCachCheckIn ?? 0;
  const rawKhoangCachOut = record.khoangCachCheckout ?? record.khoangCachCheckOut ?? null;
  const rawTrangThaiIn = record.trangThaiCheckin ?? record.trangThaiCheckIn;
  const rawTrangThaiOut = record.trangThaiCheckout ?? record.trangThaiCheckOut ?? null;

  return {
    maChamCong: record.maChamCong,
    ngayLamViec: ngayStr,
    checkinTime: record.checkinTime ? new Date(record.checkinTime).toISOString() : null,
    checkOutTime: rawCheckOutTime ? new Date(rawCheckOutTime).toISOString() : null,
    khoangCachCheckIn: Number(rawKhoangCachIn),
    khoangCachCheckOut: rawKhoangCachOut !== null ? Number(rawKhoangCachOut) : null,
    trangThaiCheckIn: rawTrangThaiIn as AttendanceStatus,
    trangThaiCheckOut: (rawTrangThaiOut as AttendanceStatus) ?? null,
    soGioLamViec: Number(record.soGioLamViec ?? 0),
    soCong: Number(record.soCong ?? 0),
    isDiMuon: Boolean(record.isDiMuon),
    isVeSom: Boolean(record.isVeSom),
  };
};

export const calculateHaversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c * 100) / 100;
};

export const checkIn = async (
  userId: string,
  coords: CheckInDto
): Promise<AttendanceRecordResponse> => {
  // 1. Lọc sai số GPS > 50m -> throw 422
  if (coords.accuracy > MAX_GPS_ACCURACY_METERS) {
    throw new AppError(
      422,
      `Sai số GPS quá lớn (${coords.accuracy}m > ${MAX_GPS_ACCURACY_METERS}m). Vui lòng bật định vị chính xác cao và thử lại.`
    );
  }

  // 2. Tính khoảng cách Haversine tới tọa độ trụ sở trong .env
  const office = await getOfficeConfig();
  const distance = calculateHaversineDistance(
    coords.latitude,
    coords.longitude,
    office.lat,
    office.lng
  );

  // 3. Kiểm tra bán kính cho phép + tolerance
  if (distance > office.allowedRadius) {
    throw new AppError(
      400,
      `Bạn đang ở ngoài phạm vi trụ sở (cách ${Math.round(distance)}m, tối đa cho phép ${office.allowedRadius}m).`
    );
  }

  const now = new Date();
  const { dateStr, thang, nam } = getVnDateParts(now);
  const ngayLamViecDate = new Date(`${dateStr}T00:00:00.000Z`);

  // 4. Tìm kỳ công (KiCong) tương ứng của tháng/năm hiện tại (bắt buộc cho khóa ngoại ma_ki_cong)
  const kiCong = await prisma.kiCong.findFirst({
    where: { thang, nam },
  });

  if (!kiCong) {
    throw new AppError(
      400,
      `Kỳ công tháng ${thang}/${nam} chưa được khởi tạo. Vui lòng liên hệ bộ phận HR.`
    );
  }

  // 5. Kiểm tra trùng lặp UNIQUE(maNV, ngayLamViec) -> throw 409
  const existingRecord = await prisma.chamCong.findFirst({
    where: {
      maNV: userId,
      ngayLamViec: ngayLamViecDate,
    },
  });

  if (existingRecord) {
    throw new AppError(409, 'Bạn đã thực hiện check-in ngày hôm nay rồi.');
  }

  // 6. Đánh dấu isDiMuon nếu Server Time > 08:15:00 (giờ VN)
  const lateThreshold = createVnDateTime(dateStr, '08:15:00');
  const isDiMuon = now.getTime() > lateThreshold.getTime();

  // 7. Lưu bản ghi ChamCong khớp với các cột trên ERD
  const created = await prisma.chamCong.create({
    data: {
      maChamCong: generateMaChamCong(),
      maNV: userId,
      maKiCong: kiCong.maKiCong,
      ngayLamViec: ngayLamViecDate,
      checkinTime: now,
      khoangCachCheckIn: distance,
      trangThaiCheckIn: 'HOP_LE',
      isDiMuon,
    },
  });

  return toAttendanceResponse(created);
};

export const checkOut = async (
  userId: string,
  coords: CheckOutDto
): Promise<AttendanceRecordResponse> => {
  // 1. Lọc sai số GPS > 50m -> throw 422
  if (coords.accuracy > MAX_GPS_ACCURACY_METERS) {
    throw new AppError(
      422,
      `Sai số GPS quá lớn (${coords.accuracy}m > ${MAX_GPS_ACCURACY_METERS}m). Vui lòng thử lại.`
    );
  }

  const now = new Date();
  const { dateStr } = getVnDateParts(now);
  const ngayLamViecDate = new Date(`${dateStr}T00:00:00.000Z`);

  // 2. Kiểm tra đã có check-in trong ngày chưa; nếu chưa throw 400
  const record = await prisma.chamCong.findFirst({
    where: {
      maNV: userId,
      ngayLamViec: ngayLamViecDate,
    },
  });

  if (!record) {
    throw new AppError(400, 'Bạn chưa thực hiện check-in hôm nay nên không thể check-out.');
  }

  if (record.checkOutTime) {
    throw new AppError(409, 'Bạn đã hoàn tất check-out hôm nay rồi.');
  }

  // 3. Tính khoảng cách Haversine check-out & kiểm tra bán kính trụ sở
  const office = await getOfficeConfig();
  const distance = calculateHaversineDistance(
    coords.latitude,
    coords.longitude,
    office.lat,
    office.lng
  );

  if (distance > office.allowedRadius) {
    throw new AppError(
      400,
      `Bạn đang ở ngoài phạm vi trụ sở (cách ${Math.round(distance)}m, tối đa cho phép ${office.allowedRadius}m).`
    );
  }

  // 4. Thuật toán Xử lý 1: Kẹp khung giờ hành chính [08:00, 17:00]
  const shiftStart = createVnDateTime(dateStr, '08:00:00');
  const shiftEnd = createVnDateTime(dateStr, '17:00:00');
  const lunchStart = createVnDateTime(dateStr, '12:00:00');
  const lunchEnd = createVnDateTime(dateStr, '13:00:00');

  if (!record.checkinTime) {
    throw new AppError(
      400,
      'Bản ghi hôm nay chưa có giờ vào ca (check-in). Vui lòng gửi đơn giải trình.'
    );
  }

  const checkInTime = new Date(record.checkinTime);
  const gioVaoMs = Math.max(checkInTime.getTime(), shiftStart.getTime());
  const gioRaMs = Math.min(now.getTime(), shiftEnd.getTime());

  // 5. Khấu trừ phần thời gian giao với khung nghỉ trưa (12:00 - 13:00)
  const rawDurationMs = Math.max(0, gioRaMs - gioVaoMs);
  const lunchOverlapMs = Math.max(
    0,
    Math.min(gioRaMs, lunchEnd.getTime()) - Math.max(gioVaoMs, lunchStart.getTime())
  );

  const netWorkHours = Math.max(0, (rawDurationMs - lunchOverlapMs) / (1000 * 60 * 60));
  const soGioLamViec = Math.round(netWorkHours * 100) / 100;

  // 6. Đánh cờ isVeSom nếu GioRa < 17:00:00
  const isVeSom = gioRaMs < shiftEnd.getTime();

  // 7. Quy đổi ngày công chuẩn
  let soCong = 0.0;
  if (soGioLamViec >= 7.75) {
    soCong = 1.0;
  } else if (soGioLamViec >= 4.0) {
    soCong = 0.5;
  }

  // 8. Cập nhật bản ghi ChamCong (atomic guard checkOutTime: null)
  const updateResult = await prisma.chamCong.updateMany({
    where: {
      maChamCong: record.maChamCong,
      checkOutTime: null,
    },
    data: {
      checkOutTime: now,
      khoangCachCheckOut: distance,
      trangThaiCheckOut: 'HOP_LE',
      soGioLamViec,
      soCong,
      isVeSom,
    },
  });

  if (updateResult.count === 0) {
    throw new AppError(409, 'Bạn đã check-out cho ca làm việc hôm nay rồi.');
  }

  const updated = await prisma.chamCong.findUniqueOrThrow({
    where: { maChamCong: record.maChamCong },
  });

  return toAttendanceResponse(updated);
};

export const getTodayAttendance = async (userId: string): Promise<AttendanceTodayResponse> => {
  const { dateStr } = getVnDateParts();
  const ngayLamViecDate = new Date(`${dateStr}T00:00:00.000Z`);

  const record = await prisma.chamCong.findFirst({
    where: {
      maNV: userId,
      ngayLamViec: ngayLamViecDate,
    },
  });

  if (!record) {
    return {
      trangThaiCa: 'CHUA_CHAM_CONG',
      banGhi: null,
    };
  }

  return {
    trangThaiCa: record.checkOutTime ? 'DA_HOAN_THANH' : 'DANG_TRONG_CA',
    banGhi: toAttendanceResponse(record),
  };
};

export const getMyTimesheet = async (
  userId: string,
  params: TimesheetQueryDto
): Promise<MonthlyTimesheetSummaryResponse> => {
  const { thang, nam } = params;
  const { dateStr: todayStr } = getVnDateParts();

  const startDate = new Date(Date.UTC(nam, thang - 1, 1));
  const endDate = new Date(Date.UTC(nam, thang, 0, 23, 59, 59, 999));

  const records = await prisma.chamCong.findMany({
    where: {
      maNV: userId,
      ngayLamViec: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: {
      ngayLamViec: 'asc',
    },
  });

  let tongCongThucTe = 0;
  let soLanDiMuon = 0;
  let soLanVeSom = 0;
  let soNgayCongLoi = 0;

  const danhSachChiTiet: AttendanceRecordResponse[] = records.map((rec) => {
    const mapped = toAttendanceResponse(rec);

    tongCongThucTe += mapped.soCong ?? 0;
    if (mapped.isDiMuon) soLanDiMuon += 1;
    if (mapped.isVeSom) soLanVeSom += 1;

    const isPastDay = mapped.ngayLamViec < todayStr;
    const isMissingCheckout = isPastDay && mapped.trangThaiCheckIn === 'HOP_LE' && !mapped.checkOutTime;
    const isInvalidStatus =
      mapped.trangThaiCheckIn === 'CONG_LOI' ||
      mapped.trangThaiCheckIn === 'SAI_VI_TRI' ||
      mapped.trangThaiCheckOut === 'CONG_LOI' ||
      mapped.trangThaiCheckOut === 'SAI_VI_TRI';

    if (isMissingCheckout || isInvalidStatus) {
      soNgayCongLoi += 1;
    }

    return mapped;
  });

  return {
    thang,
    nam,
    tongCongThucTe: Math.round(tongCongThucTe * 100) / 100,
    soLanDiMuon,
    soLanVeSom,
    soNgayCongLoi,
    danhSachChiTiet,
  };
};

export const createAttendancePeriod = async (thang: number, nam: number, soCongChuan = 22) => {
  const existing = await prisma.kiCong.findFirst({
    where: { thang, nam },
  });

  if (existing) {
    throw new AppError(409, `Kỳ công tháng ${thang}/${nam} đã tồn tại.`);
  }

  const maKiCong = `${nam}-${String(thang).padStart(2, '0')}`;
  const ngayBatDau = new Date(Date.UTC(nam, thang - 1, 1));
  const ngayKetThuc = new Date(Date.UTC(nam, thang, 0));

  return prisma.kiCong.create({
    data: {
      maKiCong,
      thang,
      nam,
      ngayBatDau,
      ngayKetThuc,
      soCongChuan,
      trangThai: 'MO',
    },
  });
};

export const getCompanyAttendanceLogs = async (params: {
  thang: number;
  nam: number;
  search: string;
  department: string;
  status: string;
  onlyErrors: boolean;
}) => {
  const maKiCong = `${String(params.thang).padStart(2, '0')}-${params.nam}`;
  const logs = await prisma.chamCong.findMany({
    where: { maKiCong },
    include: {
      nhanVien: {
        include: {
          phongBan: true,
        },
      },
    },
    orderBy: [{ ngayLamViec: 'desc' }, { maNV: 'asc' }],
    take: 500,
  });

  const mapped = logs.map((log) => {
    const isError = log.trangThai === 'CONG_LOI' || log.trangThai === 'SAI_VI_TRI';
    const derivedStatus = isError ? 'error' : log.isDiMuon ? 'late' : 'on_time';
    return {
      id: log.maChamCong,
      employeeId: log.maNV,
      employeeCode: log.maNV,
      employeeName: log.nhanVien?.ten ?? log.maNV,
      department: log.nhanVien?.phongBan?.tenPB ?? '—',
      workDate: log.ngayLamViec.toISOString().slice(0, 10),
      checkIn: log.checkinTime ? log.checkinTime.toISOString().slice(11, 16) : '--:--',
      checkOut: log.checkOutTime ? log.checkOutTime.toISOString().slice(11, 16) : '--:--',
      workHours: Number(log.soGioLamViec ?? 0),
      status: derivedStatus,
      note: log.ghiChu ?? '',
    };
  });

  const searchLower = params.search.trim().toLowerCase();
  const filtered = mapped.filter((item) => {
    if (params.onlyErrors && item.status !== 'error') return false;
    if (params.department !== 'all' && item.department !== params.department) return false;
    if (params.status !== 'all' && item.status !== params.status) return false;
    if (searchLower) {
      return (
        item.employeeName.toLowerCase().includes(searchLower) ||
        item.employeeCode.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  return {
    items: filtered,
    stats: {
      total: mapped.length,
      onTime: mapped.filter((l) => l.status === 'on_time').length,
      errors: mapped.filter((l) => l.status === 'error').length,
    },
  };
};

export const adjustAttendanceLog = async (
  maChamCong: string,
  payload: { checkIn?: string; checkOut?: string; note?: string }
) => {
  const existing = await prisma.chamCong.findUnique({
    where: { maChamCong },
    include: { kiCong: true, nhanVien: { include: { phongBan: true } } },
  });
  if (!existing) {
    throw new AppError(404, 'Không tìm thấy bản ghi chấm công.');
  }
  if (existing.kiCong.trangThai !== 'MO') {
    throw new AppError(400, 'Kỳ công đã chốt, không thể chỉnh sửa.');
  }

  const dateStr = existing.ngayLamViec.toISOString().slice(0, 10);
  const parseTime = (hhmm?: string) => {
    if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return undefined;
    return new Date(`${dateStr}T${hhmm}:00.000Z`);
  };

  const nextCheckIn = parseTime(payload.checkIn) ?? existing.checkinTime;
  const nextCheckOut = parseTime(payload.checkOut) ?? existing.checkOutTime;
  let soGioLamViec = Number(existing.soGioLamViec ?? 0);
  if (nextCheckIn && nextCheckOut && nextCheckOut > nextCheckIn) {
    soGioLamViec = Math.round(((nextCheckOut.getTime() - nextCheckIn.getTime()) / 3600000) * 100) / 100;
  }

  const updated = await prisma.chamCong.update({
    where: { maChamCong },
    data: {
      checkinTime: nextCheckIn,
      checkOutTime: nextCheckOut,
      soGioLamViec,
      soCong: nextCheckIn && nextCheckOut ? (soGioLamViec >= 4 ? 1 : 0.5) : 0,
      trangThai: nextCheckIn && nextCheckOut ? 'HOP_LE' : existing.trangThai,
      ghiChu: payload.note ?? existing.ghiChu,
    },
  });

  return {
    id: updated.maChamCong,
    employeeId: updated.maNV,
    employeeCode: updated.maNV,
    employeeName: existing.nhanVien?.ten ?? updated.maNV,
    department: existing.nhanVien?.phongBan?.tenPB ?? '—',
    workDate: dateStr,
    checkIn: updated.checkinTime ? updated.checkinTime.toISOString().slice(11, 16) : '--:--',
    checkOut: updated.checkOutTime ? updated.checkOutTime.toISOString().slice(11, 16) : '--:--',
    workHours: Number(updated.soGioLamViec ?? 0),
    status: updated.trangThai === 'CONG_LOI' || updated.trangThai === 'SAI_VI_TRI' ? 'error' : updated.isDiMuon ? 'late' : 'on_time',
    note: updated.ghiChu ?? '',
  };
};

export const getCompanyTimesheet = async (params: {
  thang: number;
  nam: number;
  department: string;
}) => {
  const maKiCong = `${String(params.thang).padStart(2, '0')}-${params.nam}`;
  const kiCong = await prisma.kiCong.findUnique({ where: { maKiCong } });
  const employees = await prisma.nhanVien.findMany({
    where: { trangThai: 'DANG_LAM_VIEC' },
    include: { phongBan: true },
    orderBy: { maNV: 'asc' },
  });

  const logs = await prisma.chamCong.findMany({
    where: { maKiCong },
  });

  const daysInMonth = new Date(params.nam, params.thang, 0).getDate();
  const logsByEmp = new Map<string, typeof logs>();
  for (const l of logs) {
    const arr = logsByEmp.get(l.maNV) ?? [];
    arr.push(l);
    logsByEmp.set(l.maNV, arr);
  }

  let unresolvedErrorCount = 0;
  const rows = employees
    .filter((emp) => params.department === 'all' || emp.phongBan?.tenPB === params.department)
    .map((emp) => {
      const empLogs = logsByEmp.get(emp.maNV) ?? [];
      const cells: Record<number, { status: string; workDay: number; otHours: number }> = {};
      let totalWorkDays = 0;
      let totalOtHours = 0;

      for (const l of empLogs) {
        const day = l.ngayLamViec.getUTCDate();
        const isErr = l.trangThai === 'CONG_LOI' || l.trangThai === 'SAI_VI_TRI';
        if (isErr) unresolvedErrorCount += 1;
        const workDay = Number(l.soCong ?? 0);
        const otHours = Number(l.ot ?? 0);
        totalWorkDays += workDay;
        totalOtHours += otHours;
        cells[day] = {
          status: isErr ? 'error' : l.isDiMuon ? 'late' : 'present',
          workDay,
          otHours,
        };
      }

      return {
        employeeId: emp.maNV,
        employeeCode: emp.maNV,
        employeeName: emp.ten,
        department: emp.phongBan?.tenPB ?? '—',
        cells,
        totalWorkDays,
        totalOtHours,
      };
    });

  return {
    monthLabel: `Tháng ${params.thang}/${params.nam}`,
    daysInMonth,
    isLocked: kiCong ? kiCong.trangThai !== 'MO' : false,
    unresolvedErrorCount,
    rows,
  };
};
