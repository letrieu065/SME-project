/**
 * @file department.service.ts
 * @description Tầng nghiệp vụ quản lý phòng ban và bổ nhiệm trưởng phòng
 * @module features/department/service
 */

import {
  CreateDepartmentDto,
  UpdateDepartmentDto,
  DepartmentResponse,
} from './department.types';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';

const toDepartmentResponse = (record: any): DepartmentResponse => ({
  maPB: record.maPB,
  tenPB: record.tenPB,
  truongPhongMaNV: record.truongPhongMaNV ?? null,
  tenTruongPhong: record.truongPhong?.ten ?? null,
  moTa: record.moTa ?? null,
  soNhanVien: record._count?.nhanViens ?? 0,
});

export const getAllDepartments = async (query?: { page?: unknown; limit?: unknown }): Promise<DepartmentResponse[]> => {
  const page = Math.max(1, Number(query?.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query?.limit) || 50));
  const skip = (page - 1) * limit;

  const departments = await prisma.phongBan.findMany({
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

export const createDepartment = async (
  departmentData: CreateDepartmentDto
): Promise<DepartmentResponse> => {
  // 1. Kiểm tra tính duy nhất của maPB
  const existingDept = await prisma.phongBan.findUnique({
    where: { maPB: departmentData.maPB },
  });

  if (existingDept) {
    throw new AppError(409, `Mã phòng ban '${departmentData.maPB}' đã tồn tại.`);
  }

  // 2. Nếu có chỉ định trưởng phòng, kiểm tra tính hợp lệ của nhân viên đó
  let targetManager: { maNV: string; vaiTro: string } | null = null;

  if (departmentData.truongPhongMaNV) {
    const nhanVien = await prisma.nhanVien.findUnique({
      where: { maNV: departmentData.truongPhongMaNV },
      include: { phongBanQuanLy: true },
    });

    if (!nhanVien) {
      throw new AppError(
        404,
        `Không tìm thấy nhân viên có mã '${departmentData.truongPhongMaNV}'.`
      );
    }

    if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
      throw new AppError(
        400,
        'Không thể bổ nhiệm nhân viên đã nghỉ việc làm trưởng phòng.'
      );
    }

    if (nhanVien.phongBanQuanLy) {
      throw new AppError(
        409,
        `Nhân viên '${nhanVien.ten}' hiện đang là trưởng phòng của phòng '${nhanVien.phongBanQuanLy.tenPB}'.`
      );
    }

    targetManager = { maNV: nhanVien.maNV, vaiTro: nhanVien.vaiTro };
  }

  // 3. Tạo phòng ban và cập nhật vai trò MANAGER trong cùng một transaction
  const created = await prisma.$transaction(async (tx) => {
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

export const updateDepartment = async (
  maPB: string,
  updateData: UpdateDepartmentDto
): Promise<DepartmentResponse> => {
  const existingDept = await prisma.phongBan.findUnique({
    where: { maPB },
  });

  if (!existingDept) {
    throw new AppError(404, `Không tìm thấy phòng ban '${maPB}'.`);
  }

  const isChangingManager =
    updateData.truongPhongMaNV !== undefined &&
    updateData.truongPhongMaNV !== existingDept.truongPhongMaNV;

  let newManager: { maNV: string; vaiTro: string } | null = null;

  if (isChangingManager && updateData.truongPhongMaNV) {
    const nhanVien = await prisma.nhanVien.findUnique({
      where: { maNV: updateData.truongPhongMaNV },
      include: { phongBanQuanLy: true },
    });

    if (!nhanVien) {
      throw new AppError(
        404,
        `Không tìm thấy nhân viên có mã '${updateData.truongPhongMaNV}'.`
      );
    }

    if (nhanVien.trangThai === 'DA_NGHI_VIEC') {
      throw new AppError(
        400,
        'Không thể bổ nhiệm nhân viên đã nghỉ việc làm trưởng phòng.'
      );
    }

    if (nhanVien.phongBanQuanLy && nhanVien.phongBanQuanLy.maPB !== maPB) {
      throw new AppError(
        409,
        `Nhân viên '${nhanVien.ten}' hiện đang quản lý phòng '${nhanVien.phongBanQuanLy.tenPB}'.`
      );
    }

    newManager = { maNV: nhanVien.maNV, vaiTro: nhanVien.vaiTro };
  }

  const updated = await prisma.$transaction(async (tx) => {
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

export const deleteDepartment = async (maPB: string): Promise<{ message: string }> => {
  // 1. Kiểm tra tồn tại và đếm số lượng nhân viên hiện tại trong phòng ban
  const department = await prisma.phongBan.findUnique({
    where: { maPB },
    include: {
      _count: {
        select: { nhanViens: true },
      },
    },
  });

  if (!department) {
    throw new AppError(404, `Không tìm thấy phòng ban '${maPB}'.`);
  }

  // 2. Còn nhân viên -> throw 409 Conflict (đồng thời tránh lỗi khóa ngoại onDelete: Restrict)
  if (department._count.nhanViens > 0) {
    throw new AppError(
      409,
      `Không thể xóa phòng ban '${department.tenPB}' vì vẫn còn ${department._count.nhanViens} nhân viên trực thuộc.`
    );
  }

  // 3. Xóa phòng ban
  await prisma.phongBan.delete({
    where: { maPB },
  });

  return {
    message: 'Xóa phòng ban thành công.',
  };
};