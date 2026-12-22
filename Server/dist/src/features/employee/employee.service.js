"use strict";
/**
 * @file employee.service.ts
 * @description Tầng nghiệp vụ quản lý hồ sơ nhân sự, tiếp nhận nhân sự qua Transaction và phân quyền dữ liệu
 * @module features/employee/service
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateEmployee = exports.updateMyProfile = exports.createEmployee = exports.getEmployeeById = exports.getAllEmployees = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const crypto_1 = __importDefault(require("crypto"));
const prisma_1 = __importDefault(require("../../config/prisma"));
const app_error_util_1 = require("../../utils/app-error.util");
const mailer_util_1 = require("../../utils/mailer.util");
const BCRYPT_SALT_ROUNDS = 10;
const TEMP_PASSWORD_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
const generateTemporaryPassword = (length = 16) => {
    let password = '';
    for (let index = 0; index < length; index += 1) {
        password += TEMP_PASSWORD_ALPHABET[crypto_1.default.randomInt(TEMP_PASSWORD_ALPHABET.length)];
    }
    return password;
};
const mapToEmployeeResponse = (record) => ({
    maNV: record.maNV,
    ten: record.ten,
    mail: record.mail,
    cccd: record.cccd,
    soDienThoai: record.soDienThoai,
    diaChi: record.diaChi,
    gioiTinh: record.gioiTinh,
    ngaySinh: record.ngaySinh instanceof Date ? record.ngaySinh.toISOString() : record.ngaySinh,
    ngayVaoLam: record.ngayVaoLam instanceof Date ? record.ngayVaoLam.toISOString() : record.ngayVaoLam,
    soPhepNamConLai: Number(record.soPhepNamConLai),
    soNguoiPhuThuoc: record.soNguoiPhuThuoc,
    maPB: record.maPB,
    tenPB: record.phongBan?.tenPB,
    chucVu: record.chucVu,
    trangThai: record.trangThai,
    roles: record.vaiTro ? [record.vaiTro] : [],
    hopDongs: Array.isArray(record.hopDongs)
        ? record.hopDongs.map((contract) => ({
            maHopDong: contract.maHopDong,
            loai: contract.loai,
            ngayBatDau: contract.ngayBatDau instanceof Date ? contract.ngayBatDau.toISOString().slice(0, 10) : contract.ngayBatDau,
            ngayKetThuc: contract.ngayKetThuc instanceof Date ? contract.ngayKetThuc.toISOString().slice(0, 10) : contract.ngayKetThuc ?? null,
            luongCoBan: Number(contract.luongCoBan),
            phuCap: Number(contract.phuCap ?? 0),
            trangThai: contract.trangThai,
        }))
        : undefined,
});
const getAllEmployees = async (queryParams, currentUser) => {
    const page = queryParams.page ?? 1;
    const limit = queryParams.limit ?? 10;
    const skip = (page - 1) * limit;
    const where = {};
    // HR/ADMIN xem tất cả; MANAGER tự động chèn where.maPB = currentUser.maPB
    const isHrOrAdmin = currentUser.roles.includes('HR') || currentUser.roles.includes('ADMIN');
    if (!isHrOrAdmin && currentUser.roles.includes('MANAGER')) {
        where.maPB = currentUser.maPB;
    }
    else if (queryParams.maPB) {
        where.maPB = queryParams.maPB;
    }
    // Lọc theo trangThai
    if (queryParams.trangThai) {
        where.trangThai = queryParams.trangThai;
    }
    // Lọc theo keyword
    if (queryParams.keyword) {
        where.OR = [
            { maNV: { contains: queryParams.keyword, mode: 'insensitive' } },
            { ten: { contains: queryParams.keyword, mode: 'insensitive' } },
            { mail: { contains: queryParams.keyword, mode: 'insensitive' } },
            { soDienThoai: { contains: queryParams.keyword, mode: 'insensitive' } },
        ];
    }
    const [records, total] = await Promise.all([
        prisma_1.default.nhanVien.findMany({
            where,
            skip,
            take: limit,
            include: {
                phongBan: { select: { tenPB: true } },
            },
            orderBy: { ngayVaoLam: 'desc' },
        }),
        prisma_1.default.nhanVien.count({ where }),
    ]);
    return {
        employees: records.map(mapToEmployeeResponse),
        pagination: {
            page,
            limit,
            totalRecords: total,
            totalPages: Math.ceil(total / limit),
        },
    };
};
exports.getAllEmployees = getAllEmployees;
const getEmployeeById = async (maNV, currentUser) => {
    const employee = await prisma_1.default.nhanVien.findUnique({
        where: { maNV },
        include: {
            phongBan: { select: { tenPB: true } },
            hopDongs: {
                orderBy: { ngayBatDau: 'desc' },
                select: {
                    maHopDong: true,
                    loai: true,
                    ngayBatDau: true,
                    ngayKetThuc: true,
                    luongCoBan: true,
                    phuCap: true,
                    trangThai: true,
                },
            },
        },
    });
    if (!employee) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy hồ sơ nhân viên');
    }
    // Kiểm tra quyền xem (BOLA)
    const isHrOrAdmin = currentUser.roles.includes('HR') || currentUser.roles.includes('ADMIN');
    const isManagerOfSameDept = currentUser.roles.includes('MANAGER') && employee.maPB === currentUser.maPB;
    const isOwner = employee.maNV === currentUser.sub;
    if (!isHrOrAdmin && !isManagerOfSameDept && !isOwner) {
        throw new app_error_util_1.AppError(403, 'Bạn không có quyền xem hồ sơ nhân viên này');
    }
    return mapToEmployeeResponse(employee);
};
exports.getEmployeeById = getEmployeeById;
const createEmployee = async (employeeData, currentUser) => {
    const vaiTro = employeeData.roles?.[0] ?? 'EMPLOYEE';
    if (!currentUser.roles.includes('ADMIN') && ['ADMIN', 'ACCOUNTANT', 'HR'].includes(vaiTro)) {
        throw new app_error_util_1.AppError(403, 'HR không được tạo tài khoản với vai trò đặc quyền');
    }
    const temporaryPassword = generateTemporaryPassword();
    const hashedPassword = await bcrypt_1.default.hash(temporaryPassword, BCRYPT_SALT_ROUNDS);
    const createdEmployee = await prisma_1.default.$transaction(async (tx) => {
        // 1. Kiểm tra trùng lặp
        const existingEmployee = await tx.nhanVien.findFirst({
            where: {
                OR: [
                    { maNV: employeeData.maNV },
                    { cccd: employeeData.cccd },
                    { mail: employeeData.mail },
                ],
            },
        });
        if (existingEmployee) {
            throw new app_error_util_1.AppError(409, 'Mã nhân viên, CCCD hoặc Email đã tồn tại trong hệ thống');
        }
        const phongBan = await tx.phongBan.findUnique({
            where: { maPB: employeeData.maPB },
        });
        if (!phongBan) {
            throw new app_error_util_1.AppError(404, 'Không tìm thấy phòng ban');
        }
        // 2. Tạo NhanVien
        const nhanVien = await tx.nhanVien.create({
            data: {
                maNV: employeeData.maNV,
                ten: employeeData.ten,
                cccd: employeeData.cccd,
                mail: employeeData.mail,
                vaiTro,
                diaChi: employeeData.diaChi,
                gioiTinh: employeeData.gioiTinh,
                ngaySinh: new Date(employeeData.ngaySinh),
                soDienThoai: employeeData.soDienThoai,
                ngayVaoLam: new Date(employeeData.ngayVaoLam),
                soPhepNamConLai: employeeData.soPhepNamConLai ?? 12,
                soNguoiPhuThuoc: employeeData.soNguoiPhuThuoc ?? 0,
                maPB: employeeData.maPB,
            },
        });
        // 3. Tạo TaiKhoan Bcrypt
        await tx.taiKhoan.create({
            data: {
                maNV: nhanVien.maNV,
                password: hashedPassword,
            },
        });
        return tx.nhanVien.findUniqueOrThrow({
            where: { maNV: nhanVien.maNV },
            include: {
                phongBan: { select: { tenPB: true } },
            },
        });
    });
    let emailDeliveryStatus = 'SENT';
    try {
        await (0, mailer_util_1.sendWelcomeAccountEmail)(employeeData.mail, employeeData.ten, employeeData.maNV, temporaryPassword);
    }
    catch (error) {
        emailDeliveryStatus = 'PENDING_RETRY';
        console.error('[MAILER] Không thể gửi email chào mừng; cần gửi lại mật khẩu tạm thời.', error instanceof app_error_util_1.AppError ? error.message : error);
    }
    return { ...mapToEmployeeResponse(createdEmployee), emailDeliveryStatus };
};
exports.createEmployee = createEmployee;
const updateMyProfile = async (userId, sanitizedData) => {
    const account = await prisma_1.default.taiKhoan.findUnique({
        where: { maNV: userId },
        select: { maNV: true },
    });
    if (!account) {
        throw new app_error_util_1.AppError(404, 'Không tìm thấy tài khoản nhân viên');
    }
    // Cập nhật các trường Whitelist vào bảng NhanVien
    const updatedEmployee = await prisma_1.default.nhanVien.update({
        where: { maNV: account.maNV },
        data: {
            ...(sanitizedData.soDienThoai !== undefined && { soDienThoai: sanitizedData.soDienThoai }),
            ...(sanitizedData.diaChi !== undefined && { diaChi: sanitizedData.diaChi }),
            ...(sanitizedData.anhDaiDien !== undefined && { anhDaiDien: sanitizedData.anhDaiDien }),
        },
        include: {
            phongBan: { select: { tenPB: true } },
        },
    });
    return mapToEmployeeResponse(updatedEmployee);
};
exports.updateMyProfile = updateMyProfile;
const updateEmployee = async (maNV, employeeData, currentUser) => {
    const existing = await prisma_1.default.nhanVien.findUnique({
        where: { maNV },
        include: { taiKhoan: true },
    });
    if (!existing)
        throw new app_error_util_1.AppError(404, 'Không tìm thấy hồ sơ nhân viên');
    const isAdmin = currentUser.roles.includes('ADMIN');
    const isHr = currentUser.roles.includes('HR');
    if (isHr && !isAdmin && ['ADMIN', 'ACCOUNTANT', 'HR'].includes(employeeData.vaiTro ?? existing.vaiTro)) {
        throw new app_error_util_1.AppError(403, 'HR không được gán hoặc chỉnh sửa vai trò đặc quyền của tài khoản này');
    }
    if (isHr && !isAdmin && ['ADMIN', 'ACCOUNTANT'].includes(existing.vaiTro)) {
        throw new app_error_util_1.AppError(403, 'HR không được chỉnh sửa tài khoản ADMIN hoặc ACCOUNTANT');
    }
    if (employeeData.maPB !== undefined) {
        const department = await prisma_1.default.phongBan.findUnique({ where: { maPB: employeeData.maPB } });
        if (!department)
            throw new app_error_util_1.AppError(404, `Không tìm thấy phòng ban '${employeeData.maPB}'`);
    }
    if (employeeData.mail !== undefined || employeeData.cccd !== undefined) {
        const duplicate = await prisma_1.default.nhanVien.findFirst({
            where: {
                maNV: { not: maNV },
                OR: [
                    ...(employeeData.mail !== undefined ? [{ mail: employeeData.mail }] : []),
                    ...(employeeData.cccd !== undefined ? [{ cccd: employeeData.cccd }] : []),
                ],
            },
            select: { mail: true, cccd: true },
        });
        if (duplicate)
            throw new app_error_util_1.AppError(409, 'Email hoặc CCCD đã được sử dụng bởi nhân viên khác');
    }
    const updated = await prisma_1.default.$transaction(async (tx) => {
        const nextStatus = employeeData.trangThai ?? existing.trangThai;
        const updatedEmployee = await tx.nhanVien.update({
            where: { maNV },
            data: {
                ...(employeeData.ten !== undefined && { ten: employeeData.ten }),
                ...(employeeData.cccd !== undefined && { cccd: employeeData.cccd }),
                ...(employeeData.mail !== undefined && { mail: employeeData.mail }),
                ...(employeeData.diaChi !== undefined && { diaChi: employeeData.diaChi }),
                ...(employeeData.gioiTinh !== undefined && { gioiTinh: employeeData.gioiTinh }),
                ...(employeeData.ngaySinh !== undefined && { ngaySinh: new Date(employeeData.ngaySinh) }),
                ...(employeeData.soDienThoai !== undefined && { soDienThoai: employeeData.soDienThoai }),
                ...(employeeData.ngayVaoLam !== undefined && { ngayVaoLam: new Date(employeeData.ngayVaoLam) }),
                ...(employeeData.chucVu !== undefined && { chucVu: employeeData.chucVu }),
                ...(employeeData.maPB !== undefined && { maPB: employeeData.maPB }),
                ...(employeeData.vaiTro !== undefined && { vaiTro: employeeData.vaiTro }),
                ...(employeeData.trangThai !== undefined && { trangThai: nextStatus }),
            },
            include: { phongBan: { select: { tenPB: true } }, hopDongs: true },
        });
        if (existing.taiKhoan && nextStatus === 'DA_NGHI_VIEC') {
            await tx.taiKhoan.update({
                where: { maNV },
                data: { trangThai: 'BI_KHOA', tokenVersion: { increment: 1 } },
            });
        }
        else if (existing.taiKhoan && existing.trangThai === 'DA_NGHI_VIEC' && nextStatus === 'DANG_LAM_VIEC') {
            await tx.taiKhoan.update({
                where: { maNV },
                data: { trangThai: 'HOAT_DONG', soLanDangNhapSai: 0, tokenVersion: { increment: 1 } },
            });
        }
        return updatedEmployee;
    });
    return mapToEmployeeResponse(updated);
};
exports.updateEmployee = updateEmployee;
