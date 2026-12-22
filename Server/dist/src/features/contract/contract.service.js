"use strict";
/**
 * @file contract.service.ts
 * @description Tầng nghiệp vụ quản lý hợp đồng lao động và mức lương cơ bản
 * @module features/contract/service
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateContract = exports.createContract = exports.getAllContracts = void 0;
const prisma_1 = require("../../config/prisma");
const app_error_util_1 = require("../../utils/app-error.util");
const toDateOnly = (dateStr) => new Date(`${dateStr}T00:00:00.000Z`);
const formatDateOnly = (date) => date.toISOString().split('T')[0];
const toContractResponse = (record) => ({
    maHopDong: record.maHopDong,
    maNV: record.maNV,
    tenNV: record.nhanVien?.ten,
    loai: record.loai,
    ngayBatDau: formatDateOnly(record.ngayBatDau),
    ngayKetThuc: record.ngayKetThuc ? formatDateOnly(record.ngayKetThuc) : null,
    luongCoBan: Number(record.luongCoBan),
    phuCap: Number(record.phuCap ?? 0),
});
const getAllContracts = async (query, currentUser) => {
    const isPrivileged = currentUser.roles.includes('HR') || currentUser.roles.includes('ADMIN');
    const whereClause = {};
    if (isPrivileged) {
        // HR/ADMIN được phép xem toàn bộ hoặc lọc theo maNV truyền từ query
        if (typeof query?.maNV === 'string' && query.maNV.trim()) {
            whereClause.maNV = query.maNV.trim();
        }
    }
    else {
        // Nhân viên thường bắt buộc khóa cứng theo `sub` trong JWT (chống BOLA)
        whereClause.maNV = currentUser.sub;
    }
    if (typeof query?.loai === 'string' && query.loai.trim()) {
        whereClause.loai = query.loai.trim();
    }
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query?.limit) || 50));
    const skip = (page - 1) * limit;
    const contracts = await prisma_1.prisma.hopDong.findMany({
        where: whereClause,
        include: {
            nhanVien: {
                select: { ten: true },
            },
        },
        orderBy: {
            ngayBatDau: 'desc',
        },
        skip,
        take: limit,
    });
    return contracts.map(toContractResponse);
};
exports.getAllContracts = getAllContracts;
const createContract = async (contractData) => {
    if (contractData.luongCoBan <= 0) {
        throw new app_error_util_1.AppError(400, 'Lương cơ bản phải lớn hơn 0');
    }
    return prisma_1.prisma.$transaction(async (tx) => {
        const existingContract = await tx.hopDong.findUnique({
            where: { maHopDong: contractData.maHopDong },
        });
        if (existingContract) {
            throw new app_error_util_1.AppError(409, `Mã hợp đồng '${contractData.maHopDong}' đã tồn tại.`);
        }
        const nhanVien = await tx.nhanVien.findUnique({
            where: { maNV: contractData.maNV },
        });
        if (!nhanVien) {
            throw new app_error_util_1.AppError(404, `Không tìm thấy nhân viên có mã '${contractData.maNV}'.`);
        }
        if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
            throw new app_error_util_1.AppError(409, `Nhân viên '${contractData.maNV}' đã nghỉ việc, không thể tạo hợp đồng mới.`);
        }
        const activeContract = await tx.hopDong.findFirst({
            where: { maNV: contractData.maNV, trangThai: 'HIEU_LUC' },
        });
        if (activeContract) {
            throw new app_error_util_1.AppError(409, `Nhân viên '${contractData.maNV}' đang có hợp đồng hiệu lực (${activeContract.maHopDong}).`);
        }
        const created = await tx.hopDong.create({
            data: {
                maHopDong: contractData.maHopDong,
                maNV: contractData.maNV,
                loai: contractData.loai,
                ngayBatDau: toDateOnly(contractData.ngayBatDau),
                ngayKetThuc: contractData.ngayKetThuc ? toDateOnly(contractData.ngayKetThuc) : null,
                luongCoBan: contractData.luongCoBan,
                phuCap: contractData.phuCap ?? 0,
            },
            include: {
                nhanVien: {
                    select: { ten: true },
                },
            },
        });
        return toContractResponse(created);
    });
};
exports.createContract = createContract;
const updateContract = async (contractId, updateData) => {
    if (updateData.luongCoBan !== undefined && updateData.luongCoBan <= 0) {
        throw new app_error_util_1.AppError(400, 'Lương cơ bản phải lớn hơn 0');
    }
    // 1. Kiểm tra hợp đồng có tồn tại không
    const existingContract = await prisma_1.prisma.hopDong.findUnique({
        where: { maHopDong: contractId },
    });
    if (!existingContract) {
        throw new app_error_util_1.AppError(404, `Không tìm thấy hợp đồng '${contractId}'.`);
    }
    // 2. Đối chiếu ngày kết thúc mới với ngày bắt đầu hiện tại của hợp đồng
    if (updateData.ngayKetThuc) {
        const newEndDate = toDateOnly(updateData.ngayKetThuc);
        if (newEndDate < existingContract.ngayBatDau) {
            throw new app_error_util_1.AppError(400, 'Ngày kết thúc không được nhỏ hơn ngày bắt đầu hợp đồng.');
        }
    }
    // 3. Cập nhật các trường được gửi lên
    const updated = await prisma_1.prisma.hopDong.update({
        where: { maHopDong: contractId },
        data: {
            ...(updateData.loai !== undefined && { loai: updateData.loai }),
            ...(updateData.ngayKetThuc !== undefined && {
                ngayKetThuc: toDateOnly(updateData.ngayKetThuc),
            }),
            ...(updateData.luongCoBan !== undefined && { luongCoBan: updateData.luongCoBan }),
            ...(updateData.phuCap !== undefined && { phuCap: updateData.phuCap }),
        },
        include: {
            nhanVien: {
                select: { ten: true },
            },
        },
    });
    return toContractResponse(updated);
};
exports.updateContract = updateContract;
