"use strict";
/**
 * @file export.controller.ts
 * @description Controller điều phối yêu cầu xuất tệp tin Excel và PDF
 * @module features/export/controller
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportPayslipPdf = exports.exportPayrollExcel = exports.exportTimesheetExcel = void 0;
const exportService = __importStar(require("./export.service"));
const export_validation_1 = require("./export.validation");
const app_error_util_1 = require("../../utils/app-error.util");
const EXCEL_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const exportTimesheetExcel = async (req, res, next) => {
    try {
        const validation = (0, export_validation_1.validateExportQuery)(req.query);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Tham số kỳ công không hợp lệ', validation.errors);
        }
        const { thang, nam } = validation.sanitizedData;
        const buffer = await exportService.exportTimesheetExcel({ thang, nam });
        res.setHeader('Content-Type', EXCEL_CONTENT_TYPE);
        res.setHeader('Content-Disposition', `attachment; filename="bang-cong-${thang}-${nam}.xlsx"`);
        res.status(200).send(buffer);
    }
    catch (error) {
        next(error);
    }
};
exports.exportTimesheetExcel = exportTimesheetExcel;
const exportPayrollExcel = async (req, res, next) => {
    try {
        const validation = (0, export_validation_1.validateExportQuery)(req.query);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Tham số kỳ lương không hợp lệ', validation.errors);
        }
        const { thang, nam } = validation.sanitizedData;
        const buffer = await exportService.exportPayrollExcel({ thang, nam });
        res.setHeader('Content-Type', EXCEL_CONTENT_TYPE);
        res.setHeader('Content-Disposition', `attachment; filename="bang-luong-${thang}-${nam}.xlsx"`);
        res.status(200).send(buffer);
    }
    catch (error) {
        next(error);
    }
};
exports.exportPayrollExcel = exportPayrollExcel;
const exportPayslipPdf = async (req, res, next) => {
    try {
        const rawMaNV = Array.isArray(req.params.maNV) ? req.params.maNV[0] : req.params.maNV;
        const rawKiLuong = typeof req.query.kiLuong === 'string' ? req.query.kiLuong : '';
        const validation = (0, export_validation_1.validatePayslipPdfParams)(rawMaNV, rawKiLuong);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Tham số xuất phiếu lương không hợp lệ', validation.errors);
        }
        const { maNV, kiLuong } = validation.sanitizedData;
        const buffer = await exportService.exportPayslipPdf(maNV, kiLuong, req.user);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="phieu-luong-${maNV}-${kiLuong}.pdf"`);
        res.status(200).send(buffer);
    }
    catch (error) {
        next(error);
    }
};
exports.exportPayslipPdf = exportPayslipPdf;
