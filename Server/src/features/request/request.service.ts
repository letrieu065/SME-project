/**
 * @file request.service.ts
 * @description Tầng nghiệp vụ Động cơ Quản lý Đơn từ, Định tuyến phân cấp và Giao dịch trừ phép
 * @module features/request/service
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import prisma from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import { CreateRequestDto, ReviewRequestDto, RequestResponse } from './request.types';
import { JwtUserPayload, LeaveShift, Role, UploadedFile } from '../../types';

const generateMaDon = (): string => {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `DON${timePart}${randomPart}`;
};

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const saveProofFile = async (file: UploadedFile): Promise<string> => {
  const ext = MIME_TO_EXT[file.mimetype] ?? '.bin';
  const fileName = `req-${crypto.randomUUID()}${ext}`;
  const uploadDir = path.join(process.cwd(), 'uploads', 'requests');
  await fs.promises.mkdir(uploadDir, { recursive: true });
  const targetPath = path.join(uploadDir, fileName);
  if (file.buffer) {
    await fs.promises.writeFile(targetPath, file.buffer);
  }
  return `uploads/requests/${fileName}`.slice(0, 255);
};

const toDateOnly = (dateStr: string): Date => new Date(`${dateStr}T00:00:00.000Z`);

const calculateLeaveDays = (startDate: Date, endDate: Date, buoiNghi: LeaveShift): number => {
  const diffDays = Math.floor((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  if (buoiNghi === 'BUOI_SANG' || buoiNghi === 'BUOI_CHIEU') {
    return diffDays * 0.5;
  }
  return diffDays;
};

export const canReviewRequest = (
  currentUser: Pick<JwtUserPayload, 'roles' | 'maPB'>,
  requestOwner: { vaiTro: Role; maPB: string | null },
): boolean => {
  if (currentUser.roles.includes('ADMIN')) {
    return requestOwner.vaiTro === 'MANAGER' || requestOwner.vaiTro === 'HR';
  }
  if (currentUser.roles.includes('HR')) {
    return requestOwner.vaiTro === 'EMPLOYEE';
  }
  return currentUser.roles.includes('MANAGER') &&
    requestOwner.vaiTro === 'EMPLOYEE' &&
    requestOwner.maPB === currentUser.maPB;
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
  maChamCong: record.maChamCong ?? null,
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

  // Kiểm tra mọi kỳ công giao với [startDate, endDate] không bị khóa
  const reqPeriods: Array<{ thang: number; nam: number }> = [];
  const pCursor = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1));
  const pEnd = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), 1));
  while (pCursor <= pEnd) {
    reqPeriods.push({ thang: pCursor.getUTCMonth() + 1, nam: pCursor.getUTCFullYear() });
    pCursor.setUTCMonth(pCursor.getUTCMonth() + 1);
  }
  if (reqPeriods.length > 0) {
    const locked = await prisma.kiCong.findFirst({
      where: { OR: reqPeriods, trangThai: 'DA_KHOA' },
    });
    if (locked) {
      throw new AppError(409, `Kỳ công tháng ${locked.thang}/${locked.nam} đã bị khóa, không thể tạo đơn.`);
    }
  }

  const isLeaveType = requestData.loai === 'NGHI_PHEP_NAM' || requestData.loai === 'NGHI_OM';
  const soNgayNghi = isLeaveType ? calculateLeaveDays(startDate, endDate, buoiNghi) : 0;

  if (requestData.loai === 'NGHI_PHEP_NAM') {
    if (Number(nhanVien.soPhepNamConLai) < soNgayNghi) {
      throw new AppError(422, 'Số phép năm còn lại không đủ để thực hiện yêu cầu này');
    }

    const startDateVn = new Date(`${requestData.ngayBatDau}T00:00:00+07:00`);
    const diffHours = (startDateVn.getTime() - Date.now()) / (1000 * 60 * 60);
    if (!requestData.isEmergency && diffHours < 72) {
      throw new AppError(422, 'Đơn nghỉ phép năm phải được gửi trước ít nhất 3 ngày (trừ trường hợp khẩn cấp)');
    }
    if (requestData.isEmergency && diffHours < -24) {
      throw new AppError(422, 'Đơn nghỉ khẩn cấp chỉ được phép nộp bù trong vòng 24 giờ');
    }
  }

  if (requestData.loai === 'GIAI_TRINH_QUEN_CHAM_CONG') {
    if (!requestData.maChamCong) {
      throw new AppError(400, 'Đơn giải trình phải chọn đúng mã chấm công cần sửa');
    }
    const chamCong = await prisma.chamCong.findUnique({
      where: { maChamCong: requestData.maChamCong },
      select: {
        maNV: true,
        ngayLamViec: true,
        kiCong: { select: { trangThai: true } },
      },
    });
    if (!chamCong) {
      throw new AppError(404, 'Không tìm thấy bản ghi chấm công cần giải trình');
    }
    if (chamCong.maNV !== userId) {
      throw new AppError(403, 'Bạn không có quyền giải trình bản ghi chấm công của nhân viên khác');
    }
    if (chamCong.kiCong.trangThai === 'DA_KHOA') {
      throw new AppError(409, 'Kỳ công của bản ghi chấm công đã bị khóa');
    }
    if (chamCong.ngayLamViec < startDate || chamCong.ngayLamViec > endDate) {
      throw new AppError(400, 'Mã chấm công không nằm trong khoảng ngày của đơn');
    }
  }

  const anhMinhChung = file ? await saveProofFile(file) : null;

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
      maChamCong: requestData.maChamCong ?? null,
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

  const VALID_LOAI = new Set(['NGHI_PHEP_NAM', 'NGHI_OM', 'TANG_CA', 'GIAI_TRINH_QUEN_CHAM_CONG']);
  if (typeof query?.loai === 'string' && query.loai.trim().length > 0) {
    const loai = query.loai.trim();
    if (!VALID_LOAI.has(loai)) {
      throw new AppError(400, 'Loại đơn lọc không hợp lệ');
    }
    where.loai = loai;
  }

  const page = Math.max(1, Number(query?.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query?.limit) || 50));
  const skip = (page - 1) * limit;

  const isAdmin = currentUser.roles.includes('ADMIN');
  const isHr = currentUser.roles.includes('HR');
  const isManager = currentUser.roles.includes('MANAGER');

  if (isAdmin) {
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
    skip,
    take: limit,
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

    if (!canReviewRequest(currentUser, don.nhanVien)) {
      throw new AppError(403, 'Bạn không có quyền phê duyệt đơn từ này');
    }

    let targetMaChamCong: string | undefined = don.maChamCong ?? undefined;
    if (don.loai === 'GIAI_TRINH_QUEN_CHAM_CONG') {
      if (!targetMaChamCong) {
        const sameStartAndEndDate =
          don.ngayBatDau.toISOString().slice(0, 10) === don.ngayKetThuc.toISOString().slice(0, 10);
        if (!sameStartAndEndDate) {
          throw new AppError(400, 'Đơn giải trình cũ thiếu mã chấm công; cần chọn đúng bản ghi trước khi duyệt');
        }

        // Tương thích dữ liệu cũ: chỉ tự liên kết khi đúng một bản ghi công
        // thuộc nhân viên trong đúng ngày đơn, tuyệt đối không quét cả khoảng ngày.
        const startOfDay = new Date(Date.UTC(
          don.ngayBatDau.getUTCFullYear(),
          don.ngayBatDau.getUTCMonth(),
          don.ngayBatDau.getUTCDate(),
        ));
        const nextDay = new Date(startOfDay);
        nextDay.setUTCDate(nextDay.getUTCDate() + 1);
        const candidates = await tx.chamCong.findMany({
          where: {
            maNV: don.maNV,
            ngayLamViec: { gte: startOfDay, lt: nextDay },
          },
          select: { maChamCong: true },
          take: 2,
        });
        if (candidates.length !== 1) {
          throw new AppError(400, 'Đơn giải trình thiếu mã chấm công và không xác định được duy nhất bản ghi trong ngày');
        }
        targetMaChamCong = candidates[0].maChamCong;
        await tx.don.update({
          where: { maDon: requestId },
          data: { maChamCong: targetMaChamCong },
        });
      }

      const targetChamCong = await tx.chamCong.findUnique({
        where: { maChamCong: targetMaChamCong },
        select: {
          maNV: true,
          ngayLamViec: true,
          kiCong: { select: { trangThai: true } },
        },
      });
      if (!targetChamCong) {
        throw new AppError(404, 'Không tìm thấy bản ghi chấm công cần giải trình');
      }
      if (targetChamCong.maNV !== don.maNV) {
        throw new AppError(403, 'Bản ghi chấm công không thuộc nhân viên tạo đơn');
      }
      if (targetChamCong.kiCong.trangThai === 'DA_KHOA') {
        throw new AppError(409, 'Kỳ công của bản ghi chấm công đã bị khóa');
      }
      if (targetChamCong.ngayLamViec < don.ngayBatDau || targetChamCong.ngayLamViec > don.ngayKetThuc) {
        throw new AppError(400, 'Bản ghi chấm công không nằm trong khoảng ngày của đơn');
      }
    }

    if (reviewData.action === 'REJECT') {
      const rejectResult = await tx.don.updateMany({
        where: { maDon: requestId, trangThai: 'CHO_DUYET' },
        data: {
          trangThai: 'TU_CHOI',
          maNguoiDuyet: currentUser.sub,
          lyDoTuChoi: reviewData.lyDoTuChoi,
          ngayDuyet: new Date(),
        },
      });
      if (rejectResult.count === 0) {
        throw new AppError(409, 'Đơn từ này đã được xử lý trước đó');
      }
      return tx.don.findUniqueOrThrow({
        where: { maDon: requestId },
        include: {
          nhanVien: { select: { ten: true, maPB: true } },
        },
      });
    }

    // Kiểm tra kỳ công đã khóa chưa trước khi duyệt đơn
    const periods: Array<{ thang: number; nam: number }> = [];
    const cursor = new Date(Date.UTC(don.ngayBatDau.getUTCFullYear(), don.ngayBatDau.getUTCMonth(), 1));
    const endMonth = new Date(Date.UTC(don.ngayKetThuc.getUTCFullYear(), don.ngayKetThuc.getUTCMonth(), 1));
    while (cursor <= endMonth) {
      periods.push({ thang: cursor.getUTCMonth() + 1, nam: cursor.getUTCFullYear() });
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }

    if (periods.length > 0) {
      const lockedPeriod = await tx.kiCong.findFirst({
        where: {
          OR: periods,
          trangThai: 'DA_KHOA',
        },
      });
      if (lockedPeriod) {
        throw new AppError(
          409,
          `Kỳ công tháng ${lockedPeriod.thang}/${lockedPeriod.nam} đã bị khóa, không thể duyệt đơn.`
        );
      }
    }

    // Claim đơn atomically để chống race condition duyệt 2 lần
    const approveResult = await tx.don.updateMany({
      where: { maDon: requestId, trangThai: 'CHO_DUYET' },
      data: {
        trangThai: 'DA_DUYET',
        maNguoiDuyet: currentUser.sub,
        ngayDuyet: new Date(),
      },
    });
    if (approveResult.count === 0) {
      throw new AppError(409, 'Đơn từ này đã được xử lý trước đó');
    }

    if (don.loai === 'NGHI_PHEP_NAM') {
      const leaveUpdate = await tx.nhanVien.updateMany({
        where: {
          maNV: don.maNV,
          soPhepNamConLai: { gte: don.soNgayNghi },
        },
        data: {
          soPhepNamConLai: {
            decrement: don.soNgayNghi,
          },
        },
      });
      if (leaveUpdate.count === 0) {
        throw new AppError(422, 'Nhân viên không đủ số phép năm còn lại');
      }
    }

    if (don.loai === 'GIAI_TRINH_QUEN_CHAM_CONG') {
      const attendanceUpdate = await tx.chamCong.updateMany({
        where: {
          maChamCong: targetMaChamCong,
          maNV: don.maNV,
          trangThai: { in: ['CONG_LOI', 'SAI_VI_TRI', 'VANG_KHONG_PHEP'] },
        },
        data: { trangThai: 'HOP_LE', soCong: 1.0 },
      });
      if (attendanceUpdate.count === 0) {
        throw new AppError(409, 'Bản ghi chấm công đã hợp lệ hoặc đã được xử lý trước đó');
      }
    }

    return tx.don.findUniqueOrThrow({
      where: { maDon: requestId },
      include: {
        nhanVien: { select: { ten: true, maPB: true } },
      },
    });
  });

  return toRequestResponse(updated);
};

export const getMyRequests = async (userId: string) => {
  return prisma.don.findMany({
    where: {
      maNV: userId,
    },
    include: {
      nhanVien: {
        select: {
          maNV: true,
          ten: true,
          maPB: true,
          phongBan: { select: { tenPB: true } },
        },
      },
      nguoiDuyet: {
        select: {
          maNV: true,
          ten: true,
        },
      },
    },
    orderBy: {
      ngayGui: 'desc',
    },
  });
};
