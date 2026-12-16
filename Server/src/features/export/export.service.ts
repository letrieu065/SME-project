/**
 * @file export.service.ts
 * @description Tầng nghiệp vụ kết xuất tài liệu: Excel Bảng công/Bảng lương qua ExcelJS và PDF Phiếu lương tiếng Việt qua PDFMake
 * @module features/export/service
 */

import ExcelJS from 'exceljs';
import * as pdfmakeModule from 'pdfmake';
import * as vfsFonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import prisma from '../../config/prisma';
import { AppError } from '../../utils/app-error.util';
import { ExportPeriodQueryDto } from './export.types';
import { JwtUserPayload } from '../../types';

const pdfmake: any = (pdfmakeModule as any).default || pdfmakeModule;

const vfs = vfsFonts as unknown as Record<string, string>;
pdfmake.setFonts({
  Roboto: {
    normal: Buffer.from(vfs['Roboto-Regular.ttf'], 'base64'),
    bold: Buffer.from(vfs['Roboto-Medium.ttf'], 'base64'),
    italics: Buffer.from(vfs['Roboto-Italic.ttf'], 'base64'),
    bolditalics: Buffer.from(vfs['Roboto-MediumItalic.ttf'], 'base64'),
  },
});

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin' },
  left: { style: 'thin' },
  bottom: { style: 'thin' },
  right: { style: 'thin' },
};

const ERROR_ATTENDANCE_STATUSES = new Set(['CONG_LOI', 'SAI_VI_TRI', 'VANG_KHONG_PHEP']);

const formatDate = (date: Date | null | undefined): string => {
  if (!date) return '';
  return date.toISOString().slice(0, 10);
};

const formatTime = (date: Date | null | undefined): string => {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
};

const formatCurrency = (value: unknown): string => {
  return `${Math.round(Number(value ?? 0)).toLocaleString('vi-VN')} VND`;
};

const applyHeaderStyle = (row: ExcelJS.Row): void => {
  row.font = { bold: true };
  row.alignment = { vertical: 'middle', horizontal: 'center' };
  row.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2E8F0' },
    };
    cell.border = THIN_BORDER;
  });
};

