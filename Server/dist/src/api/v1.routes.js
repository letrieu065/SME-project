"use strict";
/**
 * @file v1.routes.ts
 * @description Bộ định tuyến tổng hợp toàn bộ các phân hệ API phiên bản 1 (/api/v1) viết bằng TypeScript
 * @module api/v1
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
// Import các router phân hệ từ features
const auth_routes_1 = __importDefault(require("../features/auth/auth.routes"));
const department_routes_1 = __importDefault(require("../features/department/department.routes"));
const employee_routes_1 = __importDefault(require("../features/employee/employee.routes"));
const contract_routes_1 = __importDefault(require("../features/contract/contract.routes"));
const user_routes_1 = __importDefault(require("../features/user/user.routes"));
const attendance_routes_1 = __importDefault(require("../features/attendance/attendance.routes"));
const request_routes_1 = __importDefault(require("../features/request/request.routes"));
const payroll_routes_1 = __importDefault(require("../features/payroll/payroll.routes"));
const export_routes_1 = __importDefault(require("../features/export/export.routes"));
const systemConfig_routes_1 = __importDefault(require("../features/system-config/systemConfig.routes"));
const notification_routes_1 = __importDefault(require("../features/notification/notification.routes"));
const router = (0, express_1.Router)();
// Gắn kết từng phân hệ theo chuẩn đường dẫn RESTful trong API_CHUC_NANG.md
router.use('/auth', auth_routes_1.default);
router.use('/departments', department_routes_1.default);
router.use('/employees', employee_routes_1.default);
router.use('/contracts', contract_routes_1.default);
router.use('/users', user_routes_1.default);
router.use('/attendance', attendance_routes_1.default);
router.use('/requests', request_routes_1.default);
router.use('/payroll', payroll_routes_1.default);
router.use('/exports', export_routes_1.default);
router.use('/system/configs', systemConfig_routes_1.default);
router.use('/notifications', notification_routes_1.default);
router.use('/me/notifications', notification_routes_1.default);
exports.default = router;
