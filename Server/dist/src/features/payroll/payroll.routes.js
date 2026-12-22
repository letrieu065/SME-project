"use strict";
/**
 * @file payroll.routes.ts
 * @description Tuyến đường cho phân hệ Đối soát công, Đóng băng kỳ công và Tính lương lũy tiến
 * @module features/payroll/routes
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
const express_1 = require("express");
const payrollController = __importStar(require("./payroll.controller"));
const auth_middleware_1 = require("../../middleware/auth.middleware");
const rbac_middleware_1 = require("../../middleware/rbac.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.get('/payslips/my-periods', payrollController.getMyPayrollPeriods);
router.get('/payslips/my-payslip', payrollController.getMyPayslip);
router.get('/periods', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN', 'ACCOUNTANT']), payrollController.getPayrollPeriods);
router.get('/periods/:periodKey', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN', 'ACCOUNTANT']), payrollController.getPayrollPeriod);
router.post('/periods/:periodKey/publish', (0, rbac_middleware_1.authorize)(['ACCOUNTANT']), payrollController.publishPayrollPeriod);
router.post('/audit-preview', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN', 'ACCOUNTANT']), payrollController.auditAttendancePreview);
router.post('/freeze', (0, rbac_middleware_1.authorize)(['HR', 'ACCOUNTANT']), payrollController.freezeAttendancePeriod);
router.post('/calculate', (0, rbac_middleware_1.authorize)(['HR', 'ACCOUNTANT']), payrollController.calculatePayroll);
exports.default = router;
