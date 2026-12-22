"use strict";
/**
 * @file attendance.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Chấm công GPS
 * @module features/attendance/controller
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
exports.getCompanyTimesheet = exports.adjustAttendanceLog = exports.getAttendanceLogs = exports.createAttendancePeriod = exports.getMyTimesheet = exports.getTodayAttendance = exports.checkOut = exports.checkIn = void 0;
const attendanceService = __importStar(require("./attendance.service"));
const attendance_validation_1 = require("./attendance.validation");
const response_util_1 = require("../../utils/response.util");
const checkIn = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const validation = (0, attendance_validation_1.validateCoordinates)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            const isAccuracyError = validation.errors.some((e) => e.field === 'accuracy');
            res.status(isAccuracyError ? 422 : 400).json({
                success: false,
                message: isAccuracyError
                    ? 'Sai số GPS vượt quá ngưỡng cho phép.'
                    : 'Dữ liệu tọa độ chấm công không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const record = await attendanceService.checkIn(userId, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 201, 'Chấm công vào ca (check-in) thành công.', record);
    }
    catch (error) {
        next(error);
    }
};
exports.checkIn = checkIn;
const checkOut = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const validation = (0, attendance_validation_1.validateCoordinates)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            const isAccuracyError = validation.errors.some((e) => e.field === 'accuracy');
            res.status(isAccuracyError ? 422 : 400).json({
                success: false,
                message: isAccuracyError
                    ? 'Sai số GPS vượt quá ngưỡng cho phép.'
                    : 'Dữ liệu tọa độ chấm công không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const record = await attendanceService.checkOut(userId, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Chấm công ra ca (check-out) thành công.', record);
    }
    catch (error) {
        next(error);
    }
};
exports.checkOut = checkOut;
const getTodayAttendance = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const todayStatus = await attendanceService.getTodayAttendance(userId);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy trạng thái chấm công hôm nay thành công.', todayStatus);
    }
    catch (error) {
        next(error);
    }
};
exports.getTodayAttendance = getTodayAttendance;
const getMyTimesheet = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const validation = (0, attendance_validation_1.validateTimesheetQuery)(req.query);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Tham số tháng/năm không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const timesheet = await attendanceService.getMyTimesheet(userId, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy bảng công cá nhân thành công.', timesheet);
    }
    catch (error) {
        next(error);
    }
};
exports.getMyTimesheet = getMyTimesheet;
const createAttendancePeriod = async (req, res, next) => {
    try {
        const thang = Number(req.body?.thang);
        const nam = Number(req.body?.nam);
        const soCongChuan = req.body?.soCongChuan !== undefined ? Number(req.body.soCongChuan) : 22;
        if (!Number.isInteger(thang) || thang < 1 || thang > 12) {
            res.status(400).json({ success: false, message: 'Tháng phải là số nguyên từ 1 đến 12.' });
            return;
        }
        if (!Number.isInteger(nam) || nam < 2000 || nam > 2100) {
            res.status(400).json({ success: false, message: 'Năm không hợp lệ.' });
            return;
        }
        if (!Number.isFinite(soCongChuan) || soCongChuan <= 0 || soCongChuan > 31) {
            res.status(400).json({ success: false, message: 'Số công chuẩn phải lớn hơn 0 và không quá 31.' });
            return;
        }
        const period = await attendanceService.createAttendancePeriod(thang, nam, soCongChuan);
        (0, response_util_1.sendSuccess)(res, 201, `Khởi tạo kỳ công tháng ${thang}/${nam} thành công.`, period);
    }
    catch (error) {
        next(error);
    }
};
exports.createAttendancePeriod = createAttendancePeriod;
const getAttendanceLogs = async (req, res, next) => {
    try {
        const now = new Date();
        const thang = Number(req.query.thang) || now.getMonth() + 1;
        const nam = Number(req.query.nam) || now.getFullYear();
        const search = typeof req.query.search === 'string' ? req.query.search : '';
        const department = typeof req.query.department === 'string' ? req.query.department : 'all';
        const status = typeof req.query.status === 'string' ? req.query.status : 'all';
        const onlyErrors = req.query.onlyErrors === 'true';
        const result = await attendanceService.getCompanyAttendanceLogs({
            thang,
            nam,
            search,
            department,
            status,
            onlyErrors,
        });
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy nhật ký chấm công thành công.', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getAttendanceLogs = getAttendanceLogs;
const adjustAttendanceLog = async (req, res, next) => {
    try {
        const id = String(req.params.id || '');
        const { checkIn, checkOut, note } = req.body;
        const updated = await attendanceService.adjustAttendanceLog(id, { checkIn, checkOut, note });
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật bản ghi chấm công thành công.', updated);
    }
    catch (error) {
        next(error);
    }
};
exports.adjustAttendanceLog = adjustAttendanceLog;
const getCompanyTimesheet = async (req, res, next) => {
    try {
        const now = new Date();
        const thang = Number(req.query.thang) || now.getMonth() + 1;
        const nam = Number(req.query.nam) || now.getFullYear();
        const department = typeof req.query.department === 'string' ? req.query.department : 'all';
        const result = await attendanceService.getCompanyTimesheet({ thang, nam, department });
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy bảng công tháng thành công.', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getCompanyTimesheet = getCompanyTimesheet;