export const exportTimesheetExcel = async (period: ExportPeriodQueryDto): Promise<Buffer> => {
  const kiCong = await prisma.kiCong.findUnique({
    where: {
      thang_nam: {
        thang: period.thang,
        nam: period.nam,
      },
    },
  });

  if (!kiCong) {
    throw new AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
  }

  const records = await prisma.chamCong.findMany({
    where: { maKiCong: kiCong.maKiCong },
    include: {
      nhanVien: {
        include: {
          phongBan: { select: { tenPB: true } },
        },
      },
    },
    orderBy: [{ maNV: 'asc' }, { ngayLamViec: 'asc' }],
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(`BangCong_${period.thang}_${period.nam}`);

  sheet.columns = [
    { header: 'Mã NV', key: 'maNV', width: 14 },
    { header: 'Họ tên', key: 'ten', width: 24 },
    { header: 'Phòng ban', key: 'tenPB', width: 20 },
    { header: 'Ngày làm việc', key: 'ngayLamViec', width: 15 },
    { header: 'Check-in', key: 'checkinTime', width: 12 },
    { header: 'Check-out', key: 'checkOutTime', width: 12 },
    { header: 'Số giờ', key: 'soGioLamViec', width: 10 },
    { header: 'Số công', key: 'soCong', width: 10 },
    { header: 'OT (giờ)', key: 'ot', width: 10 },
    { header: 'Đi muộn', key: 'isDiMuon', width: 10 },
    { header: 'Về sớm', key: 'isVeSom', width: 10 },
    { header: 'Trạng thái', key: 'trangThai', width: 18 },
    { header: 'Ghi chú', key: 'ghiChu', width: 28 },
  ];

  applyHeaderStyle(sheet.getRow(1));

  for (const item of records) {
    const row = sheet.addRow({
      maNV: item.maNV,
      ten: item.nhanVien.ten,
      tenPB: item.nhanVien.phongBan?.tenPB ?? item.nhanVien.maPB,
      ngayLamViec: formatDate(item.ngayLamViec),
      checkinTime: formatTime(item.checkinTime),
      checkOutTime: formatTime(item.checkOutTime),
      soGioLamViec: Number(item.soGioLamViec),
      soCong: Number(item.soCong),
      ot: Number(item.ot),
      isDiMuon: item.isDiMuon ? 'Có' : 'Không',
      isVeSom: item.isVeSom ? 'Có' : 'Không',
      trangThai: item.trangThai,
      ghiChu: item.ghiChu ?? '',
    });

    const isErrorDay = ERROR_ATTENDANCE_STATUSES.has(item.trangThai);
    row.eachCell((cell) => {
      cell.border = THIN_BORDER;
      if (isErrorDay) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFE0E0' },
        };
        cell.font = { color: { argb: 'FFCC0000' } };
      }
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

export const exportPayrollExcel = async (period: ExportPeriodQueryDto): Promise<Buffer> => {
  const kiCong = await prisma.kiCong.findUnique({
    where: {
      thang_nam: {
        thang: period.thang,
        nam: period.nam,
      },
    },
  });

  if (!kiCong) {
    throw new AppError(404, `Không tìm thấy kỳ công tháng ${period.thang}/${period.nam}`);
  }

  const records = await prisma.luong.findMany({
    where: { kiLuong: kiCong.maKiCong },
    include: {
      nhanVien: {
        include: {
          phongBan: { select: { tenPB: true } },
        },
      },
    },
    orderBy: { maNV: 'asc' },
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(`BangLuong_${period.thang}_${period.nam}`);

  sheet.columns = [
    { header: 'Mã NV', key: 'maNV', width: 14 },
    { header: 'Họ tên', key: 'ten', width: 24 },
    { header: 'Phòng ban', key: 'tenPB', width: 20 },
    { header: 'Công chuẩn', key: 'congChuan', width: 12 },
    { header: 'Tổng công', key: 'tongSoCong', width: 12 },
    { header: 'Giờ OT', key: 'tongGioOT', width: 10 },
    { header: 'Lương cơ bản', key: 'luongCoBan', width: 16 },
    { header: 'Phụ cấp', key: 'phuCap', width: 14 },
    { header: 'Lương thời gian', key: 'luongThoiGian', width: 16 },
    { header: 'Lương OT', key: 'luongOT', width: 14 },
    { header: 'Tổng thu nhập (Gross)', key: 'tongThuNhapGross', width: 20 },
    { header: 'Bảo hiểm', key: 'baoHiem', width: 14 },
    { header: 'Giảm trừ gia cảnh', key: 'giamTruGiaCanh', width: 18 },
    { header: 'Thu nhập tính thuế', key: 'thuNhapTinhThue', width: 18 },
    { header: 'Thuế TNCN', key: 'thue', width: 14 },
    { header: 'Thực nhận (Net)', key: 'luongThucNhan', width: 18 },
    { header: 'Trạng thái', key: 'trangThai', width: 14 },
  ];

  applyHeaderStyle(sheet.getRow(1));

  const currencyColumns = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

  for (const item of records) {
    const row = sheet.addRow({
      maNV: item.maNV,
      ten: item.nhanVien.ten,
      tenPB: item.nhanVien.phongBan?.tenPB ?? item.nhanVien.maPB,
      congChuan: Number(item.congChuan),
      tongSoCong: Number(item.tongSoCong),
      tongGioOT: Number(item.tongGioOT),
      luongCoBan: Number(item.luongCoBan),
      phuCap: Number(item.phuCap),
      luongThoiGian: Number(item.luongThoiGian),
      luongOT: Number(item.luongOT),
      tongThuNhapGross: Number(item.tongThuNhapGross),
      baoHiem: Number(item.baoHiem),
      giamTruGiaCanh: Number(item.giamTruGiaCanh),
      thuNhapTinhThue: Number(item.thuNhapTinhThue),
      thue: Number(item.thue),
      luongThucNhan: Number(item.luongThucNhan),
      trangThai: item.trangThai,
    });

    row.eachCell((cell, colNumber) => {
      cell.border = THIN_BORDER;
      if (currencyColumns.includes(colNumber)) {
        cell.numFmt = '#,##0';
      }
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

export const exportPayslipPdf = async (
  targetMaNV: string,
  kiLuong: string,
  currentUser: JwtUserPayload
): Promise<Buffer> => {
  const isHrOrAdmin = currentUser.roles.includes('HR') || currentUser.roles.includes('ADMIN');
  if (!isHrOrAdmin && targetMaNV !== currentUser.sub) {
    throw new AppError(403, 'Bạn không có quyền xuất phiếu lương của nhân viên khác');
  }

  const payslip = await prisma.luong.findUnique({
    where: {
      maNV_kiLuong: {
        maNV: targetMaNV,
        kiLuong,
      },
    },
    include: {
      nhanVien: {
        include: {
          phongBan: { select: { tenPB: true } },
        },
      },
    },
  });

  if (!payslip) {
    throw new AppError(404, `Không tìm thấy phiếu lương của nhân viên ${targetMaNV} trong kỳ ${kiLuong}`);
  }

  const docDefinition: TDocumentDefinitions = {
    defaultStyle: {
      font: 'Roboto',
      fontSize: 10,
    },
    content: [
      { text: 'PHIẾU LƯƠNG NHÂN VIÊN', style: 'header', alignment: 'center' },
      { text: `Kỳ lương: ${payslip.kiLuong}`, alignment: 'center', margin: [0, 0, 0, 16] },
      {
        columns: [
          {
            width: '*',
            text: [
              { text: 'Mã nhân viên: ', bold: true },
              `${payslip.maNV}\n`,
              { text: 'Họ và tên: ', bold: true },
              `${payslip.nhanVien.ten}\n`,
              { text: 'Phòng ban: ', bold: true },
              `${payslip.nhanVien.phongBan?.tenPB ?? payslip.nhanVien.maPB}\n`,
            ],
          },
          {
            width: '*',
            text: [
              { text: 'Mã hợp đồng: ', bold: true },
              `${payslip.maHopDong}\n`,
              { text: 'Công chuẩn / Tổng công: ', bold: true },
              `${Number(payslip.congChuan)} / ${Number(payslip.tongSoCong)}\n`,
              { text: 'Giờ OT: ', bold: true },
              `${Number(payslip.tongGioOT)} giờ\n`,
            ],
          },
        ],
        margin: [0, 0, 0, 16],
      },
      {
        table: {
          headerRows: 1,
          widths: ['*', 'auto'],
          body: [
            [
              { text: 'Khoản mục', bold: true, fillColor: '#E2E8F0' },
              { text: 'Số tiền', bold: true, alignment: 'right', fillColor: '#E2E8F0' },
            ],
            ['Lương cơ bản', { text: formatCurrency(payslip.luongCoBan), alignment: 'right' }],
            ['Phụ cấp', { text: formatCurrency(payslip.phuCap), alignment: 'right' }],
            ['Lương thời gian', { text: formatCurrency(payslip.luongThoiGian), alignment: 'right' }],
            ['Lương làm thêm giờ (OT)', { text: formatCurrency(payslip.luongOT), alignment: 'right' }],
            [
              { text: 'Tổng thu nhập (Gross)', bold: true },
              { text: formatCurrency(payslip.tongThuNhapGross), bold: true, alignment: 'right' },
            ],
            ['Khấu trừ bảo hiểm', { text: formatCurrency(payslip.baoHiem), alignment: 'right' }],
            ['Giảm trừ gia cảnh', { text: formatCurrency(payslip.giamTruGiaCanh), alignment: 'right' }],
            ['Thu nhập tính thuế', { text: formatCurrency(payslip.thuNhapTinhThue), alignment: 'right' }],
            ['Thuế TNCN', { text: formatCurrency(payslip.thue), alignment: 'right' }],
            [
              { text: 'Lương thực nhận (Net)', bold: true, fillColor: '#F1F5F9' },
              { text: formatCurrency(payslip.luongThucNhan), bold: true, alignment: 'right', fillColor: '#F1F5F9' },
            ],
          ],
        },
        margin: [0, 0, 0, 16],
      },
      {
        text: `Trạng thái bảng lương: ${payslip.trangThai}`,
        italics: true,
        alignment: 'right',
      },
    ],
    styles: {
      header: {
        fontSize: 16,
        bold: true,
        margin: [0, 0, 0, 4],
      },
    },
  };

  return pdfmake.createPdf(docDefinition).getBuffer();
};
