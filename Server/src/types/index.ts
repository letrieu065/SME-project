/**
 * @file index.ts
 * @description Định nghĩa các kiểu dữ liệu và giao diện (Interfaces / Types) dùng chung toàn hệ thống HRM
 * @module types
 */

import { Request } from 'express';

/**
 * Danh sách vai trò người dùng trong hệ thống RBAC
 */
export type Role = 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN' | 'DIRECTOR';

/**
 * Trạng thái tài khoản người dùng
 */
export type AccountStatus = 'HOAT_DONG' | 'BI_KHOA';

/**
 * Trạng thái làm việc của nhân viên
 */
export type EmployeeStatus = 'DANG_LAM_VIEC' | 'DA_NGHI_VIEC';

/**
 * Giới tính
 */
export type Gender = 'NAM' | 'NU' | 'KHAC';

/**
 * Loại hợp đồng lao động
 */
export type ContractType = 'THU_VIEC' | 'XAC_DINH_THOI_HAN' | 'KHONG_XAC_DINH_THOI_HAN';

/**
 * Loại đơn từ
 */
export type RequestType = 
  | 'NGHI_PHEP_NAM' 
  | 'NGHI_OM' 
  | 'XIN_DI_MUON_VE_SOM' 
  | 'LAM_THEM_GIO_OT' 
  | 'GIAI_TRINH_QUEN_CHAM_CONG';

/**
 * Trạng thái phê duyệt đơn từ
 */
export type RequestStatus = 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI';

/**
 * Buổi nghỉ phép
 */
export type LeaveShift = 'CA_NGAY' | 'BUOI_SANG' | 'BUOI_CHIEU';

/**
 * Trạng thái chấm công
 */
export type AttendanceStatus = 'HOP_LE' | 'SAI_VI_TRI' | 'CONG_LOI' | 'NGHI_CO_PHEP' | 'VANG_KHONG_PHEP';

/**
 * Trạng thái kỳ công
 */
export type PeriodStatus = 'MO' | 'DA_KHOA';

/**
 * Payload chứa trong JWT Access Token
 */
export interface JwtUserPayload {
  sub: string;
  email: string;
  maPB: string;
  roles: Role[];
  iat?: number;
  exp?: number;
}

/**
 * Thông tin file đính kèm (Multer Uploaded File)
 */
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination?: string;
  filename?: string;
  path?: string;
  buffer?: Buffer;
}

/**
 * Mở rộng Express Request để chứa thông tin người dùng sau khi xác thực JWT
 */
export interface AuthenticatedRequest extends Request {
  user?: JwtUserPayload;
  file?: UploadedFile;
}

/**
 * Cấu trúc Envelope Response chuẩn phản hồi thành công
 */
export interface SuccessEnvelope<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

/**
 * Cấu trúc phân trang chuẩn
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

/**
 * Cấu trúc Envelope Response chuẩn có phân trang
 */
export interface PaginatedEnvelope<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T[];
  pagination: PaginationMeta;
  timestamp: string;
}

/**
 * Chi tiết lỗi từng trường dữ liệu
 */
export interface FieldError {
  field: string;
  message: string;
}

/**
 * Cấu trúc Envelope Response chuẩn khi xảy ra lỗi
 */
export interface ErrorEnvelope {
  success: false;
  statusCode: number;
  errorCode: string;
  message: string;
  errors?: FieldError[];
  timestamp: string;
}

/**
 * Kết quả thẩm định dữ liệu đầu vào (Validation Result)
 */
export interface ValidationResult<T = any> {
  isValid: boolean;
  sanitizedData?: T;
  errors: FieldError[];
}
