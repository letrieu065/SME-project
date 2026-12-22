"use strict";
/**
 * @file department.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Phòng ban
 * @module features/department/controller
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
exports.deleteDepartment = exports.updateDepartment = exports.createDepartment = exports.getAllDepartments = void 0;
const departmentService = __importStar(require("./department.service"));
const department_validation_1 = require("./department.validation");
const response_util_1 = require("../../utils/response.util");
const getAllDepartments = async (_req, res, next) => {
    try {
        const departments = await departmentService.getAllDepartments();
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách phòng ban thành công.', departments);
    }
    catch (error) {
        next(error);
    }
};
exports.getAllDepartments = getAllDepartments;
const createDepartment = async (req, res, next) => {
    try {
        const validation = (0, department_validation_1.validateCreateDepartment)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu tạo phòng ban không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const newDepartment = await departmentService.createDepartment(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 201, 'Tạo mới phòng ban thành công.', newDepartment);
    }
    catch (error) {
        next(error);
    }
};
exports.createDepartment = createDepartment;
const updateDepartment = async (req, res, next) => {
    try {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const maPB = rawId?.trim();
        if (!maPB) {
            res.status(400).json({
                success: false,
                message: 'Mã phòng ban trên đường dẫn không hợp lệ.',
            });
            return;
        }
        const validation = (0, department_validation_1.validateUpdateDepartment)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu cập nhật phòng ban không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const updatedDepartment = await departmentService.updateDepartment(maPB, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật phòng ban thành công.', updatedDepartment);
    }
    catch (error) {
        next(error);
    }
};
exports.updateDepartment = updateDepartment;
const deleteDepartment = async (req, res, next) => {
    try {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const maPB = rawId?.trim();
        if (!maPB) {
            res.status(400).json({
                success: false,
                message: 'Mã phòng ban trên đường dẫn không hợp lệ.',
            });
            return;
        }
        await departmentService.deleteDepartment(maPB);
        (0, response_util_1.sendSuccess)(res, 200, 'Xóa phòng ban thành công.');
    }
    catch (error) {
        next(error);
    }
};
exports.deleteDepartment = deleteDepartment;
