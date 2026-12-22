"use strict";
/**
 * @file department.service.ts
 * @description Tầng nghiệp vụ quản lý phòng ban và bổ nhiệm trưởng phòng
 * @module features/department/service
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDepartment = exports.updateDepartment = exports.createDepartment = exports.getAllDepartments = void 0;
const prisma_1 = require("../../config/prisma");
const app_error_util_1 = require("../../utils/app-error.util");
const toDepartmentResponse = (record) => ({
    maPB: record.maPB,
    tenPB: record.tenPB,
    truongPhongMaNV: record.truongPhongMaNV ?? null,
    tenTruongPhong: record.truongPhong?.ten ?? null,
    moTa: record.moTa ?? null,
    soNhanVien: record._count?.nhanViens ?? 0,
});
const getAllDepartments = async (query) => {
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query?.limit) || 50));
    const skip = (page - 1) * limit;
    const departments = await prisma_1.prisma.phongBan.findMany({
        include: {
            truongPhong: {
                select: { ten: true },
            },
            _count: {
                select: { nhanViens: true },
            },
        },
        orderBy: {
            maPB: 'asc',
        },
        skip,
        take: limit,
    });
    return departments.map(toDepartmentResponse);
};
exports.getAllDepartments = getAllDepartments;
const createDepartment = async (departmentData) => {
    // 1. Kiểm tra tính duy nhất của maPB
    const existingDept = await prisma_1.prisma.phongBan.findUnique({
        where: { maPB: departmentData.maPB },
    });
    if (existingDept) {
        throw new app_error_util_1.AppError(409, `Mã phòng ban '${departmentData.maPB}' đã tồn tại.`);
    }
    // 2. Nếu có chỉ định trưởng phòng, kiểm tra tính hợp lệ của nhân viên đó
    let targetManager = null;
    if (departmentData.truongPhongMaNV) {
        const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
            where: { maNV: departmentData.truongPhongMaNV },
            include: { phongBanQuanLy: true },
        });
        if (!nhanVien) {
            throw new app_error_util_1.AppError(404, `Không tìm thấy nhân viên có mã '${departmentData.truongPhongMaNV}'.`);
        }
        if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
            throw new app_error_util_1.AppError(400, 'Không thể bổ nhiệm nhân viên đã nghỉ việc làm trưởng phòng.');
        }
        if (nhanVien.phongBanQuanLy) {
            throw new app_error_util_1.AppError(409, `Nhân viên '${nhanVien.ten}' hiện đang là trưởng phòng của phòng '${nhanVien.phongBanQuanLy.tenPB}'.`);
        }
        targetManager = { maNV: nhanVien.maNV, vaiTro: nhanVien.vaiTro };
    }
    // 3. Tạo phòng ban và cập nhật vai trò MANAGER trong cùng một transaction
    const created = await prisma_1.prisma.$transaction(async (tx) => {
        const newDept = await tx.phongBan.create({
            data: {
                maPB: departmentData.maPB,
                tenPB: departmentData.tenPB,
                truongPhongMaNV: departmentData.truongPhongMaNV ?? null,
                moTa: departmentData.moTa ?? null,
            },
        });
        if (targetManager) {
            await tx.nhanVien.update({
                where: { maNV: targetManager.maNV },
                data: {
                    maPB: newDept.maPB,
                    // Chỉ nâng lên MANAGER nếu đang là EMPLOYEE (giữ nguyên nếu đang là ADMIN/HR)
                    ...(targetManager.vaiTro === 'EMPLOYEE' && { vaiTro: 'MANAGER' }),
                },
            });
        }
        return tx.phongBan.findUnique({
            where: { maPB: newDept.maPB },
            include: {
                truongPhong: { select: { ten: true } },
                _count: { select: { nhanViens: true } },
            },
        });
    });
    return toDepartmentResponse(created);
};
exports.createDepartment = createDepartment;
const updateDepartment = async (maPB, updateData) => {
    const existingDept = await prisma_1.prisma.phongBan.findUnique({
        where: { maPB },
    });
    if (!existingDept) {
        throw new app_error_util_1.AppError(404, `Không tìm thấy phòng ban '${maPB}'.`);
    }
    const isChangingManager = updateData.truongPhongMaNV !== undefined &&
        updateData.truongPhongMaNV !== existingDept.truongPhongMaNV;
    let newManager = null;
    if (isChangingManager && updateData.truongPhongMaNV) {
        const nhanVien = await prisma_1.prisma.nhanVien.findUnique({
            where: { maNV: updateData.truongPhongMaNV },
            include: { phongBanQuanLy: true },
        });
        if (!nhanVien) {
            throw new app_error_util_1.AppError(404, `Không tìm thấy nhân viên có mã '${updateData.truongPhongMaNV}'.`);
        }
        if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
            throw new app_error_util_1.AppError(400, 'Không thể bổ nhiệm nhân viên đã nghỉ việc làm trưởng phòng.');
        }
        if (nhanVien.phongBanQuanLy && nhanVien.phongBanQuanLy.maPB !== maPB) {
            throw new app_error_util_1.AppError(409, `Nhân viên '${nhanVien.ten}' hiện đang quản lý phòng '${nhanVien.phongBanQuanLy.tenPB}'.`);
        }
        newManager = { maNV: nhanVien.maNV, vaiTro: nhanVien.vaiTro };
    }
    const updated = await prisma_1.prisma.$transaction(async (tx) => {
        // 1. Nếu thay đổi trưởng phòng, hạ vai trò của trưởng phòng cũ (nếu đang là MANAGER)
        if (isChangingManager && existingDept.truongPhongMaNV) {
            const oldManager = await tx.nhanVien.findUnique({
                where: { maNV: existingDept.truongPhongMaNV },
            });
            if (oldManager && oldManager.vaiTro === 'MANAGER') {
                await tx.nhanVien.update({
                    where: { maNV: oldManager.maNV },
                    data: { vaiTro: 'EMPLOYEE' },
                });
            }
        }
        // 2. Cập nhật thông tin phòng ban
        await tx.phongBan.update({
            where: { maPB },
            data: {
                ...(updateData.tenPB !== undefined && { tenPB: updateData.tenPB }),
                ...(updateData.truongPhongMaNV !== undefined && {
                    truongPhongMaNV: updateData.truongPhongMaNV,
                }),
                ...(updateData.moTa !== undefined && { moTa: updateData.moTa }),
            },
        });
        // 3. Bổ nhiệm trưởng phòng mới (gắn vào phòng ban & nâng lên MANAGER)
        if (newManager) {
            await tx.nhanVien.update({
                where: { maNV: newManager.maNV },
                data: {
                    maPB,
                    ...(newManager.vaiTro === 'EMPLOYEE' && { vaiTro: 'MANAGER' }),
                },
            });
        }
        return tx.phongBan.findUnique({
            where: { maPB },
            include: {
                truongPhong: { select: { ten: true } },
                _count: { select: { nhanViens: true } },
            },
        });
    });
    return toDepartmentResponse(updated);
};
exports.updateDepartment = updateDepartment;
const deleteDepartment = async (maPB) => {
    // 1. Kiểm tra tồn tại và đếm số lượng nhân viên hiện tại trong phòng ban
    const department = await prisma_1.prisma.phongBan.findUnique({
        where: { maPB },
        include: {
            _count: {
                select: { nhanViens: true },
            },
        },
    });
    if (!department) {
        throw new app_error_util_1.AppError(404, `Không tìm thấy phòng ban '${maPB}'.`);
    }
    // 2. Còn nhân viên -> throw 409 Conflict (đồng thời tránh lỗi khóa ngoại onDelete: Restrict)
    if (department._count.nhanViens > 0) {
        throw new app_error_util_1.AppError(409, `Không thể xóa phòng ban '${department.tenPB}' vì vẫn còn ${department._count.nhanViens} nhân viên trực thuộc.`);
    }
    // 3. Xóa phòng ban
    await prisma_1.prisma.phongBan.delete({
        where: { maPB },
    });
    return {
        message: 'Xóa phòng ban thành công.',
    };
};
exports.deleteDepartment = deleteDepartment;
