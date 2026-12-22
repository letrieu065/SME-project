"use strict";
/**
 * @file payroll.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Đối soát công, Chốt công và Tính lương
 * @module features/payroll/controller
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
exports.publishPayrollPeriod = exports.getPayrollPeriods = exports.getPayrollPeriod = exports.getMyPayrollPeriods = exports.getMyPayslip = exports.calculatePayroll = exports.freezeAttendancePeriod = exports.auditAttendancePreview = void 0;
const payrollService = __importStar(require("./payroll.service"));
const payroll_validation_1 = require("./payroll.validation");
const response_util_1 = require("../../utils/response.util");
const app_error_util_1 = require("../../utils/app-error.util");
const auditAttendancePreview = async (req, res, next) => {
    try {
        const validation = (0, payroll_validation_1.validatePeriod)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu kỳ công không hợp lệ', validation.errors);
        }
        const result = await payrollService.auditAttendancePreview(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Đối soát dữ liệu chấm công thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.auditAttendancePreview = auditAttendancePreview;
const freezeAttendancePeriod = async (req, res, next) => {
    try {
        const validation = (0, payroll_validation_1.validatePeriod)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu kỳ công không hợp lệ', validation.errors);
        }
        const result = await payrollService.freezeAttendancePeriod(validation.sanitizedData, req.user?.sub);
        (0, response_util_1.sendSuccess)(res, 200, result.message, result);
    }
    catch (error) {
        next(error);
    }
};
exports.freezeAttendancePeriod = freezeAttendancePeriod;
const calculatePayroll = async (req, res, next) => {
    try {
        const validation = (0, payroll_validation_1.validatePeriod)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu kỳ lương không hợp lệ', validation.errors);
        }
        const result = await payrollService.calculatePayroll(validation.sanitizedData, req.user?.sub);
        (0, response_util_1.sendSuccess)(res, 200, 'Tính lương kỳ công thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.calculatePayroll = calculatePayroll;
const getMyPayslip = async (req, res, next) => {
    try {
        const validation = (0, payroll_validation_1.validateMyPayslipQuery)(req.query);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Tham số kỳ lương không hợp lệ', validation.errors);
        }
        const result = await payrollService.getMyPayslip(req.user.sub, validation.sanitizedData.kiLuong);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy phiếu lương cá nhân thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getMyPayslip = getMyPayslip;
const getMyPayrollPeriods = async (req, res, next) => {
    try {
        const result = await payrollService.getMyPayrollPeriods(req.user.sub);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách kỳ phiếu lương thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getMyPayrollPeriods = getMyPayrollPeriods;
const getPayrollPeriod = async (req, res, next) => {
    try {
        const periodKey = String(req.params.periodKey || '');
        const search = typeof req.query.search === 'string' ? req.query.search : '';
        const department = typeof req.query.department === 'string' ? req.query.department : 'all';
        const result = await payrollService.getPayrollPeriod(periodKey, { search, department });
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy bảng lương kỳ thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getPayrollPeriod = getPayrollPeriod;
const getPayrollPeriods = async (req, res, next) => {
    try {
        const result = await payrollService.getPayrollPeriods();
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách kỳ lương thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getPayrollPeriods = getPayrollPeriods;
const publishPayrollPeriod = async (req, res, next) => {
    try {
        const periodKey = String(req.params.periodKey || '');
        const result = await payrollService.publishPayrollPeriod(periodKey, req.user.sub);
        (0, response_util_1.sendSuccess)(res, 200, 'Công bố bảng lương thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.publishPayrollPeriod = publishPayrollPeriod;
