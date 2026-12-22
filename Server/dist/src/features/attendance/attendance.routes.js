"use strict";
/**
 * @file attendance.routes.ts
 * @description Tuyến đường cho phân hệ Chấm công GPS
 * @module features/attendance/routes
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
const attendanceController = __importStar(require("./attendance.controller"));
const auth_middleware_1 = require("../../middleware/auth.middleware");
const rbac_middleware_1 = require("../../middleware/rbac.middleware");
const freezeGuard_middleware_1 = require("../../middleware/freezeGuard.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
const getVnPeriod = () => {
    const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
    return { thang: vnNow.getUTCMonth() + 1, nam: vnNow.getUTCFullYear() };
};
router.post('/check-in', (0, freezeGuard_middleware_1.checkPeriodNotFrozen)(() => getVnPeriod()), attendanceController.checkIn);
router.post('/check-out', (0, freezeGuard_middleware_1.checkPeriodNotFrozen)(() => getVnPeriod()), attendanceController.checkOut);
router.get('/today', attendanceController.getTodayAttendance);
router.get('/my-timesheet', attendanceController.getMyTimesheet);
router.get('/logs', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN', 'ACCOUNTANT']), attendanceController.getAttendanceLogs);
router.patch('/logs/:id', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN']), attendanceController.adjustAttendanceLog);
router.get('/timesheet', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN', 'ACCOUNTANT']), attendanceController.getCompanyTimesheet);
router.post('/periods', (0, rbac_middleware_1.authorize)(['HR', 'ADMIN', 'ACCOUNTANT']), attendanceController.createAttendancePeriod);
exports.default = router;
