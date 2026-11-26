/**
 * @file rbac.middleware.ts
 * @description Middleware phân quyền kiểm soát truy cập dựa trên vai trò (Role-Based Access Control) và phòng chống BOLA/IDOR
 * @module middleware/rbac
 */

import { Response, NextFunction, RequestHandler } from 'express';
import { AuthenticatedRequest, Role } from '../types';

/**
 * Middleware kiểm tra quyền truy cập theo danh sách vai trò cho phép (RBAC Guard).
 *
 * Bản chất kiến trúc:
 * - Đối chiếu danh sách quyền của người dùng trong `req.user.roles` với `allowedRoles`.
 * - Hỗ trợ các vai trò chuẩn hệ thống: EMPLOYEE, MANAGER, HR, ADMIN, DIRECTOR.
 * - Nếu người dùng sở hữu ít nhất một vai trò hợp lệ -> cho phép đi tiếp qua next().
 * - Nếu không đủ quyền -> chặn lại ngay tại cửa và trả về mã HTTP 403 Forbidden.
 *
 * @param allowedRoles - Mảng các vai trò được phép truy cập endpoint (ví dụ: ['HR', 'ADMIN'])
 * @returns Express middleware function
 */
export const authorize = (allowedRoles: Role[] = []): RequestHandler => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    // TODO: Kiểm tra đối tượng req.user đã tồn tại chưa (đảm bảo authenticate đã chạy trước)
    // TODO: Lấy danh sách roles của người dùng từ req.user.roles
    // TODO: Kiểm tra sự giao thoa (intersection) giữa roles của user và allowedRoles
    // TODO: Nếu không có quyền phù hợp -> ném lỗi hoặc trả về HTTP 403 Forbidden kèm mã thông báo
    // TODO: Nếu quyền hợp lệ -> gọi next() cho phép tiếp tục luồng xử lý
    throw new Error('Method not implemented.');
  };
};

/**
 * Middleware phòng chống lỗ hổng BOLA / IDOR (Broken Object Level Authorization).
 *
 * Bản chất an ninh:
 * - Ngăn chặn tình trạng nhân viên thay đổi mã định danh trên URL/Body để xem hoặc sửa trộm dữ liệu của đồng nghiệp.
 * - Quy tắc: Nếu người dùng có vai trò EMPLOYEE (không có quyền HR/ADMIN), endpoint chỉ cho phép thao tác
 *   trên tài nguyên của chính mình (`targetMaNV === req.user.sub`).
 * - Nếu là MANAGER: chỉ cho phép thao tác trên tài nguyên của nhân viên thuộc cùng phòng ban (`req.user.maPB`).
 *
 * @param extractTargetMaNVFn - Hàm callback trích xuất mã nhân viên mục tiêu từ req (params, body hoặc query)
 * @returns Express middleware function
 */
export const checkResourceOwnership = (
  extractTargetMaNVFn: (req: AuthenticatedRequest) => string
): RequestHandler => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    // TODO: Trích xuất targetMaNV từ request thông qua extractTargetMaNVFn(req)
    // TODO: Kiểm tra nếu user mang quyền HR hoặc ADMIN -> cho phép vượt qua (bỏ qua kiểm tra sở hữu)
    // TODO: Nếu user chỉ mang quyền EMPLOYEE -> đối chiếu targetMaNV với req.user.sub
    // TODO: Nếu không trùng khớp -> trả về HTTP 403 Forbidden ngăn chặn tấn công BOLA/IDOR
    // TODO: Nếu hợp lệ -> gọi next()
    throw new Error('Method not implemented.');
  };
};
