/**
 * @file request.service.ts
 * @description Tầng nghiệp vụ Động cơ Quản lý Đơn từ, Định tuyến phân cấp và Giao dịch trừ phép
 * @module features/request/service
 */

import crypto from 'crypto';
import prisma from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import { CreateRequestDto, ReviewRequestDto, RequestResponse } from './request.types';
import { JwtUserPayload, LeaveShift, UploadedFile } from '../../types';

const generateMaDon = (): string => {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `DON${timePart}${randomPart}`;
};

const toDateOnly = (dateStr: string): Date => new Date(`${dateStr}T00:00:00.000Z`);

const calculateLeaveDays = (startDate: Date, endDate: Date, buoiNghi: LeaveShift): number => {
  const diffDays = Math.floor((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  if (buoiNghi === 'BUOI_SANG' || buoiNghi === 'BUOI_CHIEU') {
    return diffDays * 0.5;
  }
  return diffDays;
};

const toRequestResponse = (record: any): RequestResponse => ({
  maDon: record.maDon,
  maNV: record.maNV,
  tenNV: record.nhanVien?.ten,
  maPB: record.nhanVien?.maPB,
  loai: record.loai,
  ngayBatDau: record.ngayBatDau instanceof Date ? record.ngayBatDau.toISOString().split('T')[0] : String(record.ngayBatDau),
  ngayKetThuc: record.ngayKetThuc instanceof Date ? record.ngayKetThuc.toISOString().split('T')[0] : String(record.ngayKetThuc),
  buoiNghi: record.buoiNghi,
  soNgayNghi: Number(record.soNgayNghi),
  soGioOT: Number(record.soGioOT),
  lyDo: record.lyDo,
  anhMinhChung: record.anhMinhChung ?? null,
  trangThai: record.trangThai,
  nguoiDuyetMaNV: record.maNguoiDuyet ?? null,
  lyDoTuChoi: record.lyDoTuChoi ?? null,
  ngayGui: record.ngayGui instanceof Date ? record.ngayGui.toISOString() : String(record.ngayGui),
  ngayDuyet: record.ngayDuyet ? (record.ngayDuyet instanceof Date ? record.ngayDuyet.toISOString() : String(record.ngayDuyet)) : null,
});

export const createRequest = async (
  userId: string,
  requestData: CreateRequestDto,
  file?: UploadedFile
): Promise<RequestResponse> => {
  const nhanVien = await prisma.nhanVien.findUnique({
    where: { maNV: userId },
  });

  if (!nhanVien) {
    throw new AppError(404, 'Không tìm thấy thông tin nhân viên');
  }

  const startDate = toDateOnly(requestData.ngayBatDau);
  const endDate = toDateOnly(requestData.ngayKetThuc);
  const buoiNghi: LeaveShift = requestData.buoiNghi ?? 'CA_NGAY';

  const isLeaveType = requestData.loai === 'NGHI_PHEP_NAM' || requestData.loai === 'NGHI_OM';
  const soNgayNghi = isLeaveType ? calculateLeaveDays(startDate, endDate, buoiNghi) : 0;

  if (requestData.loai === 'NGHI_PHEP_NAM') {
    if (Number(nhanVien.soPhepNamConLai) < soNgayNghi) {
      throw new AppError(422, 'Số phép năm còn lại không đủ để thực hiện yêu cầu này');
    }

    const diffHours = (startDate.getTime() - Date.now()) / (1000 * 60 * 60);
    if (!requestData.isEmergency && diffHours < 72) {
      throw new AppError(422, 'Đơn nghỉ phép năm phải được gửi trước ít nhất 3 ngày (trừ trường hợp khẩn cấp)');
    }
    if (requestData.isEmergency && diffHours < -24) {
      throw new AppError(422, 'Đơn nghỉ khẩn cấp chỉ được phép nộp bù trong vòng 24 giờ');
    }
  }

  const anhMinhChung = file ? (file.path ?? file.filename ?? file.originalname) : null;

  const created = await prisma.don.create({
    data: {
      maDon: generateMaDon(),
      maNV: userId,
      loai: requestData.loai,
      ngayBatDau: startDate,
      ngayKetThuc: endDate,
      buoiNghi,
      soNgayNghi,
      soGioOT: requestData.soGioOT ?? 0,
      lyDo: requestData.lyDo,
      anhMinhChung,
      trangThai: 'CHO_DUYET',
    },
    include: {
      nhanVien: {
        select: { ten: true, maPB: true },
      },
    },
  });

  return toRequestResponse(created);
};

export const getPendingRequests = async (
  currentUser: JwtUserPayload,
  query: any
): Promise<RequestResponse[]> => {
  const where: Record<string, any> = {
    trangThai: 'CHO_DUYET',
    maNV: { not: currentUser.sub },
  };

  if (typeof query?.loai === 'string' && query.loai.trim().length > 0) {
    where.loai = query.loai.trim();
  }

  const isDirectorOrAdmin =
    currentUser.roles.includes('DIRECTOR') || currentUser.roles.includes('ADMIN');
  const isHr = currentUser.roles.includes('HR');
  const isManager = currentUser.roles.includes('MANAGER');

  if (isDirectorOrAdmin) {
    where.nhanVien = {
      vaiTro: { in: ['MANAGER', 'HR'] },
    };
  } else if (isHr) {
    where.nhanVien = {
      vaiTro: 'EMPLOYEE',
    };
  } else if (isManager) {
    where.nhanVien = {
      maPB: currentUser.maPB,
      vaiTro: 'EMPLOYEE',
    };
  } else {
    return [];
  }

  const requests = await prisma.don.findMany({
    where,
    include: {
      nhanVien: {
        select: { ten: true, maPB: true },
      },
    },
    orderBy: { ngayGui: 'desc' },
  });

  return requests.map(toRequestResponse);
};

export const reviewRequest = async (
  requestId: string,
  currentUser: JwtUserPayload,
  reviewData: ReviewRequestDto
): Promise<RequestResponse> => {
  const updated = await prisma.$transaction(async (tx) => {
    const don = await tx.don.findUnique({
      where: { maDon: requestId },
      include: {
        nhanVien: {
          select: {
            maNV: true,
            ten: true,
            maPB: true,
            vaiTro: true,
            soPhepNamConLai: true,
          },
        },
      },
    });

    if (!don) {
      throw new AppError(404, 'Không tìm thấy đơn từ');
    }

    if (don.trangThai !== 'CHO_DUYET') {
      throw new AppError(409, 'Đơn từ này đã được xử lý trước đó');
    }

    if (don.maNV === currentUser.sub) {
      throw new AppError(403, 'Bạn không thể tự phê duyệt đơn của chính mình');
    }

    const isPrivileged =
      currentUser.roles.includes('DIRECTOR') ||
      currentUser.roles.includes('ADMIN') ||
      currentUser.roles.includes('HR');
    const isManagerOfDept =
      currentUser.roles.includes('MANAGER') &&
      don.nhanVien.maPB === currentUser.maPB &&
      don.nhanVien.vaiTro === 'EMPLOYEE';

    if (!isPrivileged && !isManagerOfDept) {
      throw new AppError(403, 'Bạn không có quyền phê duyệt đơn từ này');
    }

    if (reviewData.action === 'REJECT') {
      return tx.don.update({
        where: { maDon: requestId },
        data: {
          trangThai: 'TU_CHOI',
          maNguoiDuyet: currentUser.sub,
          lyDoTuChoi: reviewData.lyDoTuChoi,
          ngayDuyet: new Date(),
        },
        include: {
          nhanVien: { select: { ten: true, maPB: true } },
        },
      });
    }

    if (don.loai === 'NGHI_PHEP_NAM') {
      if (Number(don.nhanVien.soPhepNamConLai) < Number(don.soNgayNghi)) {
        throw new AppError(422, 'Nhân viên không đủ số phép năm còn lại');
      }

      await tx.nhanVien.update({
        where: { maNV: don.maNV },
        data: {
          soPhepNamConLai: {
            decrement: don.soNgayNghi,
          },
        },
      });
    }

    if (don.loai === 'GIAI_TRINH_QUEN_CHAM_CONG') {
      if (don.maChamCong) {
        await tx.chamCong.update({
          where: { maChamCong: don.maChamCong },
          data: {
            trangThai: 'HOP_LE',
            soCong: 1.0,
          },
        });
      } else {
        await tx.chamCong.updateMany({
          where: {
            maNV: don.maNV,
            ngayLamViec: {
              gte: don.ngayBatDau,
              lte: don.ngayKetThuc,
            },
            trangThai: {
              in: ['CONG_LOI', 'SAI_VI_TRI', 'VANG_KHONG_PHEP'],
            },
          },
          data: {
            trangThai: 'HOP_LE',
            soCong: 1.0,
          },
        });
      }
    }

    return tx.don.update({
      where: { maDon: requestId },
      data: {
        trangThai: 'DA_DUYET',
        maNguoiDuyet: currentUser.sub,
        ngayDuyet: new Date(),
      },
      include: {
        nhanVien: { select: { ten: true, maPB: true } },
      },
    });
  });

  return toRequestResponse(updated);
};
