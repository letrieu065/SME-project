"use strict";
/**
 * @file freezeGuard.middleware.ts
 * @description Middleware kiểm tra trạng thái đóng băng kỳ công (Attendance Freeze Guard) chống xung đột dữ liệu
 * @module middleware/freezeGuard
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPeriodNotFrozen = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const app_error_util_1 = require("../utils/app-error.util");
/**
 * Middleware kiểm tra trạng thái kỳ công trước khi cho phép ghi/sửa dữ liệu chấm công hoặc nộp đơn.
 */
const checkPeriodNotFrozen = (extractPeriodFn) => {
    return async (req, _res, next) => {
        try {
            const { thang, nam } = extractPeriodFn(req);
            if (!Number.isInteger(thang) || !Number.isInteger(nam) || thang < 1 || thang > 12) {
                next();
                return;
            }
            const kiCong = await prisma_1.default.kiCong.findUnique({
                where: {
                    thang_nam: { thang, nam },
                },
                select: { trangThai: true },
            });
            if (kiCong?.trangThai === 'DA_KHOA') {
                next(new app_error_util_1.AppError(409, 'Kỳ công đã bị đóng băng, không thể thao tác.'));
                return;
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.checkPeriodNotFrozen = checkPeriodNotFrozen;
