/**
 * @file freezeGuard.middleware.ts
 * @description Middleware kiểm tra trạng thái đóng băng kỳ công (Attendance Freeze Guard) chống xung đột dữ liệu
 * @module middleware/freezeGuard
 */

import { Response, NextFunction, RequestHandler } from 'express';
import { AuthenticatedRequest } from '../types';

/**
 * Middleware kiểm tra trạng thái kỳ công trước khi cho phép ghi/sửa dữ liệu chấm công hoặc nộp đơn.
 *
 * Bản chất kiến trúc & Xung đột đồng thời (Khắc phục lỗi Major #12):
 * - Khi HR đã bấm chốt công và đóng băng kỳ công (`POST /payroll/freeze`), bảng `KiCong` chuyển trạng thái `DA_KHOA (LOCKED)`.
 * - Middleware này đóng vai trò "Tấm khiên bảo vệ" (Guard):
 *   Bất kỳ yêu cầu nộp đơn (`POST /requests`), sửa chấm công hoặc check-in/out thuộc vào tháng/năm đã bị khóa
 *   đều bị middleware này chặn đứng ngay từ tầng ngoài cùng với mã `409 Conflict` hoặc `403 Forbidden`.
 * - Ngăn chặn triệt để tình trạng nhân viên nộp đơn lùi ngày vào kỳ đã chốt làm sai lệch bảng lương đã tính.
 *
 * @param extractPeriodFn - Callback trích xuất { thang, nam } từ req
 * @returns Express middleware function
 */
export const checkPeriodNotFrozen = (
  extractPeriodFn: (req: AuthenticatedRequest) => { thang: number; nam: number }
): RequestHandler => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    // TODO: Trích xuất thông tin thời gian (thang, nam) từ request thông qua extractPeriodFn(req)
    // TODO: Truy vấn bảng KiCong trong database để kiểm tra trạng thái của kỳ công tương ứng
    // TODO: Nếu kỳ công mang trạng thái 'DA_KHOA' (LOCKED) -> trả về HTTP 409 Conflict với thông báo: "Kỳ công đã bị đóng băng, không thể thao tác"
    // TODO: Nếu kỳ công đang 'MO' (OPEN) hoặc chưa bị khóa -> gọi next() cho phép tiếp tục xử lý
    // TODO: Bắt ngoại lệ và chuyển tiếp qua next(error) nếu truy vấn database gặp sự cố
    throw new Error('Method not implemented.');
  };
};
