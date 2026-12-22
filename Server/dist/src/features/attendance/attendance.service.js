"use strict";
/**
 * @file attendance.service.ts
 * @description Tầng nghiệp vụ Chấm công GPS, Thuật toán Haversine và Quy đổi ngày công chuẩn
 * @module features/attendance/service
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCompanyTimesheet = exports.adjustAttendanceLog = exports.getCompanyAttendanceLogs = exports.reconcileAttendancePeriod = exports.createAttendancePeriod = exports.getMyTimesheet = exports.getTodayAttendance = exports.checkOut = exports.checkIn = exports.calculateHaversineDistance = exports.mapAttendanceLogForClient = void 0;
const prisma_1 = require("../../config/prisma");
const app_error_util_1 = require("../../utils/app-error.util");
const systemConfig_service_1 = require("../system-config/systemConfig.service");
const crypto_1 = __importDefault(require("crypto"));
const EARTH_RADIUS_METERS = 6_371_000;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // Múi giờ Việt Nam UTC+7
const generateMaChamCong = () => {
    const timePart = Date.now().toString(36).toUpperCase();
    const randomPart = crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
    return `CC${timePart}${randomPart}`;
};
const getOfficeConfig = async () => {
    const sysConfig = await (0, systemConfig_service_1.getSystemConfigs)();
    const dbLat = Number(sysConfig.viDoCongTy);
    const dbLng = Number(sysConfig.kinhDoCongTy);
    const rawLat = process.env.OFFICE_LAT?.trim();
    const rawLng = process.env.OFFICE_LNG?.trim();
    const lat = Number.isFinite(dbLat) ? dbLat : Number(rawLat);
    const lng = Number.isFinite(dbLng) ? dbLng : Number(rawLng);
    const radius = Number(sysConfig.officeRadiusMeters) || Number(process.env.OFFICE_RADIUS_METERS) || 100;
    const tolerance = Number(sysConfig.gpsToleranceMeters) || Number(process.env.OFFICE_TOLERANCE_METERS) || 20;
    const maxAccuracy = Number(sysConfig.gpsMaxAccuracyMeters) || Number(process.env.GPS_MAX_ACCURACY_METERS) || 50;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new app_error_util_1.AppError(500, 'Hệ thống chưa cấu hình tọa độ trụ sở (OFFICE_LAT, OFFICE_LNG).');
    }
    return { lat, lng, radius, tolerance, maxAccuracy };
};
const getAttendancePolicy = async () => {
    const config = await (0, systemConfig_service_1.getSystemConfigs)();
    const start = String(config.gioBatDauCa ?? '08:00');
    const end = String(config.gioKetThucCa ?? '17:00');
    const lateMinutes = Number(config.thoiGianChoPhepTrePhut ?? 15);
    if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || !Number.isFinite(lateMinutes) || lateMinutes < 0) {
        throw new app_error_util_1.AppError(500, 'Cấu hình giờ làm việc không hợp lệ.');
    }
    return { start, end, lateMinutes };
};
const isInsideOffice = (distance, accuracy, office) => distance <= office.radius + Math.min(accuracy, office.tolerance);
const getVnDateParts = (date = new Date()) => {
    const vnTime = new Date(date.getTime() + VN_OFFSET_MS);
    const dateStr = vnTime.toISOString().split('T')[0]; // 'YYYY-MM-DD'
    const [year, month] = dateStr.split('-').map(Number);
    return { dateStr, thang: month, nam: year };
};
const createVnDateTime = (dateStr, timeStr) => {
    return new Date(`${dateStr}T${timeStr}+07:00`);
};
const formatAttendanceDate = (date) => {
    const [year, month, day] = date.toISOString().slice(0, 10).split('-');
    return `${day}/${month}/${year}`;
};
const formatWorkHours = (soGioLamViec, hasCheckIn, hasCheckOut) => {
    if (!hasCheckIn || !hasCheckOut)
        return '—';
    const safeHours = Math.max(0, soGioLamViec);
    const hours = Math.floor(safeHours);
    const minutes = Math.round((safeHours - hours) * 60);
    return `${hours}h ${String(minutes).padStart(2, '0')}`;
};
const getAttendanceLogStatus = (trangThai, isDiMuon) => {
    if (trangThai === 'CONG_LOI' || trangThai === 'SAI_VI_TRI') {
        return { status: 'error', statusLabel: 'Công lỗi' };
    }
    if (isDiMuon)
        return { status: 'late', statusLabel: 'Đi muộn' };
    return { status: 'on_time', statusLabel: 'Đúng giờ' };
};
const mapAttendanceLogForClient = (record, employeeName, department) => {
    const status = getAttendanceLogStatus(record.trangThai, record.isDiMuon);
    const workHours = Number(record.soGioLamViec ?? 0);
    return {
        id: record.maChamCong,
        employeeId: record.maNV,
        employeeCode: record.maNV,
        employeeName,
        department,
        date: formatAttendanceDate(record.ngayLamViec),
        checkIn: record.checkinTime ? record.checkinTime.toISOString().slice(11, 16) : '--:--',
        checkOut: record.checkOutTime ? record.checkOutTime.toISOString().slice(11, 16) : '--:--',
        workHours: formatWorkHours(workHours, Boolean(record.checkinTime), Boolean(record.checkOutTime)),
        status: status.status,
        statusLabel: status.statusLabel,
        note: record.ghiChu ?? '',
    };
};
exports.mapAttendanceLogForClient = mapAttendanceLogForClient;
const toAttendanceResponse = (record) => {
    const ngayStr = record.ngayLamViec instanceof Date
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
        trangThaiCheckIn: rawTrangThaiIn,
        trangThaiCheckOut: rawTrangThaiOut ?? null,
        trangThai: record.trangThai,
        soGioLamViec: Number(record.soGioLamViec ?? 0),
        soCong: Number(record.soCong ?? 0),
        ot: Number(record.ot ?? 0),
        isDiMuon: Boolean(record.isDiMuon),
        isVeSom: Boolean(record.isVeSom),
    };
};
const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(EARTH_RADIUS_METERS * c * 100) / 100;
};
exports.calculateHaversineDistance = calculateHaversineDistance;
const checkIn = async (userId, coords) => {
    const office = await getOfficeConfig();
    // Sai số quá lớn không đủ tin cậy để ghi nhận.
    if (coords.accuracy > office.maxAccuracy) {
        throw new app_error_util_1.AppError(422, `Sai số GPS quá lớn (${coords.accuracy}m > ${office.maxAccuracy}m). Vui lòng bật định vị chính xác cao và thử lại.`);
    }
    // Tính khoảng cách Haversine tới tọa độ trụ sở.
    const distance = (0, exports.calculateHaversineDistance)(coords.latitude, coords.longitude, office.lat, office.lng);
    const isValidLocation = isInsideOffice(distance, coords.accuracy, office);
    const now = new Date();
    const { dateStr, thang, nam } = getVnDateParts(now);
    const ngayLamViecDate = new Date(`${dateStr}T00:00:00.000Z`);
    // 4. Tìm kỳ công (KiCong) tương ứng của tháng/năm hiện tại (bắt buộc cho khóa ngoại ma_ki_cong)
    const kiCong = await prisma_1.prisma.kiCong.findFirst({
        where: { thang, nam },
    });
    if (!kiCong) {
        throw new app_error_util_1.AppError(400, `Kỳ công tháng ${thang}/${nam} chưa được khởi tạo. Vui lòng liên hệ bộ phận HR.`);
    }
    // 5. Kiểm tra trùng lặp UNIQUE(maNV, ngayLamViec) -> throw 409
    const existingRecord = await prisma_1.prisma.chamCong.findFirst({
        where: {
            maNV: userId,
            ngayLamViec: ngayLamViecDate,
        },
    });
    if (existingRecord) {
        throw new app_error_util_1.AppError(409, 'Bạn đã thực hiện check-in ngày hôm nay rồi.');
    }
    // Đánh dấu đi muộn theo cấu hình hệ thống.
    const policy = await getAttendancePolicy();
    const lateThresholdDate = createVnDateTime(dateStr, policy.start);
    lateThresholdDate.setMinutes(lateThresholdDate.getMinutes() + policy.lateMinutes);
    const lateThreshold = lateThresholdDate;
    const isDiMuon = now.getTime() > lateThreshold.getTime();
    // 7. Lưu bản ghi ChamCong khớp với các cột trên ERD
    const created = await prisma_1.prisma.chamCong.create({
        data: {
            maChamCong: generateMaChamCong(),
            maNV: userId,
            maKiCong: kiCong.maKiCong,
            ngayLamViec: ngayLamViecDate,
            checkinTime: now,
            khoangCachCheckIn: distance,
            trangThaiCheckIn: isValidLocation ? 'HOP_LE' : 'SAI_VI_TRI',
            trangThai: isValidLocation ? 'HOP_LE' : 'SAI_VI_TRI',
            isDiMuon,
            ghiChu: isValidLocation ? null : `Sai vị trí: khoảng cách ${Math.round(distance)}m.`,
        },
    });
    return toAttendanceResponse(created);
};
exports.checkIn = checkIn;
const checkOut = async (userId, coords) => {
    const office = await getOfficeConfig();
    if (coords.accuracy > office.maxAccuracy) {
        throw new app_error_util_1.AppError(422, `Sai số GPS quá lớn (${coords.accuracy}m > ${office.maxAccuracy}m). Vui lòng thử lại.`);
    }
    const now = new Date();
    const { dateStr } = getVnDateParts(now);
    const ngayLamViecDate = new Date(`${dateStr}T00:00:00.000Z`);
    // 2. Kiểm tra đã có check-in trong ngày chưa; nếu chưa throw 400
    const record = await prisma_1.prisma.chamCong.findFirst({
        where: {
            maNV: userId,
            ngayLamViec: ngayLamViecDate,
        },
    });
    if (!record) {
        throw new app_error_util_1.AppError(400, 'Bạn chưa thực hiện check-in hôm nay nên không thể check-out.');
    }
    if (record.checkOutTime) {
        throw new app_error_util_1.AppError(409, 'Bạn đã hoàn tất check-out hôm nay rồi.');
    }
    // Tính khoảng cách Haversine check-out.
    const distance = (0, exports.calculateHaversineDistance)(coords.latitude, coords.longitude, office.lat, office.lng);
    const isValidLocation = isInsideOffice(distance, coords.accuracy, office);
    // Kẹp khung giờ hành chính theo systemConfig.
    const policy = await getAttendancePolicy();
    const shiftStart = createVnDateTime(dateStr, policy.start);
    const shiftEnd = createVnDateTime(dateStr, policy.end);
    const lunchStart = createVnDateTime(dateStr, '12:00:00');
    const lunchEnd = createVnDateTime(dateStr, '13:00:00');
    if (!record.checkinTime) {
        throw new app_error_util_1.AppError(400, 'Bản ghi hôm nay chưa có giờ vào ca (check-in). Vui lòng gửi đơn giải trình.');
    }
    const checkInTime = new Date(record.checkinTime);
    const gioVaoMs = Math.max(checkInTime.getTime(), shiftStart.getTime());
    const gioRaMs = Math.min(now.getTime(), shiftEnd.getTime());
    // 5. Khấu trừ phần thời gian giao với khung nghỉ trưa (12:00 - 13:00)
    const rawDurationMs = Math.max(0, gioRaMs - gioVaoMs);
    const lunchOverlapMs = Math.max(0, Math.min(gioRaMs, lunchEnd.getTime()) - Math.max(gioVaoMs, lunchStart.getTime()));
    const netWorkHours = Math.max(0, (rawDurationMs - lunchOverlapMs) / (1000 * 60 * 60));
    const soGioLamViec = Math.round(netWorkHours * 100) / 100;
    // 6. Đánh cờ isVeSom nếu GioRa < 17:00:00
    const isVeSom = gioRaMs < shiftEnd.getTime();
    // 7. Quy đổi ngày công chuẩn
    let soCong = 0.0;
    if (soGioLamViec >= 7.75) {
        soCong = 1.0;
    }
    else if (soGioLamViec >= 4.0) {
        soCong = 0.5;
    }
    const approvedOtRequests = await prisma_1.prisma.don.findMany({
        where: {
            maNV: userId,
            loai: 'LAM_THEM_GIO_OT',
            trangThai: 'DA_DUYET',
            ngayBatDau: { lte: ngayLamViecDate },
            ngayKetThuc: { gte: ngayLamViecDate },
        },
        select: { soGioOT: true },
    });
    const otRegistered = approvedOtRequests.reduce((sum, request) => sum + Number(request.soGioOT), 0);
    const otActual = Math.max(0, (now.getTime() - shiftEnd.getTime()) / 3_600_000);
    const ot = Math.round(Math.min(otActual, otRegistered) * 100) / 100;
    const finalStatus = isValidLocation ? 'HOP_LE' : 'SAI_VI_TRI';
    // Cập nhật bản ghi ChamCong (atomic guard checkOutTime: null)
    const updateResult = await prisma_1.prisma.chamCong.updateMany({
        where: {
            maChamCong: record.maChamCong,
            checkOutTime: null,
        },
        data: {
            checkOutTime: now,
            khoangCachCheckOut: distance,
            trangThaiCheckOut: finalStatus,
            soGioLamViec,
            soCong: isValidLocation ? soCong : 0,
            ot: isValidLocation ? ot : 0,
            isVeSom,
            trangThai: finalStatus,
            ghiChu: isValidLocation ? record.ghiChu : `Sai vị trí: khoảng cách ${Math.round(distance)}m.`,
        },
    });
    if (updateResult.count === 0) {
        throw new app_error_util_1.AppError(409, 'Bạn đã check-out cho ca làm việc hôm nay rồi.');
    }
    const updated = await prisma_1.prisma.chamCong.findUniqueOrThrow({
        where: { maChamCong: record.maChamCong },
    });
    return toAttendanceResponse(updated);
};
exports.checkOut = checkOut;
const getTodayAttendance = async (userId) => {
    const { dateStr } = getVnDateParts();
    const ngayLamViecDate = new Date(`${dateStr}T00:00:00.000Z`);
    const record = await prisma_1.prisma.chamCong.findFirst({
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
exports.getTodayAttendance = getTodayAttendance;
const getMyTimesheet = async (userId, params) => {
    const { thang, nam } = params;
    const { dateStr: todayStr } = getVnDateParts();
    const startDate = new Date(Date.UTC(nam, thang - 1, 1));
    const endDate = new Date(Date.UTC(nam, thang, 0, 23, 59, 59, 999));
    const records = await prisma_1.prisma.chamCong.findMany({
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
    const danhSachChiTiet = records.map((rec) => {
        const mapped = toAttendanceResponse(rec);
        tongCongThucTe += mapped.soCong ?? 0;
        if (mapped.isDiMuon)
            soLanDiMuon += 1;
        if (mapped.isVeSom)
            soLanVeSom += 1;
        const isPastDay = mapped.ngayLamViec < todayStr;
        const isMissingCheckout = isPastDay && mapped.trangThaiCheckIn === 'HOP_LE' && !mapped.checkOutTime;
        const isInvalidStatus = mapped.trangThaiCheckIn === 'CONG_LOI' ||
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
exports.getMyTimesheet = getMyTimesheet;
const createAttendancePeriod = async (thang, nam, soCongChuan = 22) => {
    const existing = await prisma_1.prisma.kiCong.findFirst({
        where: { thang, nam },
    });
    if (existing) {
        throw new app_error_util_1.AppError(409, `Kỳ công tháng ${thang}/${nam} đã tồn tại.`);
    }
    const maKiCong = `${nam}-${String(thang).padStart(2, '0')}`;
    const ngayBatDau = new Date(Date.UTC(nam, thang - 1, 1));
    const ngayKetThuc = new Date(Date.UTC(nam, thang, 0));
    return prisma_1.prisma.kiCong.create({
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
exports.createAttendancePeriod = createAttendancePeriod;
const isWeekday = (date) => {
    const day = date.getUTCDay();
    return day !== 0 && day !== 6;
};
/** Tạo các bản ghi vắng/nghỉ phép còn thiếu cho ngày đã qua trong một kỳ mở. */
const reconcileAttendancePeriod = async (thang, nam) => {
    const kiCong = await prisma_1.prisma.kiCong.findUnique({
        where: { thang_nam: { thang, nam } },
    });
    if (!kiCong || kiCong.trangThai !== 'MO')
        return 0;
    const today = getVnDateParts();
    const start = new Date(Date.UTC(nam, thang - 1, 1));
    const configuredEnd = new Date(Date.UTC(nam, thang, 0));
    const todayDate = new Date(Date.UTC(today.nam, today.thang - 1, Number(today.dateStr.slice(8, 10))));
    const end = configuredEnd < todayDate ? configuredEnd : todayDate;
    if (start > end)
        return 0;
    const employees = await prisma_1.prisma.nhanVien.findMany({
        where: { trangThai: 'DANG_LAM_VIEC' },
        select: { maNV: true },
    });
    if (employees.length === 0)
        return 0;
    const approvedLeaves = await prisma_1.prisma.don.findMany({
        where: {
            trangThai: 'DA_DUYET',
            loai: { in: ['NGHI_PHEP_NAM', 'NGHI_OM'] },
            ngayBatDau: { lte: end },
            ngayKetThuc: { gte: start },
        },
        select: { maNV: true, ngayBatDau: true, ngayKetThuc: true, buoiNghi: true },
    });
    const rows = [];
    for (const employee of employees) {
        for (const cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
            if (!isWeekday(cursor))
                continue;
            const day = new Date(cursor);
            const leave = approvedLeaves
                .filter((item) => item.maNV === employee.maNV && item.ngayBatDau <= day && item.ngayKetThuc >= day)
                .sort((a, b) => Number(b.buoiNghi === 'CA_NGAY') - Number(a.buoiNghi === 'CA_NGAY'))[0];
            rows.push({
                maChamCong: generateMaChamCong(),
                maNV: employee.maNV,
                maKiCong: kiCong.maKiCong,
                ngayLamViec: day,
                soCong: leave?.buoiNghi === 'CA_NGAY' ? 1 : leave ? 0.5 : 0,
                trangThai: leave ? 'NGHI_CO_PHEP' : 'VANG_KHONG_PHEP',
                ghiChu: leave ? 'Đối soát từ đơn nghỉ đã duyệt.' : 'Đối soát: không có dữ liệu chấm công hoặc đơn nghỉ.',
            });
        }
    }
    if (rows.length === 0)
        return 0;
    const result = await prisma_1.prisma.chamCong.createMany({ data: rows, skipDuplicates: true });
    return result.count;
};
exports.reconcileAttendancePeriod = reconcileAttendancePeriod;
const getCompanyAttendanceLogs = async (params) => {
    const maKiCong = `${params.nam}-${String(params.thang).padStart(2, '0')}`;
    const logs = await prisma_1.prisma.chamCong.findMany({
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
        return (0, exports.mapAttendanceLogForClient)(log, log.nhanVien?.ten ?? log.maNV, log.nhanVien?.phongBan?.tenPB ?? '—');
    });
    const searchLower = params.search.trim().toLowerCase();
    const filtered = mapped.filter((item) => {
        if (params.onlyErrors && item.status !== 'error')
            return false;
        if (params.department !== 'all' && item.department !== params.department)
            return false;
        if (params.status !== 'all' && item.status !== params.status)
            return false;
        if (searchLower) {
            return (item.employeeName.toLowerCase().includes(searchLower) ||
                item.employeeCode.toLowerCase().includes(searchLower));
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
exports.getCompanyAttendanceLogs = getCompanyAttendanceLogs;
const adjustAttendanceLog = async (maChamCong, payload) => {
    const existing = await prisma_1.prisma.chamCong.findUnique({
        where: { maChamCong },
        include: { kiCong: true, nhanVien: { include: { phongBan: true } } },
    });
    if (!existing) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy bản ghi chấm công.');
    }
    if (existing.kiCong.trangThai !== 'MO') {
        throw new app_error_util_1.AppError(400, 'Kỳ công đã chốt, không thể chỉnh sửa.');
    }
    const dateStr = existing.ngayLamViec.toISOString().slice(0, 10);
    const parseTime = (hhmm) => {
        if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm))
            return undefined;
        return new Date(`${dateStr}T${hhmm}:00.000Z`);
    };
    const nextCheckIn = parseTime(payload.checkIn) ?? existing.checkinTime;
    const nextCheckOut = parseTime(payload.checkOut) ?? existing.checkOutTime;
    let soGioLamViec = Number(existing.soGioLamViec ?? 0);
    if (nextCheckIn && nextCheckOut && nextCheckOut > nextCheckIn) {
        soGioLamViec = Math.round(((nextCheckOut.getTime() - nextCheckIn.getTime()) / 3600000) * 100) / 100;
    }
    const updated = await prisma_1.prisma.chamCong.update({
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
    return (0, exports.mapAttendanceLogForClient)(updated, existing.nhanVien?.ten ?? updated.maNV, existing.nhanVien?.phongBan?.tenPB ?? '—');
};
exports.adjustAttendanceLog = adjustAttendanceLog;
const getCompanyTimesheet = async (params) => {
    const maKiCong = `${params.nam}-${String(params.thang).padStart(2, '0')}`;
    const kiCong = await prisma_1.prisma.kiCong.findUnique({ where: { maKiCong } });
    if (kiCong?.trangThai === 'MO') {
        await (0, exports.reconcileAttendancePeriod)(params.thang, params.nam);
    }
    const employees = await prisma_1.prisma.nhanVien.findMany({
        where: { trangThai: 'DANG_LAM_VIEC' },
        include: { phongBan: true },
        orderBy: { maNV: 'asc' },
    });
    const logs = await prisma_1.prisma.chamCong.findMany({
        where: { maKiCong },
    });
    const daysInMonth = new Date(params.nam, params.thang, 0).getDate();
    const logsByEmp = new Map();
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
        const days = {};
        let totalWorkDays = 0;
        let totalOtHours = 0;
        for (let day = 1; day <= daysInMonth; day += 1) {
            days[day] = {
                day,
                status: 'empty',
                daySymbol: '—',
                hoursText: '—',
                checkIn: '—',
                checkOut: '—',
            };
        }
        for (const l of empLogs) {
            const day = l.ngayLamViec.getUTCDate();
            const isError = ['CONG_LOI', 'SAI_VI_TRI', 'VANG_KHONG_PHEP'].includes(l.trangThai);
            if (isError)
                unresolvedErrorCount += 1;
            const workDay = Number(l.soCong ?? 0);
            const otHours = Number(l.ot ?? 0);
            totalWorkDays += workDay;
            totalOtHours += otHours;
            const status = isError
                ? 'error'
                : l.trangThai === 'NGHI_CO_PHEP'
                    ? 'leave'
                    : l.isDiMuon
                        ? 'late'
                        : 'full';
            const checkIn = l.checkinTime ? l.checkinTime.toISOString().slice(11, 16) : '—';
            const checkOut = l.checkOutTime ? l.checkOutTime.toISOString().slice(11, 16) : '—';
            days[day] = {
                id: l.maChamCong,
                day,
                status,
                daySymbol: status === 'error' ? 'X' : status === 'leave' ? 'P' : status === 'late' ? 'L' : workDay > 0 ? '1' : '—',
                hoursText: Number(l.soGioLamViec ?? 0) > 0 ? `${Number(l.soGioLamViec).toFixed(2).replace(/\.00$/, '')}h` : '—',
                checkIn,
                checkOut,
            };
        }
        return {
            employeeId: emp.maNV,
            employeeCode: emp.maNV,
            employeeName: emp.ten,
            department: emp.phongBan?.tenPB ?? '—',
            days,
            totalDays: totalWorkDays,
            totalHoursLabel: `${empLogs.reduce((sum, log) => sum + Number(log.soGioLamViec ?? 0), 0).toFixed(2).replace(/\.00$/, '')}h`,
            otLabel: `${totalOtHours}h`,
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
exports.getCompanyTimesheet = getCompanyTimesheet;
