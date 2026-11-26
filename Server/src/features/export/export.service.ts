/**
 * @file export.service.ts
 * @description Tầng nghiệp vụ kết xuất tài liệu: Excel Bảng công/Bảng lương qua ExcelJS và PDF Phiếu lương tiếng Việt qua PDFMake
 * @module features/export/service
 */

import { ExportPeriodQueryDto } from './export.types';
import { JwtUserPayload } from '../../types';

export const exportTimesheetExcel = async (period: ExportPeriodQueryDto): Promise<any> => {
  // TODO: Khởi tạo Workbook bằng exceljs, kẻ border, highlight màu đỏ các ngày lỗi
  throw new Error('Method not implemented.');
};

export const exportPayrollExcel = async (period: ExportPeriodQueryDto): Promise<any> => {
  // TODO: Xuất bảng lương tổng hợp ra file Excel
  throw new Error('Method not implemented.');
};

export const exportPayslipPdf = async (
  targetMaNV: string,
  kiLuong: string,
  currentUser: JwtUserPayload
): Promise<any> => {
  // TODO: Kiểm tra BOLA: nhân viên chỉ được xuất phiếu của chính mình
  // TODO: Tạo tài liệu PDF bằng pdfmake với font Unicode Roboto
  throw new Error('Method not implemented.');
};
