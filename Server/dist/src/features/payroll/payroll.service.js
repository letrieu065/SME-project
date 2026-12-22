"use strict";
/**
 * @file payroll.service.ts
 * @description Tầng nghiệp vụ Đối soát công (Thuật toán 1), Đóng băng kỳ công và Tính lương lũy tiến theo Luật Thuế 2026 (Thuật toán 2)
 * @module features/payroll/service
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishPayrollPeriod = exports.getPayrollPeriod = exports.getPayrollPeriods = exports.getMyPayrollPeriods = exports.normalizeKiLuong = exports.getMyPayslip = exports.calculatePayroll = exports.freezeAttendancePeriod = exports.auditAttendancePreview = exports.assertPublishablePayrollStatuses = exports.calculatePayrollAmounts = exports.roundMoney = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const client_1 = require("@prisma/client/runtime/client");
const app_error_util_1 = require("../../utils/app-error.util");
const systemConfig_service_1 = require("../system-config/systemConfig.service");
const ERROR_ATTENDANCE_STATUSES = new Set(['CONG_LOI', 'SAI_VI_TRI', 'VANG_KHONG_PHEP']);
const getAttendanceErrorMessage = (status, note) => {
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
const calculateProgressiveTax2026 = (taxableIncome) => {
    if (taxableIncome <= 0)
        return 0;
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
        if (taxableIncome <= prevLimit)
            break;
        const taxableInBracket = Math.min(taxableIncome, bracket.limit) - prevLimit;
        tax += taxableInBracket * bracket.rate;
        prevLimit = bracket.limit;
    }
    return tax;
};
const roundDecimal = (value) => value.toDecimalPlaces(2);
const roundMoney = (value) => roundDecimal(new client_1.Decimal(value)).toNumber();
exports.roundMoney = roundMoney;
const calculatePayrollAmounts = (input, config) => {
    if (!Number.isFinite(input.congChuan) || input.congChuan <= 0) {
        throw new app_error_util_1.AppError(500, 'Số công chuẩn phải lớn hơn 0 để tính lương');
    }
    if (!Number.isFinite(config.tyLeBaoHiemBatBuoc) || config.tyLeBaoHiemBatBuoc < 0 || config.tyLeBaoHiemBatBuoc > 1) {
        throw new app_error_util_1.AppError(500, 'Cấu hình tỷ lệ bảo hiểm không hợp lệ');
    }
    if (!Number.isFinite(config.mucGiamTruBanThan) || config.mucGiamTruBanThan < 0 ||
        !Number.isFinite(config.mucGiamTruPhuThuoc) || config.mucGiamTruPhuThuoc < 0 ||
        !Number.isFinite(config.heSoLuongOT) || config.heSoLuongOT <= 0) {
        throw new app_error_util_1.AppError(500, 'Cấu hình tính lương không hợp lệ');
    }
    const luongCoBan = new client_1.Decimal(input.luongCoBan);
    const luongThoiGian = roundDecimal(luongCoBan.div(input.congChuan).mul(input.tongSoCong));
    const luongOT = roundDecimal(luongCoBan.div(new client_1.Decimal(input.congChuan).mul(8)).mul(config.heSoLuongOT).mul(input.tongGioOT));
    const tongThuNhapGross = roundDecimal(luongThoiGian.plus(input.phuCap).plus(luongOT));
    const baoHiem = roundDecimal(luongCoBan.mul(config.tyLeBaoHiemBatBuoc));
    const giamTruGiaCanh = roundDecimal(new client_1.Decimal(config.mucGiamTruBanThan).plus(new client_1.Decimal(input.soNguoiPhuThuoc).mul(config.mucGiamTruPhuThuoc)));
    const taxableBeforeFloor = tongThuNhapGross.minus(baoHiem).minus(giamTruGiaCanh);
    const thuNhapTinhThue = roundDecimal(taxableBeforeFloor.lt(0) ? new client_1.Decimal(0) : taxableBeforeFloor);
    const thue = roundDecimal(new client_1.Decimal(calculateProgressiveTax2026(thuNhapTinhThue.toNumber())));
    const netBeforeFloor = tongThuNhapGross.minus(baoHiem).minus(thue);
    const luongThucNhan = roundDecimal(netBeforeFloor.lt(0) ? new client_1.Decimal(0) : netBeforeFloor);
    return {
        luongThoiGian: luongThoiGian.toNumber(),
        luongOT: luongOT.toNumber(),
        tongThuNhapGross: tongThuNhapGross.toNumber(),
        baoHiem: baoHiem.toNumber(),
        giamTruGiaCanh: giamTruGiaCanh.toNumber(),
        thuNhapTinhThue: thuNhapTinhThue.toNumber(),
        thue: thue.toNumber(),
        luongThucNhan: luongThucNhan.toNumber(),
    };
};
exports.calculatePayrollAmounts = calculatePayrollAmounts;
const assertPublishablePayrollStatuses = (rows) => {
    if (rows.some((row) => row.trangThai === 'DA_CHI_TRA')) {
        throw new app_error_util_1.AppError(409, 'Kỳ lương đã có bản ghi đã chi trả, không thể công bố lại');
    }
    if (rows.some((row) => row.trangThai === 'DA_DUYET')) {
        throw new app_error_util_1.AppError(409, 'Kỳ lương đã được duyệt, không thể công bố lại');
    }
    if (rows.some((row) => row.trangThai !== 'NHAP')) {
        throw new app_error_util_1.AppError(409, 'Kỳ lương chỉ được chuyển từ NHAP sang DA_DUYET');
    }
};
exports.assertPublishablePayrollStatuses = assertPublishablePayrollStatuses;
const auditAttendancePreview = async (period) => {
    const kiCong = await prisma_1.default.kiCong.findUnique({
        where: {
            thang_nam: {
                thang: period.thang,
                nam: period.nam,
            },
        },
    });
    if (!kiCong) {
        throw new app_error_util_1.AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
    }
    const [records, approvedRequests] = await Promise.all([
        prisma_1.default.chamCong.findMany({
            where: { maKiCong: kiCong.maKiCong },
            include: {
                nhanVien: {
                    select: { maNV: true, ten: true },
                },
            },
            orderBy: [{ maNV: 'asc' }, { ngayLamViec: 'asc' }],
        }),
        prisma_1.default.don.findMany({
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
    const employeeSet = new Set();
    const danhSachCanhBao = [];
    let soBanGhiHopLe = 0;
    let soBanGhiLoi = 0;
    for (const record of records) {
        employeeSet.add(record.maNV);
        if (!ERROR_ATTENDANCE_STATUSES.has(record.trangThai)) {
            soBanGhiHopLe += 1;
            continue;
        }
        const recordTime = record.ngayLamViec.getTime();
        const hasApprovedRequest = approvedRequests.some((don) => don.maNV === record.maNV &&
            (don.maChamCong === record.maChamCong ||
                (don.ngayBatDau.getTime() <= recordTime && don.ngayKetThuc.getTime() >= recordTime)));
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
exports.auditAttendancePreview = auditAttendancePreview;
const freezeAttendancePeriod = async (period, nguoiChotMaNV) => {
    return prisma_1.default.$transaction(async (tx) => {
        await tx.$queryRaw `SELECT ma_ki_cong FROM ki_cong WHERE thang = ${period.thang} AND nam = ${period.nam} FOR UPDATE`;
        const kiCong = await tx.kiCong.findUnique({
            where: {
                thang_nam: {
                    thang: period.thang,
                    nam: period.nam,
                },
            },
        });
        if (!kiCong) {
            throw new app_error_util_1.AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
        }
        if (kiCong.trangThai === 'DA_KHOA') {
            throw new app_error_util_1.AppError(409, `Kỳ công ${kiCong.maKiCong} đã được đóng băng trước đó`);
        }
        const pendingRequestsCount = await tx.don.count({
            where: {
                trangThai: 'CHO_DUYET',
                ngayBatDau: { lte: kiCong.ngayKetThuc },
                ngayKetThuc: { gte: kiCong.ngayBatDau },
            },
        });
        if (pendingRequestsCount > 0) {
            throw new app_error_util_1.AppError(409, `Còn ${pendingRequestsCount} đơn từ đang chờ duyệt trong kỳ công, không thể đóng băng`);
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
            throw new app_error_util_1.AppError(409, `Kỳ công ${kiCong.maKiCong} đã được đóng băng trước đó`);
        }
        return {
            message: `Đã đóng băng kỳ công ${kiCong.maKiCong} thành công`,
        };
    });
};
exports.freezeAttendancePeriod = freezeAttendancePeriod;
const calculatePayroll = async (period, nguoiTinhMaNV) => {
    return prisma_1.default.$transaction(async (tx) => {
        // Khóa dòng kỳ công để chống race condition khi tính lương đồng thời
        await tx.$queryRaw `SELECT ma_ki_cong FROM ki_cong WHERE thang = ${period.thang} AND nam = ${period.nam} FOR UPDATE`;
        const kiCong = await tx.kiCong.findUnique({
            where: {
                thang_nam: {
                    thang: period.thang,
                    nam: period.nam,
                },
            },
        });
        if (!kiCong) {
            throw new app_error_util_1.AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
        }
        if (kiCong.trangThai !== 'DA_KHOA') {
            throw new app_error_util_1.AppError(409, 'Kỳ công chưa được đóng băng (DA_KHOA). Vui lòng chốt công trước khi tính lương');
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
            throw new app_error_util_1.AppError(409, 'Kỳ lương đã có bản ghi được duyệt hoặc chi trả, không thể tính lại');
        }
        const sysConfig = await (0, systemConfig_service_1.getSystemConfigs)();
        const congChuan = Number(kiCong.soCongChuan);
        if (!Number.isFinite(congChuan) || congChuan <= 0) {
            throw new app_error_util_1.AppError(500, 'Kỳ công có số công chuẩn không hợp lệ');
        }
        const employees = await tx.nhanVien.findMany({
            where: {
                trangThai: 'DANG_LAM_VIEC',
                hopDongs: {
                    some: {
                        trangThai: 'HIEU_LUC',
                        ngayBatDau: { lte: kiCong.ngayKetThuc },
                        OR: [
                            { ngayKetThuc: null },
                            { ngayKetThuc: { gte: kiCong.ngayBatDau } },
                        ],
                    },
                },
            },
            include: {
                hopDongs: {
                    where: {
                        trangThai: 'HIEU_LUC',
                        ngayBatDau: { lte: kiCong.ngayKetThuc },
                        OR: [
                            { ngayKetThuc: null },
                            { ngayKetThuc: { gte: kiCong.ngayBatDau } },
                        ],
                    },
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
            if (emp.hopDongs.length > 1) {
                throw new app_error_util_1.AppError(409, `Nhân viên ${emp.maNV} có nhiều hợp đồng giao nhau trong kỳ lương`);
            }
            const hopDong = emp.hopDongs[0];
            const tongSoCong = emp.chamCongs.reduce((sum, cc) => sum + Number(cc.soCong), 0);
            const tongGioOT = emp.chamCongs.reduce((sum, cc) => sum + Number(cc.ot), 0);
            const luongCoBan = Number(hopDong.luongCoBan);
            const phuCap = Number(hopDong.phuCap);
            const amounts = (0, exports.calculatePayrollAmounts)({
                luongCoBan,
                phuCap,
                congChuan,
                tongSoCong,
                tongGioOT,
                soNguoiPhuThuoc: emp.soNguoiPhuThuoc,
            }, {
                tyLeBaoHiemBatBuoc: Number(sysConfig.tyLeBaoHiemBatBuoc),
                mucGiamTruBanThan: Number(sysConfig.mucGiamTruBanThan),
                mucGiamTruPhuThuoc: Number(sysConfig.mucGiamTruPhuThuoc),
                heSoLuongOT: Number(sysConfig.heSoLuongOT),
            });
            tongQuyLuongGross += amounts.tongThuNhapGross;
            tongBaoHiem += amounts.baoHiem;
            tongThueTNCN += amounts.thue;
            tongLuongThucChiNet += amounts.luongThucNhan;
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
                ...amounts,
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
exports.calculatePayroll = calculatePayroll;
const getMyPayslip = async (userId, kiLuong) => {
    const normalizedKiLuong = (0, exports.normalizeKiLuong)(kiLuong).kiLuong;
    const payslip = await prisma_1.default.luong.findUnique({
        where: {
            maNV_kiLuong: {
                maNV: userId,
                kiLuong: normalizedKiLuong,
            },
            trangThai: { in: ['DA_DUYET', 'DA_CHI_TRA'] },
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
        throw new app_error_util_1.AppError(404, `Không tìm thấy phiếu lương của bạn trong kỳ ${kiLuong}`);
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
exports.getMyPayslip = getMyPayslip;
const normalizeKiLuong = (periodKey) => {
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(periodKey.trim());
    if (!match) {
        throw new app_error_util_1.AppError(400, 'Kỳ lương phải đúng định dạng YYYY-MM');
    }
    const nam = Number(match[1]);
    const thang = Number(match[2]);
    return { kiLuong: `${nam}-${match[2]}`, thang, nam };
};
exports.normalizeKiLuong = normalizeKiLuong;
const getMyPayrollPeriods = async (maNV) => {
    const periods = await prisma_1.default.kiCong.findMany({
        orderBy: [{ nam: 'desc' }, { thang: 'desc' }],
        select: {
            maKiCong: true,
            thang: true,
            nam: true,
            trangThai: true,
            luongs: {
                where: { maNV },
                select: { trangThai: true },
            },
        },
    });
    return periods.map((period) => {
        const payrollStatuses = period.luongs.map((row) => row.trangThai);
        const payrollStatus = payrollStatuses.includes('DA_CHI_TRA') || payrollStatuses.includes('DA_DUYET')
            ? 'published'
            : payrollStatuses.length > 0
                ? 'pending_approval'
                : 'uncalculated';
        return {
            key: period.maKiCong,
            label: `Tháng ${period.thang}/${period.nam}`,
            attendanceStatus: period.trangThai,
            payrollStatus,
        };
    });
};
exports.getMyPayrollPeriods = getMyPayrollPeriods;
const getPayrollPeriods = async () => {
    const periods = await prisma_1.default.kiCong.findMany({
        orderBy: [{ nam: 'desc' }, { thang: 'desc' }],
        select: {
            maKiCong: true,
            thang: true,
            nam: true,
            trangThai: true,
            luongs: { select: { trangThai: true } },
        },
    });
    return periods.map((period) => {
        const payrollStatuses = period.luongs.map((row) => row.trangThai);
        const payrollStatus = payrollStatuses.includes('DA_CHI_TRA')
            ? 'published'
            : payrollStatuses.includes('DA_DUYET')
                ? 'locked'
                : payrollStatuses.length > 0
                    ? 'pending_approval'
                    : 'uncalculated';
        return {
            key: period.maKiCong,
            label: `Tháng ${period.thang}/${period.nam}`,
            attendanceStatus: period.trangThai,
            payrollStatus,
        };
    });
};
exports.getPayrollPeriods = getPayrollPeriods;
const getPayrollPeriod = async (periodKey, filters) => {
    const { kiLuong, thang, nam } = (0, exports.normalizeKiLuong)(periodKey);
    const records = await prisma_1.default.luong.findMany({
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
        if (dept !== 'all' && deptName !== dept)
            return false;
        if (searchLower) {
            return (r.maNV.toLowerCase().includes(searchLower) ||
                (r.nhanVien?.ten ?? '').toLowerCase().includes(searchLower));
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
    const hasDraft = records.some((r) => r.trangThai === 'NHAP');
    const hasPublished = records.length > 0 && records.every((r) => r.trangThai === 'DA_DUYET' || r.trangThai === 'DA_CHI_TRA');
    const status = records.length === 0
        ? 'uncalculated'
        : hasDraft
            ? 'pending_approval'
            : hasPublished
                ? 'published'
                : 'pending_approval';
    const statusLabel = status === 'uncalculated'
        ? 'Chưa tính lương'
        : status === 'published'
            ? 'Đã duyệt'
            : 'Chờ duyệt';
    return {
        periodKey,
        monthLabel: `Tháng ${thang}/${nam}`,
        year: nam,
        status,
        statusLabel,
        statusNote: records.length > 0
            ? `Đã tải ${records.length} bản ghi lương từ hệ thống.`
            : 'Chưa có dữ liệu tính lương cho kỳ này.',
        warningCount: 0,
        warningMessage: '',
        rows,
    };
};
exports.getPayrollPeriod = getPayrollPeriod;
const publishPayrollPeriod = async (periodKey, nguoiDuyetMaNV) => {
    const { kiLuong } = (0, exports.normalizeKiLuong)(periodKey);
    await prisma_1.default.$transaction(async (tx) => {
        await tx.$queryRaw `SELECT ma_ki_cong FROM ki_cong WHERE ma_ki_cong = ${kiLuong} FOR UPDATE`;
        const kiCong = await tx.kiCong.findUnique({
            where: { maKiCong: kiLuong },
            select: { trangThai: true },
        });
        if (!kiCong) {
            throw new app_error_util_1.AppError(404, `Không tìm thấy kỳ công ${kiLuong}`);
        }
        if (kiCong.trangThai !== 'DA_KHOA') {
            throw new app_error_util_1.AppError(409, `Kỳ công ${kiLuong} chưa được khóa, không thể duyệt bảng lương`);
        }
        await tx.$queryRaw `SELECT ma_nv FROM luong WHERE ki_luong = ${kiLuong} FOR UPDATE`;
        const rows = await tx.luong.findMany({
            where: { kiLuong },
            select: { maNV: true, trangThai: true },
        });
        if (rows.length === 0) {
            throw new app_error_util_1.AppError(400, 'Chưa có dữ liệu tính lương để công bố.');
        }
        // ACCOUNTANT được phát hành toàn bộ kỳ lương, kể cả khi có bản ghi lương của chính mình.
        (0, exports.assertPublishablePayrollStatuses)(rows);
        const result = await tx.luong.updateMany({
            where: { kiLuong, trangThai: 'NHAP' },
            data: {
                trangThai: 'DA_DUYET',
                nguoiDuyetMaNV,
                ngayDuyet: new Date(),
            },
        });
        if (result.count !== rows.length) {
            throw new app_error_util_1.AppError(409, 'Trạng thái bảng lương đã thay đổi, vui lòng thử lại');
        }
    });
    return (0, exports.getPayrollPeriod)(periodKey);
};
exports.publishPayrollPeriod = publishPayrollPeriod;
